import base64, json, os, secrets, socket, ssl, struct, time, uuid

TRUSTED_TOKEN = "6A5AA1D4EAFF4E9FB37E23D68491D6F4"
SEC_MS_GEC_VERSION = "2-143.0.3650.75"
WIN_EPOCH = 11644473600
S_TO_NS = 1e9
_U32_MASK = 0xFFFFFFFF

_SHA256_INITIAL = (0x6A09E667,0xBB67AE85,0x3C6EF372,0xA54FF53A,0x510E527F,0x9B05688C,0x1F83D9AB,0x5BE0CD19)
_SHA256_STATE = (0xFD9FBEA2,0x91243CE7,0xBE499094,0xCD2E1E0A,0x6C006F49,0x04BD35AB,0xFEB0A7E4,0x03EFFBD2)
_SHA256_SCHEDULE = (0xEB24BF9E,0x1558691F,0xA0C09EE2,0x0CFA32BA,0xA622EE8C,0xD1DD9491,0xC0DD25A0,0xF9E70AB6,0xF0C31573,0x7058CE4E,0x7188E606,0x00E5AB33,0xD258B060,0x72766564)
_SHA256_ROUND_CONSTANTS = (
    0x428A2F98,0x71374491,0xB5C0FBCF,0xE9B5DBA5,0x3956C25B,0x59F111F1,0x923F82A4,0xAB1C5ED5,
    0xD807AA98,0x12835B01,0x243185BE,0x550C7DC3,0x72BE5D74,0x80DEB1FE,0x9BDC06A7,0xC19BF174,
    0xE49B69C1,0xEFBE4786,0x0FC19DC6,0x240CA1CC,0x2DE92C6F,0x4A7484AA,0x5CB0A9DC,0x76F988DA,
    0x983E5152,0xA831C66D,0xB00327C8,0xBF597FC7,0xC6E00BF3,0xD5A79147,0x06CA6351,0x14292967,
    0x27B70A85,0x2E1B2138,0x4D2C6DFC,0x53380D13,0x650A7354,0x766A0ABB,0x81C2C92E,0x92722C85,
    0xA2BFE8A1,0xA81A664B,0xC24B8B70,0xC76C51A3,0xD192E819,0xD6990624,0xF40E3585,0x106AA070,
    0x19A4C116,0x1E376C08,0x2748774C,0x34B0BCB5,0x391C0CB3,0x4ED8AA4A,0x5B9CCA4F,0x682E6FF3,
    0x748F82EE,0x78A5636F,0x84C87814,0x8CC70208,0x90BEFFFA,0xA4506CEB,0xBEF9A3F7,0xC67178F2,
)
_SHA256_ADJUSTMENT = 0xC9DC06A7
_SHA256_BLOCK_CONSTANTS = (*_SHA256_ROUND_CONSTANTS[:14], _SHA256_ADJUSTMENT, *_SHA256_ROUND_CONSTANTS[15:])
_SHA256_SIGMA0_ADJUSTMENT = 0x059C0B80
_SHA256_SIGMA1_ADJUSTMENT = 0x000B92C0
_CS64_COEFFICIENTS = (
    (0xE82E91B1,0xB32700D0),(0x44DE24C6,0x88DFF51D),(0x3BEB65BC,0x29514038),(0xC89C5933,0xB328CBDF),
    (0x8D1EC211,0xD405B4D5),(0x314EF5D5,0x26E55F3C),(0xE92491B1,0x607801C6),(0xF0A5B9D5,0x82B2C1FB),
    (0x06064CF3,0xFA51A3DA),(0xDA79FA60,0x207CC464),(0xBED20560,0x3C3C74F3),(0x89F9C9F8,0xD2D14B61),
    (0x35FA38C6,0xBB04A2C1),(0xCB49E3C6,0xC5626167),
)
_CS64_FACTOR = 0x82893933
_CS64_ADJUSTMENT0 = 0xF2F90B1A
_CS64_ADJUSTMENT1 = 0x0B1A0000

def _rol16(v):
    v &= _U32_MASK
    return ((v << 16) | (v >> 16)) & _U32_MASK

def _words_le4_even(data):
    padded = data + b"\x00" * ((-len(data)) % 4)
    if not padded: return []
    words = list(struct.unpack(f"<{len(padded)//4}I", padded))
    if len(words) % 2: words.append(0)
    return words

