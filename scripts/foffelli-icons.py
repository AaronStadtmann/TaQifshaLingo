"""App-Symbole aus der Foffelli-Vorlage: python3 scripts/foffelli-icons.py"""
import base64, io
from PIL import Image, ImageDraw
src = Image.open('docs/foffelli-vorlage.png').convert('RGBA')
src = src.crop(src.getbbox())
BG = (251, 227, 232, 255)  # --brand-soft
def icon(size, scale, radius=0, dy=0.04):
    im = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    if radius:
        m = Image.new('L', (size, size), 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, size - 1, size - 1], radius, fill=255)
        im.paste(BG, mask=m)
    else:
        im.paste(BG, (0, 0, size, size))
    h = int(size * scale); w = int(src.width * h / src.height)
    dog = src.resize((w, h), Image.LANCZOS)
    im.alpha_composite(dog, ((size - w) // 2, size - h if dy is None else (size - h) // 2 + int(size * dy)))
    return im
icon(192, 0.86, dy=None).save('public/icons/bulldogge-icon-192.png')
icon(512, 0.86, dy=None).save('public/icons/bulldogge-icon-512.png')
icon(512, 0.74, dy=None).save('public/icons/bulldogge-icon-maskable-512.png')
icon(180, 0.86, dy=None).convert('RGB').save('public/icons/bulldogge-apple-touch-icon.png')
buf = io.BytesIO(); icon(96, 0.9, radius=20, dy=None).save(buf, 'PNG')
b64 = base64.b64encode(buf.getvalue()).decode()
open('public/icons/bulldogge-favicon.svg', 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 96 96"><image width="96" height="96" href="data:image/png;base64,{b64}"/></svg>\n')
icon(32, 0.92, radius=7, dy=None).save('public/icons/bulldogge-favicon-32.png')
