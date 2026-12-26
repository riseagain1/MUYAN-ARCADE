"""Read-only distribution checks. Requires Pillow and zxing-cpp 3.x."""
from io import BytesIO
from pathlib import Path
from PIL import Image
import zxingcpp as qr

root = Path(__file__).resolve().parents[1]
for lang in ('zh', 'en'):
    data = (root/'launcher'/(lang+'.txt')).read_bytes()
    with Image.open(root/'assets'/('pass-'+lang+'.png')) as image:
        assert image.text['MA_LOBBY'].encode('utf8') == data
        menu, rules = image.text['MA_LOBBY'].split('\n---\n')
        assert all(token not in menu for token in ('/拆信', '/letter', '#receive'))
        assert '**/001**' in menu and '/1' not in menu
        route = next(line for line in rules.splitlines() if line.startswith('MA1:'))
        assert '/1' in route and '/5' in route
        assert ' /001 ' in next(line for line in rules.splitlines() if 'latest.txt' in line)
        assert ('/拆信' if lang == 'zh' else '/letter') in route and '#receive' in route
        assert set(image.text) == {'MA_LOBBY'}, 'Only the lobby may be stored in the PNG'
        assert 'MA_BOOT' not in image.info and b'.mp4' not in data
        assert all(token.encode() not in data for token in ('/inline/', '/动画', '/intro'))
        assert image.size == (2000, 2500) and image.n_frames == 1
        for w in (image.width,1080,819,800):
            small = image.resize((w, round(w*image.height/image.width)), Image.Resampling.LANCZOS)
            jpeg = BytesIO()
            small.save(jpeg, format='JPEG', quality=78)
            compressed = Image.open(jpeg)
            assert 'MA_BOOT' not in compressed.info
            for frame in (small, compressed):
                codes = qr.read_barcodes(frame, formats=qr.BarcodeFormat.QRCode)
                assert len(codes) == 1 and codes[0].bytes == data, (lang,w,frame.format)
    print('PASS', lang, len(data), 'bytes, one QR, exact matches at four widths in PNG and JPEG')
