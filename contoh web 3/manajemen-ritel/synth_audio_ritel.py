#!/usr/bin/env python3
"""
Prodi Manajemen Ritel UIM (V2 Redesigned) — 15.000s Fizzy K-Pop "Soda Pop" Vibe Soundtrack
100% code-synthesized 48kHz stereo audio (zero external samples).
Tempo: 128.57 BPM (EXACT 14 frames/beat @ 30fps -> 1 beat = 0.466667s!)
Key: C Major (super bright, fizzy, bubbly bubblegum K-Pop boy-group chorus bounce!)
Signature Sounds:
  - Fizzy soda-can *PSSSH-POP!* + sparkling carbonation bubbles
  - Punchy K-Pop synth-brass chorus stabs (FMaj9 -> G13 -> Em7 -> Am9 -> Dm9 -> G13 -> CMaj9)
  - Catchy bouncy bubblegum vocal-pluck earworm hook
  - Slap-disco octave funk bass + crisp handclaps + tambourine/shaker 16ths
  - Retail Foley: Barcode scanner *BEEP!*, Thermal receipt clicks, Cash register "Cha-Ching!",
    and real reverse-buffer audio scrub rewind!
"""

import os
import wave
import numpy as np
from scipy import signal

SR = 48000
DURATION = 15.0
N_SAMPLES = int(SR * DURATION)
BEAT = 14.0 / 30.0  # 0.4666667s -> 128.5714 BPM (exact integer 14 frames per beat!)

rng = np.random.default_rng(20261209)


def midi_to_hz(m):
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))


def make_stereo(mono, pan=0.0):
    a = (pan + 1.0) * 0.25 * np.pi
    return np.stack([mono * np.cos(a), mono * np.sin(a)], axis=-1)


def add_at(buf, sound, t_sec, gain=1.0):
    start = int(round(t_sec * SR))
    if start >= len(buf):
        return
    if sound.ndim == 1:
        sound = make_stereo(sound, 0.0)
    end = start + len(sound)
    s0 = 0
    if start < 0:
        s0 = -start
        start = 0
    if end > len(buf):
        sound = sound[: len(buf) - start + s0]
        end = len(buf)
    if s0 < len(sound) and start < end:
        buf[start:end] += sound[s0 : s0 + (end - start)] * gain


def lp_filter(x, hz, order=2):
    wn = np.clip(hz / (SR * 0.5), 1e-4, 0.99)
    sos = signal.butter(order, wn, btype="low", output="sos")
    return signal.sosfilt(sos, x) if x.ndim == 1 else np.stack([signal.sosfilt(sos, x[:, 0]), signal.sosfilt(sos, x[:, 1])], axis=-1)


def hp_filter(x, hz, order=2):
    wn = np.clip(hz / (SR * 0.5), 1e-4, 0.99)
    sos = signal.butter(order, wn, btype="high", output="sos")
    return signal.sosfilt(sos, x) if x.ndim == 1 else np.stack([signal.sosfilt(sos, x[:, 0]), signal.sosfilt(sos, x[:, 1])], axis=-1)


def bp_filter(x, lo, hi, order=2):
    w0 = np.clip(lo / (SR * 0.5), 1e-4, 0.98)
    w1 = np.clip(hi / (SR * 0.5), w0 + 1e-4, 0.99)
    sos = signal.butter(order, [w0, w1], btype="band", output="sos")
    return signal.sosfilt(sos, x) if x.ndim == 1 else np.stack([signal.sosfilt(sos, x[:, 0]), signal.sosfilt(sos, x[:, 1])], axis=-1)


def bandlimited_saw(phase, harmonics=10):
    out = np.zeros_like(phase)
    for k in range(1, harmonics + 1):
        out += ((-1.0) ** (k + 1)) * np.sin(k * phase) / k
    return out * (2.0 / np.pi)


# ==================== FIZZY SODA-POP & RETAIL FOLEY ====================

