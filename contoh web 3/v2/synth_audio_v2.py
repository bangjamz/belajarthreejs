#!/usr/bin/env python3
"""
V2 Procedural 48kHz Stereo Soundtrack — "TETAP BEDA" Upbeat Campus Tech-Pop Anthem
100% code-synthesized audio (zero external samples)
Key: G Major (bright, cheerful, inviting, optimistic!)
Tempo: 120 BPM (1 beat = 0.500s = 15 frames @ 30fps)
Duration: 15.000s (720,000 samples @ 48,000 Hz)
"""

import os
import wave
import numpy as np
from scipy import signal

SR = 48000
DURATION = 15.0
N_SAMPLES = int(SR * DURATION)

rng = np.random.default_rng(20261202)


def midi_to_hz(m):
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))


def make_stereo(mono, pan=0.0):
    angle = (pan + 1.0) * 0.25 * np.pi
    return np.stack([mono * np.cos(angle), mono * np.sin(angle)], axis=-1)


def add_at(buf, sound, t_sec, gain=1.0):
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
    wn = np.clip(cutoff_hz / (SR * 0.5), 1e-4, 0.99)
    sos = signal.butter(order, wn, btype="low", output="sos")
    if x.ndim == 1:
        return signal.sosfilt(sos, x)
    return np.stack([signal.sosfilt(sos, x[:, 0]), signal.sosfilt(sos, x[:, 1])], axis=-1)


def hp_filter(x, cutoff_hz, order=2):
    wn = np.clip(cutoff_hz / (SR * 0.5), 1e-4, 0.99)
    sos = signal.butter(order, wn, btype="high", output="sos")
    if x.ndim == 1:
        return signal.sosfilt(sos, x)
    return np.stack([signal.sosfilt(sos, x[:, 0]), signal.sosfilt(sos, x[:, 1])], axis=-1)


def bp_filter(x, lo_hz, hi_hz, order=2):
    lo = np.clip(lo_hz / (SR * 0.5), 1e-4, 0.98)
    hi = np.clip(hi_hz / (SR * 0.5), lo + 1e-4, 0.99)
    sos = signal.butter(order, [lo, hi], btype="band", output="sos")
    if x.ndim == 1:
        return signal.sosfilt(sos, x)
    return np.stack([signal.sosfilt(sos, x[:, 0]), signal.sosfilt(sos, x[:, 1])], axis=-1)


def bandlimited_saw(phase, harmonics=10):
    out = np.zeros_like(phase)
    for k in range(1, harmonics + 1):
        out += ((-1.0) ** (k + 1)) * np.sin(k * phase) / k
    return out * (2.0 / np.pi)


# ==================== UPBEAT POP PERCUSSION & FOLEY ====================

def synth_pop_kick(dur=0.34, punch=1.0):
    """Bouncy modern Future-Pop / Tropical-House kick (tight, warm, uplifting)."""
    n = int(SR * dur)
    t = np.arange(n) / SR
    freq = 50.0 + 145.0 * np.exp(-t * 52.0)
    phase = 2.0 * np.pi * np.cumsum(freq) / SR
    body = np.sin(phase) * np.exp(-t * 11.5)
    click = np.sin(2.0 * np.pi * 2200.0 * t) * np.exp(-t * 320.0) * 0.28 * punch
    out = np.tanh((body * 1.15 + click) * 1.25)
    out *= np.minimum(1.0, (dur - t) / 0.015)
    return make_stereo(out, 0.0)


def synth_snap_clap(dur=0.22, pan=0.0):
    """Crisp joyful finger-snap + layered bright pop clap!"""
    n = int(SR * dur)
    t = np.arange(n) / SR
    # Finger-snap resonant wood-pop (around 2400 Hz)
    snap = np.sin(2.0 * np.pi * (2600 * np.exp(-t * 35) + 1400) * t) * np.exp(-t * 115.0) * 0.55
    # Crisp multi-hand clap bursts
    c_env = (
        np.exp(-t * 130.0)
        + 0.8 * np.exp(-np.maximum(0.0, t - 0.009) * 105.0) * (t >= 0.009)
        + 0.7 * np.exp(-np.maximum(0.0, t - 0.019) * 38.0) * (t >= 0.019)
    )
    nl = bp_filter(rng.standard_normal(n), 1100, 7500) * c_env * 0.58
    nr = bp_filter(rng.standard_normal(n), 1200, 7900) * c_env * 0.58
    stereo = np.stack([nl + snap, nr + snap], axis=-1)
    if pan != 0.0:
        a = (pan + 1.0) * 0.25 * np.pi
        stereo[:, 0] *= np.cos(a) * 1.35
        stereo[:, 1] *= np.sin(a) * 1.35
    return np.tanh(stereo * 1.15)