def _sigma0(v): return ((v >> 7) ^ (v << 25) ^ (v >> 18) ^ (v << 14) ^ (v >> 3)) & _U32_MASK
def _sigma1(v): return ((v >> 17) ^ (v << 15) ^ (v >> 19) ^ (v << 13) ^ (v >> 10)) & _U32_MASK

def _sha256_rounds(state, words, first_round=0):
    a, b, c, d, e, f, g, h = state
    m = _U32_MASK
    consts = _SHA256_BLOCK_CONSTANTS if first_round == 14 else _SHA256_ROUND_CONSTANTS
    for idx in range(first_round, 64):
        re = e * 0x100000001
        ra = a * 0x100000001
        t1 = h + ((re>>6)^(re>>11)^(re>>25)) + (g^(e&(f^g))) + consts[idx] + words[idx]
        t2 = ((ra>>2)^(ra>>13)^(ra>>22)) + ((a&b)|(c&(a|b)))
        a, b, c, d, e, f, g, h = (t1+t2)&m, a, b, c, (d+t1)&m, e, f, g
    return a, b, c, d, e, f, g, h

def _expand(words, fw=16):
    m = _U32_MASK
    for i in range(fw, 64):
        x, y = words[i-2], words[i-15]
        words.append((_sigma1(x) + words[i-7] + _sigma0(y) + words[i-16]) & m)

def _sha256_digest(data):
    m = _U32_MASK
    words = [0]*14 + [int.from_bytes(data[:3], "big"), int.from_bytes(data[3:7], "big")]
    for i in range(16, 30):
        v = _SHA256_SCHEDULE[i-16]
        if i-2 >= 14: v += (_sigma1(words[i-2]) ^ _SHA256_SIGMA1_ADJUSTMENT) if i == 16 else _sigma1(words[i-2])
        if i-7 >= 14: v += words[i-7]
        if i-15 >= 14: v += (_sigma0(words[i-15]) ^ _SHA256_SIGMA0_ADJUSTMENT) if i == 29 else _sigma0(words[i-15])
        words.append(v & m)
    words.append((_sigma1(words[28]) + words[23] + _sigma0(words[15]) + words[14] + _SHA256_ADJUSTMENT - _SHA256_ROUND_CONSTANTS[14]) & m)
    _expand(words, 31)
    wk = _sha256_rounds(_SHA256_STATE, words, 14)
    st = tuple((x + y) & m for x, y in zip(_SHA256_INITIAL, wk))
    ln = 57 + len(data)
    padded = data[7:] + b"\x80" + b"\x00" * ((55 - ln) % 64) + struct.pack(">Q", ln * 8)
    for off in range(0, len(padded), 64):
        w = list(struct.unpack(">16I", padded[off:off+64]))
        _expand(w)
        wk = _sha256_rounds(st, w)
        st = tuple((x + y) & m for x, y in zip(st, wk))
    return struct.pack(">8I", *st)

def _cs64_digest(data, digest):
    m = _U32_MASK
    ka, kb = struct.unpack_from("<II", digest)
    ka |= 1; kb |= 1
    fac = ((ka*_CS64_FACTOR)&m, (kb*_CS64_FACTOR)&m)
    terms = [(c*fac[i%2])&m for i,(c,_) in enumerate(_CS64_COEFFICIENTS)]
    offs = [o for _,o in _CS64_COEFFICIENTS]
    for i, w in enumerate(_words_le4_even(b"\x00" + data)):
        term = w * (ka if i%2==0 else kb)
        off = _rol16(w) * (0xEF0569FB if i%2==0 else 0xC31713DB)
        if i == 0:
            term += _CS64_ADJUSTMENT0 * fac[0]
            off += _CS64_ADJUSTMENT1
        terms.append(term & m); offs.append(off & m)
    sa = sl = st = ac = 0
    for i in range(0, len(terms), 2):
        x, y = terms[i], terms[i+1]
        t = _rol16((offs[i]+x)&m); q = (t*0x76F50F34)&m; sa += (_rol16(q)*0xC3EFEA97+q)&m
        t = _rol16((offs[i+1]+y)&m); q = (t*0x1881CE3C)&m; sl = (_rol16(q)*0x35BD1EC9+q)&m; sa = (sa+sl)&m
        st = (st*ka+x)&m
        for c in (0xCF98B111,0x87085B9F,0x12CEB96D,0x257E1D83): st = (_rol16(st)*c)&m
        ac += st
        t = (st*kb+y)&m
        for c in (0xA27416F5,0xD38396FF): t = (_rol16(t)*c)&m
        st = (_rol16((_rol16(t)*0x7C932B89)&m)*0xBFA49F69)&m
        ac = (ac + st) & m
    return sl ^ st, sa ^ ac