def synth_soda_pop_fizz(dur=0.38):
    """Crisp carbonated soda-can tab *POP!* + sparkling fizzy effervescence!"""
    n = int(SR * dur)
    t = np.arange(n) / SR
    # Hollow pop chirp (upward pitch sweep 340 -> 960 Hz in 32ms)
    f_pop = 340.0 + 680.0 * (1.0 - np.exp(-t * 95.0))
    pop = np.sin(2.0 * np.pi * np.cumsum(f_pop) / SR) * np.exp(-t * 68.0) * 0.85
    # Crisp carbonated hiss (high-passed stereo sparkle noise)
    fizz_l = hp_filter(rng.standard_normal(n), 4800.0) * (1.0 - np.exp(-t * 140.0)) * np.exp(-t * 7.5) * 0.42
    fizz_r = hp_filter(rng.standard_normal(n), 5200.0) * (1.0 - np.exp(-t * 140.0)) * np.exp(-t * 7.5) * 0.42
    # Tiny rising bubble blips
    bub = np.zeros(n)
    for b_t, b_f in [(0.05, 1100), (0.11, 1550), (0.17, 2100), (0.24, 2600)]:
        dt = np.maximum(0.0, t - b_t)
        m = (t >= b_t) & (dt < 0.045)
        bub[m] += np.sin(2.0 * np.pi * (b_f + dt[m] * 9000.0) * dt[m]) * np.exp(-dt[m] * 75.0) * 0.25
    return np.stack([pop + fizz_l + bub, pop + fizz_r + bub * 0.8], axis=-1)


def synth_barcode_beep(dur=0.11):
    """Bright retail barcode scanner *BEEP!* tuned to G7 (3136 Hz) in C Major."""
    n = int(SR * dur)
    t = np.arange(n) / SR
    f = 3135.96  # G7 — sparkling in C Major!
    sig = np.sin(2.0 * np.pi * f * t) + 0.14 * np.sin(2.0 * np.pi * f * 2.0 * t)
    env = np.minimum(1.0, t / 0.004) * np.minimum(1.0, np.maximum(0.0, (dur - t) / 0.016))
    return make_stereo(sig * env * 0.68, 0.0)


def synth_card_pop(midi_note=84, pan=0.0):
    """Playful bubbly pop-bloop accent on each retail card slam!"""
    n = int(SR * 0.16)
    t = np.arange(n) / SR
    f0 = midi_to_hz(midi_note)
    f = f0 * (0.72 + 0.35 * (1.0 - np.exp(-t * 85.0)))
    sig = np.sin(2.0 * np.pi * np.cumsum(f) / SR) + 0.22 * np.sin(2.0 * np.pi * f0 * 2.0 * t) * np.exp(-t * 32.0)
    env = (1.0 - np.exp(-t * 950.0)) * np.exp(-t * 22.0)
    return make_stereo(sig * env * 0.62, pan)


def synth_printer_tick(pitch_mul=1.0, pan=0.0):
    n = int(SR * 0.022)
    t = np.arange(n) / SR
    imp = bp_filter(rng.standard_normal(n), 1900 * pitch_mul, 7000 * pitch_mul) * np.exp(-t * 210.0)
    ton = np.sin(2.0 * np.pi * 2400.0 * pitch_mul * t) * np.exp(-t * 260.0) * 0.42
    return make_stereo((imp * 0.8 + ton) * 0.72, pan)


def synth_cash_register_bell(dur=0.48):
    n = int(SR * dur)
    t = np.arange(n) / SR
    click = bp_filter(rng.standard_normal(n), 950, 5600) * np.exp(-t * 140.0) * 0.62
    tb = np.maximum(0.0, t - 0.015)
    gate = (t >= 0.015).astype(np.float64)
    # Sparkling C7/G7 metallic bell overtones
    partials = [(2093.0, 1.0, 4.4), (4186.0, 0.55, 6.5), (5587.7, 0.35, 9.0), (8372.0, 0.18, 13.0)]
    bell = np.zeros(n)
    for f, a, d in partials:
        bell += np.sin(2.0 * np.pi * f * tb) * a * np.exp(-tb * d)
    bell *= gate * (1.0 - np.exp(-tb * 900.0))
    return np.stack([click * 0.8 + bell * 0.55, click * 0.7 + bell * 0.55], axis=-1) * np.minimum(1.0, (dur - t) / 0.04)[:, None]


