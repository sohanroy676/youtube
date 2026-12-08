import json, math, os, random, struct, subprocess, wave

FFMPEG = "/mnt/c/02_Apps/Utilities/FDM/ffmpeg.exe"
AUDIO_DIR = "/mnt/c/03_Projects/youtube/tests/test1/audio"
APP_DIR = "/mnt/c/03_Projects/youtube/tests/test1/app"
BGM_MP3 = "/mnt/c/03_Projects/youtube/assets/In this town roblox background music _128k.mp3"
SR = 44100
TOTAL_DUR = 61.5
TOTAL_SAMPLES = int(SR * TOTAL_DUR)

def wsl_to_win(p):
    if p.startswith("/mnt/") and len(p) > 6:
        return p[5].upper() + ":" + p[6:].replace("/", "\\")
    return p

def read_wav(path):
    with wave.open(path, "rb") as w:
        ch = w.getnchannels()
        n = w.getnframes()
        raw = w.readframes(n)
    samples = struct.unpack(f"<{n * ch}h", raw)
    if ch == 1:
        return [s / 32768.0 for s in samples]
    l = [samples[i] / 32768.0 for i in range(0, len(samples), ch)]
    r = [samples[i + 1] / 32768.0 for i in range(0, len(samples), ch)]
    return l, r

def trim_silence(samples, sr, thresh=0.012):
    start = 0
    while start < len(samples) and abs(samples[start]) < thresh:
        start += 1
    end = len(samples) - 1
    while end > start and abs(samples[end]) < thresh:
        end -= 1
    pad = int(0.015 * sr)
    start = max(0, start - pad)
    end = min(len(samples), end + pad)
    return samples[start:end], start / sr

def compress_internal_silences(samples, sr, max_pause_s=0.14, thresh=0.012):
    """Shorten internal silences longer than max_pause_s while returning time-remap intervals."""
    if max_pause_s <= 0 or max_pause_s >= 5.0:
        return samples, []
    keep_n = int(max_pause_s * sr)
    out = []
    cuts = []  # list of (orig_cut_end_s, cumulative_removed_s_after)
    removed_total = 0
    i = 0
    n = len(samples)
    while i < n:
        if abs(samples[i]) < thresh:
            j = i
            while j < n and abs(samples[j]) < thresh:
                j += 1
            if j - i > keep_n:
                half = keep_n // 2
                out.extend(samples[i:i + half])
                out.extend(samples[j - half:j])
                removed_total += (j - i) - (2 * half)
                cuts.append(((i + half) / sr, removed_total / sr))
            else:
                out.extend(samples[i:j])
            i = j
        else:
            out.append(samples[i])
            i += 1
    return out, cuts

def remap_time(t_trim, cuts):
    offset = 0.0
    for cut_t, cum_rem in cuts:
        if t_trim >= cut_t:
            offset = cum_rem
        else:
            break
    return max(0.0, t_trim - offset)

def decode_mp3_to_wav(in_mp3, out_wav, tempo=1.0, eq=True):
    filters = []
    if abs(tempo - 1.0) > 0.01:
        filters.append(f"atempo={tempo:.4f}")
    if eq:
        filters.extend([
            "highpass=f=85",
            "treble=g=2.0:f=3500",
            "acompressor=threshold=-16dB:ratio=2.5:attack=5:release=60",
        ])
    cmd = [FFMPEG, "-y", "-i", wsl_to_win(in_mp3)]
    if filters:
        cmd.extend(["-af", ",".join(filters)])
    cmd.extend(["-ar", str(SR), "-ac", "1", wsl_to_win(out_wav)])
    subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)