def gen_sec_ms_gec_v2():
    ticks = time.time() + WIN_EPOCH
    ticks -= ticks % 300
    ticks *= S_TO_NS / 100
    data = f"{ticks:.0f}{TRUSTED_TOKEN}".encode("ascii")
    dig = _sha256_digest(data)
    cs64 = struct.pack("<II", *_cs64_digest(data, dig)).hex().upper()
    return f"{cs64}-{dig.hex().upper()}"

def ws_connect(host, path):
    ctx = ssl.create_default_context()
    sock = ctx.wrap_socket(socket.create_connection((host, 443), timeout=15), server_hostname=host)
    key = base64.b64encode(os.urandom(16)).decode()
    muid = secrets.token_hex(16).upper()
    req = (
        f"GET {path} HTTP/1.1\r\n"
        f"Host: {host}\r\n"
        f"Upgrade: websocket\r\n"
        f"Connection: Upgrade\r\n"
        f"Sec-WebSocket-Key: {key}\r\n"
        f"Sec-WebSocket-Version: 13\r\n"
        f"Pragma: no-cache\r\n"
        f"Cache-Control: no-cache\r\n"
        f"Origin: chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold\r\n"
        f"Cookie: muid={muid};\r\n"
        f"User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0\r\n\r\n"
    )
    sock.sendall(req.encode())
    buf = b""
    while b"\r\n\r\n" not in buf:
        buf += sock.recv(4096)
    head = buf.split(b"\r\n\r\n", 1)[0].decode(errors="ignore")
    if "101 " not in head:
        raise RuntimeError(f"WS handshake failed: {head}")
    return sock, buf.split(b"\r\n\r\n", 1)[1]

def ws_send_text(sock, text):
    data = text.encode("utf-8")
    mask = os.urandom(4)
    hdr = bytearray([0x81])
    n = len(data)
    if n < 126: hdr.append(0x80 | n)
    elif n < 65536: hdr.append(0x80 | 126); hdr.extend(struct.pack(">H", n))
    else: hdr.append(0x80 | 127); hdr.extend(struct.pack(">Q", n))
    hdr.extend(mask)
    sock.sendall(bytes(hdr) + bytes(b ^ mask[i % 4] for i, b in enumerate(data)))

def ws_recv_frames(sock, rest):
    buf = bytearray(rest)
    def read_exact(n):
        while len(buf) < n:
            chunk = sock.recv(65536)
            if not chunk: raise EOFError()
            buf.extend(chunk)
        out = bytes(buf[:n]); del buf[:n]; return out
    while True:
        b1, b2 = read_exact(2)
        op = b1 & 0x0F
        ln = b2 & 0x7F
        if ln == 126: ln = struct.unpack(">H", read_exact(2))[0]
        elif ln == 127: ln = struct.unpack(">Q", read_exact(8))[0]
        payload = read_exact(ln)
        if op == 8: break
        yield op, payload

def synth_neural(text, out_mp3, voice, rate, pitch, volume="+0%"):
    gec = gen_sec_ms_gec_v2()
    conn_id = uuid.uuid4().hex
    path = f"/consumer/speech/synthesize/readaloud/edge/v1?TrustedClientToken={TRUSTED_TOKEN}&Sec-MS-GEC={gec}&Sec-MS-GEC-Version={SEC_MS_GEC_VERSION}&ConnectionId={conn_id}"
    sock, rest = ws_connect("speech.platform.bing.com", path)
    cfg = json.dumps({"context":{"synthesis":{"audio":{"metadataoptions":{"sentenceBoundaryEnabled":"false","wordBoundaryEnabled":"true"},"outputFormat":"audio-24khz-48kbitrate-mono-mp3"}}}})
    ws_send_text(sock, f"Content-Type:application/json; charset=utf-8\r\nPath:speech.config\r\n\r\n{cfg}")
    req_id = uuid.uuid4().hex
    ssml = f"<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><voice name='{voice}'><prosody pitch='{pitch}' rate='{rate}' volume='{volume}'>{text}</prosody></voice></speak>"
    ws_send_text(sock, f"X-RequestId:{req_id}\r\nContent-Type:application/ssml+xml\r\nPath:ssml\r\n\r\n{ssml}")
    audio = bytearray(); words = []
    for op, payload in ws_recv_frames(sock, rest):
        if op == 1:
            s = payload.decode("utf-8", errors="ignore")
            if "Path:turn.end" in s: break
            if "Path:audio.metadata" in s:
                meta = json.loads(s.split("\r\n\r\n", 1)[1])
                for m in meta.get("Metadata", []):
                    if m.get("Type") == "WordBoundary":
                        d = m["Data"]
                        words.append({"word": d["text"]["Text"], "t": d["Offset"]/1e7})
        elif op == 2:
            hlen = struct.unpack(">H", payload[:2])[0]
            audio.extend(payload[2+hlen:])
    sock.close()
    with open(out_mp3, "wb") as f: f.write(audio)
    return words