def synth_whoosh(dur=0.30, f0=480.0, f1=7800.0, pan0=-0.7, pan1=0.7):
    n = int(SR * dur)
    t = np.arange(n) / SR
    u = t / dur
    nl = rng.standard_normal(n); nr = rng.standard_normal(n)
    freqs = f0 * ((f1 / f0) ** (u ** 1.4))
    bands = np.geomspace(min(f0, f1) * 0.8, max(f0, f1) * 1.08, 7)
    ol = np.zeros(n); or_ = np.zeros(n)
    lf = np.log(freqs)
    for b in bands:
        w = np.exp(-0.5 * ((lf - np.log(b)) / 0.44) ** 2)
        ol += bp_filter(nl, b * 0.72, b * 1.38) * w
        or_ += bp_filter(nr, b * 0.72, b * 1.38) * w
    env = np.sin(np.pi * (u ** 0.75)) ** 1.25
    pan = pan0 + (pan1 - pan0) * u
    a = (pan + 1.0) * 0.25 * np.pi
    return np.stack([ol * 0.48 * env * np.cos(a), or_ * 0.48 * env * np.sin(a)], axis=-1)


# ==================== BUBBLY K-POP "SODA POP" CHORUS INSTRUMENTS ====================

def synth_kpop_kick(dur=0.28):
    """Super punchy, bouncy modern K-Pop dance-pop kick!"""
    n = int(SR * dur)
    t = np.arange(n) / SR
    f = 54.0 + 165.0 * np.exp(-t * 60.0)
    body = np.sin(2.0 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 13.5)
    click = np.sin(2.0 * np.pi * 2700.0 * t) * np.exp(-t * 360.0) * 0.30
    out = np.tanh((body * 1.18 + click) * 1.28) * np.minimum(1.0, (dur - t) / 0.012)
    return make_stereo(out, 0.0)


def synth_kpop_clap_snare(dur=0.20):
    """Crisp, bright layered K-Pop handclaps + snappy pop snare!"""
    n = int(SR * dur)
    t = np.arange(n) / SR
    env = (
        np.exp(-t * 145.0)
        + 0.90 * np.exp(-np.maximum(0.0, t - 0.008) * 115.0) * (t >= 0.008)
        + 0.78 * np.exp(-np.maximum(0.0, t - 0.017) * 42.0) * (t >= 0.017)
    )
    nl = bp_filter(rng.standard_normal(n), 1300, 8600) * env * 0.68
    nr = bp_filter(rng.standard_normal(n), 1400, 9000) * env * 0.68
    pop = np.sin(2.0 * np.pi * (290 * np.exp(-t * 32) + 185) * t) * np.exp(-t * 38.0) * 0.42
    return np.tanh(np.stack([nl + pop, nr + pop], axis=-1) * 1.15)


def synth_tamb_hat(dur=0.065, accent=1.0, pan=0.0):
    """Sparkly K-Pop disco tambourine / crisp open-ish hi-hat!"""
    n = int(SR * dur)
    t = np.arange(n) / SR
    noise = hp_filter(rng.standard_normal(n), 7600)
    # Metallic jingle shimmer
    jingle = (np.sin(2.0 * np.pi * 6400 * t) + np.sin(2.0 * np.pi * 8900 * t) + np.sin(2.0 * np.pi * 10700 * t)) * 0.14
    env = (1.0 - np.exp(-t * 1400.0)) * np.exp(-t * (38.0 if accent > 1.0 else 74.0))
    return make_stereo((noise * 0.65 + jingle) * env * accent, pan)


def synth_soda_bass(midi_note, dur=0.32, pop=1.25):
    """Super bouncy, rubbery K-Pop funk-disco slap synth-bass!"""
    n = int(SR * dur)
    t = np.arange(n) / SR
    hz = midi_to_hz(midi_note)
    ph = 2.0 * np.pi * hz * t
    saw = bandlimited_saw(ph, 10)
    sub = np.sin(ph)
    warm = lp_filter(saw * 0.62 + sub * 0.88, 520.0, 3)
    slap = bp_filter(saw, 720.0, 2400.0, 2) * np.exp(-t * 22.0) * 0.72 * pop
    env = (1.0 - np.exp(-t * 520.0)) * (0.42 + 0.58 * np.exp(-t * 4.5))
    env *= np.minimum(1.0, (dur - t) / 0.015)
    return make_stereo(np.tanh((warm + slap) * 1.25) * env, 0.0)


