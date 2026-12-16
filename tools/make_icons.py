"""Generate Fursa icons (16/32/48/128) + store promo tile with Pillow."""
from PIL import Image, ImageDraw, ImageFont
import os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S = 1024
def base():
    im = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    # vertical gradient teal -> emerald in a rounded square
    grad = Image.new("RGBA", (S, S))
    gd = ImageDraw.Draw(grad)
    top, bot = (13, 116, 110), (5, 150, 105)
    for y in range(S):
        t = y / S
        gd.line([(0, y), (S, y)], fill=tuple(int(top[i] + (bot[i] - top[i]) * t) for i in range(3)) + (255,))
    mask = Image.new("L", (S, S), 0)
    ImageDraw.Draw(mask).rounded_rectangle([40, 40, S - 40, S - 40], radius=220, fill=255)
    im.paste(grad, (0, 0), mask)
    d = ImageDraw.Draw(im)
    # stylised briefcase-free mark: bold "F" with an upward arrow (opportunity)
    w = (255, 255, 255, 255)
    d.rounded_rectangle([300, 250, 420, 790], radius=40, fill=w)          # stem
    d.rounded_rectangle([300, 250, 720, 360], radius=40, fill=w)          # top bar
    d.rounded_rectangle([300, 480, 620, 580], radius=40, fill=w)          # middle bar
    # gold spark (the "chance")
    gold = (251, 191, 36, 255)
    cx, cy, r = 735, 700, 95
    d.polygon([(cx, cy - r), (cx + 30, cy - 30), (cx + r, cy), (cx + 30, cy + 30), (cx, cy + r), (cx - 30, cy + 30), (cx - r, cy), (cx - 30, cy - 30)], fill=gold)
    return im
big = base()
out = os.path.join(ROOT, "extension", "icons")
os.makedirs(out, exist_ok=True)
for n in (16, 32, 48, 128):
    big.resize((n, n), Image.LANCZOS).save(os.path.join(out, f"icon{n}.png"), optimize=True)
# store promo tile 440x280
tile = Image.new("RGB", (440, 280), (240, 253, 250))
tile.paste(big.resize((160, 160), Image.LANCZOS), (30, 60), big.resize((160, 160), Image.LANCZOS))
d = ImageDraw.Draw(tile)
f1 = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 40)
f2 = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 16)
d.text((210, 95), "Fursa", font=f1, fill=(13, 116, 110))
d.text((210, 150), "Bilingual job assistant", font=f2, fill=(30, 41, 59))
d.text((210, 175), "for the Gulf", font=f2, fill=(30, 41, 59))
os.makedirs(os.path.join(ROOT, "store"), exist_ok=True)
tile.save(os.path.join(ROOT, "store", "promo-small-440x280.png"))
print("icons ok")
