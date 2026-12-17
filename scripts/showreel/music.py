"""The showreel's soundtrack, synthesised from scratch so nobody else owns a note of it.

120 BPM, so one bar is two seconds and every cut in reel.html lands on a beat.
Usage: python music.py out.wav
"""
import sys
import wave

import numpy as np

SR, LEN = 48000, 52.0
N = int(SR * LEN)
rng = np.random.default_rng(11)
dry, wet, duck = np.zeros((N, 2)), np.zeros((N, 2)), np.zeros((N, 2))  # duck = ducked by the kick
hz = lambda m: 440 * 2 ** ((m - 69) / 12)


def add(bus, sig, at, gain=1.0, pan=0.0, send=0.0):
    i = int(round(at * SR))
    if sig.ndim == 1:
        sig = np.stack([sig * np.cos((pan + 1) * np.pi / 4), sig * np.sin((pan + 1) * np.pi / 4)], 1) * 1.25
    if i < 0:
        sig, i = sig[-i:], 0
    k = min(len(sig), N - i)
    if k <= 0:
        return
    bus[i:i + k] += sig[:k] * gain
    if send:
        wet[i:i + k] += sig[:k] * gain * send


def tt(d):
    return np.arange(int(d * SR)) / SR


def band(x, lo, hi, slope=0.25):
    """Band-pass with soft edges, in the frequency domain."""
    X, f = np.fft.rfft(x, axis=0), np.fft.rfftfreq(len(x), 1 / SR)
    lf = np.log2(np.maximum(f, 1))
    g = 1 / (1 + np.exp(-(lf - np.log2(lo)) / slope)) / (1 + np.exp((lf - np.log2(hi)) / slope))
    return np.fft.irfft(X * (g[:, None] if x.ndim == 2 else g), len(x), axis=0)


def sweep(d, f0, f1, width=0.7, shape=1.0):
    """Noise whose colour travels from f0 to f1: whooshes and risers."""
    t, out = tt(d), np.zeros((int(d * SR), 2))
    c = np.log2(f0) + (np.log2(f1) - np.log2(f0)) * (t / d) ** shape
    n = rng.standard_normal((len(t), 2))
    for b in np.arange(np.log2(120), np.log2(15000), 0.5):
        out += band(n, 2 ** (b - .25), 2 ** (b + .25), .08) * np.exp(-((b - c) / width) ** 2)[:, None]
    return out


def kick(v=1.0):
    t = tt(.42)
    ph = 2 * np.pi * np.cumsum(47 + 120 * np.exp(-t * 38)) / SR
    return (np.sin(ph) * np.exp(-t * 8.5) + .25 * np.exp(-t * 400) * rng.standard_normal(len(t))) * v


def clap():
    t = tt(.28)
    e = sum(np.where(t >= d, np.exp(-(t - d) * 70), 0) for d in (0, .011, .022)) * .5 + np.exp(-t * 22) * .5
    return band(rng.standard_normal(len(t)), 900, 6500) * e


def hat(dec=60):
    t = tt(.12)
    return band(rng.standard_normal(len(t)), 7500, 15000) * np.exp(-t * dec)


def boom(f=41, d=1.9):
    t = tt(d)
    ph = 2 * np.pi * np.cumsum(f + 46 * np.exp(-t * 16)) / SR
    return np.tanh(1.5 * np.sin(ph) * np.exp(-t * 2.4)) * np.minimum(1, t * 400)


def pluck(m, d=1.1, bright=1.0):
    """A struck, wooden-glass tone: a little FM that closes as it rings."""
    t, f = tt(d), hz(m)
    mod = np.sin(2 * np.pi * f * 3.0 * t) * 1.5 * bright * np.exp(-t * 13)
    s = np.sin(2 * np.pi * f * t + mod) * np.exp(-t * 4.6) + .22 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 8)
    return s * np.minimum(1, t * 900) * np.minimum(1, (d - t) * 60)


