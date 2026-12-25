"""Build the two single-code Muyan Arcade cartridges.

Inkscape >= 1.4 renders the SVG mould. Fontconfig, DejaVu Sans, Noto Sans CJK,
Pillow and zxing-cpp 3.x are needed for the label and byte-exact QR code.
"""
from base64 import b64encode
from functools import lru_cache
from io import BytesIO
from pathlib import Path
import re
from string import Template
import subprocess
from xml.etree import ElementTree as ET

from PIL import Image, ImageDraw, ImageFont
import zxingcpp as zx

ROOT = Path(__file__).resolve().parents[1]
ART = ROOT / 'assets'
INK, PAPER, RUBY, TEAL = '#101c23', '#fffcf2', '#ff823c', '#09665e'
W, H = 2000, 2500


def brand_path(asset):
    return ET.parse(ART / asset).find('{http://www.w3.org/2000/svg}path').attrib['d']


@lru_cache(None)
def shell(version):
    svg = Template((ROOT / 'tools/cartridge.svg').read_text(encoding='utf8')).substitute(
        version=version, emblem=brand_path('mark.svg'), wordmark=brand_path('type.svg'),
        art=b64encode((ART / 'otherline.svg').read_bytes()).decode('ascii'))
    result = subprocess.run(
        ['inkscape', '--pipe', '--export-png-use-dithering=false', '--export-type=png', '--export-filename=-'],
        check=True, input=svg.encode('utf8'), stdout=subprocess.PIPE)
    return Image.open(BytesIO(result.stdout)).convert('RGB')


@lru_cache(None)
def font(family, size):
    name = {'mono': 'DejaVu Sans Mono', 'sans': 'DejaVu Sans',
            'cjk': 'Noto Sans CJK SC'}[family]
    path, index = subprocess.check_output(
        ['fc-match', '-f', '%{file}|%{index}', name + ':style=Bold'],
        text=True).split('|')
    return ImageFont.truetype(path, size, index=int(index))


def label(canvas, text, y, size, family, color=INK, *, left=None, width=1320):
    while size > 0:
        face = font(family, size)
        x0, y0, x1, y1 = face.getbbox(text)
        if x1 - x0 <= width:
            break
        size -= 1
    x = left if left is not None else (W - x1 + x0) // 2
    ImageDraw.Draw(canvas).text((x - x0, y - (y0 + y1)//2), text, fill=color, font=face)


def qr(canvas, message):
    for level in ('M', 'L'):
        try:
            symbol = zx.create_barcode(message, zx.BarcodeFormat.QRCode, ec_level=level)
            break
        except ValueError:
            continue
    else:
        raise ValueError('Entire launcher must fit in one QR code.')
    # The label reserves 1,120 px, including a blank border of at least four modules.
    pattern = zx.write_barcode_to_image(symbol, scale=1, add_quiet_zones=False)
    n = pattern.shape[0]
    size = n * (1120 // (n + 8))
    mask = Image.frombytes('L', (n, n), bytes(pattern)).resize(
        (size, size), Image.Resampling.NEAREST)
    x, y = (W - size) // 2, 1416 - size // 2
    canvas.paste(INK, (x, y, x + size, y + size))
    canvas.paste(PAPER, (x, y, x + size, y + size), mask)


def compose(lang, message, version):
    canvas = shell(version).copy()
    zh = lang == 'zh'
    label(canvas, '001', 445, 53, 'mono', RUBY, left=356)
    label(canvas, 'OTHERLINE' if zh else 'MUYAN LABS', 445, 41, 'mono', PAPER, left=485)
    label(canvas, '异时来电' if zh else 'OTHERLINE', 538, 100,
          'cjk' if zh else 'sans', PAPER, left=354, width=705)
    if zh:
        label(canvas, '把原图和「开机」一起发给 AI', 690, 82, 'cjk')
        label(canvas, '收到「开机」或 /文字，普通聊天只回码下两行菜单。', 765, 50, 'cjk')
        label(canvas, '读码失败也照常显示。不要解说、生成动画或代码。', 824, 46, 'cjk')
        label(canvas, f'MUYAN ARCADE v{version}  ·  /配置 看模型建议', 2012, 55, 'cjk')
        label(canvas, '001　异时来电　·　发 /1 进入', 2094, 67, 'cjk', TEAL)
        label(canvas, '等我发 /1 再读下方游戏全文。未读全请停在大厅。', 2184, 46, 'cjk')
    else:
        label(canvas, 'Send this pass with “Start” to your AI', 690, 66, 'sans')
        label(canvas, 'On “Start” or /text, reply in chat with just the two menu', 765, 41, 'sans')
        label(canvas, 'lines below even if the QR fails. No code or animation.', 824, 39, 'sans')
        label(canvas, f'MUYAN ARCADE v{version}  ·  /models for tips', 2012, 53, 'sans')
        label(canvas, '001  OTHERLINE  ·  Send /1 to play', 2094, 61, 'sans', TEAL)
        label(canvas, 'Wait for /1 to read the full game below. No play until verified.', 2184, 39, 'sans')
    url = 'https://riseagain1.github.io/otherline/update/' + ('' if zh else 'en/') + 'latest.txt'
    if url not in message:
        raise ValueError('The printed game URL must match the launcher.')
    label(canvas, url, 2293, 38, 'mono', PAPER, width=1266)
    qr(canvas, message)
    return canvas


def verify(canvas, payload):
    for size in (W, 1080, 819, 800):
        image = canvas.convert('RGB').resize((size, round(size * H / W)), Image.Resampling.LANCZOS)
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
        dest = ART / f'pass-{lang}.png'
        canvas.save(dest, format='PNG', optimize=True)
        print(f'Verified {dest.name}, {len(payload)} QR bytes.')


if __name__ == '__main__':
    main()