def main():
    with open(os.path.join(AUDIO_DIR, "manifest.json"), "r", encoding="utf-8") as f:
        manifest = json.load(f)

    voice_buf = [0.0] * TOTAL_SAMPLES
    captions = []
    tmp_dir = os.path.join(AUDIO_DIR, "tmp")
    os.makedirs(tmp_dir, exist_ok=True)

    no_impact_t = 58.98

    for seg in manifest:
        raw_wav = os.path.join(tmp_dir, f"{seg['id']}_raw.wav")
        decode_mp3_to_wav(seg["mp3"], raw_wav, tempo=1.0, eq=False)
        raw_s = read_wav(raw_wav)
        trimmed, lead_cut_s = trim_silence(raw_s, SR)
        trimmed, pause_cuts = compress_internal_silences(trimmed, SR, float(seg.get("maxPause", 0.14)))

        trim_wav = os.path.join(tmp_dir, f"{seg['id']}_trim.wav")
        with wave.open(trim_wav, "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
            w.writeframes(struct.pack(f"<{len(trimmed)}h", *[max(-32767, min(32767, int(x * 32767))) for x in trimmed]))

        dur_s = len(trimmed) / SR
        slot_s = seg["maxEnd"] - seg["start"]
        scale = 1.0
        if dur_s > slot_s and slot_s > 0.2:
            scale = min(1.45, dur_s / slot_s)

        pf = float(seg.get("pf", 1.0))
        comp_tempo = max(0.55, min(1.95, scale / pf))
        af_parts = []
        if abs(pf - 1.0) > 0.01:
            af_parts.append(f"asetrate={int(SR * pf)}")
            af_parts.append(f"aresample={SR}")
        if abs(comp_tempo - 1.0) > 0.01:
            af_parts.append(f"atempo={comp_tempo:.4f}")
        af_parts.extend([
            "highpass=f=85",
            "treble=g=1.5:f=3500",
            "acompressor=threshold=-16dB:ratio=2.5:attack=5:release=60",
        ])

        final_wav = os.path.join(tmp_dir, f"{seg['id']}_final.wav")
        cmd = [
            FFMPEG, "-y", "-i", wsl_to_win(trim_wav),
            "-af", ",".join(af_parts),
            "-ar", str(SR), "-ac", "1", wsl_to_win(final_wav),
        ]
        subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
        s_44k = read_wav(final_wav)

        pk = max((abs(x) for x in s_44k), default=1.0)
        gain = min(1.3, 0.88 / pk) if pk > 0.05 else 1.0
        if seg["id"] == "s25c":
            gain *= 1.15

        start_idx = int(seg["start"] * SR)
        for i, val in enumerate(s_44k):
            idx = start_idx + i
            if 0 <= idx < TOTAL_SAMPLES:
                voice_buf[idx] += val * gain

        actual_dur = len(s_44k) / SR
        cues = seg.get("cues", [])
        display_words = seg.get("display", [])

        if display_words:
            if len(cues) == len(display_words):
                word_times = [remap_time(max(0.0, c["t"] - lead_cut_s), pause_cuts) / scale for c in cues]
            elif seg["id"] == "s15":
                word_times = [0.02]
            else:
                t0 = remap_time(max(0.0, cues[0]["t"] - lead_cut_s), pause_cuts) / scale if cues else 0.0
                t1 = max(t0 + 0.12, remap_time(max(0.0, cues[-1]["t"] - lead_cut_s), pause_cuts) / scale) if cues else actual_dur * 0.85
                n = len(display_words)
                word_times = [t0 + (t1 - t0) * (i / max(1, n - 1)) for i in range(n)]

            for i, wtxt in enumerate(display_words):
                w_start = seg["start"] + word_times[i]
                if i + 1 < len(display_words):
                    w_end = seg["start"] + word_times[i + 1]
                else:
                    w_end = min(seg["maxEnd"], seg["start"] + actual_dur + 0.12)
                if seg["id"] == "s25c":
                    no_impact_t = round(w_start, 3)
                captions.append({
                    "start": round(w_start, 3),
                    "end": round(w_end, 3) if i + 1 < len(display_words) else round(max(w_start + 0.08, w_end), 3),
                    "text": wtxt,
                })

    # === Real Reference BGM from assets/ (sliced cleanly to 57.5s) ===
    bgm_wav = os.path.join(tmp_dir, "bgm_slice.wav")
    subprocess.run([
        FFMPEG, "-y", "-i", wsl_to_win(BGM_MP3),
        "-t", f"{TOTAL_DUR:.2f}",
        "-af", f"afade=t=in:st=0:d=0.3,afade=t=out:st={TOTAL_DUR-0.7:.2f}:d=0.7,loudnorm=I=-16:TP=-2",
        "-ar", str(SR), "-ac", "2", wsl_to_win(bgm_wav),
    ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
    bgm_l, bgm_r = read_wav(bgm_wav)

    # === Procedural Cartoon SFX ===
    sfx_buf = [0.0] * TOTAL_SAMPLES

    def add_sfx(t_start, samples, vol=0.55):
        idx0 = int(t_start * SR)
        for i, v in enumerate(samples):
            idx = idx0 + i
            if 0 <= idx < TOTAL_SAMPLES:
                sfx_buf[idx] += v * vol

    def gen_slide(f0, f1, dur):
        n = int(SR * dur)
        out = [0.0] * n
        phase = 0.0
        for i in range(n):
            u = i / n
            freq = f0 + (f1 - f0) * (u ** 0.75)
            phase += 2 * math.pi * freq / SR
            out[i] = math.sin(phase) * (math.sin(math.pi * u) ** 0.4)
        return out

    def gen_chirp(t_dur=0.20):
        n = int(SR * t_dur)
        out = [0.0] * n
        phase = 0.0
        for i in range(n):
            u = i / n
            freq = 1650 + 1150 * math.sin(u * math.pi * 2.5)
            phase += 2 * math.pi * freq / SR
            out[i] = math.sin(phase) * math.sin(math.pi * u)
        return out

    def gen_chime(freqs, dur=0.55):
        n = int(SR * dur)
        out = [0.0] * n
        for i in range(n):
            t = i / SR
            env = math.exp(-t * 7.0) * min(1.0, t * 200)
            out[i] = sum(math.sin(2 * math.pi * f * t) for f in freqs) / len(freqs) * env
        return out

    def gen_boom_crash(dur=0.75):
        rng = random.Random(42)
        n = int(SR * dur)
        out = [0.0] * n
        for i in range(n):
            t = i / SR
            sub = math.sin(2 * math.pi * (115 * math.exp(-t * 6) + 44) * t) * math.exp(-t * 4.5)
            noise = (rng.random() * 2 - 1) * math.exp(-t * 9.0) * 0.65
            out[i] = max(-1.0, min(1.0, sub * 0.9 + noise))
        return out

    def gen_thud(dur=0.28):
        n = int(SR * dur)
        out = [0.0] * n
        for i in range(n):
            t = i / SR
            f = 130 * math.exp(-t * 10) + 48
            out[i] = math.sin(2 * math.pi * f * t) * math.exp(-t * 11)
        return out

    add_sfx(2.92, gen_slide(280, 740, 0.28), 0.36)
    add_sfx(4.55, gen_slide(360, 1480, 0.32), 0.42)
    add_sfx(12.60, gen_chirp(0.18), 0.30)
    add_sfx(12.88, gen_chirp(0.18), 0.30)
    add_sfx(22.25, gen_slide(420, 880, 0.16), 0.25)
    add_sfx(32.35, gen_chime([2400, 3200], 0.28), 0.35)
    add_sfx(36.15, gen_slide(1200, 260, 0.32), 0.40)
    add_sfx(37.55, gen_chime([1568, 2093, 2637], 0.5), 0.38)
    add_sfx(43.80, gen_chime([523.25, 659.25, 783.99, 1046.5], 0.9), 0.30)
    add_sfx(51.15, gen_thud(0.28), 0.48)
    add_sfx(no_impact_t, gen_boom_crash(0.75), 0.68)
    add_sfx(no_impact_t + 0.02, gen_slide(320, 1750, 0.25), 0.42)
    add_sfx(59.75, gen_chime([587.33, 739.99, 880.0, 1174.66], 0.75), 0.34)

    # Mix Voice + Real BGM (ducked cleanly, drops right before NO!) + SFX
    out_wav = os.path.join(AUDIO_DIR, "mixed_audio.wav")
    pcm_bytes = bytearray()
    for i in range(TOTAL_SAMPLES):
        t = i / SR
        bgm_duck = 0.13
        if 4.75 <= t <= 5.75 or (43.65 <= t <= 50.65):
            bgm_duck = 0.17
        elif no_impact_t - 0.50 <= t <= no_impact_t:
            bgm_duck = 0.02
        v = voice_buf[i]
        s = sfx_buf[i]
        bl = bgm_l[i] if i < len(bgm_l) else 0.0
        br = bgm_r[i] if i < len(bgm_r) else 0.0
        l = max(-0.98, min(0.98, v * 0.95 + bl * bgm_duck + s * 0.85))
        r = max(-0.98, min(0.98, v * 0.95 + br * bgm_duck + s * 0.85))
        pcm_bytes.extend(struct.pack("<hh", int(l * 32767), int(r * 32767)))

    with wave.open(out_wav, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(bytes(pcm_bytes))

    cap_js = os.path.join(APP_DIR, "captions_data.js")
    with open(cap_js, "w", encoding="utf-8") as f:
        f.write(f"export const NO_IMPACT_TIME = {no_impact_t};\n")
        f.write("export const CAPTIONS = " + json.dumps(captions, indent=2) + ";\n")

    print(f"Wrote {out_wav} ({TOTAL_DUR}s), NO_IMPACT_TIME={no_impact_t}, captions={len(captions)}")

if __name__ == "__main__":
    main()
