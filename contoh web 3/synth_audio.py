#!/usr/bin/env python3
"""
Procedural 48kHz Stereo Motion-Graphics Soundtrack Synthesizer
100% code-synthesized audio (zero external samples) for:
  "AYO KULIAH INFORMATIKA DI UNIVERSITAS INSAN MAHARDIKA"
Duration: exactly 15.000 seconds (720,000 samples @ 48,000 Hz)
Tempo: 120 BPM (1 beat = 0.500s = 15 frames @ 30fps)
Key: D minor / D Dorian -> D add9 resolution
"""

import os
import wave
import numpy as np
from scipy import signal

SR = 48000
DURATION = 15.0
N_SAMPLES = int(SR * DURATION)

rng = np.random.default_rng(20261201)


def midi_to_hz(m):
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))


def make_stereo(mono, pan=0.0):
    """Equal-power panning (-1 = left, +1 = right)."""
    angle = (pan + 1.0) * 0.25 * np.pi
    return np.stack([mono * np.cos(angle), mono * np.sin(angle)], axis=-1)


def add_at(buf, sound, t_sec, gain=1.0):
    """Mix a stereo (or mono) array into stereo master buffer at t_sec."""
    start = int(round(t_sec * SR))
    if start >= len(buf):
        return
    if sound.ndim == 1:
        sound = make_stereo(sound, 0.0)
    end = start + len(sound)
    s_start = 0
    if start < 0:
        s_start = -start
        start = 0
    if end > len(buf):
        sound = sound[: len(buf) - start + s_start]
        end = len(buf)
    if s_start < len(sound) and start < end:
        buf[start:end] += sound[s_start : s_start + (end - start)] * gain


def lp_filter(x, cutoff_hz, order=2):
    nyq = SR * 0.5
    wn = np.clip(cutoff_hz / nyq, 1e-4, 0.99)
    sos = signal.butter(order, wn, btype="low", output="sos")
    if x.ndim == 1:
        return signal.sosfilt(sos, x)
    return np.stack([signal.sosfilt(sos, x[:, 0]), signal.sosfilt(sos, x[:, 1])], axis=-1)


def hp_filter(x, cutoff_hz, order=2):
    nyq = SR * 0.5
    wn = np.clip(cutoff_hz / nyq, 1e-4, 0.99)
    sos = signal.butter(order, wn, btype="high", output="sos")
    if x.ndim == 1:
        return signal.sosfilt(sos, x)
    return np.stack([signal.sosfilt(sos, x[:, 0]), signal.sosfilt(sos, x[:, 1])], axis=-1)


def bp_filter(x, low_hz, high_hz, order=2):
    nyq = SR * 0.5
    lo = np.clip(low_hz / nyq, 1e-4, 0.98)
    hi = np.clip(high_hz / nyq, lo + 1e-4, 0.99)
    sos = signal.butter(order, [lo, hi], btype="band", output="sos")
    if x.ndim == 1:
        return signal.sosfilt(sos, x)
    return np.stack([signal.sosfilt(sos, x[:, 0]), signal.sosfilt(sos, x[:, 1])], axis=-1)


def bandlimited_saw(phase, harmonics=12):
    """Warm band-limited sawtooth via additive harmonics (no harsh aliasing)."""
    out = np.zeros_like(phase)
    for k in range(1, harmonics + 1):
        out += ((-1.0) ** (k + 1)) * np.sin(k * phase) / k
    return out * (2.0 / np.pi)


# ==================== PERCUSSION & FOLEY SYNTHS ====================

def synth_kick(dur=0.42, f_start=175.0, f_end=46.0, punch=1.0):
    n = int(SR * dur)
    t = np.arange(n) / SR
    freq = f_end + (f_start - f_end) * np.exp(-t * 42.0)
    phase = 2.0 * np.pi * np.cumsum(freq) / SR
    body = np.sin(phase) * np.exp(-t * 8.5)
    # Tight attack click
    click = np.sin(2.0 * np.pi * 1900.0 * t) * np.exp(-t * 280.0) * 0.35 * punch
    click += lp_filter(rng.standard_normal(n), 3800) * np.exp(-t * 220.0) * 0.25 * punch
    sub = np.sin(2.0 * np.pi * f_end * t) * np.exp(-t * 5.2) * 0.45
    out = np.tanh((body * 1.15 + sub + click) * 1.35)
    # Soft fade-out
    out *= np.minimum(1.0, (dur - t) / 0.015)
    return make_stereo(out, 0.0)


def synth_sub_drop(dur=1.4, f_start=88.0, f_end=36.71):
    """Deep cinematic D1 (36.71 Hz) sub-bass impact drop."""
    n = int(SR * dur)
    t = np.arange(n) / SR
    freq = f_end + (f_start - f_end) * np.exp(-t * 10.0)
    phase = 2.0 * np.pi * np.cumsum(freq) / SR
    s1 = np.sin(phase)
    s2 = np.sin(2.0 * np.pi * np.cumsum(freq * 2.0) / SR) * 0.22 * np.exp(-t * 3.0)
    env = (1.0 - np.exp(-t * 320.0)) * np.exp(-t * 1.9)
    out = np.tanh((s1 + s2) * 1.25) * env
    out *= np.minimum(1.0, (dur - t) / 0.04)
    return make_stereo(out, 0.0)