# v2.2 Full-Story (~61.5s) Consistent-Voice Enthusiastic Profile:
# Narrator & MC: STRICTLY LOCKED en-US-GuyNeural, pitch="+30%", pf=1.156 (~258 Hz)
# Other Characters (distinct & natural): Classmates (Brian/Andrew), Mayor (Christopher +12% @ 1.05x), Bully (Steffan +14% @ 1.06x)
SEGMENTS = [
    {"id":"s01","start":0.04,"maxEnd":2.54,"maxPause":0.12,"voice":"en-US-GuyNeural","pitch":"+30%","rate":"+18%","vol":"+6%","pf":1.156,"text":"In this town, your neck grows every time you say no!","display":["In","this","town","your","neck","grows","every","time","you","say","NO"]},
    {"id":"s02","start":2.60,"maxEnd":5.05,"maxPause":0.14,"voice":"en-US-GuyNeural","pitch":"+30%","rate":"+20%","vol":"+14%","pf":1.156,"text":"Say it once? A little longer! Say it a LOT!","display":["Say","it","once","a","little","longer","Say","it","a","lot"]},
    {"id":"s03a","start":5.75,"maxEnd":6.85,"maxPause":0.14,"voice":"en-US-GuyNeural","pitch":"+30%","rate":"+12%","vol":"-2%","pf":1.156,"text":"Everyone says no.","display":["Everyone","says","no"]},
    {"id":"s03b","start":6.95,"maxEnd":7.72,"maxPause":0.12,"voice":"en-US-GuyNeural","pitch":"+30%","rate":"+18%","vol":"+18%","pf":1.156,"text":"Except me!","display":["Except","me"]},
    {"id":"s04","start":7.80,"maxEnd":10.82,"maxPause":0.11,"voice":"en-US-GuyNeural","pitch":"+30%","rate":"+23%","vol":"+14%","pf":1.156,"text":"My teacher says no to every bathroom break! She ducks through doors now!","display":["My","teacher","says","no","to","every","bathroom","break","She","ducks","through","doors","now"]},
    {"id":"s05","start":10.90,"maxEnd":13.72,"maxPause":0.11,"voice":"en-US-GuyNeural","pitch":"+30%","rate":"+23%","vol":"+14%","pf":1.156,"text":"Grandma said no to a phone call once! She talks to birds now?!","display":["Grandma","said","no","to","a","phone","call","once","She","talks","to","birds","now"]},
    {"id":"s06","start":13.80,"maxEnd":17.25,"maxPause":0.12,"voice":"en-US-GuyNeural","pitch":"+30%","rate":"+20%","vol":"+14%","pf":1.156,"text":"Mom says no to every sleepover! She can see three towns away!","display":["Mom","says","no","to","every","sleepover","She","can","see","three","towns","away"]},
    {"id":"s07","start":17.36,"maxEnd":20.48,"maxPause":0.12,"voice":"en-US-GuyNeural","pitch":"+30%","rate":"+18%","vol":"+12%","pf":1.156,"text":"The mayor says no to everything! His head is in the clouds!","display":["The","mayor","says","no","to","everything","His","head","is","in","the","clouds"]},
    {"id":"s08a","start":20.56,"maxEnd":21.15,"maxPause":0.12,"voice":"en-US-GuyNeural","pitch":"+30%","rate":"+10%","vol":"+14%","pf":1.156,"text":"Me?","display":["Me?"]},
    {"id":"s08b","start":21.25,"maxEnd":23.02,"maxPause":0.14,"voice":"en-US-GuyNeural","pitch":"+30%","rate":"+18%","vol":"+14%","pf":1.156,"text":"Thirteen years, not one no!","display":["13","years","not","one","no"]},
    {"id":"s09a","start":23.15,"maxEnd":24.10,"maxPause":0.12,"voice":"en-US-BrianNeural","pitch":"+18Hz","rate":"+20%","vol":"+4%","pf":1.08,"text":"Can I copy your homework?","display":["Can","I","copy","your","homework?"]},
    {"id":"s09b","start":24.18,"maxEnd":24.66,"maxPause":0.12,"voice":"en-US-GuyNeural","pitch":"+30%","rate":"+18%","vol":"+16%","pf":1.156,"text":"Yes!","display":["Yes!"]},
    {"id":"s09c","start":24.75,"maxEnd":25.60,"maxPause":0.12,"voice":"en-US-AndrewNeural","pitch":"+24Hz","rate":"+20%","vol":"+4%","pf":1.06,"text":"Can I have your fries?","display":["Can","I","have","your","fries?"]},
    {"id":"s09d","start":25.66,"maxEnd":26.15,"maxPause":0.12,"voice":"en-US-GuyNeural","pitch":"+30%","rate":"+18%","vol":"+16%","pf":1.156,"text":"Yes!","display":["Yes!"]},
    {"id":"s10a","start":26.25,"maxEnd":27.62,"maxPause":0.12,"voice":"en-US-ChristopherNeural","pitch":"+12%","rate":"+14%","vol":"+8%","pf":1.05,"text":"Can you clean the old factory?","display":["Can","you","clean","the","old","factory?"]},
    {"id":"s10b","start":27.78,"maxEnd":28.68,"maxPause":0.12,"voice":"en-US-GuyNeural","pitch":"+30%","rate":"+16%","vol":"+0%","pf":1.156,"text":"the mayor said.","display":["the","mayor","said"]},
    {"id":"s11a","start":29.00,"maxEnd":29.55,"maxPause":0.12,"voice":"en-US-GuyNeural","pitch":"+30%","rate":"+16%","vol":"+18%","pf":1.156,"text":"Yes!","display":["Yes!"]},
    {"id":"s11b","start":29.65,"maxEnd":30.40,"maxPause":0.12,"voice":"en-US-GuyNeural","pitch":"+30%","rate":"+16%","vol":"+2%","pf":1.156,"text":"I said.","display":["I","said"]},
    {"id":"s12","start":30.72,"maxEnd":33.30,"maxPause":0.12,"voice":"en-US-GuyNeural","pitch":"+30%","rate":"+18%","vol":"+12%","pf":1.156,"text":"Then one day, I got the keys to the old factory!","display":["Then","one","day","I","got","the","keys","to","the","old","factory"]},
    {"id":"s13","start":33.45,"maxEnd":35.55,"maxPause":0.12,"voice":"en-US-GuyNeural","pitch":"+30%","rate":"+22%","vol":"+14%","pf":1.156,"text":"And inside, I found a neck-shrinking machine!","display":["And","inside","I","found","a","neck","shrinking","machine"]},
    {"id":"s14","start":35.65,"maxEnd":37.18,"maxPause":0.12,"voice":"en-US-GuyNeural","pitch":"+30%","rate":"+20%","vol":"+10%","pf":1.156,"text":"One shrink, back to normal?","display":["One","shrink","back","to","normal"]},
    {"id":"s15","start":37.38,"maxEnd":38.60,"maxPause":0.12,"voice":"en-US-GuyNeural","pitch":"+30%","rate":"+16%","vol":"+18%","pf":1.156,"text":"A thousand dollars!","display":["$1,000"]},
    {"id":"s16","start":38.78,"maxEnd":40.88,"maxPause":0.12,"voice":"en-US-GuyNeural","pitch":"+30%","rate":"+24%","vol":"+14%","pf":1.156,"text":"Ten minutes later, thousands were lined up outside!","display":["10","minutes","later","thousands","were","lined","up","outside"]},
    {"id":"s17","start":40.96,"maxEnd":41.90,"maxPause":0.12,"voice":"en-US-GuyNeural","pitch":"+30%","rate":"+18%","vol":"+16%","pf":1.156,"text":"Even the mayor!","display":["Even","the","mayor"]},
    {"id":"s18","start":41.98,"maxEnd":43.55,"maxPause":0.12,"voice":"en-US-GuyNeural","pitch":"+30%","rate":"+22%","vol":"+14%","pf":1.156,"text":"The line went around the block twice!","display":["The","line","went","around","the","block","twice"]},
    {"id":"s19","start":43.65,"maxEnd":46.15,"maxPause":0.14,"voice":"en-US-GuyNeural","pitch":"+30%","rate":"+18%","vol":"+18%","pf":1.156,"text":"I made millions! Richest kid in the world!","display":["I","made","millions","Richest","kid","in","the","world"]},
    {"id":"s20","start":46.28,"maxEnd":47.82,"maxPause":0.12,"voice":"en-US-GuyNeural","pitch":"+30%","rate":"+22%","vol":"+14%","pf":1.156,"text":"I bought a mansion, six cars,","display":["I","bought","a","mansion","six","cars"]},
    {"id":"s21","start":47.92,"maxEnd":48.88,"maxPause":0.12,"voice":"en-US-GuyNeural","pitch":"+30%","rate":"+20%","vol":"+14%","pf":1.156,"text":"a helicopter,","display":["a","helicopter"]},
    {"id":"s22","start":49.00,"maxEnd":50.45,"maxPause":0.12,"voice":"en-US-GuyNeural","pitch":"+30%","rate":"+18%","vol":"+18%","pf":1.156,"text":"a private island!","display":["a","private","island"]},
    {"id":"s23","start":50.75,"maxEnd":54.05,"maxPause":0.16,"voice":"en-US-GuyNeural","pitch":"+30%","rate":"+16%","vol":"+4%","pf":1.156,"text":"Then my old bully showed up. Six years of taking my lunch money.","display":["Then","my","old","bully","showed","up","Six","years","of","taking","my","lunch","money"]},
    {"id":"s24a","start":54.30,"maxEnd":55.55,"maxPause":0.12,"voice":"en-US-SteffanNeural","pitch":"+14%","rate":"+14%","vol":"+10%","pf":1.06,"text":"Can I have all your money?","display":["Can","I","have","all","your","money?"]},
    {"id":"s24b","start":55.70,"maxEnd":56.35,"maxPause":0.12,"voice":"en-US-GuyNeural","pitch":"+30%","rate":"+16%","vol":"+0%","pf":1.156,"text":"he said.","display":["he","said"]},
    {"id":"s25a","start":56.70,"maxEnd":58.52,"maxPause":0.10,"voice":"en-US-GuyNeural","pitch":"+30%","rate":"+22%","vol":"+8%","pf":1.156,"text":"And for the first time in my life, I said","display":["And","for","the","first","time","in","my","life","I","said"]},
    {"id":"s25c","start":58.98,"maxEnd":59.58,"maxPause":0.12,"voice":"en-US-GuyNeural","pitch":"+30%","rate":"+0%","vol":"+22%","pf":1.156,"text":"No!!","display":["NO!"]},
    {"id":"s26","start":59.68,"maxEnd":61.10,"maxPause":0.12,"voice":"en-US-GuyNeural","pitch":"+30%","rate":"+18%","vol":"+18%","pf":1.156,"text":"I've never been happier!","display":["I've","never","been","happier!"]},
]

def main():
    out_dir = "/mnt/c/03_Projects/youtube/tests/test1/audio/segs_neural"
    os.makedirs(out_dir, exist_ok=True)
    manifest = []
    for seg in SEGMENTS:
        mp3_path = os.path.join(out_dir, f"{seg['id']}.mp3")
        cues = synth_neural(seg["text"], mp3_path, seg["voice"], seg["rate"], seg["pitch"], seg.get("vol", "+0%"))
        manifest.append({
            "id": seg["id"],
            "start": seg["start"],
            "maxEnd": seg["maxEnd"],
            "maxPause": seg.get("maxPause", 0.14),
            "pf": seg.get("pf", 1.0),
            "mp3": mp3_path,
            "text": seg["text"],
            "display": seg["display"],
            "cues": cues,
        })
        print(f"Synthesized {seg['id']} ({seg['voice']}): {len(cues)} cues", flush=True)
    with open("/mnt/c/03_Projects/youtube/tests/test1/audio/manifest.json", "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)
    print(f"Done: {len(manifest)} neural segments.")

if __name__ == "__main__":
    main()
