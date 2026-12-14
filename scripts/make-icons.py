"""Draws the Habitz icon set: an open progress ring with a check, amber dot at the ring's end.

Usage: python scripts/make-icons.py <out-dir>   (needs Pillow; copy the results into assets/images and store/)
"""
import math, sys, os
from PIL import Image, ImageDraw

MOSS = (47, 111, 79, 255)
PAPER = (247, 245, 240, 255)
AMBER = (227, 155, 45, 255)
S = 4096  # draw big, downsample for smooth edges


def mark(size, ring, check, dot, scale=1.0):
    """Transparent canvas of `size` with the mark centred; scale = mark diameter / size."""
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    c = S / 2
    r = S * scale / 2
    w = r * 0.20
    box = [c - r + w / 2, c - r + w / 2, c + r - w / 2, c + r - w / 2]
    start, end = -50, 250  # degrees, PIL measures clockwise from 3 o'clock
    d.arc(box, start=start, end=end, fill=ring, width=int(w))
    rr = r - w
    for a in (start, end):  # round caps
        x, y = c + rr * math.cos(math.radians(a)), c + rr * math.sin(math.radians(a))
        col = dot if a == start else ring
        rad = w / 2 if a == end else w * 0.72
        d.ellipse([x - rad, y - rad, x + rad, y + rad], fill=col)
    # check mark
    cw = w * 0.92
    pts = [(c - r * 0.36, c + r * 0.02), (c - r * 0.08, c + r * 0.30), (c + r * 0.40, c - r * 0.24)]
    d.line(pts, fill=check, width=int(cw), joint='curve')
    for x, y in (pts[0], pts[2]):
        d.ellipse([x - cw / 2, y - cw / 2, x + cw / 2, y + cw / 2], fill=check)
    return im.resize((size, size), Image.LANCZOS)


def on_bg(size, bg, scale, ring=PAPER, check=PAPER, dot=AMBER):
    base = Image.new('RGBA', (size, size), bg)
    base.alpha_composite(mark(size, ring, check, dot, scale))
    return base


out = sys.argv[1]
os.makedirs(out, exist_ok=True)
on_bg(1024, MOSS, 0.56).convert('RGB').save(f'{out}/icon.png')
mark(1024, PAPER, PAPER, AMBER, 0.40).save(f'{out}/android-icon-foreground.png')
Image.new('RGBA', (1024, 1024), MOSS).save(f'{out}/android-icon-background.png')
W = (255, 255, 255, 255)
mark(1024, W, W, W, 0.40).save(f'{out}/android-icon-monochrome.png')
# Android status bar: white on transparent, filling the canvas (the launcher icon's safe-zone padding makes it tiny)
mark(96, W, W, W, 0.94).save(f'{out}/notification-icon.png')
mark(1024, MOSS, MOSS, AMBER, 0.9).save(f'{out}/splash-icon.png')
mark(1024, PAPER, PAPER, AMBER, 0.9).save(f'{out}/splash-icon-dark.png')
on_bg(48, MOSS, 0.62).save(f'{out}/favicon.png')
# Play Store
on_bg(512, MOSS, 0.56).convert('RGB').save(f'{out}/play-icon-512.png')

from PIL import ImageFont
fg = Image.new('RGBA', (1024, 500), MOSS)
fg.alpha_composite(mark(300, PAPER, PAPER, AMBER, 0.9), (90, 100))
d = ImageDraw.Draw(fg)
d.text((440, 150), 'Habitz', font=ImageFont.truetype('C:/Windows/Fonts/georgiab.ttf', 110), fill=PAPER)
d.text((444, 290), 'Small habits, kept gently.', font=ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', 40), fill=(220, 235, 226, 255))
fg.convert('RGB').save(f'{out}/feature-graphic.png')