def synth_snare_clap(dur=0.28, bright=1.0):
    n = int(SR * dur)
    t = np.arange(n) / SR
    # Multi-tap clap burst
    noise = rng.standard_normal(n)
    clap_env = (
        np.exp(-t * 110.0)
        + 0.85 * np.exp(-np.maximum(0.0, t - 0.011) * 95.0) * (t >= 0.011)
        + 0.75 * np.exp(-np.maximum(0.0, t - 0.022) * 32.0) * (t >= 0.022)
    )
    n_l = bp_filter(rng.standard_normal(n), 900, 6500 * bright) * clap_env
    n_r = bp_filter(rng.standard_normal(n), 950, 6800 * bright) * clap_env
    # Snare body
    f = 230.0 * np.exp(-t * 25.0) + 145.0
    body = np.sin(2.0 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 28.0) * 0.55
    stereo = np.stack([n_l * 0.52 + body, n_r * 0.52 + body], axis=-1)
    return np.tanh(stereo * 1.2)


def synth_hihat(dur=0.07, open_hat=False, pan=0.0):
    n = int(SR * dur)
    t = np.arange(n) / SR
    # Metallic FM cluster + crisp high-passed noise
    ratios = [1.0, 1.342, 1.231, 1.653, 1.952, 2.152]
    metal = np.zeros(n)
    for r in ratios:
        metal += np.sin(2.0 * np.pi * (3100.0 * r) * t)
    metal = hp_filter(metal / len(ratios), 6500)
    air = hp_filter(rng.standard_normal(n), 7500)
    decay = 16.0 if open_hat else 68.0
    env = (1.0 - np.exp(-t * 1800.0)) * np.exp(-t * decay)
    out = (metal * 0.4 + air * 0.7) * env
    return make_stereo(out, pan)


def synth_click(freq=3400.0, dur=0.022, pan=0.0):
    """Precision UI / mechanical relay tick."""
    n = int(SR * dur)
    t = np.arange(n) / SR
    tone = np.sin(2.0 * np.pi * freq * t) + 0.5 * np.sin(2.0 * np.pi * freq * 2.31 * t)
    imp = hp_filter(rng.standard_normal(n), 2000) * 0.45
    env = np.exp(-t * 240.0)
    return make_stereo((tone * 0.65 + imp) * env, pan)


def synth_shutter(dur=0.14):
    """Crisp mechanical camera/aperture shutter snap."""
    n = int(SR * dur)
    t = np.arange(n) / SR
    out = np.zeros((n, 2))
    # Dual mechanical impulse (blade open + latch)
    c1 = synth_click(2600, 0.025, -0.25)
    c2 = synth_click(4200, 0.030, 0.25)
    c3 = make_stereo(bp_filter(rng.standard_normal(int(SR * 0.06)), 400, 3200) * np.exp(-np.arange(int(SR * 0.06)) / SR * 55.0), 0.0)
    add_at(out, c1, 0.0, 1.0)
    add_at(out, c2, 0.018, 0.85)
    add_at(out, c3, 0.004, 0.65)
    return out


def synth_whoosh(dur=0.45, f0=220.0, f1=4800.0, pan_start=-0.7, pan_end=0.7, power=1.8):
    """Kinematic stereo-panned resonant filter-sweep whoosh."""
    n = int(SR * dur)
    t = np.arange(n) / SR
    u = t / dur
    noise_l = rng.standard_normal(n)
    noise_r = rng.standard_normal(n)
    # Time-varying resonant sweep via overlapping frequency bands (smooth & artifact-free)
    freqs = f0 * ((f1 / f0) ** (u ** power))
    # Phase-modulated tonal air + sweeping sine harmonic bed
    tonal = np.sin(2.0 * np.pi * np.cumsum(freqs * 0.35) / SR) * 0.14
    # Multi-band dynamic crossfade over 8 log-spaced bandpass channels
    bands = np.geomspace(min(f0, f1) * 0.8, max(f0, f1) * 1.1, 8)
    out_l = np.zeros(n)
    out_r = np.zeros(n)
    log_f = np.log(freqs)
    for b in bands:
        bw = 0.42
        w = np.exp(-0.5 * ((log_f - np.log(b)) / bw) ** 2)
        out_l += bp_filter(noise_l, b * 0.72, b * 1.38, order=2) * w
        out_r += bp_filter(noise_r, b * 0.72, b * 1.38, order=2) * w
    # Smooth bell envelope peaking at 78%
    env = np.sin(np.pi * (u ** 0.75)) ** 1.3
    pan = pan_start + (pan_end - pan_start) * u
    angle = (pan + 1.0) * 0.25 * np.pi
    L = (out_l * 0.45 + tonal) * env * np.cos(angle)
    R = (out_r * 0.45 + tonal) * env * np.sin(angle)
    return np.stack([L, R], axis=-1)


def synth_clamp_slam(dur=0.35):
    """Pneumatic metallic bracket clamp."""
    n = int(SR * dur)
    t = np.arange(n) / SR
    # Metallic modal resonance
    modes = [180, 412, 760, 1290, 2140]
    metal = np.zeros(n)
    for i, f in enumerate(modes):
        metal += np.sin(2.0 * np.pi * f * t) * np.exp(-t * (14.0 + i * 9.0)) * (0.45 / (i + 1))
    thump = np.sin(2.0 * np.pi * np.cumsum(130 * np.exp(-t * 32) + 52) / SR) * np.exp(-t * 14.0) * 0.8
    burst = bp_filter(rng.standard_normal(n), 1200, 7000) * np.exp(-t * 48.0) * 0.4
    return make_stereo(np.tanh((metal + thump + burst) * 1.3), 0.0)


