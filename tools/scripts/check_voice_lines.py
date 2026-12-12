"""Transcribe each cached reel line with Whisper and print it next to the script, to catch mispronounced words.

    tools/tts_venv/bin/python -I tools/scripts/check_voice_lines.py videos/<NN>/script.json
"""
import glob, json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.environ.setdefault("HF_HOME", os.path.join(ROOT, "tools", "models", "hf_cache"))
os.environ.setdefault("HF_HUB_CACHE", os.path.join(os.environ["HF_HOME"], "hub"))
os.environ.setdefault("HF_HUB_OFFLINE", "1")
import soundfile as sf  # noqa: E402
import numpy as np  # noqa: E402
from transformers import pipeline  # noqa: E402

cfg = json.load(open(sys.argv[1], encoding="utf-8"))
vdir = os.path.dirname(os.path.abspath(sys.argv[1]))
asr = pipeline("automatic-speech-recognition", model="openai/whisper-large-v3-turbo", device="mps", torch_dtype=__import__("torch").float16)
for ln in cfg["lines"]:
    files = sorted(glob.glob(os.path.join(vdir, "audio", "cache", f"{ln['id']}_*.wav")), key=os.path.getmtime)
    if not files:
        continue
    a, sr = sf.read(files[-1], dtype="float32")
    if sr != 16000:
        a = np.interp(np.linspace(0, len(a), int(len(a) * 16000 / sr), endpoint=False), np.arange(len(a)), a).astype(np.float32)
    txt = asr({"raw": a, "sampling_rate": 16000}, generate_kwargs={"language": "hi", "task": "transcribe", "max_new_tokens": 120})["text"]
    print(f"[{ln['id']}] {len(a) / 16000:.2f}s\n  script: {ln['say']}\n  heard : {txt.strip()}\n", flush=True)
