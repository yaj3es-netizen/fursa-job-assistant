"""Compose v1.1 store screenshots (1280x800) from store/screenshots/raw/v11-*.png (written by tests/e2e-v11.mjs)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from compose_store_images import bg, panel, shadow_paste, OUT, B, R, W, H
from PIL import ImageDraw, ImageFont

def caption(im, title, sub):
    d = ImageDraw.Draw(im)
    d.text((40, 22), title, font=ImageFont.truetype(B, 34), fill=(6, 78, 59))
    d.text((40, 66), sub, font=ImageFont.truetype(R, 20), fill=(30, 41, 59))

def sheet(names, out, title, sub, h=670):
    im = bg()
    caption(im, title, sub)
    ps = [panel(n, h) for n in names]
    gap = 26
    total = sum(p.width for p in ps) + gap * (len(ps) - 1)
    x = (W - total) // 2
    for p in ps:
        shadow_paste(im, p, x, 112)
        x += p.width + gap
    im.save(os.path.join(OUT, out))
    print(out, im.size)

sheet(["v11-ar-wizard-1", "v11-ar-simple-home", "v11-en-simple-home"], "store-6.png", "Simple mode: three big buttons", "Arabic-first 4-step setup, then Find jobs · Fill this page · My applications")
sheet(["v11-ar-kit", "v11-ar-answers", "v11-ar-settings-ai"], "store-7.png", "Apply kit, your answers, free AI", "Cover letter + screening answers + follow-up · answers reused in Arabic/English · automatic free-AI switching")
