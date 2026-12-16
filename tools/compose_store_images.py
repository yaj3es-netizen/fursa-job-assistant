"""Compose 1280x800 Chrome Web Store screenshots from store/screenshots/raw (run tools/screenshots.mjs first)."""
import os
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "store", "screenshots", "raw")
OUT = os.path.join(ROOT, "store", "screenshots")
B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
R = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
W, H = 1280, 800

def bg():
    im = Image.new("RGB", (W, H))
    d = ImageDraw.Draw(im)
    for y in range(H):
        t = y / H
        d.line([(0, y), (W, y)], fill=(int(236 - 20 * t), int(253 - 12 * t), int(245 - 10 * t)))
    return im

def panel(name, h=760):
    im = Image.open(os.path.join(RAW, name + ".png")).convert("RGB")
    w = int(im.width * h / im.height)
    return im.resize((w, h), Image.LANCZOS)

def shadow_paste(base, im, x, y):
    sh = Image.new("RGBA", (im.width + 24, im.height + 24), (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle([12, 16, im.width + 12, im.height + 12], 16, fill=(0, 0, 0, 40))
    base.paste(sh, (x - 12, y - 12), sh)
    mask = Image.new("L", im.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, im.width, im.height], 14, fill=255)
    base.paste(im, (x, y), mask)

def text(base, title, lines, x=70, y=150, ar=None, width=None):
    d = ImageDraw.Draw(base)
    d.text((x, y), title, font=ImageFont.truetype(B, 44), fill=(6, 78, 59))
    yy = y + 80
    for ln in lines:
        d.text((x, yy), ln, font=ImageFont.truetype(R, 24), fill=(30, 41, 59))
        yy += 40
    if ar:
        f = ImageFont.truetype(B, 30)
        d.text((x + (width or 640), yy + 30), ar, font=f, fill=(13, 116, 110), direction="rtl", language="ar", anchor="ra")

def save(im, n):
    im.save(os.path.join(OUT, f"store-{n}.png"))

# 1 Autofill on an employer form + panel
im = bg()
form = Image.open(os.path.join(RAW, "form-filled.png")).convert("RGB")
form = form.resize((int(form.width * 760 / form.height), 760), Image.LANCZOS)
shadow_paste(im, form.crop((0, 0, min(form.width, 800), 760)), 30, 20)
shadow_paste(im, panel("en-1-profile"), 870, 20)
save(im, 1)
# 2 Bilingual keywords
im = bg()
text(im, "Broaden your search", ["Built-in Arabic + English dictionary:", "70+ graduate job families matched", "to your CV titles, skills and major.", "", "Add your own titles, pick your cities."], ar="محاسب ↔ Accountant", width=520)
shadow_paste(im, panel("ar-2-keywords"), 620, 20)
shadow_paste(im, panel("en-2-keywords", 600), 980, 180)
save(im, 2)
# 3 Jobs
im = bg()
text(im, "Find real openings", ["One-click searches on LinkedIn, Indeed,", "Bayt, GulfTalent, Naukrigulf, Google Jobs", "and Jadarat — plus live jobs from 40", "company career pages, scored against", "your CV."])
shadow_paste(im, panel("en-3b-jobs-list"), 830, 20)
save(im, 3)
# 4 Tracker
im = bg()
text(im, "Track every application", ["Saved → Applied → Interview → Offer.", "Follow-up reminders after 7 days.", "Duplicate protection, notes,", "export to CSV / JSON."])
shadow_paste(im, panel("en-4-tracker"), 830, 20)
save(im, 4)
# 5 Outreach in Arabic
im = bg()
text(im, "Polite outreach, your way", ["Application, follow-up, thank-you and", "networking templates in Arabic & English.", "Opens Gmail or WhatsApp — you press Send.", "", "Your data never leaves your browser."], ar="رسائل جاهزة بالعربية", width=640)
shadow_paste(im, panel("ar-5-outreach"), 830, 20)
save(im, 5)
for n in range(1, 6):
    assert Image.open(os.path.join(OUT, f"store-{n}.png")).size == (W, H)
print("store images ok")
