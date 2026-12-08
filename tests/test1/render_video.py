import argparse, http.server, mimetypes, os, subprocess, sys, threading, urllib.parse

APP_DIR = "/mnt/c/03_Projects/youtube/tests/test1/app"
OUT_MP4 = "/mnt/c/03_Projects/youtube/tests/test1/neck_v2_2.mp4"
AUDIO_WAV = "/mnt/c/03_Projects/youtube/tests/test1/audio/mixed_audio.wav"
FRAMES_DIR = "/mnt/c/03_Projects/youtube/tests/test1/frames"
PREVIEW_DIR = "/mnt/c/03_Projects/youtube/tests/test1/preview_frames"
EDGE = "/mnt/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
FFMPEG = "/mnt/c/02_Apps/Utilities/FDM/ffmpeg.exe"
WIN_PROF = r"C:\Users\sohan\.gemini\antigravity\brain\35a580ca-63c2-4547-a4ae-a69f2fe293a4\scratch\edge_prof"

def wsl_to_win(p):
    return p[5].upper() + ":" + p[6:].replace("/", "\\")

def run_capture(target_dir, query, clean=False):
    os.makedirs(target_dir, exist_ok=True)
    if clean:
        for f in os.listdir(target_dir):
            if f.endswith(".jpg"):
                os.remove(os.path.join(target_dir, f))

    done_evt = threading.Event()
    count = [0]

    class Handler(http.server.BaseHTTPRequestHandler):
        protocol_version = "HTTP/1.1"

        def do_GET(self):
            parsed = urllib.parse.urlparse(self.path)
            rel = parsed.path.lstrip("/") or "index.html"
            fpath = os.path.join(APP_DIR, rel)
            if not os.path.isfile(fpath):
                self.send_response(404)
                self.send_header("Content-Length", "0")
                self.end_headers()
                return
            ctype, _ = mimetypes.guess_type(fpath)
            if fpath.endswith(".js"):
                ctype = "application/javascript"
            with open(fpath, "rb") as fh:
                data = fh.read()
            self.send_response(200)
            self.send_header("Content-Type", ctype or "application/octet-stream")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)

        def do_POST(self):
            parsed = urllib.parse.urlparse(self.path)
            ln = int(self.headers.get("Content-Length", 0))
            body = self.rfile.read(ln)
            if parsed.path == "/frame":
                qs = urllib.parse.parse_qs(parsed.query)
                idx = int(qs["idx"][0])
                t_tag = qs.get("t", [""])[0]
                fname = f"frame_{idx:05d}.jpg" if not t_tag else f"shot_{idx:02d}_t{t_tag}.jpg"
                with open(os.path.join(target_dir, fname), "wb") as fh:
                    fh.write(body)
                count[0] += 1
                if count[0] % 100 == 0:
                    print(f"Captured {count[0]} frames in chunk...", flush=True)
            elif parsed.path == "/done":
                done_evt.set()
            resp = b"ok"
            self.send_response(200)
            self.send_header("Content-Length", str(len(resp)))
            self.end_headers()
            self.wfile.write(resp)

        def log_message(self, *args):
            pass

    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    port = srv.server_address[1]
    th = threading.Thread(target=srv.serve_forever, daemon=True)
    th.start()

    import shutil
    chunk_prof = WIN_PROF + f"_{port}"
    wsl_prof = f"/mnt/c/Users/sohan/.gemini/antigravity/brain/35a580ca-63c2-4547-a4ae-a69f2fe293a4/scratch/edge_prof_{port}"
    url = f"http://127.0.0.1:{port}/?{query}"
    proc = subprocess.Popen([
        EDGE, "--headless=new", "--disable-gpu-sandbox", "--enable-webgl",
        "--ignore-gpu-blocklist", "--use-gl=angle", "--use-angle=d3d11",
        "--disable-renderer-backgrounding", "--disable-background-timer-throttling",
        "--disable-backgrounding-occluded-windows",
        "--no-first-run", "--no-default-browser-check",
        "--autoplay-policy=no-user-gesture-required",
        f"--user-data-dir={chunk_prof}",
        url,
    ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    ok = done_evt.wait(timeout=600)
    proc.terminate()
    try:
        proc.wait(timeout=5)
    except Exception:
        proc.kill()
    srv.shutdown()
    shutil.rmtree(wsl_prof, ignore_errors=True)
    print(f"Chunk done: ok={ok}, frames={count[0]}", flush=True)
    if not ok:
        sys.exit(1)

def encode_mp4(fps, out_mp4=OUT_MP4, duration=None):
    cmd = [
        FFMPEG, "-y",
        "-framerate", str(fps),
        "-i", wsl_to_win(os.path.join(FRAMES_DIR, "frame_%05d.jpg")),
        "-i", wsl_to_win(AUDIO_WAV),
    ]
    if duration is not None:
        cmd.extend(["-t", f"{duration:.3f}"])
    cmd.extend([
        "-vf", "unsharp=3:3:0.45:3:3:0.0",
        "-c:v", "h264_mf", "-b:v", "8000k", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "192k", "-ar", "44100",
        "-shortest", "-movflags", "+faststart",
        wsl_to_win(out_mp4),
    ])
    print("Encoding MP4...", flush=True)
    subprocess.run(cmd, check=True)
    print("Saved:", out_mp4, flush=True)

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--preview", action="store_true")
    ap.add_argument("--fps", type=int, default=30)
    ap.add_argument("--start", type=int, default=0)
    ap.add_argument("--end", type=int, default=None)
    ap.add_argument("--duration", type=float, default=None)
    ap.add_argument("--out", type=str, default=OUT_MP4)
    ap.add_argument("--encode-only", action="store_true")
    ap.add_argument("--chunk", type=int, default=350)
    args = ap.parse_args()
    if args.preview:
        ts = "0.2,1.8,3.2,5.1,6.2,7.5,8.4,10.0,11.5,12.8,14.5,16.2,18.5,20.0,22.2,24.4,27.0,29.3,31.2,32.5,36.2,37.8,39.8,44.2,47.0,48.3,49.8,55.0,59.15,60.3"
        run_capture(PREVIEW_DIR, f"render=1&timestamps={ts}", clean=True)
    elif args.encode_only:
        encode_mp4(args.fps, out_mp4=args.out, duration=args.duration)
    else:
        dur = args.duration if args.duration is not None else 61.5
        total = args.end if args.end is not None else int(round(dur * args.fps))
        cur = args.start
        while cur < total:
            end = min(total, cur + args.chunk)
            print(f"Rendering frames {cur}..{end-1} of {total}", flush=True)
            run_capture(FRAMES_DIR, f"render=1&fps={args.fps}&start={cur}&end={end}", clean=(cur == 0))
            cur = end
        if args.end is None:
            encode_mp4(args.fps, out_mp4=args.out, duration=args.duration)
