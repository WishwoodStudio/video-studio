#!/usr/bin/env python3
"""Synthesise the studio's own short sound effects (no samples, so no licence questions).

Usage: python3 tools/make_sfx.py  -> sfx/{whoosh,swish,pop,click,thud,tick}.wav (48 kHz mono)
"""
from pathlib import Path
import wave

import numpy as np

SR = 48000
OUT = Path(__file__).resolve().parent.parent / "sfx"
rng = np.random.default_rng(7)


def env(n, a, d):  # attack / decay in samples, smooth
    t = np.arange(n)
    up = np.clip(t / max(a, 1), 0, 1)
    down = np.clip((n - t) / max(d, 1), 0, 1)
    return (np.sin(up * np.pi / 2) ** 2) * (np.sin(down * np.pi / 2) ** 2)


def sweep_noise(dur, f0, f1, q=0.6):
    """Noise through a band-pass whose centre glides f0 -> f1 (STFT-free: one-pole pair per sample block)."""
    n = int(dur * SR)
    x = rng.standard_normal(n)
    out = np.zeros(n)
    lp = hp = 0.0
    fc = np.geomspace(f0, f1, n)
    for i in range(n):
        a = 1 - np.exp(-2 * np.pi * fc[i] / SR)
        b = 1 - np.exp(-2 * np.pi * fc[i] * q / SR)
        lp += a * (x[i] - lp)
        hp += b * (lp - hp)
        out[i] = lp - hp
    return out / (np.abs(out).max() + 1e-9)


def tone(dur, f0, f1, decay):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = np.geomspace(f0, f1, n)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t / decay)


def save(name, x, gain=0.8):
    x = x / (np.abs(x).max() + 1e-9) * gain
    pcm = (x * 32767).astype(np.int16)
    OUT.mkdir(exist_ok=True)
    with wave.open(str(OUT / f"{name}.wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())


n = int(0.9 * SR); save("whoosh", sweep_noise(0.9, 250, 2600) * env(n, int(0.55 * SR), int(0.35 * SR)), 0.7)
n = int(0.45 * SR); save("swish", sweep_noise(0.45, 1800, 6000, 0.5) * env(n, int(0.12 * SR), int(0.3 * SR)), 0.55)
pop = tone(0.16, 900, 380, 0.035); pop[:int(0.002 * SR)] *= np.linspace(0, 1, int(0.002 * SR)); save("pop", pop, 0.75)
click = tone(0.05, 2500, 1800, 0.006); save("click", click, 0.5)
thud = tone(0.6, 110, 45, 0.16) + 0.25 * sweep_noise(0.6, 300, 120) * np.exp(-np.arange(int(0.6 * SR)) / SR / 0.05)
save("thud", thud, 0.9)
tick = np.concatenate([tone(0.03, 3200, 3000, 0.004), np.zeros(int(0.05 * SR))]); save("tick", tick, 0.35)
print("wrote", sorted(p.name for p in OUT.glob("*.wav")))