def synth_shaker_hat(dur=0.06, accent=1.0, pan=0.0):
    """Crisp sunny 16th shaker / pop hi-hat."""
    n = int(SR * dur)
    t = np.arange(n) / SR
    noise = hp_filter(rng.standard_normal(n), 6800)
    env = (1.0 - np.exp(-t * 900.0)) * np.exp(-t * (48.0 if accent > 1.0 else 72.0))
    return make_stereo(noise * env * 0.65 * accent, pan)


def synth_pop_click(freq=3600.0, dur=0.025, pan=0.0):
    n = int(SR * dur)
    t = np.arange(n) / SR
    sig = (np.sin(2.0 * np.pi * freq * t) + 0.45 * np.sin(2.0 * np.pi * freq * 1.5 * t)) * np.exp(-t * 190.0)
    return make_stereo(sig, pan)


def synth_whoosh_bright(dur=0.36, f0=420.0, f1=6800.0, pan0=-0.7, pan1=0.7):
    n = int(SR * dur)
    t = np.arange(n) / SR
    u = t / dur
    nl = rng.standard_normal(n)
    nr = rng.standard_normal(n)
    freqs = f0 * ((f1 / f0) ** (u ** 1.45))
    bands = np.geomspace(min(f0, f1) * 0.8, max(f0, f1) * 1.08, 7)
    ol = np.zeros(n)
    or_ = np.zeros(n)
    lf = np.log(freqs)
    for b in bands:
        w = np.exp(-0.5 * ((lf - np.log(b)) / 0.44) ** 2)
        ol += bp_filter(nl, b * 0.72, b * 1.38) * w
        or_ += bp_filter(nr, b * 0.72, b * 1.38) * w
    sparkle = np.sin(2.0 * np.pi * np.cumsum(freqs * 0.4) / SR) * 0.12
    env = np.sin(np.pi * (u ** 0.75)) ** 1.25
    pan = pan0 + (pan1 - pan0) * u
    a = (pan + 1.0) * 0.25 * np.pi
    return np.stack([(ol * 0.42 + sparkle) * env * np.cos(a), (or_ * 0.42 + sparkle) * env * np.sin(a)], axis=-1)


# ==================== CHEERFUL MELODIC SYNTHS ====================

def synth_kalimba_marimba(midi_note, dur=0.38, pan=0.0, bright=1.0):
    """Sunny tropical-pop kalimba / wood marimba pluck — joyful & catchy!"""
    n = int(SR * dur)
    t = np.arange(n) / SR
    f = midi_to_hz(midi_note)
    # Warm fundamental + woody 4th overtone (marimba harmonic) + gentle 2nd harmonic FM click
    fm_idx = 1.8 * bright * np.exp(-t * 28.0)
    fund = np.sin(2.0 * np.pi * f * t + fm_idx * np.sin(2.0 * np.pi * f * 2.0 * t))
    wood = np.sin(2.0 * np.pi * f * 3.98 * t) * np.exp(-t * 36.0) * 0.28 * bright
    air = np.sin(2.0 * np.pi * f * 2.0 * t) * np.exp(-t * 14.0) * 0.22
    env = (1.0 - np.exp(-t * 700.0)) * np.exp(-t * (6.2 / max(dur, 0.22)))
    env *= np.minimum(1.0, (dur - t) / 0.018)
    return make_stereo((fund * 0.85 + wood + air) * env, pan)


