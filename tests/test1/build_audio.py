import json, math, os, random, struct, subprocess, wave

FFMPEG = "/mnt/c/02_Apps/Utilities/FDM/ffmpeg.exe"
AUDIO_DIR = "/mnt/c/03_Projects/youtube/tests/test1/audio"
APP_DIR = "/mnt/c/03_Projects/youtube/tests/test1/app"
SR = 44100
TOTAL_DUR = 57.5
TOTAL_SAMPLES = int(SR * TOTAL_DUR)

def wsl_to_win(p):
    if p.startswith("/mnt/") and len(p) > 6:
        return p[5].upper() + ":" + p[6:].replace("/", "\\")
    return p

def read_wav_mono(path):
    with wave.open(path, "rb") as w:
        ch = w.getnchannels()
        sw = w.getsampwidth()
        sr = w.getframerate()
        n = w.getnframes()
        raw = w.readframes(n)
    samples = struct.unpack(f"<{n * ch}h", raw)
    if ch > 1:
        samples = [sum(samples[i:i+ch]) / ch for i in range(0, len(samples), ch)]
    return [s / 32768.0 for s in samples], sr

def trim_silence(samples, sr, thresh=0.01):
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

def process_voice_ffmpeg(in_wav, out_wav, sr_in, role, tempo):
    # Match ref1.mp3 / ref4.mp3 energetic high-pitched young narrator vs deep Mayor/Bully
    pitch_mul = {
        "mc": 1.20,       # high-pitched bright young narrator matching ref1/ref4
        "mc_yes": 1.24,   # extra bright & joyful
        "mc_no": 1.22,    # emphatic punch
        "friend1": 1.08,  # higher classmate
        "friend2": 1.12,  # buddy voice
        "mayor": 0.88,    # deep resonant Mayor
        "bully": 0.84,    # lower gruff Bully
    }.get(role, 1.18)

    # asetrate shifts pitch+speed by pitch_mul, then atempo restores speed and applies slot tempo
    comp_tempo = max(0.55, min(1.95, tempo / pitch_mul))
    filters = [
        f"asetrate={int(sr_in * pitch_mul)}",
        f"atempo={comp_tempo:.4f}",
        "highpass=f=95",
        "treble=g=2.5:f=3200",
        "acompressor=threshold=-18dB:ratio=3:attack=5:release=60",
    ]
    cmd = [
        FFMPEG, "-y", "-i", wsl_to_win(in_wav),
        "-af", ",".join(filters),
        "-ar", str(SR), "-ac", "1", wsl_to_win(out_wav),
    ]
    subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
    return pitch_mul

