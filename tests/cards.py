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
        assert set(image.text) == {'MA_LOBBY'}, 'Only the lobby may be stored in the PNG'
        assert 'MA_BOOT' not in image.info and b'.mp4' not in data
        assert b'/inline/' not in data.split(b'\n---\n')[0]
        assert b'/inline/' in data.split(b'\n---\n')[1]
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