# ==================== MELODIC & HARMONIC SYNTHS ====================

def synth_fm_pluck(midi_note, dur=0.45, mod_index=3.2, pan=0.0, brightness=1.0):
    """Modern motion-design FM glass marimba/bell pluck."""
    n = int(SR * dur)
    t = np.arange(n) / SR
    fc = midi_to_hz(midi_note)
    fm = fc * 2.0
    idx = mod_index * brightness * np.exp(-t * 14.0) + 0.15
    mod = idx * np.sin(2.0 * np.pi * fm * t)
    car = np.sin(2.0 * np.pi * fc * t + mod)
    # Add delicate crystalline 3rd harmonic sparkle
    sparkle = np.sin(2.0 * np.pi * fc * 3.0 * t) * np.exp(-t * 22.0) * 0.16 * brightness
    env = (1.0 - np.exp(-t * 600.0)) * np.exp(-t * (5.5 / max(dur, 0.25)))
    env *= np.minimum(1.0, (dur - t) / 0.02)
    return make_stereo((car * 0.85 + sparkle) * env, pan)


def synth_supersaw_chord(midi_notes, dur=2.0, attack=0.04, release=0.4, cutoff_start=950, cutoff_peak=5800, cutoff_end=2600, stereo_spread=0.85, sustain_weight=0.65):
    """Lush detuned 5-voice-per-note supersaw + warm pad layer with rich sustain."""
    n = int(SR * dur)
    t = np.arange(n) / SR
    L = np.zeros(n)
    R = np.zeros(n)
    detunes = [-0.14, -0.06, 0.0, 0.06, 0.14]  # semitones
    pans = [-0.9, -0.45, 0.0, 0.45, 0.9]
    for note in midi_notes:
        for d, p in zip(detunes, pans):
            hz = midi_to_hz(note + d)
            ph0 = rng.uniform(0, 2 * np.pi)
            phase = 2.0 * np.pi * hz * t + ph0
            max_h = max(3, min(11, int((SR * 0.35) / hz)))
            sig = bandlimited_saw(phase, harmonics=max_h)
            angle = (p * stereo_spread + 1.0) * 0.25 * np.pi
            L += sig * np.cos(angle)
            R += sig * np.sin(angle)
    norm = 1.0 / (len(midi_notes) * len(detunes) * 0.36)
    L *= norm
    R *= norm

    warm = lp_filter(np.stack([L, R], axis=-1), cutoff_start, order=2)
    bright = lp_filter(np.stack([L, R], axis=-1), cutoff_peak, order=2)
    mid = lp_filter(np.stack([L, R], axis=-1), cutoff_end, order=2)

    u = t / dur
    bright_env = (0.35 + 0.65 * np.exp(-((u - 0.18) / 0.34) ** 2)) * (1.0 - np.exp(-t / max(attack, 0.008)))
    mix = warm * 0.35 + mid * sustain_weight + bright * (bright_env[:, None] * 0.68)

    amp = np.minimum(1.0, t / max(attack, 0.005))
    rel_mask = np.minimum(1.0, np.maximum(0.0, (dur - t) / max(release, 0.02)))
    amp *= rel_mask ** 1.25
    return mix * amp[:, None]


def synth_bass_note(midi_note, dur=0.48, cutoff=560.0, decay=1.35):
    """Tight modern punchy analog bass with configurable sustain."""
    n = int(SR * dur)
    t = np.arange(n) / SR
    hz = midi_to_hz(midi_note)
    phase = 2.0 * np.pi * hz * t
    saw = bandlimited_saw(phase, harmonics=10)
    sub = np.sin(phase)
    sig = lp_filter(saw * 0.68 + sub * 0.78, cutoff, order=3)
    env = (1.0 - np.exp(-t * 320.0)) * (0.42 + 0.58 * np.exp(-t * decay))
    env *= np.minimum(1.0, (dur - t) / 0.025)
    return make_stereo(np.tanh(sig * 1.45) * env, 0.0)


def synth_portal_riser(dur=0.72):
    """Hyperspace harmonic riser + spinning stereo air for Act 3 -> Act 4 portal dive."""
    n = int(SR * dur)
    t = np.arange(n) / SR
    u = t / dur
    f1 = 146.83 * (8.0 ** (u ** 1.45))
    f2 = 220.00 * (6.0 ** (u ** 1.45))
    f3 = 73.42 * (4.0 ** (u ** 1.25))
    p1 = 2.0 * np.pi * np.cumsum(f1) / SR
    p2 = 2.0 * np.pi * np.cumsum(f2) / SR
    p3 = 2.0 * np.pi * np.cumsum(f3) / SR
    lfo_f = 3.0 + 18.0 * (u ** 2)
    lfo = np.sin(2.0 * np.pi * np.cumsum(lfo_f) / SR)
    pan_l = np.cos((lfo * 0.72 + 1.0) * 0.25 * np.pi)
    pan_r = np.sin((lfo * 0.72 + 1.0) * 0.25 * np.pi)
    rise = 0.25 + 0.95 * (u ** 1.15)
    tone = (bandlimited_saw(p1, 6) * 0.65 + np.sin(p2) * 0.55 + np.sin(p3) * 0.65) * rise
    air = synth_whoosh(dur, f0=320.0, f1=9800.0, pan_start=-0.85, pan_end=0.85, power=1.5)
    L = np.tanh((tone * pan_l * 0.78 + air[:, 0] * 1.35) * 1.15)
    R = np.tanh((tone * pan_r * 0.78 + air[:, 1] * 1.35) * 1.15)
    fade_out = np.minimum(1.0, (dur - t) / 0.014)
    return np.stack([L * fade_out, R * fade_out], axis=-1)


