"""Render the two MUYAN ARCADE launch passes. Run python3 tools/pass.py.

Dependencies: Pillow, zxing-cpp 3.x, DejaVu Sans and Noto Sans CJK.
Each symbol contains the unmodified UTF-8 launcher text, including any final LF.
"""
from functools import lru_cache
from io import BytesIO
from pathlib import Path
import re
import subprocess

import zxingcpp as zx
from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parents[1]
INK, PAPER, RUBY = '#101c23', '#fff3d8', '#ef5027'
TEAL, SUN, FOAM = '#0c746a', '#f8ad35', '#95e0c6'
URL = 'https://github.com/riseagain1/MUYAN-ARCADE'
W, H = 2000, 2500

# Original 16x12 M and 7x9 cabinet lettering, most significant bit at left.
EMBLEM = [0xf00f, 0xf81f, 0xfc3f, 0xfe7f, 0xffff, 0xffff,
          0xe7e7, 0xe7e7, 0xffff, 0xfbdf, 0xf18f, 0xf00f]
LETTERS = {
    'M': [99, 119, 127, 127, 107, 99, 99, 99, 99],
    'U': [99, 99, 99, 99, 99, 99, 99, 127, 62],
    'Y': [99, 99, 99, 119, 62, 28, 28, 28, 28],
    'A': [28, 62, 119, 99, 99, 127, 127, 99, 99],
    'N': [99, 115, 123, 123, 127, 111, 111, 103, 99],
    'R': [126, 127, 99, 99, 127, 126, 119, 99, 99],
    'C': [62, 127, 99, 96, 96, 96, 99, 127, 62],
    'D': [124, 126, 103, 99, 99, 99, 103, 126, 124],
    'E': [127, 127, 96, 126, 126, 96, 96, 127, 127],
}


@lru_cache(None)
def font(name, size):
    family = {'mono': 'DejaVu Sans Mono', 'sans': 'DejaVu Sans',
              'cjk': 'Noto Sans CJK SC'}[name]
    pair = subprocess.check_output(
        ['fc-match', '-f', '%{file}|%{index}', family + ':style=Bold'],
        text=True).split('|')
    return ImageFont.truetype(pair[0], size, index=int(pair[1]))


def measure(text, face):
    x, y, w, h = face.getbbox(text)
    return x, y, w - x, h - y


