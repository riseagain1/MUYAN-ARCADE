"""Read-only distribution checks. Requires Pillow and zxing-cpp 3.x."""
from io import BytesIO
from pathlib import Path
from PIL import Image
import zxingcpp as qr

root = Path(__file__).resolve().parents[1]
for lang in ('zh', 'en'):
    data = (root/'launcher'/(lang+'.txt')).read_bytes()
    with Image.open(root/'assets'/('pass-'+lang+'.png')) as image:
        for w in (image.width,1080,819,800):
            small = image.resize((w, round(w*image.height/image.width)), Image.Resampling.LANCZOS)
            jpeg = BytesIO()
            small.save(jpeg, format='JPEG', quality=78)
            for frame in (small, Image.open(jpeg)):
                codes = qr.read_barcodes(frame, formats=qr.BarcodeFormat.QRCode)
                assert len(codes) == 1 and codes[0].bytes == data, (lang,w,frame.format)
    print('PASS', lang, len(data), 'bytes, one QR, exact matches at four widths in PNG and JPEG')