def synth_brass_stab(midi_notes, dur=0.30, bright=1.2):
    """Punchy, joyful, staccato K-Pop Synth-Brass chorus stab!"""
    n = int(SR * dur)
    t = np.arange(n) / SR
    L = np.zeros(n); R = np.zeros(n)
    detunes = [-0.10, 0.0, 0.10]
    pans = [-0.75, 0.0, 0.75]
    for note in midi_notes:
        for d, p in zip(detunes, pans):
            hz = midi_to_hz(note + d)
            # Quick brass pitch lip-scoop (+0.18 semitone settle in 18ms)
            f_inst = hz * (1.0 - 0.012 * np.exp(-t * 120.0))
            ph = 2.0 * np.pi * np.cumsum(f_inst) / SR + rng.uniform(0, 2 * np.pi)
            s = bandlimited_saw(ph, max(4, min(10, int((SR * 0.34) / hz))))
            a = (p + 1.0) * 0.25 * np.pi
            L += s * np.cos(a); R += s * np.sin(a)
    norm = 1.0 / (len(midi_notes) * len(detunes) * 0.34)
    st = np.stack([L * norm, R * norm], axis=-1)
    # Classic brassy filter bloom (fast open -> crisp decay)
    lo = lp_filter(st, 1200, 2)
    hi = lp_filter(st, 7200 * bright, 2)
    f_env = (1.0 - np.exp(-t * 85.0)) * np.exp(-t * 6.0)
    mix = lo * 0.38 + hi * (f_env[:, None] * 0.92)
    amp = (1.0 - np.exp(-t * 450.0)) * (np.minimum(1.0, np.maximum(0.0, (dur - t) / 0.045)) ** 1.1)
    return np.tanh(mix * 1.15) * amp[:, None]


def synth_bubbly_lead(midi_note, dur=0.22, pan=0.0):
    """Super cheerful, sparkling, fizzy bubblegum K-Pop bell-synth hook!"""
    n = int(SR * dur)
    t = np.arange(n) / SR
    f = midi_to_hz(midi_note)
    # Cute bright vocal-bell FM synth with delicate vibrato
    vib = 1.0 + 0.004 * np.sin(2.0 * np.pi * 6.0 * t) * np.minimum(1.0, t / 0.08)
    ph = 2.0 * np.pi * np.cumsum(f * vib) / SR
    fm = 2.2 * np.exp(-t * 20.0) * np.sin(2.0 * np.pi * f * 2.0 * t)
    car = np.sin(ph + fm)
    sparkle = np.sin(2.0 * np.pi * f * 3.0 * t) * np.exp(-t * 24.0) * 0.24
    # Add light glossy square/triangle sheen
    body = car * 0.82 + sparkle + np.tanh(car * 2.2) * 0.16
    env = (1.0 - np.exp(-t * 700.0)) * (0.45 + 0.55 * np.exp(-t * 8.0))
    env *= np.minimum(1.0, (dur - t) / 0.025)
    return make_stereo(body * env * 0.78, pan)


def synth_sunny_pad(midi_notes, dur=1.0, attack=0.012, release=0.22):
    """Glossy sunlit bubblegum pop electric piano / supersaw chord bed."""
    n = int(SR * dur)
    t = np.arange(n) / SR
    L = np.zeros(n); R = np.zeros(n)
    for idx, note in enumerate(midi_notes):
        hz = midi_to_hz(note)
        p = ((idx / max(1, len(midi_notes) - 1)) * 2.0 - 1.0) * 0.75
        a = (p + 1.0) * 0.25 * np.pi
        ph = 2.0 * np.pi * hz * t + rng.uniform(0, 2 * np.pi)
        s = bandlimited_saw(ph, max(3, min(8, int((SR * 0.32) / hz)))) * 0.55 + np.sin(ph) * 0.55
        L += s * np.cos(a); R += s * np.sin(a)
    norm = 1.0 / (len(midi_notes) * 0.45)
    st = lp_filter(np.stack([L * norm, R * norm], axis=-1), 4600, 2)
    amp = np.minimum(1.0, t / max(attack, 0.005)) * (np.minimum(1.0, np.maximum(0.0, (dur - t) / max(release, 0.02))) ** 1.2)
    return st * amp[:, None]


