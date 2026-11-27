#!/usr/bin/env python3
"""Genera los sonidos ambientales de Luna (bucles WAV sintéticos y sin derechos).

Todo se construye de forma circular (filtrado por FFT y modulaciones con ciclos
enteros), así que cada archivo hace bucle sin cortes audibles.

Uso:  python3 tools/generate_sounds.py
"""
import os
import wave

import numpy as np

SR = 22050
SECONDS = 12
N = SR * SECONDS
rng = np.random.default_rng(7)
OUT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'sounds')


def band_noise(lo, hi, slope=0.0):
    """Ruido blanco filtrado en banda [lo, hi] Hz; slope>0 lo hace más grave (1 = rosa, 2 = marrón)."""
    spec = np.fft.rfft(rng.standard_normal(N))
    f = np.fft.rfftfreq(N, 1 / SR)
    mask = ((f >= lo) & (f <= hi)).astype(float)
    # bordes suaves
    mask = np.convolve(mask, np.hanning(41) / np.hanning(41).sum(), mode='same')
    tilt = 1.0 / np.maximum(f, 20) ** (slope / 2)
    x = np.fft.irfft(spec * mask * tilt, n=N)
    return x / (np.max(np.abs(x)) + 1e-9)


def t_axis():
    return np.arange(N) / SR


def slow_mod(cycles_list, depth, phases=None):
    """Modulación periódica (ciclos enteros en SECONDS) con valores entre 1-depth y 1."""
    t = t_axis()
    m = np.zeros(N)
    for i, c in enumerate(cycles_list):
        ph = phases[i] if phases else rng.uniform(0, 2 * np.pi)
        m += np.sin(2 * np.pi * c * t / SECONDS + ph)
    m /= len(cycles_list)
    m = (m - m.min()) / (m.max() - m.min())
    return 1 - depth + depth * m


def circular_add(base, event, pos):
    end = pos + len(event)
    if end <= N:
        base[pos:end] += event
    else:
        k = N - pos
        base[pos:] += event[:k]
        base[: end - N] += event[k:]


def events(count, length_s, gen):
    out = np.zeros(N)
    for _ in range(count):
        circular_add(out, gen(int(length_s * SR)), int(rng.integers(0, N)))
    return out


def drop(n):
    t = np.arange(n) / SR
    f = rng.uniform(700, 1900)
    env = np.exp(-t * rng.uniform(25, 55))
    return np.sin(2 * np.pi * (f + 400 * np.exp(-t * 60)) * t) * env * rng.uniform(0.3, 1)


def crackle(n):
    t = np.arange(n) / SR
    return rng.standard_normal(n) * np.exp(-t * rng.uniform(90, 200)) * rng.uniform(0.2, 1)


def norm(x, peak=0.8):
    return x / (np.max(np.abs(x)) + 1e-9) * peak


def make():
    s = {}
    s['rain'] = norm(band_noise(1500, 9000, 0.5) * 0.8 + events(260, 0.03, crackle) * 0.35)
    rumble = band_noise(20, 140, 2) * slow_mod([1, 3], 0.7)
    s['storm'] = norm(
        band_noise(1200, 8000, 0.5) * 0.6 + rumble * 1.6 + events(300, 0.03, crackle) * 0.3, 0.85
    )
    s['snow'] = norm(band_noise(150, 1100, 1.0) * slow_mod([2, 3], 0.35) * 0.6, 0.45)
    s['leaves'] = norm(
        band_noise(1800, 6500, 0) * slow_mod([3, 5, 7], 0.8) * 0.5 + events(90, 0.05, crackle) * 0.5,
        0.6,
    )
    s['drops'] = norm(events(24, 0.5, drop) + band_noise(200, 900, 1) * 0.03, 0.7)
    s['wind'] = norm(band_noise(120, 1000, 1.2) * slow_mod([1, 2, 5], 0.8), 0.7)
    wave_env = slow_mod([2], 0.85, [0.0]) ** 1.5
    s['sea'] = norm(band_noise(40, 1400, 1.3) * wave_env + band_noise(1500, 5000) * wave_env * 0.12, 0.75)
    s['waterfall'] = norm(band_noise(300, 9500, 0.3) * slow_mod([7, 11], 0.12), 0.7)
    s['river'] = norm(
        band_noise(350, 3200, 0.6) * slow_mod([4, 9, 13], 0.3) + events(70, 0.4, drop) * 0.06, 0.65
    )
    return s


def main():
    os.makedirs(OUT, exist_ok=True)
    for name, data in make().items():
        pcm = (np.clip(data, -1, 1) * 32767).astype('<i2')
        path = os.path.join(OUT, f'{name}.wav')
        with wave.open(path, 'wb') as w:
            w.setnchannels(1)
            w.setsampwidth(2)
            w.setframerate(SR)
            w.writeframes(pcm.tobytes())
        print(path, round(os.path.getsize(path) / 1024), 'KB')


if __name__ == '__main__':
    main()