def synth_rhodes_chord(midi_notes, dur=1.0, attack=0.012, release=0.25, stereo=0.75):
    """Warm, sunny electric piano (Rhodes/Wurlitzer) bell-tine chords!"""
    n = int(SR * dur)
    t = np.arange(n) / SR
    L = np.zeros(n)
    R = np.zeros(n)
    for idx, note in enumerate(midi_notes):
        f = midi_to_hz(note)
        # Electric piano tine (FM 7x/3x decay) + lush warm sine body + gentle stereo tremolo
        tine = np.sin(2.0 * np.pi * f * 3.0 * t) * np.exp(-t * 14.0) * 0.24
        bell = np.sin(2.0 * np.pi * f * 7.0 * t) * np.exp(-t * 32.0) * 0.09
        body = np.sin(2.0 * np.pi * f * t) + 0.18 * np.sin(2.0 * np.pi * f * 2.0 * t) * np.exp(-t * 4.5)
        sig = (body + tine + bell) * np.exp(-t * 1.15)
        p = ((idx / max(1, len(midi_notes) - 1)) * 2.0 - 1.0) * stereo
        a = (p + 1.0) * 0.25 * np.pi
        L += sig * np.cos(a)
        R += sig * np.sin(a)
    norm = 1.0 / (len(midi_notes) * 0.55)
    L *= norm
    R *= norm
    # Subtle warm stereo pan tremolo (5.5 Hz)
    trem = 0.09 * np.sin(2.0 * np.pi * 5.5 * t)
    L *= (1.0 + trem)
    R *= (1.0 - trem)
    amp = np.minimum(1.0, t / max(attack, 0.005)) * (np.minimum(1.0, np.maximum(0.0, (dur - t) / max(release, 0.02))) ** 1.2)
    return np.stack([L * amp, R * amp], axis=-1)


def synth_future_supersaw(midi_notes, dur=1.2, attack=0.018, release=0.30, bright=1.0):
    """Euphoric sunny Future-Bass / Pop supersaw chord!"""
    n = int(SR * dur)
    t = np.arange(n) / SR
    L = np.zeros(n)
    R = np.zeros(n)
    detunes = [-0.12, -0.05, 0.0, 0.05, 0.12]
    pans = [-0.85, -0.4, 0.0, 0.4, 0.85]
    for note in midi_notes:
        for d, p in zip(detunes, pans):
            hz = midi_to_hz(note + d)
            ph = 2.0 * np.pi * hz * t + rng.uniform(0, 2 * np.pi)
            max_h = max(3, min(10, int((SR * 0.34) / hz)))
            s = bandlimited_saw(ph, max_h)
            a = (p + 1.0) * 0.25 * np.pi
            L += s * np.cos(a)
            R += s * np.sin(a)
    norm = 1.0 / (len(midi_notes) * len(detunes) * 0.36)
    st = np.stack([L * norm, R * norm], axis=-1)
    lo = lp_filter(st, 1400, 2)
    hi = lp_filter(st, 6800 * bright, 2)
    u = t / dur
    env_b = (0.45 + 0.55 * np.exp(-((u - 0.16) / 0.35) ** 2))
    mix = lo * 0.42 + hi * (env_b[:, None] * 0.72)
    amp = np.minimum(1.0, t / max(attack, 0.005)) * (np.minimum(1.0, np.maximum(0.0, (dur - t) / max(release, 0.02))) ** 1.2)
    return mix * amp[:, None]


def synth_funky_bass(midi_note, dur=0.42, pluck=1.0):
    """Warm, bouncy, happy pop synth-bass."""
    n = int(SR * dur)
    t = np.arange(n) / SR
    hz = midi_to_hz(midi_note)
    ph = 2.0 * np.pi * hz * t
    saw = bandlimited_saw(ph, 8)
    sub = np.sin(ph)
    warm = lp_filter(saw * 0.55 + sub * 0.85, 420.0 + 380.0 * pluck, 3)
    attack_snap = lp_filter(saw, 1600, 2) * np.exp(-t * 28.0) * 0.35 * pluck
    env = (1.0 - np.exp(-t * 420.0)) * (0.48 + 0.52 * np.exp(-t * 3.8))
    env *= np.minimum(1.0, (dur - t) / 0.02)
    return make_stereo(np.tanh((warm + attack_snap) * 1.25) * env, 0.0)


def synth_glitter_bell(midi_note, dur=0.65, pan=0.0):
    """Sparkling celebratory major chime / glockenspiel."""
    n = int(SR * dur)
    t = np.arange(n) / SR
    f = midi_to_hz(midi_note)
    s = (
        np.sin(2.0 * np.pi * f * t)
        + 0.35 * np.sin(2.0 * np.pi * f * 2.0 * t) * np.exp(-t * 6.0)
        + 0.18 * np.sin(2.0 * np.pi * f * 4.0 * t) * np.exp(-t * 14.0)
    )
    env = (1.0 - np.exp(-t * 900.0)) * np.exp(-t * 4.2) * np.minimum(1.0, (dur - t) / 0.03)
    return make_stereo(s * env * 0.72, pan)


