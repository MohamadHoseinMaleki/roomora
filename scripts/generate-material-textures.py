#!/usr/bin/env python3
"""Generate lightweight material preview textures for Roomora (Task 004).

Outputs 256px JPEGs in public/textures/materials/. These are the downloadable,
size-capped texture previews of the procedural material catalog (see
src/data/materials.ts). The app runtime still paints its textures procedurally
(src/lib/textures.ts) so no texture is required to render; these files serve
as UI previews and as ready-to-use textures for future GLB material slots.

Re-run:  python3 scripts/generate-material-textures.py
"""
import math
import os
import random

from PIL import Image, ImageDraw

OUT = os.path.join(os.path.dirname(__file__), "..", "public", "textures", "materials")
SIZE = 256


def shade(hex_color: str, percent: int) -> tuple[int, int, int]:
    h = hex_color.lstrip("#")
    r, g, b = (int(h[i : i + 2], 16) for i in (0, 2, 4))
    t = 255 if percent >= 0 else 0
    p = abs(percent) / 100
    return tuple(round(c + (t - c) * p) for c in (r, g, b))


def wood(base: str, seed: int) -> Image.Image:
    rnd = random.Random(seed)
    img = Image.new("RGB", (SIZE, SIZE), shade(base, -10))
    dr = ImageDraw.Draw(img)
    plank_h = SIZE // 6
    for row in range(6):
        y = row * plank_h
        dr.rectangle([0, y, SIZE, y + plank_h], fill=shade(base, 6 if row % 2 == 0 else -7))
        for _ in range(7):
            gy = y + 5 + rnd.random() * (plank_h - 10)
            dr.line([(0, gy), (SIZE * 0.3, gy + rnd.uniform(-2, 2)), (SIZE * 0.7, gy + rnd.uniform(-2, 2)), (SIZE, gy)], fill=shade(base, -22), width=1)
        dr.rectangle([0, y, SIZE, y + 2], fill=shade(base, -38))
        joint = int((0.33 if row % 2 == 0 else 0.66) * SIZE)
        dr.rectangle([joint, y, joint + 2, y + plank_h], fill=shade(base, -38))
    return img


def parquet(base: str, seed: int) -> Image.Image:
    rnd = random.Random(seed)
    img = Image.new("RGB", (SIZE, SIZE), shade(base, -30))
    dr = ImageDraw.Draw(img)
    cell = SIZE // 4
    for ix in range(4):
        for iy in range(4):
            horiz = (ix + iy) % 2 == 0
            dr.rectangle([ix * cell + 2, iy * cell + 2, (ix + 1) * cell - 2, (iy + 1) * cell - 2], fill=shade(base, 7 if horiz else -8))
            for _ in range(5):
                if horiz:
                    gy = iy * cell + 6 + rnd.random() * (cell - 12)
                    dr.line([(ix * cell, gy), ((ix + 1) * cell, gy + rnd.uniform(-2, 2))], fill=shade(base, -24), width=1)
                else:
                    gx = ix * cell + 6 + rnd.random() * (cell - 12)
                    dr.line([(gx, iy * cell), (gx + rnd.uniform(-2, 2), (iy + 1) * cell)], fill=shade(base, -24), width=1)
    return img


def tiles(base: str, cells: int, grout: str) -> Image.Image:
    img = Image.new("RGB", (SIZE, SIZE), shade(grout, 0))
    dr = ImageDraw.Draw(img)
    cell = SIZE // cells
    for ix in range(cells):
        for iy in range(cells):
            dr.rectangle([ix * cell + 2, iy * cell + 2, (ix + 1) * cell - 2, (iy + 1) * cell - 2], fill=shade(base, 4 if (ix + iy) % 2 == 0 else -4))
    return img


def marble(base: str, seed: int) -> Image.Image:
    rnd = random.Random(seed)
    img = Image.new("RGB", (SIZE, SIZE), shade(base, 45))
    dr = ImageDraw.Draw(img)
    for v in range(9):
        color = (179, 154, 107) if v % 3 == 0 else shade(base, -18)
        x = rnd.random() * SIZE
        pts = [(x, 0)]
        y = 0
        while y < SIZE:
            y += SIZE / 6
            x += (rnd.random() - 0.5) * SIZE * 0.35
            pts.append((x, y))
        dr.line(pts, fill=color, width=max(1, int(0.8 + rnd.random() * 2.4)))
    return img