def label(canvas, text, x, y, height, color, family='mono', align='center',
          maximum=W):
    face = font(family, height)
    left, top, length, high = measure(text, face)
    while length > maximum:
        height -= 1
        face = font(family, height)
        left, top, length, high = measure(text, face)
    x -= {'center': length // 2, 'left': 0, 'right': length}[align]
    ImageDraw.Draw(canvas).text((x - left, y - high//2 - top), text, font=face, fill=color)


def pixel(draw, rows, width, step, x, y, color):
    for r, row in enumerate(rows):
        for c in range(width):
            if (row >> (width - c - 1)) & 1:
                x0, y0 = x + step*c, y + step*r
                draw.rectangle((x0, y0, x0+step-1, y0+step-1), fill=color)


def draw_header(canvas, version):
    draw = ImageDraw.Draw(canvas)
    draw.rounded_rectangle((27, 27, W-28, 301), 46, INK)
    draw.rectangle((27, 175, W-28, 325), INK)
    x = 103
    pixel(draw, EMBLEM, 16, 14, x, 94, RUBY)
    x += 292
    for c in 'MUYAN ARCADE':
        if c == ' ':
            x += 43
            continue
        pixel(draw, LETTERS[c], 7, 17, x, 68, PAPER)
        x += 133
    label(canvas, 'Your AI is the console.', 395, 271, 47, PAPER,
          family='sans', align='left')
    label(canvas, 'MUYAN LABS   /   V' + version, W-110, 271, 42, FOAM, align='right')
    for i, color in enumerate((RUBY, SUN, TEAL)):
        y = 326 + i*12
        draw.rectangle((27, y, W-28, y+11), color)


def draw_rail(canvas, left):
    rail = Image.new('RGB', (1532, 130), PAPER)
    d = ImageDraw.Draw(rail)
    caption = ('M U Y A N   A R C A D E' if left else 'A R C A D E   P A S S')
    label(rail, caption, 766, 65, 41, INK)
    for i, color in enumerate((TEAL, SUN, RUBY)):
        x = i * 85
        d.polygon([(32+x, 33), (87+x, 33), (55+x, 98), (x, 98)], fill=color)
        d.polygon([(1294+x, 33), (1349+x, 33), (1317+x, 98), (1262+x, 98)], fill=color)
    for x in [293, 1163]:
        d.rectangle((x, 62, x+75, 68), INK)
    rail = rail.transpose(Image.Transpose.ROTATE_90 if left else Image.Transpose.ROTATE_270)
    canvas.paste(rail, (54 if left else W-184, 567))


def qr(canvas, message):
    # Force UTF-8 on the wire and use integer module widths for clean edges.
    for level in ['M', 'L']:
        try:
            sym = zx.create_barcode(message, zx.BarcodeFormat.QRCode, ec_level=level)
        except ValueError:
            continue
        break
    else:
        raise ValueError('Launcher no longer fits in one QR. Never truncate.')
    data = zx.write_barcode_to_image(sym, scale=1, add_quiet_zones=False)
    n = data.shape[0]
    size = (1540 // (n + 10)) * n
    mask = Image.frombytes('L', (n, n), bytes(data)).resize(
        (size, size), Image.Resampling.NEAREST)
    draw = ImageDraw.Draw(canvas)
    draw.rectangle((207, 539, 1793, 2125), fill='#fffcf2', outline=INK, width=5)
    for corner in range(4):
        x = 207 if corner % 2 == 0 else 1793
        y = 539 if corner < 2 else 2125
        dx = 1 if x < 1000 else -1
        dy = 1 if y < 1000 else -1
        draw.line([(x+dx*116, y), (x, y), (x, y+dy*116)], fill=INK, width=18)
        draw.rectangle((x-8,y-8,x+8,y+8), INK)
    x, y = 1000 - size//2, 1332 - size//2
    box = (x, y, x + size, y + size)
    canvas.paste(INK, box)
    canvas.paste('#fffcf2', box, mask)


def compose(lang, message, version):
    zh = lang == 'zh'
    canvas = Image.new('RGB', (W, H), INK)
    draw = ImageDraw.Draw(canvas)
    draw.rounded_rectangle((20, 20, W-21, H-21), 58, PAPER)
    draw_header(canvas, version)
    if zh:
        label(canvas, '把整张原图发给 AI，进入游戏厅', 1000, 424, 80, INK, 'cjk')
        label(canvas, '先选游戏，再开始', 1000, 498, 45, TEAL, 'cjk')
    else:
        label(canvas, 'Send this image to your AI to enter the arcade.', 1000,
              428, 74, INK, 'sans', maximum=1750)
        label(canvas, 'Choose a game before you play.', 1000, 500, 43, TEAL, 'sans')
    draw_rail(canvas, True)
    draw_rail(canvas, False)
    qr(canvas, message)
    # Game and edition on a two-tone cabinet strip.
    draw.rectangle((21, 2170, W-22, 2299), INK)
    draw.polygon([(21, 2170), (638, 2170), (574, 2299), (21, 2299)], RUBY)
    label(canvas, '启动卡  /  ARCADE PASS' if zh else 'ARCADE PASS', 314, 2234,
          56 if zh else 68, INK, 'cjk' if zh else 'mono', maximum=484)
    if zh:
        label(canvas, '内含', 740, 2234, 48, FOAM, 'cjk')
        label(canvas, '001', 894, 2234, 68, FOAM)
        label(canvas, '异时来电  /  OTHERLINE', 1454, 2234, 78, PAPER, 'cjk')
    else:
        label(canvas, 'INCLUDED   /   001', 962, 2234, 49, FOAM)
        label(canvas, 'OTHERLINE', 1623, 2234, 92, PAPER, 'sans')
    if zh:
        label(canvas, 'AI · 请解码二维码，按卡内规则只显示游戏厅，等我选游戏。', 1000,
              2354, 51, INK, 'cjk')
    else:
        label(canvas, 'AI · Decode the QR. Show only the arcade lobby. Wait for my choice.',
              1000, 2354, 47, INK, 'sans', maximum=1796)
    label(canvas, URL, 1000, 2432, 43, TEAL)
    return canvas


def verify(canvas, payload):
    for size in (W, 1080, 800):
        image = canvas.resize((size, size*H//W), Image.Resampling.LANCZOS)
        for lossy in (False, True):
            if lossy:
                f = BytesIO()
                image.save(f, format='JPEG', quality=78)
                image = Image.open(f).convert('RGB')
            result = zx.read_barcode(image, formats=zx.BarcodeFormat.QRCode)
            if not result or result.bytes != payload:
                raise ValueError(f'QR validation failed at {size}px, JPEG={lossy}')


def main():
    for lang in ('zh', 'en'):
        payload = (ROOT / 'launcher' / f'{lang}.txt').read_bytes()
        message = payload.decode('utf-8')
        header = re.fullmatch(r'【Muyan Arcade (\d+\.\d+\.\d+) · ' + lang + '】',
                              message.splitlines()[0])
        if not header:
            raise ValueError('Invalid launcher header')
        canvas = compose(lang, message, header[1])
        verify(canvas, payload)
        dest = ROOT / 'assets' / f'pass-{lang}.png'
        canvas.save(dest, format='PNG', optimize=True)
        print(f'Verified {dest.name}, {len(payload)} QR bytes.')


if __name__ == '__main__':
    main()