def keys(m, d=3.2):
    t, f = tt(d), hz(m)
    s = sum(a * np.sin(2 * np.pi * f * h * (1 + .00035 * h * h) * t) * np.exp(-t * (1.0 + .75 * h)) for h, a in ((1, 1), (2, .42), (3, .2), (4, .1), (5, .05)))
    return s * np.minimum(1, t * 350) * np.minimum(1, (d - t) * 8)


def pad(notes, d, c0, c1, at=.35, rel=.7):
    """Detuned saws built from harmonics, so the filter can open smoothly."""
    t = tt(d + rel)
    cut = np.exp(np.interp(t, [0, d], [np.log(c0), np.log(c1)]))
    env = np.minimum(1, t / at) ** 1.5 * np.clip((d + rel - t) / rel, 0, 1) ** 1.5
    out = np.zeros((len(t), 2))
    for m in notes:
        for det, side in ((-.07, 0), (.06, 1), (0, 2)):
            f, p = hz(m + det), rng.random() * 6.28
            for h in range(1, int(min(4500, c1 * 2.2) / f) + 1):
                s = np.sin(2 * np.pi * f * h * t + p * h) / h / (1 + (f * h / cut) ** 4)
                if side == 2:
                    out += s[:, None] * .6
                else:
                    out[:, side] += s
    return out * env[:, None] / len(notes)


def bass(m, d):
    t, f = tt(d), hz(m)
    s = np.tanh(1.7 * (np.sin(2 * np.pi * f * t) + .28 * np.sin(4 * np.pi * f * t) + .08 * np.sin(6 * np.pi * f * t)))
    return s * np.minimum(1, t * 220) * np.minimum(1, (d - t) * 45) * np.exp(-t * .9)


