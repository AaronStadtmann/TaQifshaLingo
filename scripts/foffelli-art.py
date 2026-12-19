import sys
from PIL import Image, ImageDraw
src = Image.open(sys.argv[1]).convert('RGBA')
out = sys.argv[2]
W = 1254
def poly_mask(pts):
    m = Image.new('L', src.size, 0); ImageDraw.Draw(m).polygon(pts, fill=255); return m
# ear regions (above seam line), and overlapping versions reaching ~28px further into the head
earL = [(0,0),(536,0),(536,292),(352,480),(0,480)]
earLo = [(0,0),(536,0),(542,306),(374,502),(0,502)]
earR = [(W-x,y) for x,y in earL]
earRo = [(W-x,y) for x,y in earLo]
cut = Image.new('L', src.size, 0)
cut.paste(255, mask=poly_mask(earL)); cut.paste(255, mask=poly_mask(earR))
body = src.copy(); a = body.getchannel('A')
a.paste(0, mask=cut); body.putalpha(a)
def layer(pts):
    l = Image.new('RGBA', src.size, (0,0,0,0)); l.paste(src, mask=poly_mask(pts)); return l
S = 420
for name, im in [('body', body), ('ear-l', layer(earLo)), ('ear-r', layer(earRo)), ('full', src)]:
    im.resize((S, S), Image.LANCZOS).save(f'{out}/{name}.webp', 'WEBP', quality=88, method=6)