def stereo_reverb(x, wet=0.20):
    n = len(x)
    cl = [1487, 1741, 2017, 2309]
    cr = [1523, 1783, 2053, 2347]
    gs = [0.68, 0.65, 0.62, 0.59]

    def run(m, ds):
        acc = np.zeros(n)
        for d, g in zip(ds, gs):
            b = np.zeros(d + 1); b[d] = 1.0
            a = np.zeros(d + 1); a[0] = 1.0; a[d] = -g
            acc += signal.lfilter(b, a, m)
        return acc * 0.28

    rev = lp_filter(hp_filter(np.stack([run(x[:, 0], cl), run(x[:, 1], cr)], axis=-1), 260, 2), 7200, 2)
    return x * (1.0 - wet * 0.28) + rev * wet


def stereo_delay(x, delay_sec=BEAT * 0.375, fb=0.22, wet=0.17):
    d = int(round(delay_sec * SR))
    src = hp_filter(lp_filter(x, 5600), 420)
    tl = np.zeros(len(x)); tr = np.zeros(len(x))
    for k in range(1, 5):
        off = k * d
        if off >= len(x):
            break
        g = fb ** k
        if k % 2 == 1:
            tl[off:] += src[:-off, 1] * g; tr[off:] += src[:-off, 0] * g * 0.4
        else:
            tr[off:] += src[:-off, 0] * g; tl[off:] += src[:-off, 1] * g * 0.4
    return np.stack([x[:, 0] + tl * wet, x[:, 1] + tr * wet], axis=-1)


# ==================== MASTER "SODA POP" K-POP CHORUS ARRANGEMENT (C MAJOR, 128.57 BPM) ====================