def damask(base: str) -> Image.Image:
    img = Image.new("RGB", (SIZE, SIZE), shade(base, 0))
    dr = ImageDraw.Draw(img)
    motif, accent = shade(base, -18), shade(base, 20)
    step = SIZE // 4
    for ix in range(-1, 5):
        for iy in range(-1, 5):
            cx = ix * step + (0 if iy % 2 == 0 else step // 2)
            cy = iy * step
            r = step * 0.34
            dr.polygon([(cx, cy - r), (cx + r * 0.72, cy), (cx, cy + r), (cx - r * 0.72, cy)], outline=motif, width=3)
            dr.ellipse([cx - r * 0.18, cy - r * 0.18, cx + r * 0.18, cy + r * 0.18], fill=accent)
            dr.ellipse([cx + step / 2 - 3, cy + step / 2 - 3, cx + step / 2 + 3, cy + step / 2 + 3], fill=motif)
    return img


def floral(base: str) -> Image.Image:
    img = Image.new("RGB", (SIZE, SIZE), shade(base, 0))
    dr = ImageDraw.Draw(img)
    petal, leaf = shade(base, -16), shade(base, -26)
    step = SIZE // 3
    for ix in range(3):
        for iy in range(3):
            cx, cy, r = ix * step + step / 2, iy * step + step / 2, step * 0.3
            for p in range(5):
                a = (p * 2 * math.pi / 5) + (ix + iy) * 0.5 - math.pi / 2
                px, py = cx + r * 0.62 * math.cos(a), cy + r * 0.62 * math.sin(a)
                dr.ellipse([px - r * 0.34, py - r * 0.34, px + r * 0.34, py + r * 0.34], fill=petal)
            dr.ellipse([cx - r * 0.3, cy - r * 0.3, cx + r * 0.3, cy + r * 0.3], fill=shade(base, 26))
            dr.ellipse([cx + r * 0.45, cy + r * 0.35, cx + r * 1.25, cy + r * 0.75], fill=leaf)
    return img


def geo(base: str) -> Image.Image:
    img = Image.new("RGB", (SIZE, SIZE), shade(base, 0))
    dr = ImageDraw.Draw(img)
    step = SIZE // 10
    for row in range(10):
        for col in range(10):
            cx = col * step * 2 + (0 if row % 2 == 0 else step)
            cy = row * step
            r = step * 0.95
            dr.polygon([(cx, cy - r), (cx + r, cy), (cx, cy + r), (cx - r, cy)], fill=shade(base, -13 if (row + col) % 2 == 0 else 7))
    return img


def stone(base: str, seed: int) -> Image.Image:
    rnd = random.Random(seed)
    img = Image.new("RGB", (SIZE, SIZE), shade(base, -30))
    dr = ImageDraw.Draw(img)
    y = 0
    while y < SIZE:
        row_h = SIZE // 5 + rnd.random() * 14
        x = -rnd.random() * 30
        while x < SIZE:
            w = SIZE // 3 + rnd.random() * SIZE // 4
            dr.rectangle([x + 3, y + 3, x + w - 3, y + row_h - 3], fill=shade(base, int(rnd.random() * 16 - 8)))
            x += w
        y += row_h
    return img


def main() -> None:
    os.makedirs(OUT, exist_ok=True)
    jobs = {
        "floor-light-wood.jpg": wood("#C8A06A", 11),
        "floor-dark-wood.jpg": wood("#6F4630", 12),
        "floor-oak.jpg": parquet("#A87C52", 23),
        "floor-marble.jpg": marble("#CFC8B8", 41),
        "floor-light-ceramic.jpg": tiles("#E3E0D8", 4, "#B9B4A8"),
        "floor-dark-ceramic.jpg": tiles("#5C6663", 4, "#454E4B"),
        "bath-floor-mint.jpg": tiles("#BFE0D8", 6, "#E6EFEA"),
        "bath-floor-warm.jpg": tiles("#EDE9E0", 6, "#D8D2C4"),
        "bath-floor-gray.jpg": tiles("#66706D", 6, "#EDEFEA"),
        "bath-wall-white.jpg": tiles("#F4F6F5", 6, "#E3E8E6"),
        "bath-wall-mint.jpg": tiles("#DDEEE8", 6, "#EFF4F1"),
        "bath-wall-blue.jpg": tiles("#B9CBD2", 6, "#E8EEF0"),
        "wallpaper-damask-cream.jpg": damask("#E9DFC8"),
        "wallpaper-damask-terracotta.jpg": damask("#C98A6B"),
        "wallpaper-floral-sage.jpg": floral("#B7C0AC"),
        "wallpaper-geo-blue.jpg": geo("#A9B7C7"),
        "floor-stone-travertine.jpg": stone("#D8CBB2", 53),
        "floor-stone-gray.jpg": stone("#9B9B96", 54),
    }
    for name, img in jobs.items():
        path = os.path.join(OUT, name)
        img.save(path, quality=82, optimize=True)
        print(f"{name:26} {os.path.getsize(path):>7} bytes")


if __name__ == "__main__":
    main()