# ---------------------------------------------------------------- harmony
CH = [(35, [54, 57, 62, 64]), (31, [54, 59, 62, 66]), (38, [54, 57, 62, 66]), (33, [52, 57, 61, 64])]  # Bm11 Gmaj7 D A
bar = lambda t: CH[int(t // 2) % 4]
lev = lambda t, k: float(np.interp(t, [a for a, _ in k], [b for _, b in k]))

for b in range(23):
    t0 = b * 2.0
    c0 = lev(t0, [(0, 260), (4, 900), (8, 1300), (16, 700), (20, 900), (22, 1700), (36, 2100), (42, 800), (46, 2400)])
    c1 = lev(t0 + 2, [(0, 260), (3.9, 1100), (4, 900), (8, 1300), (16, 700), (20, 1200), (22, 1700), (36, 2100), (42, 800), (46, 2400)])
    add(duck, band(pad(bar(t0)[1], 2.0, c0 * 1.5, max(c0, c1) * 1.5), 190, 9000), t0, .2 if 4 <= t0 < 16 or t0 >= 20 else .26, send=.5)
end = [50, 57, 62, 66, 69]
add(dry, pad(end, 4.4, 3000, 600, at=.05, rel=1.5), 46.0, .24, send=.6)

# ---------------------------------------------------------------- rhythm
groove = lambda t: 4 <= t < 15.9 or 20 <= t < 45.4
kicks = [i * .5 for i in range(104) if groove(i * .5)]
for t in kicks:
    add(dry, kick(), t, .74 if t >= 8 else .56)
for i in range(52):
    t = i + .5
    if 8 <= t < 15.9 or 22 <= t < 45.4:
        add(dry, clap(), t, .62, send=.3)
for i in range(52 * 8):
    t = i * .125
    if 8 <= t < 15.9 or 22 <= t < 45.4:
        add(dry, hat(38 if i % 4 == 2 else 95), t, (.52 if i % 4 == 2 else .2 if i % 2 == 0 else .12), pan=.25 if i % 2 else -.15)
    elif 5.9 <= t < 8 or 16 <= t < 22:
        add(dry, hat(95), t, .2 if i % 4 == 2 else .09, pan=.3)
for i in range(16):  # the fill into SmartStay
    add(dry, clap(), 21 + i / 16, .04 + .012 * i, send=.2)

for b in range(2, 23):
    t0 = b * 2.0
    root = bar(t0)[0]
    if 16 <= t0 < 20:
        add(dry, bass(root, 1.9), t0, .17)
        continue
    for o, d, up in ((0, .42, 0), (.75, .2, 0), (1.0, .36, 0), (1.5, .2, 12), (1.75, .22, 7)):
        if t0 + o < 45.4:
            add(duck, bass(root + up, d), t0 + o, .34 if t0 >= 8 else .28)

# ---------------------------------------------------------------- melody
arp = [0, 2, 1, 3, 2, 0, 3, 1]
for i in range(46 * 4):
    t = i * .25
    n = bar(t)[1]
    if t < 4:
        if i % 2 == 0 or t > 2.9:
            v = .10 + .02 * t
            add(dry, pluck(n[arp[i % 8]] + 12, bright=.5), t, v * 1.5, pan=-.35 if i % 2 else .35, send=.6)
    elif 16 <= t < 20:
        add(dry, pluck(n[arp[i % 8]] + 24, 1.4, .7), t, .17, pan=np.sin(i * .9) * .6, send=.8)
    elif t < 45.4 and (t >= 8 or i % 2 == 0):
        p = pluck(n[arp[i % 8]] + (24 if i % 8 in (3, 6) and t >= 22 else 12), bright=.9)
        v = .25 if i % 4 == 0 else .175
        add(dry, p, t, v, pan=-.3 if i % 2 else .3, send=.35)
        add(dry, p, t + .375, v * .34, pan=.7 if i % 2 else -.7, send=.3)
for t, m in ((4.75, 66), (5.25, 69), (6, 73), (7, 71), (16, 78), (16.75, 76), (17.5, 73), (18, 74), (18.75, 73), (19.5, 69), (24, 74), (25, 73), (26, 69), (27, 71), (28, 78), (29.5, 76), (30, 74), (31, 73), (42, 69), (42.5, 71), (43, 73), (43.5, 74), (44, 76), (44.5, 78), (45, 81)):
    add(dry, keys(m), t, .2, pan=.1, send=.5)
for t, m in ((46, 50), (46, 57), (46, 66), (46.5, 69), (46.75, 73), (47.35, 76), (47.75, 78), (48.25, 74), (49, 81)):
    add(dry, keys(m, 4.5), t, .17, pan=(m - 66) / 40, send=.7)

# ---------------------------------------------------------------- sound for picture
for t in (8, 12, 16, 20, 22, 25, 32, 36, 37.5, 39, 40.5, 42):  # each line that opens into a scene
    w = sweep(.75, 500, 7500, .8, .8)
    e = np.interp(tt(.75), [0, .42, .75], [0, 1, 0]) ** 2
    add(dry, w * e[:, None], t - .42, .30, send=.3)
w = sweep(1.5, 4200, 260, .9)
add(dry, w * (np.interp(tt(1.5), [0, .12, 1.5], [0, 1, 0]) ** 1.6)[:, None], 4.0, .26, send=.4)  # the camera pulls back
for i in range(6):
    w = sweep(.3, 900, 5200)
    add(dry, w * (np.sin(np.pi * tt(.3) / .3) ** 2)[:, None], 27.78 + i * .06, .15, pan=0, send=.2)  # Velora's strips
for t, g in ((4, .55), (8, .4), (12, .3), (22, .45), (28, .5), (32, .35), (36, .42), (37.5, .42), (39, .42), (40.5, .42), (46, .6)):
    add(dry, boom(), t, g, send=.12)
for a, d, g in ((2.0, 2.0, .30), (21, 1.0, .16), (44.4, 1.55, .26)):  # risers
    w = sweep(d, 260, 9000, .9, 1.3)
    add(dry, w * ((tt(d) / d) ** 2.2 * np.minimum(1, (d - tt(d)) * 90))[:, None], a, g, send=.3)


def tick(f, d=.05):
    t = tt(d)
    return np.sin(2 * np.pi * f * t) * np.exp(-t * 110) + .3 * band(rng.standard_normal(len(t)), 2500, 9000) * np.exp(-t * 300)


for i in range(20):  # the wireframe being drawn
    add(dry, tick(1500 + i * 70), 2.32 + i * .032, .07, pan=(i % 5 - 2) * .25, send=.25)
for t, f in ((13, 900), (14, 420)):  # two taps on the same date
    add(dry, tick(f, .09), t, .5, send=.35)
add(dry, pluck(86, 1.0, .4), 13.02, .16, send=.5)
for k, m in enumerate((47, 46)):
    add(dry, pluck(m, .35, 1.6), 14.02 + k * .11, .2, send=.2)  # refused
for i in range(15):
    add(dry, tick(2600), 13.12 + i * .115, .055, pan=.4)
for k, m in enumerate((78, 81, 86)):
    add(dry, pluck(m, 1.3, .6), 14.85 + k * .09, .2, send=.6)  # booked
t = tt(1.25)  # the document scan
add(dry, np.sin(2 * np.pi * np.cumsum(300 + 620 * (t / 1.25)) / SR) * np.sin(np.pi * t / 1.25) ** .6 * (.6 + .4 * np.sin(2 * np.pi * 16 * t)), 32.75, .045, send=.7)
for k, d in enumerate((.36, .45, .62, .75, .98)):
    add(dry, tick(1250 - k * 60, .08), 32.75 + d, .2, send=.3)
for i in range(7):
    add(dry, pluck((62, 66, 69, 73, 74, 78, 81)[i], .8, .7), 40.55 + i * .0625, .13, pan=(i - 3) / 4, send=.4)
for i in range(4):
    add(dry, boom(58 - i * 4, .5), 42.5 + i * .5, .28, send=.25)

# ---------------------------------------------------------------- mix
env = np.ones(N)
for k in kicks:
    i, d = int(k * SR), int(.3 * SR)
    j = min(N, i + d)
    env[i:j] = np.minimum(env[i:j], (.35 + .65 * (np.arange(d) / d) ** .8)[:j - i])
ir_t = tt(2.6)
ir = band(rng.standard_normal((len(ir_t), 2)), 260, 6200) * (np.exp(-ir_t * 2.7) * np.minimum(1, ir_t * 60))[:, None]
ir /= np.sqrt((ir ** 2).sum(0))
F = N + len(ir)
rev = np.fft.irfft(np.fft.rfft(wet, F, axis=0) * np.fft.rfft(ir, F, axis=0), F, axis=0)[:N]
mix = dry + duck * env[:, None] + rev * .55
mix = band(mix, 28, 17500, .06)
# the quiet scenes stay quiet: the opening line, the invitations, the closing card
mix *= np.interp(np.arange(N) / SR, [0, 3.95, 4, 7.95, 8, 15.9, 16.1, 19.5, 20, 22, 45.4, 46, 48], [.42, .72, .8, .8, .92, .92, .6, .68, .85, 1, 1, .95, .6])[:, None]
mix /= np.percentile(np.abs(mix), 99.9)
mix = np.tanh(mix * .8) * .95
mix *= np.interp(np.arange(N) / SR, [0, .02, 50.2, 51.95], [0, 1, 1, 0])[:, None]
with wave.open(sys.argv[1], "wb") as f:
    f.setnchannels(2), f.setsampwidth(2), f.setframerate(SR)
    f.writeframes((np.clip(mix, -1, 1) * 32767).astype("<i2").tobytes())
print("ok", round(float(np.sqrt((mix ** 2).mean())), 3))