def stereo_reverb(x, wet=0.22):
    n = len(x)
    comb_l = [1553, 1811, 2089, 2371]
    comb_r = [1597, 1861, 2131, 2417]
    gains = [0.71, 0.68, 0.65, 0.62]

    def run(mono, ds):
        acc = np.zeros(n)
        for d, g in zip(ds, gains):
            b = np.zeros(d + 1); b[d] = 1.0
            a = np.zeros(d + 1); a[0] = 1.0; a[d] = -g
            acc += signal.lfilter(b, a, mono)
        return acc * 0.28

    rev = np.stack([run(x[:, 0], comb_l), run(x[:, 1], comb_r)], axis=-1)
    rev = lp_filter(hp_filter(rev, 240.0, 2), 6800.0, 2)
    return x * (1.0 - wet * 0.30) + rev * wet


def stereo_delay(x, delay_sec=0.1875, fb=0.24, wet=0.18):
    d = int(round(delay_sec * SR))
    src = hp_filter(lp_filter(x, 5200), 380)
    tl = np.zeros(len(x)); tr = np.zeros(len(x))
    for k in range(1, 5):
        off = k * d
        if off >= len(x):
            break
        g = fb ** k
        if k % 2 == 1:
            tl[off:] += src[:-off, 1] * g
            tr[off:] += src[:-off, 0] * g * 0.4
        else:
            tr[off:] += src[:-off, 0] * g
            tl[off:] += src[:-off, 1] * g * 0.4
    return np.stack([x[:, 0] + tl * wet, x[:, 1] + tr * wet], axis=-1)


# ==================== MASTER UPBEAT ARRANGEMENT (G MAJOR, 120 BPM) ====================