def synth_brassy_hit(midi_notes, dur=0.72):
    """Monumental cinematic brassy FM hit for UNIVERSITAS / INSAN / MAHARDIKA."""
    n = int(SR * dur)
    t = np.arange(n) / SR
    chord = synth_supersaw_chord(
        midi_notes,
        dur=dur,
        attack=0.012,
        release=0.22,
        cutoff_start=900,
        cutoff_peak=6800,
        cutoff_end=2200,
        stereo_spread=0.9,
    )
    # Add cinematic tom/impact punch at front
    kick = synth_kick(dur=min(dur, 0.38), f_start=150, f_end=48, punch=1.15)
    out = chord.copy()
    add_at(out, kick, 0.0, 0.85)
    # High bell harmonic ring
    top = synth_fm_pluck(midi_notes[-1] + 12, dur=dur, mod_index=2.6, pan=0.0, brightness=1.15)
    add_at(out, top, 0.0, 0.28)
    return out


# ==================== EFFECTS: STEREO REVERB & DELAY ====================

def stereo_reverb(x, wet=0.22):
    """Lush algorithmic stereo feedback-comb + allpass reverb."""
    n = len(x)
    # Prime-like delay lengths in samples @ 48kHz
    comb_l = [1687, 1933, 2141, 2473]
    comb_r = [1723, 1979, 2179, 2503]
    gains = [0.74, 0.71, 0.68, 0.65]

    def run_combs(mono, delays):
        acc = np.zeros(n)
        for d, g in zip(delays, gains):
            b = np.zeros(d + 1)
            b[d] = 1.0
            a = np.zeros(d + 1)
            a[0] = 1.0
            a[d] = -g
            acc += signal.lfilter(b, a, mono)
        return acc * 0.28

    rev_l = run_combs(x[:, 0], comb_l)
    rev_r = run_combs(x[:, 1], comb_r)
    rev = np.stack([rev_l, rev_r], axis=-1)
    # Warm high-cut & clean low-cut on reverb tail
    rev = lp_filter(hp_filter(rev, 190.0, order=2), 6200.0, order=2)
    return x * (1.0 - wet * 0.35) + rev * wet


def stereo_pingpong(x, delay_sec=0.1875, feedback=0.28, wet=0.18):
    """Crisp dotted-16th stereo echo for melodic depth."""
    d = int(round(delay_sec * SR))
    out = np.zeros_like(x)
    tap_l = np.zeros(len(x))
    tap_r = np.zeros(len(x))
    src = hp_filter(lp_filter(x, 4500), 320)
    # 4 taps alternating L/R
    for k in range(1, 5):
        off = k * d
        if off >= len(x):
            break
        g = feedback ** k
        if k % 2 == 1:
            tap_l[off:] += src[:-off, 1] * g
            tap_r[off:] += src[:-off, 0] * g * 0.45
        else:
            tap_r[off:] += src[:-off, 0] * g
            tap_l[off:] += src[:-off, 1] * g * 0.45
    out[:, 0] = x[:, 0] + tap_l * wet
    out[:, 1] = x[:, 1] + tap_r * wet
    return out


# ==================== MASTER COMPOSITION ====================

