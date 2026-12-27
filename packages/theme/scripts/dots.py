"""The shipped still print beside the docs text (img/dots-*.png, see starlight.css): a 45deg dot screen over a falling,
clumpy tone, cut to one bit with a rough edge and a few stray specks, like the print on the art.
Each file is a mask, 2 pixels per CSS px, repeating down. Run: python3 scripts/dots.py"""
# cspell:words IHDR IIBBBBB PLTE tRNS IDAT IEND
import math, random, struct, zlib

SCALE, HEIGHT, CELL = 2, 512, 4  # CSS px; the screen repeats every 2 * CELL, so HEIGHT divides by it

def noise(seed, size, width):
    rnd = random.Random(seed)
    cols, rows = int(width / size) + 2, HEIGHT // size
    grid = [[rnd.random() for _ in range(cols)] for _ in range(rows)]
    def at(x, y):
        i, j, fx, fy = int(x / size), int(y / size), x / size % 1, y / size % 1
        fx, fy = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)
        a, b = grid[j % rows], grid[(j + 1) % rows]
        return (a[i] + (a[i + 1] - a[i]) * fx) * (1 - fy) + (b[i] + (b[i + 1] - b[i]) * fx) * fy
    return at

def draw(name, width):
    clump, patch, ragged = noise(1, 48, width), noise(2, 16, width), noise(3, 4, width)
    rnd = random.Random(4)
    w, h = width * SCALE, HEIGHT * SCALE
    ink = [[0] * w for _ in range(h)]
    for py in range(h):
        for px in range(w):
            x, y = px / SCALE, py / SCALE
            fall = max(0.0, 1 - x / (width * 0.9))
            if not fall: continue
            tone = fall ** 1.3 * (0.55 + 1.3 * (clump(x, y) - 0.35) + 0.7 * (patch(x, y) - 0.5))
            if tone <= 0.03: continue
            # the nearest dot of the 45deg screen
            u, v = (x + y) / (2 * CELL), (x - y) / (2 * CELL)
            du, dv = u - round(u), v - round(v)
            d = math.hypot(du + dv, du - dv) * CELL
            r = math.sqrt(min(tone, 1.0) * 2 * CELL * CELL / math.pi)
            if d + (ragged(x, y) - 0.5) * 2.2 < r: ink[py][px] = 1
    for _ in range(width * HEIGHT // 1500):
        x, y = rnd.random() ** 1.5 * width * 0.9, rnd.random() * HEIGHT
        px, py = int(x * SCALE), int(y * SCALE)
        for dx, dy in ((0, 0), (1, 0), (0, 1)):
            if px + dx < w: ink[(py + dy) % h][px + dx] = 1
    raw = b"".join(b"\0" + bytes(sum(bit << (7 - i) for i, bit in enumerate(row[k:k + 8])) for k in range(0, w, 8)) for row in ink)
    chunk = lambda t, d: struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d))
    png = (b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 1, 3, 0, 0, 0))
           + chunk(b"PLTE", b"\0\0\0\0\0\0") + chunk(b"tRNS", b"\0\xff") + chunk(b"IDAT", zlib.compress(raw, 9)) + chunk(b"IEND", b""))
    open(f"img/{name}.png", "wb").write(png)
    print(name, len(png))

draw("dots-narrow", 176)
draw("dots-wide", 320)
