"""Đọc lời thoại bằng bộ đọc VieNeu có sẵn trên máy, với cách phát âm chỉ định cho từng tên riêng.

Chạy (từ thư mục gốc của dự án), không sửa gì trong ứng dụng VieNeu:
  <Text-to-speed>/.venv/Scripts/python.exe jobs/<slug>/audio/make-voice.py [--only SC001,SC002] [--part 0/2]
Mỗi câu đọc 3 lần; lần đọc lệch hẳn hai lần kia bị loại, rồi giữ lần có ngữ điệu rõ nhất.
"""
import json, sys, hashlib, itertools
from pathlib import Path
import numpy as np, soundfile as sf, librosa

JOB = Path(__file__).resolve().parent.parent
VOICE = "Thiện Minh"
TAKES = 3
# Âm chỉ định (ký hiệu của bộ đọc). Không có bảng này, bộ đọc áp quy tắc tiếng Anh cho mọi tên.
SAY = {
    "Roberto": "ɹobˈɛɹtoʊ",      # Rô-béc-tô
    "Carlos": "kˈɑːɹloʊs",       # Các-lốt, âm s cuối
    "Barthez": "bɑːɹtˈɛz",       # Bác-tét, âm z cuối (tiếng Pháp)
    "Zidane": "zidˈɑːn",         # Zi-đan
    "Lyon": "lˈi ˈɔŋ",           # Li-ông
    "Brazil": "bɹəzˈɪl",
    "Magnus": "mˈæɡnəs",
    "La Poste": "lˈaː pˈɔst",    # La Pốt-x (tiếng Pháp)
    "niu-tơn": "nˈiw t̪ˈəːn",
}
OUT = JOB / "audio" / "scenes"; TMP = JOB / "audio" / "takes"
OUT.mkdir(exist_ok=True); TMP.mkdir(exist_ok=True)

def arg(k):
    return sys.argv[sys.argv.index(k) + 1] if k in sys.argv else None

def feats(y, sr):
    y = librosa.resample(y, orig_sr=sr, target_sr=16000)
    m = librosa.feature.mfcc(y=y, sr=16000, n_mfcc=13, hop_length=320)[1:]
    f0 = librosa.yin(y, fmin=65, fmax=350, sr=16000, frame_length=1024, hop_length=320)
    rms = librosa.feature.rms(y=y, frame_length=1024, hop_length=320)[0][: len(f0)]
    v = f0[: len(rms)][rms > 0.25 * rms.max()]
    st = 12 * np.log2(v / np.median(v)); st = st[np.abs(st) < 9]
    return m, float(st.std()) if len(st) else 0.0

def dist(a, b):
    D, wp = librosa.sequence.dtw(a, b); return D[-1, -1] / len(wp)

def main():
    from vieneu import Vieneu
    part = arg("--part"); i, n = map(int, part.split("/")) if part else (0, 1)
    only = set(arg("--only").split(",")) if arg("--only") else None
    scenes = json.loads((JOB / "storyboard/video.json").read_text("utf8"))["scenes"]
    todo = [s for k, s in enumerate(scenes) if (s["id"] in only if only else k % n == i)]
    tts = Vieneu(mode="v3turbo", precision="fp32", threads=4 if n == 1 else 3)
    voice = tts.get_preset_voice(VOICE); sr = tts.sample_rate
    for s in todo:
        key = hashlib.sha1((s["narration"] + VOICE + json.dumps(SAY)).encode()).hexdigest()[:10]
        meta = OUT / f"{s['id']}.json"
        if not only and meta.exists() and json.loads(meta.read_text("utf8"))["key"] == key: continue
        takes = []
        for t in range(TAKES):
            y = np.asarray(tts.infer(text=s["narration"], voice=voice, temperature=0.85, phoneme_dict=SAY), dtype=np.float32)
            y, _ = librosa.effects.trim(y, top_db=38, frame_length=2048, hop_length=256)
            sf.write(TMP / f"{s['id']}-{t}.wav", y, sr); m, exp = feats(y, sr); takes.append((y, m, exp))
        d = np.zeros((TAKES, TAKES))
        for a, b in itertools.combinations(range(TAKES), 2): d[a, b] = d[b, a] = dist(takes[a][1], takes[b][1])
        near = np.array([np.sort(d[a])[1] for a in range(TAKES)]); med = np.median([len(t[0]) for t in takes])
        ok = [a for a in range(TAKES) if near[a] <= near.min() * 1.12 and abs(len(takes[a][0]) / med - 1) < 0.15] or [int(near.argmin())]
        best = max(ok, key=lambda a: takes[a][2])
        sf.write(OUT / f"{s['id']}.wav", takes[best][0], sr)
        info = dict(key=key, sec=round(len(takes[best][0]) / sr, 2), take=best, near=[round(float(x), 1) for x in near], lens=[round(len(t[0]) / sr, 2) for t in takes], expr=[round(t[2], 2) for t in takes])
        meta.write_text(json.dumps(info), "utf8"); print(s["id"], info, flush=True)

main()