def build_soundtrack():
    drums = np.zeros((N_SAMPLES, 2), dtype=np.float64)
    melodic = np.zeros((N_SAMPLES, 2), dtype=np.float64)
    fx = np.zeros((N_SAMPLES, 2), dtype=np.float64)
    sub = np.zeros((N_SAMPLES, 2), dtype=np.float64)

    # ---------- ACT 0: IGNITION (0.000s - 0.500s) ----------
    add_at(fx, synth_click(2900, 0.025, 0.0), 0.010, 0.70)
    add_at(melodic, synth_fm_pluck(86, dur=0.45, mod_index=2.5, pan=0.18, brightness=1.2), 0.125, 0.36)  # D6 ping
    add_at(fx, synth_whoosh(0.32, f0=260, f1=6200, pan_start=-0.85, pan_end=0.85, power=1.9), 0.19, 0.72)

    # ---------- ACT 1: "AYO" (0.500s - 1.750s) ----------
    add_at(drums, synth_kick(0.42, 185, 46, 1.15), 0.500, 0.95)
    add_at(sub, synth_bass_note(38, 0.48, 480), 0.500, 0.78)  # D2
    add_at(melodic, synth_supersaw_chord([50, 57, 62, 65, 69], dur=0.48, attack=0.008, release=0.18, cutoff_peak=5800), 0.500, 0.42)
    add_at(drums, synth_hihat(0.06, False, -0.35), 0.750, 0.32)
    add_at(fx, synth_click(4600, 0.018, 0.42), 0.875, 0.35)

    add_at(drums, synth_kick(0.40, 175, 46, 1.0), 1.000, 0.90)
    add_at(sub, synth_bass_note(38, 0.46, 520), 1.000, 0.72)
    add_at(melodic, synth_fm_pluck(74, 0.36, 3.0, -0.35, 1.1), 1.000, 0.40)  # D5
    add_at(melodic, synth_fm_pluck(77, 0.32, 3.0, 0.35, 1.1), 1.125, 0.34)   # F5
    add_at(drums, synth_snare_clap(0.24, 1.05), 1.250, 0.72)
    add_at(drums, synth_hihat(0.08, True, 0.3), 1.375, 0.28)

    # Polarity glitch stutter (1.500s - 1.720s)
    for i, t_st in enumerate([1.500, 1.5625, 1.625, 1.6875]):
        add_at(fx, synth_click(2600 + i * 750, 0.022, (-0.5 if i % 2 == 0 else 0.5)), t_st, 0.55)
        add_at(melodic, synth_fm_pluck(69 + i * 2, 0.08, 4.2, (-0.4 if i % 2 == 0 else 0.4), 1.3), t_st, 0.32)

    # ---------- ACT 2: "KULIAH" (1.750s - 3.250s) ----------
    add_at(fx, synth_whoosh(0.32, f0=300, f1=5500, pan_start=0.75, pan_end=-0.75, power=1.6), 1.66, 0.78)
    add_at(drums, synth_kick(0.38, 170, 48, 0.95), 1.750, 0.86)
    add_at(sub, synth_bass_note(41, 0.45, 500), 1.750, 0.66)  # F2

    # Bright Swiss editorial marimba/FM arp (D Dorian)
    kuliah_arp = [
        (1.750, 62, -0.45),
        (1.875, 65, -0.20),
        (2.000, 69, 0.05),
        (2.125, 72, 0.30),
        (2.250, 76, 0.50),
        (2.375, 74, 0.20),
        (2.500, 72, -0.15),
        (2.625, 69, -0.40),
    ]
    for t_n, note, pan in kuliah_arp:
        add_at(melodic, synth_fm_pluck(note, 0.30, 2.8, pan, 1.1), t_n, 0.40)

    add_at(drums, synth_kick(0.38, 170, 46, 1.0), 2.000, 0.88)
    add_at(sub, synth_bass_note(43, 0.45, 560), 2.000, 0.68)  # G2
    add_at(drums, synth_snare_clap(0.24, 1.0), 2.250, 0.70)
    add_at(drums, synth_hihat(0.055, False, -0.3), 2.125, 0.28)
    add_at(drums, synth_hihat(0.055, False, 0.3), 2.375, 0.30)

    add_at(drums, synth_kick(0.38, 175, 46, 1.05), 2.500, 0.90)
    add_at(melodic, synth_supersaw_chord([45, 52, 57, 62, 64], dur=0.55, attack=0.02, release=0.22, cutoff_peak=4400), 2.500, 0.42)  # Asus4
    # Pneumatic clamp slam [ KULIAH ] -> slit compression
    add_at(fx, synth_clamp_slam(0.36), 2.750, 0.88)
    add_at(fx, synth_whoosh(0.42, f0=4200, f1=200, pan_start=0.0, pan_end=0.0, power=1.4), 2.86, 0.72)  # Reverse suction into drop

    # ---------- ACT 3: "INFORMATIKA" (3.250s - 6.500s) ----------
    # Heavy sub drop on 3.250s
    add_at(sub, synth_sub_drop(1.25, 92, 36.71), 3.250, 0.72)
    add_at(drums, synth_kick(0.42, 185, 45, 1.2), 3.250, 0.96)

    # Syllabic stabs: IN - FOR - MA - TI - KA!
    syllables = [
        (3.2500, [50, 57, 62, 69], 62, 38, -0.60),   # IN
        (3.4375, [53, 60, 65, 72], 65, 41, -0.30),   # FOR
        (3.6250, [57, 64, 69, 76], 69, 45, 0.00),    # MA
        (3.8125, [60, 67, 72, 79], 72, 48, 0.30),    # TI
    ]
    for t_s, ch, lead, bass_n, p in syllables:
        add_at(melodic, synth_supersaw_chord(ch, dur=0.22, attack=0.005, release=0.07, cutoff_peak=6800), t_s, 0.56)
        add_at(melodic, synth_fm_pluck(lead + 12, 0.24, 3.6, p, 1.3), t_s, 0.42)
        add_at(sub, synth_bass_note(bass_n, 0.20, 620, decay=2.0), t_s, 0.65)
        add_at(drums, synth_hihat(0.055, False, p), t_s, 0.32)
        add_at(fx, synth_click(3600, 0.018, p), t_s, 0.48)

    # 4.000s: KA -> Full INFORMATIKA locks solid!
    add_at(drums, synth_kick(0.42, 185, 45, 1.2), 4.000, 0.98)
    add_at(drums, synth_snare_clap(0.28, 1.15), 4.000, 0.65)
    add_at(sub, synth_bass_note(38, 0.95, 620), 4.000, 0.75)
    add_at(melodic, synth_supersaw_chord([50, 57, 62, 65, 69, 76], dur=1.05, attack=0.01, release=0.35, cutoff_peak=6200), 4.000, 0.50)

    # 4.500s - 5.750s: 3D Hypercube Morph & Driving Digital Groove
    add_at(drums, synth_kick(0.40, 175, 46, 1.05), 4.500, 0.92)
    add_at(drums, synth_snare_clap(0.25, 1.1), 4.750, 0.68)
    add_at(drums, synth_kick(0.40, 175, 46, 1.05), 5.000, 0.94)
    add_at(drums, synth_snare_clap(0.25, 1.1), 5.250, 0.72)
    add_at(drums, synth_kick(0.40, 180, 46, 1.1), 5.500, 0.94)
    add_at(drums, synth_snare_clap(0.24, 1.15), 5.750, 0.70)

    # Crisp 16th hi-hats from 4.00s to 5.75s
    for idx in range(14):
        th = 4.125 + idx * 0.125
        if th < 5.75:
            add_at(drums, synth_hihat(0.055, (idx % 4 == 2), (-0.4 if idx % 2 == 0 else 0.4)), th, 0.25 + (0.08 if idx % 2 == 0 else 0.0))

    # Rich chord motion under 3D morph: BbMaj9 (4.50s) -> CMaj9 (5.25s)
    add_at(sub, synth_bass_note(34, 0.75, 580), 4.500, 0.76)  # Bb1
    add_at(melodic, synth_supersaw_chord([46, 53, 58, 62, 65, 72], dur=0.80, attack=0.025, release=0.25, cutoff_peak=5800), 4.500, 0.48)
    add_at(sub, synth_bass_note(36, 0.72, 620), 5.250, 0.76)  # C2
    add_at(melodic, synth_supersaw_chord([48, 55, 60, 64, 67, 74], dur=0.75, attack=0.02, release=0.25, cutoff_peak=6400), 5.250, 0.50)

    # Rapid glowing 16th orbital arpeggio (4.50s - 5.75s)
    orb_notes = [62, 65, 69, 74, 77, 74, 69, 65, 64, 67, 72, 76, 79, 76, 72, 67]
    for i, note in enumerate(orb_notes):
        ta = 4.500 + i * 0.078125
        if ta < 5.74:
            pan = np.sin(i * 0.7) * 0.65
            add_at(melodic, synth_fm_pluck(note, 0.24, 2.5, pan, 1.2), ta, 0.30)

    # 5.750s - 6.460s: HYPERSPACE PORTAL DIVE RISER!
    add_at(fx, synth_portal_riser(0.71), 5.750, 0.92)
    # Escalating rapid clicks into portal
    for i in range(6):
        add_at(fx, synth_click(2400 + i * 650, 0.018, (-0.5 if i % 2 else 0.5)), 5.85 + i * 0.095, 0.32 + i * 0.05)

    # ---------- ACT 4: "DI" (6.500s - 7.250s) ----------
    # Clean breathy optical snap!
    add_at(fx, synth_shutter(0.14), 6.500, 0.95)
    add_at(melodic, synth_fm_pluck(81, 0.65, 1.8, -0.25, 1.25), 6.500, 0.44)  # A5 chime
    add_at(melodic, synth_fm_pluck(86, 0.70, 1.6, 0.25, 1.25), 6.512, 0.40)   # D6 crystalline octave
    add_at(sub, synth_bass_note(38, 0.45, 320), 6.500, 0.52)
    # Hydraulic blast-door split whoosh
    add_at(fx, synth_whoosh(0.28, f0=360, f1=4400, pan_start=-0.65, pan_end=0.65, power=1.5), 6.98, 0.72)

    # ---------- ACT 5: "UNIVERSITAS / INSAN / MAHARDIKA" (7.250s - 9.250s) ----------
    # 7.250s: UNIVERSITAS (Dm9)
    add_at(melodic, synth_brassy_hit([50, 57, 62, 65, 69, 76], dur=0.66), 7.250, 0.62)
    add_at(sub, synth_bass_note(38, 0.62, 540), 7.250, 0.72)
    add_at(drums, synth_hihat(0.06, False, 0.35), 7.56, 0.30)

    # 7.900s: INSAN (BbMaj9 — warm luminous gold)
    add_at(melodic, synth_brassy_hit([46, 53, 58, 62, 65, 72], dur=0.66), 7.900, 0.64)
    add_at(sub, synth_bass_note(34, 0.62, 560), 7.900, 0.74)
    add_at(fx, synth_whoosh(0.22, f0=600, f1=5400, pan_start=0.5, pan_end=-0.5, power=1.4), 7.76, 0.46)

    # 8.550s: MAHARDIKA (CMaj9 -> soaring nobility!)
    add_at(melodic, synth_brassy_hit([48, 55, 60, 64, 67, 74, 79], dur=0.72), 8.550, 0.68)
    add_at(sub, synth_bass_note(36, 0.68, 600), 8.550, 0.78)
    add_at(melodic, synth_fm_pluck(84, 0.55, 2.2, -0.4, 1.3), 8.56, 0.35)
    add_at(melodic, synth_fm_pluck(88, 0.55, 2.2, 0.4, 1.3), 8.64, 0.32)

    # ---------- ACT 7 & 8: GRAND MONOLITH LOCKUP (10.000s - 15.000s) ----------
    # Built BEFORE Act 6 so Act 6 can literally rewind the real rendered 0.5s->9.25s audio!
    # 10.000s: TITANIC EUPHORIC DROP!
    add_at(sub, synth_sub_drop(1.80, 96, 36.71), 10.000, 0.85)  # Deep D1
    add_at(drums, synth_kick(0.45, 190, 44, 1.25), 10.000, 1.00)
    add_at(fx, synth_whoosh(0.55, f0=5200, f1=260, pan_start=-0.8, pan_end=0.8, power=0.8), 10.000, 0.45)

    # Sweeping euphoric chord progression:
    # 10.00s: Dm9 -> 11.00s: GMaj9 (bright Dorian lift!) -> 12.00s: D add9 / Dmaj9 (noble golden resolution!)
    add_at(
        melodic,
        synth_supersaw_chord([50, 57, 62, 65, 69, 76], dur=1.12, attack=0.015, release=0.28, cutoff_start=1100, cutoff_peak=7200, cutoff_end=3200, sustain_weight=0.82),
        10.000,
        0.64,
    )
    add_at(sub, synth_bass_note(38, 0.98, 520, decay=0.8), 10.000, 0.78)  # D2 sustained sub
    add_at(
        melodic,
        synth_supersaw_chord([43, 50, 55, 59, 66, 74], dur=1.12, attack=0.020, release=0.28, cutoff_start=1100, cutoff_peak=7600, cutoff_end=3400, sustain_weight=0.85),
        11.000,
        0.66,
    )
    add_at(sub, synth_bass_note(43, 0.98, 560, decay=0.8), 11.000, 0.78)  # G2 sustained sub

    # 12.000s - 14.900s: Radiant Dmaj9 / Dadd9 golden monument chord!
    add_at(
        melodic,
        synth_supersaw_chord([50, 57, 62, 66, 69, 73, 76], dur=2.92, attack=0.030, release=1.25, cutoff_start=900, cutoff_peak=6800, cutoff_end=2100, sustain_weight=0.85),
        12.000,
        0.68,
    )
    add_at(sub, synth_bass_note(38, 2.55, 420, decay=0.65), 12.000, 0.80)  # Warm D2 sustain

    # Modern crisp percussion groove (10.00s - 13.50s)
    for beat_t in [10.500, 11.000, 11.500, 12.000, 12.500, 13.000]:
        if beat_t in (10.500, 11.500, 12.500):
            add_at(drums, synth_snare_clap(0.28, 1.10), beat_t, 0.78)
            add_at(drums, synth_kick(0.32, 165, 46, 0.85), beat_t + 0.250, 0.55)  # Syncopated ghost kick!
        else:
            add_at(drums, synth_kick(0.42, 180, 45, 1.12), beat_t, 0.96)
    for i in range(26):
        th = 10.125 + i * 0.125
        if th <= 13.38:
            add_at(drums, synth_hihat(0.06, (i % 4 == 2), (-0.42 if i % 2 == 0 else 0.42)), th, 0.30)

    # Shimmering celestial FM bell arpeggio across Act 7 (10.00s - 13.60s)
    hero_arp = [
        (10.000, 74, -0.5), (10.125, 77, -0.2), (10.250, 81, 0.2), (10.375, 86, 0.5),
        (10.500, 81, 0.3),  (10.625, 76, 0.0),  (10.750, 74, -0.3),(10.875, 81, -0.5),
        (11.000, 74, -0.5), (11.125, 79, -0.2), (11.250, 83, 0.2), (11.375, 86, 0.5),  # 11.25 specular gleam!
        (11.500, 83, 0.3),  (11.625, 79, 0.0),  (11.750, 78, -0.3),(11.875, 83, -0.5),
        (12.000, 74, -0.45),(12.125, 78, -0.15),(12.250, 81, 0.15),(12.375, 86, 0.45), # Dmaj9 triumph!
        (12.500, 88, 0.55), (12.750, 86, 0.25), (13.000, 81, -0.25),(13.250, 78, -0.4),
        (13.500, 86, 0.0),  # Final crystalline hero chime!
    ]
    for ta, note, pan in hero_arp:
        is_glint = abs(ta - 11.250) < 0.01 or abs(ta - 13.500) < 0.01
        add_at(melodic, synth_fm_pluck(note, 0.70 if is_glint else 0.36, 2.2, pan, 1.35 if is_glint else 1.05), ta, 0.42 if is_glint else 0.29)

    # Specular glint shimmer at 11.20s
    add_at(fx, synth_whoosh(0.38, f0=1800, f1=9200, pan_start=-0.85, pan_end=0.85, power=1.2), 11.08, 0.32)

    # Final closing horizon micro-click at 14.84s
    add_at(fx, synth_click(3800, 0.020, 0.0), 14.84, 0.26)

    # ---------- APPLY STEREO FX TO BUSSES ----------
    melodic_fx = stereo_pingpong(melodic, delay_sec=0.1875, feedback=0.28, wet=0.22)
    melodic_fx = stereo_reverb(melodic_fx, wet=0.26)
    fx_wet = stereo_reverb(fx, wet=0.18)

    # Sidechain pump on melodic + sub on main kick hits
    kick_times = [0.500, 1.000, 1.750, 2.000, 2.500, 3.250, 4.000, 4.500, 5.000, 5.500, 10.000, 11.000, 12.000, 13.000]
    sc_env = np.ones(N_SAMPLES)
    t_all = np.arange(N_SAMPLES) / SR
    for kt in kick_times:
        dt = t_all - kt
        mask = (dt >= 0.0) & (dt < 0.22)
        duck = 1.0 - 0.58 * np.exp(-dt[mask] * 18.0)
        sc_env[mask] = np.minimum(sc_env[mask], duck)

    master = drums * 0.92 + (melodic_fx * sc_env[:, None]) * 0.88 + (sub * (0.45 + 0.55 * sc_env[:, None])) * 0.86 + fx_wet * 0.85

    # ---------- ACT 6: THE SIGNATURE REWIND MOMENT (9.250s - 10.000s) ----------
    # Slice the ACTUAL rendered mix up to 9.250s, apply vinyl tape-stop brake (9.25-9.37s),
    # then physically REVERSE-SCRUB the real audio from 9.20s -> 0.50s (9.37-9.92s),
    # followed by 65ms razor-sharp silence vacuum (9.92-9.985s) before the 10.000s drop!
    i_rew_start = int(9.250 * SR)
    i_brake_end = int(9.375 * SR)
    i_scrub_end = int(9.925 * SR)
    i_drop = int(10.000 * SR)

    # Clean out the rewind + vacuum window first (keep tail after 10.000s pristine!)
    # Smooth 4ms fade out right at 9.250s
    master[i_rew_start:i_drop] = 0.0

    # 1) Vinyl / Tape-stop brake (9.250s -> 9.375s): pitch drops 1.0 -> 0.05
    n_brake = i_brake_end - i_rew_start
    u_b = np.linspace(0.0, 1.0, n_brake)
    speed_b = (1.0 - u_b) ** 1.8
    src_pos_b = (i_rew_start - int(0.06 * SR)) + np.cumsum(speed_b)
    idx_lo = np.clip(np.floor(src_pos_b).astype(int), 0, i_rew_start - 2)
    frac = (src_pos_b - idx_lo)[:, None]
    brake_sig = master[idx_lo] * (1.0 - frac) + master[idx_lo + 1] * frac
    # Glass fracture transient right at 9.250s
    shatter_n = int(0.11 * SR)
    ts = np.arange(shatter_n) / SR
    shatter = np.stack([
        hp_filter(rng.standard_normal(shatter_n), 2800) * np.exp(-ts * 42.0),
        hp_filter(rng.standard_normal(shatter_n), 3100) * np.exp(-ts * 38.0),
    ], axis=-1) * 0.55
    brake_sig *= (1.0 - 0.35 * u_b)[:, None]
    master[i_rew_start:i_brake_end] += brake_sig * 0.95
    master[i_rew_start : i_rew_start + shatter_n] += shatter

    # 2) Accelerating REVERSE TIME-SCRUB of the real soundtrack (9.375s -> 9.925s)
    # Scrub backwards from 9.20s all the way back to 0.55s in 0.55s (~15.7x avg speed, accelerating!)
    n_scrub = i_scrub_end - i_brake_end
    u_s = np.linspace(0.0, 1.0, n_scrub)
    t_src = 9.20 - (9.20 - 0.55) * (u_s ** 1.35)
    pos_s = t_src * SR
    s_lo = np.clip(np.floor(pos_s).astype(int), 0, i_rew_start - 2)
    s_frac = (pos_s - s_lo)[:, None]
    rew_raw = master[s_lo] * (1.0 - s_frac) + master[s_lo + 1] * s_frac

    # Tape-rewind resonant bandpass coloration + stereo spinning reel whine
    rew_colored = bp_filter(rew_raw, 420.0, 6200.0, order=2) * 1.35 + rew_raw * 0.30
    reel_f = 680.0 + 2600.0 * (u_s ** 1.6)
    reel_ph = 2.0 * np.pi * np.cumsum(reel_f) / SR
    reel_whine = np.sin(reel_ph) * (0.14 * np.sin(np.pi * u_s))
    # Stereo ping-pong wobble during rewind
    wob = np.sin(2.0 * np.pi * 14.0 * u_s)
    w_l = 0.85 + 0.25 * wob
    w_r = 0.85 - 0.25 * wob
    rew_env = (1.0 - np.exp(-u_s * 28.0)) * (1.0 - np.exp(-(1.0 - u_s) * 45.0))
    rew_sig = np.stack([
        (rew_colored[:, 0] * w_l + reel_whine) * rew_env,
        (rew_colored[:, 1] * w_r - reel_whine * 0.8) * rew_env,
    ], axis=-1)
    master[i_brake_end:i_scrub_end] += rew_sig * 0.92

    # 3) Tiny anticipatory micro-inhale click 12ms before the 10.000s drop
    add_at(master, synth_click(5200, 0.012, 0.0), 9.985, 0.35)

    # ---------- MASTERING CHAIN ----------
    # Clean sub-28Hz rumble high-pass
    master = hp_filter(master, 28.0, order=2)

    # Gentle bus glue saturation + soft limiter
    peak = np.max(np.abs(master))
    if peak > 0:
        master = master / peak * 1.15
    master = np.tanh(master * 0.92) / np.tanh(0.92)

    # Final true-peak ceiling at -0.5 dBFS (~0.944)
    peak2 = np.max(np.abs(master))
    if peak2 > 0:
        master = master * (0.94 / peak2)

    # Clean fade-in (3ms) and mathematical fade-out to zero (last 180ms)
    fade_in = int(0.003 * SR)
    fade_out = int(0.180 * SR)
    master[:fade_in] *= np.linspace(0.0, 1.0, fade_in)[:, None]
    master[-fade_out:] *= (np.linspace(1.0, 0.0, fade_out) ** 1.8)[:, None]
    master[-240:] = 0.0  # Guaranteed digital silence at end

    return master


def write_wav(path, audio):
    pcm = np.clip(audio * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())


if __name__ == "__main__":
    out_dir = os.path.dirname(os.path.abspath(__file__))
    wav_path = os.path.join(out_dir, "audio.wav")
    print("Synthesizing 15.000s 48kHz stereo procedural soundtrack...")
    audio = build_soundtrack()
    write_wav(wav_path, audio)
    rms = np.sqrt(np.mean(audio ** 2))
    rms_db = 20.0 * np.log10(max(rms, 1e-9))
    peak_db = 20.0 * np.log10(max(np.max(np.abs(audio)), 1e-9))
    print(f"Done! Wrote {wav_path}")
    print(f"Samples: {len(audio)} ({len(audio)/SR:.3f}s) | Peak: {peak_db:.2f} dBFS | RMS: {rms_db:.2f} dBFS")