def main():
    with open(os.path.join(AUDIO_DIR, "manifest.json"), "r", encoding="utf-8-sig") as f:
        manifest = json.load(f)

    voice_buf = [0.0] * TOTAL_SAMPLES
    captions = []
    tmp_dir = os.path.join(AUDIO_DIR, "tmp")
    os.makedirs(tmp_dir, exist_ok=True)

    no_impact_t = 55.90

    for seg in manifest:
        win_path = seg["wav"]
        wsl_path = "/mnt/" + win_path[0].lower() + win_path[2:].replace("\\", "/")
        raw_s, sr = read_wav_mono(wsl_path)
        trimmed, lead_cut_s = trim_silence(raw_s, sr)
        trim_wav = os.path.join(tmp_dir, f"{seg['id']}_trim.wav")
        with wave.open(trim_wav, "wb") as w:
            w.setnchannels(1)
            w.setsampwidth(2)
            w.setframerate(sr)
            pcm = struct.pack(f"<{len(trimmed)}h", *[max(-32767, min(32767, int(x * 32767))) for x in trimmed])
            w.writeframes(pcm)

        dur_s = len(trimmed) / sr
        slot_s = seg["maxEnd"] - seg["start"]
        scale = 1.0
        if dur_s > slot_s and slot_s > 0.2:
            scale = min(1.55, dur_s / slot_s)

        final_wav = os.path.join(tmp_dir, f"{seg['id']}_final.wav")
        process_voice_ffmpeg(trim_wav, final_wav, sr, seg.get("role", "mc"), scale)
        s_44k, _ = read_wav_mono(final_wav)

        pk = max((abs(x) for x in s_44k), default=1.0)
        gain = min(1.35, 0.88 / pk) if pk > 0.05 else 1.0
        if seg.get("role") == "mc_no":
            gain *= 1.12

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
                word_times = [max(0.0, (c["t"] - lead_cut_s) / scale) for c in cues]
            elif seg["id"] == "s15":
                word_times = [0.02]
            else:
                t0 = max(0.0, (cues[0]["t"] - lead_cut_s) / scale) if cues else 0.0
                t1 = max(t0 + 0.12, (cues[-1]["t"] - lead_cut_s) / scale) if cues else actual_dur * 0.85
                n = len(display_words)
                word_times = [t0 + (t1 - t0) * (i / max(1, n - 1)) for i in range(n)]

            for i, wtxt in enumerate(display_words):
                w_start = seg["start"] + word_times[i]
                if i + 1 < len(display_words):
                    w_end = seg["start"] + word_times[i + 1]
                else:
                    w_end = min(seg["maxEnd"], seg["start"] + actual_dur + 0.12)
                if seg["id"] == "s25b" and wtxt.startswith("NO"):
                    no_impact_t = round(w_start, 3)
                captions.append({
                    "start": round(w_start, 3),
                    "end": round(max(w_start + 0.08, w_end), 3),
                    "text": wtxt,
                })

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
            env = math.sin(math.pi * u) ** 0.4
            out[i] = math.sin(phase) * env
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

    add_sfx(2.90, gen_slide(280, 740, 0.28), 0.42)       # Shot 03 stretch boing
    add_sfx(4.58, gen_slide(360, 1480, 0.32), 0.48)      # Shot 04 rocket stretch zip
    add_sfx(12.60, gen_chirp(0.18), 0.35)
    add_sfx(12.88, gen_chirp(0.18), 0.35)
    add_sfx(21.60, gen_slide(420, 880, 0.16), 0.30)
    add_sfx(31.20, gen_chime([2400, 3200], 0.28), 0.40)
    add_sfx(34.80, gen_slide(1200, 260, 0.32), 0.45)
    add_sfx(36.00, gen_chime([1568, 2093, 2637], 0.5), 0.45)
    add_sfx(42.00, gen_chime([523.25, 659.25, 783.99, 1046.5], 0.9), 0.35)
    add_sfx(48.80, gen_thud(0.28), 0.55)
    add_sfx(no_impact_t, gen_boom_crash(0.75), 0.72)
    add_sfx(no_impact_t + 0.02, gen_slide(320, 1750, 0.25), 0.45)
    add_sfx(56.35, gen_chime([587.33, 739.99, 880.0, 1174.66], 0.75), 0.40)

    # === Light Bouncy 124 BPM Marimba / Pizzicato BGM ===
    bgm_buf = [0.0] * TOTAL_SAMPLES
    beat_dur = 60.0 / 124.0
    bass_notes = [130.81, 130.81, 98.00, 98.00, 110.00, 110.00, 87.31, 87.31]
    mel_notes = [523.25, 659.25, 783.99, 659.25, 587.33, 783.99, 659.25, 523.25,
                 440.00, 523.25, 659.25, 523.25, 349.23, 440.00, 523.25, 659.25]

    total_beats = int(TOTAL_DUR / (beat_dur / 2))
    for step in range(total_beats):
        t0 = step * (beat_dur / 2)
        if no_impact_t - 0.5 <= t0 <= no_impact_t:
            continue
        f_mel = mel_notes[step % len(mel_notes)]
        n_len = int(SR * 0.22)
        idx0 = int(t0 * SR)
        lift = 1.35 if 41.8 <= t0 <= 48.5 else 1.0
        for i in range(n_len):
            idx = idx0 + i
            if idx >= TOTAL_SAMPLES:
                break
            lt = i / SR
            env = math.exp(-lt * 18.0) * min(1.0, lt * 350)
            note = (math.sin(2 * math.pi * f_mel * lt) + 0.25 * math.sin(4 * math.pi * f_mel * lt)) * env
            bgm_buf[idx] += note * 0.075 * lift

        if step % 2 == 0:
            f_bass = bass_notes[(step // 2) % len(bass_notes)]
            b_len = int(SR * 0.30)
            for i in range(b_len):
                idx = idx0 + i
                if idx >= TOTAL_SAMPLES:
                    break
                lt = i / SR
                env = math.exp(-lt * 10.0) * min(1.0, lt * 250)
                bgm_buf[idx] += math.sin(2 * math.pi * f_bass * lt) * env * 0.085 * lift

    out_wav = os.path.join(AUDIO_DIR, "mixed_audio.wav")
    pcm_bytes = bytearray()
    for i in range(TOTAL_SAMPLES):
        v = voice_buf[i]
        b = bgm_buf[i]
        s = sfx_buf[i]
        l = max(-0.98, min(0.98, v * 0.92 + b * 0.85 + s * 0.85))
        r = max(-0.98, min(0.98, v * 0.92 + b * 1.0 + s * 0.85))
        pcm_bytes.extend(struct.pack("<hh", int(l * 32767), int(r * 32767)))

    with wave.open(out_wav, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(bytes(pcm_bytes))

    cap_js = os.path.join(APP_DIR, "captions_data.js")
    with open(cap_js, "w", encoding="utf-8") as f:
        f.write(f"export const NO_IMPACT_TIME = {no_impact_t};\n")
        f.write("export const CAPTIONS = " + json.dumps(captions, indent=2) + ";\n")

    print(f"Wrote {out_wav} ({TOTAL_DUR}s), NO_IMPACT_TIME={no_impact_t}, captions={len(captions)}")

if __name__ == "__main__":
    main()