def build_v2_soundtrack():
    drums = np.zeros((N_SAMPLES, 2), dtype=np.float64)
    melodic = np.zeros((N_SAMPLES, 2), dtype=np.float64)
    bass = np.zeros((N_SAMPLES, 2), dtype=np.float64)
    fx = np.zeros((N_SAMPLES, 2), dtype=np.float64)

    # Chords in G Major (MIDI):
    CMaj9 = [48, 55, 59, 62, 64, 67]  # C-G-B-D-E-G
    D13   = [50, 57, 60, 64, 66, 69]  # D-A-C-E-F#-A
    Em9   = [52, 59, 62, 66, 67, 71]  # E-B-D-F#-G-B
    GMaj9 = [43, 55, 59, 62, 66, 71]  # G-G-B-D-F#-B
    Am9   = [45, 52, 55, 59, 60, 64]  # A-E-G-B-C-E
    Bm7   = [47, 54, 57, 62, 66, 71]

    # ---------- ACT 0: SUNNY SPARK IGNITION (0.00 - 0.50s) ----------
    add_at(drums, synth_snap_clap(0.18, 0.0), 0.020, 0.65)
    # Joyful ascending G-major pentatonic kalimba glissando into beat 1!
    for i, note in enumerate([67, 69, 71, 74, 76, 79]):
        add_at(melodic, synth_kalimba_marimba(note, 0.34, -0.5 + i * 0.2, 1.2), 0.06 + i * 0.065, 0.38)
    add_at(fx, synth_whoosh_bright(0.32, 420, 6500, -0.75, 0.75), 0.18, 0.60)

    # ---------- ACT 1: "AYO KULIAH!" + CAMPUS REVEAL (0.50 - 2.25s) ----------
    # Upbeat Rhodes + Future-Pop groove
    add_at(melodic, synth_rhodes_chord(CMaj9, 1.02, 0.010, 0.22), 0.500, 0.62)
    add_at(melodic, synth_future_supersaw(CMaj9, 0.96, 0.015, 0.25, 0.95), 0.500, 0.30)
    add_at(bass, synth_funky_bass(36, 0.46, 1.0), 0.500, 0.78)  # C2
    add_at(bass, synth_funky_bass(48, 0.22, 1.2), 1.000, 0.52)  # C3 octave bounce
    add_at(bass, synth_funky_bass(38, 0.44, 1.0), 1.250, 0.72)  # D2 pickup

    add_at(melodic, synth_rhodes_chord(GMaj9, 0.80, 0.012, 0.20), 1.500, 0.64)
    add_at(melodic, synth_future_supersaw(GMaj9, 0.76, 0.018, 0.22, 1.0), 1.500, 0.32)
    add_at(bass, synth_funky_bass(43, 0.44, 1.0), 1.500, 0.78)  # G2
    add_at(bass, synth_funky_bass(45, 0.24, 1.1), 2.000, 0.62)  # A2 walk-up

    # Catchy sunny kalimba lead hook (0.50 - 2.25s)
    hook1 = [
        (0.500, 74, -0.35), (0.6875, 76, 0.25), (0.875, 79, -0.20),
        (1.000, 83, 0.40),  (1.250, 79, -0.30), (1.375, 76, 0.20),
        (1.500, 74, -0.35), (1.6875, 76, 0.30), (1.875, 79, -0.15),
        (2.000, 81, 0.45),  (2.125, 83, 0.00),
    ]
    for tn, n_m, p in hook1:
        add_at(melodic, synth_kalimba_marimba(n_m, 0.34, p, 1.15), tn, 0.46)

    # Bouncy pop drums (0.50 - 2.25s)
    for kt in [0.500, 1.000, 1.500, 2.000]:
        add_at(drums, synth_pop_kick(0.32, 1.05), kt, 0.90)
    for st in [0.750, 1.250, 1.750]:
        add_at(drums, synth_snap_clap(0.20, 0.0), st, 0.66)
    # Double snap pickup into Act 2!
    add_at(drums, synth_snap_clap(0.16, -0.25), 2.125, 0.55)
    add_at(drums, synth_snap_clap(0.16, 0.25), 2.1875, 0.62)
    for i in range(14):
        th = 0.625 + i * 0.125
        if th < 2.24:
            add_at(drums, synth_shaker_hat(0.055, 1.15 if i % 2 == 0 else 0.8, -0.4 if i % 2 == 0 else 0.4), th, 0.32)

    # ---------- ACT 2: "INFORMATIKA" — AI, BIG DATA, ML, SISTEM INFORMASI (2.25 - 5.25s) ----------
    add_at(fx, synth_whoosh_bright(0.28, 500, 7800, 0.7, -0.7), 2.14, 0.58)
    # Chord flow: CMaj9 (2.25) -> D13 (3.00) -> Em9 (3.75) -> Am9 -> D13 (4.50)
    chords_a2 = [
        (2.250, CMaj9, 36, 0.78),
        (3.000, D13,   38, 0.78),
        (3.750, Em9,   40, 0.78),
        (4.500, Am9,   45, 0.42),
        (4.875, D13,   38, 0.42),
    ]
    for tc, ch, bn, dur_c in chords_a2:
        add_at(melodic, synth_rhodes_chord(ch, dur_c, 0.010, 0.18), tc, 0.60)
        add_at(melodic, synth_future_supersaw(ch, dur_c, 0.015, 0.20, 1.08), tc, 0.38)
        add_at(bass, synth_funky_bass(bn, min(0.45, dur_c), 1.1), tc, 0.80)
        if dur_c > 0.6:
            add_at(bass, synth_funky_bass(bn + 12, 0.24, 1.25), tc + 0.375, 0.52)

    # Bright rhythmic tech-kalimba arpeggio (AI / Big Data sparkle!)
    arp_a2 = [79, 83, 86, 83, 79, 76, 74, 79, 81, 86, 88, 86, 83, 79, 76, 79,
              83, 86, 91, 86, 83, 79, 81, 83]
    for i, note in enumerate(arp_a2):
        ta = 2.250 + i * 0.125
        if ta < 5.18:
            add_at(melodic, synth_kalimba_marimba(note, 0.26, np.sin(i * 0.85) * 0.6, 1.2), ta, 0.36)

    # Crisp upbeat 4-on-the-floor groove (2.25 - 5.25s)
    for k_idx in range(6):
        tk = 2.250 + k_idx * 0.500
        add_at(drums, synth_pop_kick(0.32, 1.08), tk, 0.94)
        add_at(drums, synth_snap_clap(0.22, 0.0), tk + 0.250, 0.72)
    for i in range(24):
        th = 2.375 + i * 0.125
        if th < 5.20:
            add_at(drums, synth_shaker_hat(0.055, 1.2 if i % 2 == 0 else 0.75, -0.45 if i % 2 == 0 else 0.45), th, 0.34)
    # Bright neural-node zoom riser into Campus Showcase (4.70 - 5.25s)
    add_at(fx, synth_whoosh_bright(0.52, 480, 9200, -0.8, 0.8), 4.72, 0.72)

    # ---------- ACT 3: CAMPUS SHOWCASE × UIM (5.25 - 7.25s) ----------
    # Open sunny sky chord bloom: CMaj9 (5.25) -> GMaj9 (6.25)
    add_at(melodic, synth_rhodes_chord(CMaj9, 1.05, 0.015, 0.25), 5.250, 0.66)
    add_at(melodic, synth_future_supersaw(CMaj9, 1.02, 0.020, 0.26, 1.12), 5.250, 0.44)
    add_at(bass, synth_funky_bass(36, 0.92, 1.0), 5.250, 0.80)

    add_at(melodic, synth_rhodes_chord(GMaj9, 1.05, 0.015, 0.25), 6.250, 0.68)
    add_at(melodic, synth_future_supersaw(GMaj9, 1.02, 0.020, 0.26, 1.15), 6.250, 0.46)
    add_at(bass, synth_funky_bass(43, 0.92, 1.0), 6.250, 0.82)

    # Joyful soaring glitter-bell campus melody!
    campus_mel = [
        (5.250, 83, -0.3), (5.500, 86, 0.3), (5.750, 88, -0.2), (6.000, 91, 0.35),
        (6.250, 86, -0.3), (6.500, 83, 0.25), (6.750, 86, -0.25), (7.000, 91, 0.0),
    ]
    for tm, nm, pm in campus_mel:
        add_at(melodic, synth_glitter_bell(nm, 0.52, pm), tm, 0.38)
        add_at(melodic, synth_kalimba_marimba(nm - 12, 0.34, -pm, 1.1), tm, 0.36)

    for k_idx in range(4):
        tk = 5.250 + k_idx * 0.500
        add_at(drums, synth_pop_kick(0.32, 1.05), tk, 0.92)
        add_at(drums, synth_snap_clap(0.22, 0.0), tk + 0.250, 0.70)
    for i in range(16):
        th = 5.375 + i * 0.125
        if th < 7.24:
            add_at(drums, synth_shaker_hat(0.055, 1.15 if i % 2 == 0 else 0.78, -0.4 if i % 2 == 0 else 0.4), th, 0.32)

    # ---------- ACT 4: "TETAP BEDA" ACRONYM STABS (7.25 - 9.25s) ----------
    # 6 joyful ascending stabs: TE-TA-P BE-D-A (every 0.20s -> locks into "TETAP BEDA" at 8.50s!)
    tetap_notes = [
        (7.250, 67, -0.60),  # TE - Terampil
        (7.450, 69, -0.35),  # TA - Tanggap
        (7.650, 71, -0.10),  # P  - Peduli
        (7.850, 74,  0.15),  # BE - Berbudaya
        (8.050, 76,  0.40),  # D  - Dinamis
        (8.250, 79,  0.60),  # A  - Agamis
    ]
    for ts, n_m, pan in tetap_notes:
        add_at(melodic, synth_kalimba_marimba(n_m + 12, 0.28, pan, 1.3), ts, 0.48)
        add_at(melodic, synth_rhodes_chord([n_m - 12, n_m, n_m + 4, n_m + 7], 0.24, 0.005, 0.08), ts, 0.46)
        add_at(drums, synth_snap_clap(0.16, pan * 0.5), ts, 0.58)
        add_at(fx, synth_pop_click(3400 + (n_m - 67) * 140, 0.020, pan), ts, 0.45)

    # 8.500s: "TETAP BEDA!" BIG JOYFUL LOCK CHORD (D13 -> lift!)
    add_at(drums, synth_pop_kick(0.36, 1.18), 8.500, 0.98)
    add_at(drums, synth_snap_clap(0.26, 0.0), 8.500, 0.75)
    add_at(melodic, synth_future_supersaw(D13, 0.78, 0.010, 0.22, 1.25), 8.500, 0.56)
    add_at(melodic, synth_rhodes_chord(D13, 0.78, 0.010, 0.20), 8.500, 0.65)
    add_at(bass, synth_funky_bass(38, 0.72, 1.2), 8.500, 0.85)
    add_at(melodic, synth_glitter_bell(86, 0.60, -0.35), 8.500, 0.40)
    add_at(melodic, synth_glitter_bell(91, 0.60, 0.35), 8.625, 0.42)

    # ---------- ACT 6 & 7: GRAND CELEBRATION ANTHEM FINALE (10.00 - 15.00s) ----------
    # Built BEFORE Act 5 so Act 5 can genuinely rewind the upbeat track!
    # Euphoric GMaj9 (10.0) -> Em9 (11.0) -> CMaj9 (12.0) -> D13 (12.75) -> radiant GMaj9 resolve (13.25 - 14.92)!
    finale_chords = [
        (10.000, GMaj9, 43, 1.05),
        (11.000, Em9,   40, 1.05),
        (12.000, CMaj9, 36, 0.82),
        (12.750, D13,   38, 0.58),
        (13.250, GMaj9, 43, 1.68),
    ]
    for tc, ch, bn, dur_c in finale_chords:
        add_at(melodic, synth_future_supersaw(ch, dur_c, 0.015, min(0.75, dur_c * 0.42), 1.18), tc, 0.56)
        add_at(melodic, synth_rhodes_chord(ch, dur_c, 0.012, min(0.80, dur_c * 0.45)), tc, 0.64)
        add_at(bass, synth_funky_bass(bn, min(1.4, dur_c * 0.92), 1.05), tc, 0.84)

    # Celebratory driving pop beat (10.00 - 13.75s)
    for kt in [10.000, 10.500, 11.000, 11.500, 12.000, 12.500, 13.000, 13.250]:
        add_at(drums, synth_pop_kick(0.35, 1.15 if kt in (10.0, 13.25) else 1.02), kt, 0.96)
    for st in [10.250, 10.750, 11.250, 11.750, 12.250, 12.750]:
        add_at(drums, synth_snap_clap(0.24, 0.0), st, 0.78)
    for i in range(28):
        th = 10.125 + i * 0.125
        if th <= 13.55:
            add_at(drums, synth_shaker_hat(0.055, 1.2 if i % 2 == 0 else 0.8, -0.42 if i % 2 == 0 else 0.42), th, 0.34)

    # Euphoric celebratory kalimba + glitter bell anthem melody (10.00 - 14.30s!)
    finale_mel = [
        (10.000, 83, -0.4), (10.125, 86, -0.1), (10.250, 91, 0.3),  (10.500, 88, 0.45),
        (10.750, 86, 0.1),  (10.875, 83, -0.3), (11.000, 83, -0.4), (11.250, 86, 0.2),
        (11.500, 88, 0.45), (11.750, 91, 0.15), (12.000, 88, -0.35),(12.250, 86, 0.25),
        (12.500, 83, -0.2), (12.750, 86, 0.35), (13.000, 90, 0.45), (13.250, 91, 0.0),
        (13.500, 95, -0.35),(13.750, 91, 0.35), (14.100, 98, 0.0),  # Final bright D7/G6 shimmer!
    ]
    for tf, nf, pf in finale_mel:
        is_hero = tf in (10.000, 13.250, 14.100)
        add_at(melodic, synth_glitter_bell(nf, 0.75 if is_hero else 0.42, pf), tf, 0.44 if is_hero else 0.32)
        if tf < 13.6:
            add_at(melodic, synth_kalimba_marimba(nf - 12, 0.32, -pf, 1.15), tf, 0.34)

    add_at(fx, synth_whoosh_bright(0.45, 5800, 380, -0.75, 0.75), 10.000, 0.46)
    add_at(fx, synth_pop_click(4200, 0.02, 0.0), 14.84, 0.22)

    # ---------- STEREO BUS PROCESSING & GROOVY SIDECHAIN ----------
    melodic_fx = stereo_reverb(stereo_delay(melodic, 0.1875, 0.24, 0.20), wet=0.22)
    fx_wet = stereo_reverb(fx, wet=0.16)

    # Gentle pop sidechain bounce on main kicks
    kick_times = [0.5, 1.0, 1.5, 2.0, 2.25, 2.75, 3.25, 3.75, 4.25, 4.75, 5.25, 5.75, 6.25, 6.75, 8.5, 10.0, 10.5, 11.0, 11.5, 12.0, 12.5, 13.0, 13.25]
    t_all = np.arange(N_SAMPLES) / SR
    sc = np.ones(N_SAMPLES)
    for kt in kick_times:
        dt = t_all - kt
        m = (dt >= 0.0) & (dt < 0.18)
        sc[m] = np.minimum(sc[m], 1.0 - 0.42 * np.exp(-dt[m] * 22.0))

    master = drums * 0.90 + (melodic_fx * sc[:, None]) * 0.92 + (bass * (0.55 + 0.45 * sc[:, None])) * 0.84 + fx_wet * 0.85

    # ---------- ACT 5: PLAYFUL LOGO EXPLODE + DJ BACKSPIN REWIND (9.25 - 10.00s) ----------
    i_rew0 = int(9.250 * SR)
    i_exp1 = int(9.380 * SR)
    i_scrub1 = int(9.920 * SR)
    i_drop = int(10.000 * SR)

    # Crystal sparkle burst right at 9.250s (Logo Explode!)
    burst_src = master[:i_rew0].copy()
    master[i_rew0:i_drop] = 0.0

    # 1) Sparkling crystal shatter / chime scatter (9.250 - 9.380s)
    for idx, note in enumerate([79, 83, 86, 91, 95, 98]):
        add_at(master, synth_glitter_bell(note, 0.26, -0.7 + idx * 0.28), 9.250 + idx * 0.016, 0.36)
    add_at(master, synth_whoosh_bright(0.18, 900, 8200, 0.0, 0.6), 9.250, 0.65)

    # 2) Playful upbeat DJ Vinyl Backspin of the actual cheerful mix (9.380 - 9.920s)
    n_sc = i_scrub1 - i_exp1
    u_s = np.linspace(0.0, 1.0, n_sc)
    t_src = 9.18 - (9.18 - 0.55) * (u_s ** 1.32)
    pos = t_src * SR
    lo = np.clip(np.floor(pos).astype(int), 0, i_rew0 - 2)
    fr = (pos - lo)[:, None]
    rew_raw = burst_src[lo] * (1.0 - fr) + burst_src[lo + 1] * fr
    rew_bp = bp_filter(rew_raw, 480, 6800, 2) * 1.28 + rew_raw * 0.32
    # Rising cheerful magnetic pull sweep into 10.00s reassembly!
    mag_f = 520.0 + 2400.0 * (u_s ** 1.7)
    mag = np.sin(2.0 * np.pi * np.cumsum(mag_f) / SR) * (0.14 * np.sin(np.pi * u_s))
    env_r = (1.0 - np.exp(-u_s * 30.0)) * (1.0 - np.exp(-(1.0 - u_s) * 45.0))
    master[i_exp1:i_scrub1] += np.stack([
        (rew_bp[:, 0] + mag) * env_r,
        (rew_bp[:, 1] - mag * 0.8) * env_r,
    ], axis=-1) * 0.88

    # Tiny joyful sparkle pickup right before 10.00s magnetic snap!
    add_at(master, synth_pop_click(4800, 0.014, 0.0), 9.985, 0.42)

    # ---------- MASTERING ----------
    master = hp_filter(master, 30.0, 2)
    pk = np.max(np.abs(master))
    if pk > 0:
        master = master / pk * 1.12
    master = np.tanh(master * 0.90) / np.tanh(0.90)
    pk2 = np.max(np.abs(master))
    if pk2 > 0:
        master = master * (0.94 / pk2)

    # Clean fade-in & smooth outro tail to exact digital silence
    fi = int(0.004 * SR)
    fo = int(0.180 * SR)
    master[:fi] *= np.linspace(0.0, 1.0, fi)[:, None]
    master[-fo:] *= (np.linspace(1.0, 0.0, fo) ** 1.8)[:, None]
    master[-240:] = 0.0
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
    wav_path = os.path.join(out_dir, "audio_v2.wav")
    print("Synthesizing V2 15.000s upbeat G-Major soundtrack...")
    audio = build_v2_soundtrack()
    write_wav(wav_path, audio)
    rms = np.sqrt(np.mean(audio ** 2))
    print(f"Done! {wav_path} | Peak: {20*np.log10(np.max(np.abs(audio))):.2f} dBFS | RMS: {20*np.log10(max(rms,1e-9)):.2f} dBFS")
