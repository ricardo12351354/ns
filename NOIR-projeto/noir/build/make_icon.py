from PIL import Image, ImageDraw, ImageFont
S = 1024
im = Image.new('RGBA', (S, S), (0, 0, 0, 0))
d = ImageDraw.Draw(im)
d.rounded_rectangle((40, 40, S-40, S-40), radius=220, fill=(8, 8, 8, 255), outline=(230, 230, 230, 255), width=14)
d.ellipse((190, 380, S-190, S+520), outline=(200, 200, 200, 255), width=10)
for f in ['DejaVuSans.ttf', 'DejaVuSans-ExtraLight.ttf']:
    try:
        font = ImageFont.truetype(f, 560); break
    except Exception:
        font = ImageFont.load_default()
d.text((S//2, S//2-60), 'N', font=font, fill=(245, 245, 245, 255), anchor='mm')
im.resize((512, 512), Image.LANCZOS).save('icon.png')