def build_sodapop_soundtrack():
    drums = np.zeros((N_SAMPLES, 2), dtype=np.float64)
    melodic = np.zeros((N_SAMPLES, 2), dtype=np.float64)
    bass = np.zeros((N_SAMPLES, 2), dtype=np.float64)
    fx = np.zeros((N_SAMPLES, 2), dtype=np.float64)

    # C Major Sparkling K-Pop Chorus Harmony (Classic bubbly IV -> V -> iii -> vi -> ii -> V -> I!)
    FMaj9 = [53, 57, 60, 64, 67]  # F-A-C-E-G
    G13   = [55, 59, 62, 64, 69]  # G-B-D-E-A
    Em7   = [52, 55, 59, 62, 67]  # E-G-B-D-G
    Am9   = [45, 52, 55, 59, 60, 64]
    Dm9   = [50, 57, 60, 64, 65, 69]
    CMaj9 = [48, 55, 59, 62, 64, 67]

    # Helper: add a full 4-beat bubbly K-Pop Chorus Bar (1 bar = 4*BEAT = 1.8667s)
    def add_kpop_bar(start_beat, chord_a, bass_a, chord_b, bass_b, melody_pattern, brass_energy=1.0):
        t0 = start_beat * BEAT
        # Four-on-the-floor dance-pop kick + snappy handclaps on 2 & 4 + sparkling 16th tambourine!
        for b in range(4):
            tb = t0 + b * BEAT
            add_at(drums, synth_kpop_kick(0.28), tb, 0.96)
            if b in (1, 3):
                add_at(drums, synth_kpop_clap_snare(0.20), tb, 0.80)
            # Off-beat 8th pop tambourine / hat sparkle
            add_at(drums, synth_tamb_hat(0.065, 1.25, -0.35 if b % 2 == 0 else 0.35), tb + 0.5 * BEAT, 0.38)
            add_at(drums, synth_tamb_hat(0.045, 0.72,  0.40 if b % 2 == 0 else -0.40), tb + 0.25 * BEAT, 0.24)
            add_at(drums, synth_tamb_hat(0.045, 0.78, -0.40 if b % 2 == 0 else 0.40), tb + 0.75 * BEAT, 0.26)

        # Punchy K-Pop syncopated synth-brass stabs (beats 0, 0.75, 1.5, 2.0, 2.75, 3.5 -> pure Soda Pop bounce!)
        stab_rhythm = [
            (0.00, chord_a, 0.34, 0.58),
            (0.75, chord_a, 0.22, 0.48),
            (1.50, chord_a, 0.20, 0.44),
            (2.00, chord_b, 0.34, 0.60),
            (2.75, chord_b, 0.22, 0.48),
            (3.50, chord_b, 0.22, 0.50),
        ]
        for off_b, ch, d_s, g in stab_rhythm:
            add_at(melodic, synth_brass_stab(ch, d_s, 1.22), t0 + off_b * BEAT, g * brass_energy)

        # Warm sunny backing pad
        add_at(melodic, synth_sunny_pad(chord_a, 2.0 * BEAT, 0.012, 0.16), t0, 0.40)
        add_at(melodic, synth_sunny_pad(chord_b, 2.0 * BEAT, 0.012, 0.16), t0 + 2.0 * BEAT, 0.40)

        # Bouncy disco-funk octave slap bass!
        bass_pat = [
            (0.00, bass_a, 0.30, 0.86),
            (0.50, bass_a + 12, 0.16, 0.56),
            (0.75, bass_a, 0.22, 0.74),
            (1.50, bass_a + 12, 0.18, 0.60),
            (2.00, bass_b, 0.30, 0.88),
            (2.50, bass_b + 12, 0.16, 0.58),
            (2.75, bass_b, 0.22, 0.74),
            (3.50, bass_b + 7, 0.18, 0.62),  # Funky 5th turnaround!
        ]
        for off_b, bn, d_s, g in bass_pat:
            add_at(bass, synth_soda_bass(bn, d_s, 1.25), t0 + off_b * BEAT, g)

        # Bubbly earworm hook lead notes!
        for off_b, midi_n, dur_b, pan in melody_pattern:
            add_at(melodic, synth_bubbly_lead(midi_n, dur_b * BEAT, pan), t0 + off_b * BEAT, 0.54)

    # ---------- ACT 0: BARCODE SCAN + SODA-POP FIZZ IGNITION (B0 - B2 | 0.000s - 0.933s) ----------
    add_at(fx, synth_whoosh(0.24, 520, 4800, -0.5, 0.5), 0.04, 0.35)
    add_at(fx, synth_barcode_beep(0.11), 0.300, 0.76)        # Crisp POS *BEEP!*
    add_at(fx, synth_soda_pop_fizz(0.38), 0.450, 0.82)       # Fizzy soda-can *POP-PSSSH!*
    # Joyful 4-note ascending bubblegum pickup into B2!
    for i, nm in enumerate([72, 76, 79, 84]):
        add_at(melodic, synth_bubbly_lead(nm, 0.14, -0.45 + i * 0.3), 0.56 + i * 0.09, 0.48)
    add_at(drums, synth_kpop_clap_snare(0.16), 0.74, 0.60)
    add_at(drums, synth_kpop_clap_snare(0.16), 0.84, 0.72)

    # ---------- ACT 1: "AYO KULIAH MANAJEMEN RITEL!" (B2 - B6 | 0.933s - 2.800s) ----------
    # Super catchy, bouncy Soda-Pop style melody hook A!
    hook_a = [
        (0.00, 84, 0.45, -0.25), (0.50, 88, 0.45, 0.25), (1.00, 91, 0.42, -0.15), (1.50, 88, 0.42, 0.25),
        (2.00, 86, 0.45, -0.25), (2.50, 88, 0.45, 0.25), (3.00, 84, 0.65, 0.00),  (3.75, 79, 0.28, 0.30),
    ]
    add_kpop_bar(2, FMaj9, 41, G13, 43, hook_a, brass_energy=1.05)

    # ---------- ACT 2: 6 ICONIC RETAIL-BRAND-STYLE BIG CARDS (B6 - B14 | 2.800s - 6.533s) ----------
    hook_b = [
        (0.00, 84, 0.35, -0.35), (0.375, 84, 0.30, 0.35), (0.75, 88, 0.48, -0.20), (1.50, 91, 0.45, 0.30),
        (2.00, 93, 0.45, -0.25), (2.50, 91, 0.42, 0.25),  (3.00, 88, 0.50, -0.15), (3.50, 86, 0.45, 0.25),
    ]
    hook_c = [
        (0.00, 84, 0.42, -0.30), (0.50, 86, 0.42, 0.30),  (1.00, 88, 0.45, -0.20), (1.50, 91, 0.42, 0.25),
        (2.00, 95, 0.50, -0.20), (2.50, 93, 0.42, 0.30),  (3.00, 91, 0.55, 0.00),  (3.625, 88, 0.35, 0.20),
    ]
    add_kpop_bar(6,  Em7,   40, Am9,  45, hook_b, brass_energy=1.08)
    add_kpop_bar(10, Dm9,   38, G13,  43, hook_c, brass_energy=1.12)

    # Crisp bubbly pop accents synced to each of the 6 retail-brand big cards (every 0.62s from 2.80s!)
    card_notes = [79, 81, 83, 84, 86, 88]
    for ci, cn in enumerate(card_notes):
        tc = 2.800 + ci * 0.622
        add_at(fx, synth_card_pop(cn, -0.35 if ci % 2 == 0 else 0.35), tc, 0.56)

    # ---------- ACT 3: KAMPUS UIM FLAGSHIP REVEAL (B14 - B18 | 6.533s - 8.400s) ----------
    add_at(fx, synth_whoosh(0.28, 520, 8200, -0.75, 0.75), 6.38, 0.58)
    hook_campus = [
        (0.00, 88, 0.48, -0.25), (0.50, 91, 0.48, 0.25), (1.00, 96, 0.65, 0.00),  (1.75, 93, 0.32, 0.30),
        (2.00, 91, 0.48, -0.25), (2.50, 88, 0.48, 0.25), (3.00, 91, 0.65, 0.00),  (3.625, 93, 0.35, -0.25),
    ]
    add_kpop_bar(14, FMaj9, 41, G13, 43, hook_campus, brass_energy=1.10)
    add_at(fx, synth_whoosh(0.26, 480, 7400, 0.7, -0.7), 7.35, 0.50)  # Diagonal campus glass wipe

    # ---------- ACT 4A: KUITANSI HARGA (THERMAL RECEIPT BUILDUP | B18 - B20 | 8.400s - 9.333s) ----------
    # Crisp rhythmic thermal-printer ticks + ascending fizzy chord stabs!
    for i in range(10):
        add_at(fx, synth_printer_tick(0.95 + i * 0.05, -0.35 if i % 2 == 0 else 0.35), 8.400 + i * 0.064, 0.70)
    for i, (ch, bn) in enumerate([(Dm9, 38), (Em7, 40), (FMaj9, 41), (G13, 43)]):
        ts = 8.400 + i * 0.165
        add_at(melodic, synth_brass_stab(ch, 0.18, 1.25), ts, 0.60)
        add_at(bass, synth_soda_bass(bn, 0.16, 1.25), ts, 0.72)
        add_at(drums, synth_kpop_clap_snare(0.14), ts, 0.56)

    # 9.050s: ICONIC CASH REGISTER "CHA-CHING!" BELL right as TOTAL: SIAP JADI BOSS RITEL! stamps!
    add_at(fx, synth_cash_register_bell(0.48), 9.050, 0.90)

    # ---------- ACT 5 & 6: EUPHORIC "SODA POP" GRAND CHORUS FINALE (B22 - B32 | 10.267s - 15.000s) ----------
    # Built before Act 4B rewind so Act 4B genuinely rewinds the upbeat K-Pop track!
    add_at(fx, synth_soda_pop_fizz(0.42), 10.267, 0.72)  # Fizzy celebration pop right on the finale drop!

    hook_fin1 = [
        (0.00, 84, 0.35, -0.30), (0.375, 88, 0.32, 0.30), (0.75, 91, 0.52, -0.15), (1.50, 96, 0.50, 0.25),
        (2.00, 93, 0.45, -0.25), (2.50, 91, 0.45, 0.25),  (3.00, 88, 0.52, -0.15), (3.50, 91, 0.45, 0.25),
    ]
    hook_fin2 = [
        (0.00, 88, 0.42, -0.25), (0.50, 91, 0.42, 0.25),  (1.00, 93, 0.48, -0.15), (1.50, 95, 0.45, 0.25),
        (2.00, 96, 0.95,  0.00), (3.00, 91, 0.45, -0.30), (3.50, 96, 0.85,  0.00),
    ]
    add_kpop_bar(22, FMaj9, 41, G13,   43, hook_fin1, brass_energy=1.18)
    add_kpop_bar(26, Em7,   40, Am9,   45, hook_fin2, brass_energy=1.15)

    # Final Sparkling Resolution Bar (B30 - B32 | 14.000s - 15.000s): CMaj9 joyful tail!
    t_res = 30 * BEAT  # 14.000s
    add_at(drums, synth_kpop_kick(0.30), t_res, 0.95)
    add_at(drums, synth_kpop_clap_snare(0.22), t_res, 0.72)
    add_at(melodic, synth_brass_stab(CMaj9, 0.42, 1.30), t_res, 0.72)
    add_at(melodic, synth_sunny_pad(CMaj9, 0.94, 0.012, 0.55), t_res, 0.65)
    add_at(bass, synth_soda_bass(36, 0.72, 1.1), t_res, 0.78)
    add_at(melodic, synth_bubbly_lead(96, 0.68, 0.0), t_res, 0.56)
    add_at(fx, synth_barcode_beep(0.070), 14.78, 0.24)

    # ---------- STEREO BUS FX & BOUNCY SIDECHAIN ----------
    mel_fx = stereo_reverb(stereo_delay(melodic, BEAT * 0.375, 0.22, 0.18), wet=0.20)
    fx_wet = stereo_reverb(fx, wet=0.15)

    t_all = np.arange(N_SAMPLES) / SR
    sc = np.ones(N_SAMPLES)
    kick_beats = list(range(2, 18)) + list(range(22, 31))
    for kb in kick_beats:
        dt = t_all - kb * BEAT
        m = (dt >= 0.0) & (dt < 0.16)
        sc[m] = np.minimum(sc[m], 1.0 - 0.38 * np.exp(-dt[m] * 24.0))

    master = drums * 0.90 + (mel_fx * sc[:, None]) * 0.92 + (bass * (0.58 + 0.42 * sc[:, None])) * 0.84 + fx_wet * 0.88

    # ---------- ACT 4B: BARCODE-LASER FIZZY REWIND SCRUB (9.333s - 10.267s) ----------
    i_rew0 = int(round(9.333 * SR))
    i_scr0 = int(round(9.450 * SR))
    i_scr1 = int(round(10.190 * SR))
    i_drop = int(round(10.267 * SR))

    src_mix = master[:i_rew0].copy()
    master[i_rew0:i_drop] = 0.0

    add_at(master, synth_barcode_beep(0.085), 9.338, 0.66)
    add_at(master, synth_whoosh(0.18, 900, 8800, 0.0, 0.65), 9.333, 0.58)

    # Accelerating REVERSE-BUFFER TIME-SCRUB of the real bubbly K-Pop track (9.20s -> 0.95s)!
    n_sc = i_scr1 - i_scr0
    u_s = np.linspace(0.0, 1.0, n_sc)
    t_src = 9.20 - (9.20 - 0.95) * (u_s ** 1.28)
    pos = t_src * SR
    lo = np.clip(np.floor(pos).astype(int), 0, i_rew0 - 2)
    fr = (pos - lo)[:, None]
    rew_raw = src_mix[lo] * (1.0 - fr) + src_mix[lo + 1] * fr
    rew_bp = bp_filter(rew_raw, 480, 7200, 2) * 1.28 + rew_raw * 0.32
    mag_f = 580.0 + 2700.0 * (u_s ** 1.6)
    mag = np.sin(2.0 * np.pi * np.cumsum(mag_f) / SR) * (0.12 * np.sin(np.pi * u_s))
    env_r = (1.0 - np.exp(-u_s * 30.0)) * (1.0 - np.exp(-(1.0 - u_s) * 42.0))
    master[i_scr0:i_scr1] += np.stack([
        (rew_bp[:, 0] + mag) * env_r,
        (rew_bp[:, 1] - mag * 0.8) * env_r,
    ], axis=-1) * 0.88

    # Crisp 75ms pop vacuum silence (10.19 -> 10.265s) + tiny sparkle click right before chorus drop!
    add_at(master, synth_printer_tick(1.5, 0.0), 10.252, 0.45)

    # ---------- MASTERING ----------
    master = hp_filter(master, 30.0, 2)
    pk = np.max(np.abs(master))
    if pk > 0:
        master = master / pk * 1.12
    master = np.tanh(master * 0.90) / np.tanh(0.90)
    pk2 = np.max(np.abs(master))
    if pk2 > 0:
        master = master * (0.94 / pk2)

    fi = int(0.004 * SR)
    fo = int(0.160 * SR)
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
    wav_path = os.path.join(out_dir, "audio_ritel.wav")
    print("Synthesizing 15.000s bubbly 128.57 BPM Soda-Pop K-Pop soundtrack...")
    audio = build_sodapop_soundtrack()
    write_wav(wav_path, audio)
    rms = np.sqrt(np.mean(audio ** 2))
    print(f"Done! {wav_path} | Peak: {20*np.log10(np.max(np.abs(audio))):.2f} dBFS | RMS: {20*np.log10(max(rms,1e-9)):.2f} dBFS")
