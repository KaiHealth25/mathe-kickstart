"""Erzeugt die App-Icons (schwarzes Quadrat, weißes ∫ im Halftone-Raster) und das Web-Manifest."""
import json
import pathlib
from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
FONT = "/System/Library/Fonts/Helvetica.ttc"


def icon(size: int) -> Image.Image:
    # Glyph in Graustufen zeichnen, dann als Pixel-Raster (wie das Halftone auf der Seite) übertragen
    mask = Image.new("L", (size, size), 0)
    d = ImageDraw.Draw(mask)
    font = ImageFont.truetype(FONT, int(size * 0.78))
    d.text((size * 0.53, size * 0.5), "∫", fill=255, font=font, anchor="mm")
    img = Image.new("RGB", (size, size), (29, 29, 31))
    out = ImageDraw.Draw(img)
    step = max(3, size // 24)
    for y in range(0, size, step):
        for x in range(0, size, step):
            v = mask.getpixel((min(size - 1, x + step // 2), min(size - 1, y + step // 2))) / 255
            if v > 0.08:
                s = step * 0.86 * v ** 0.5
                o = (step - s) / 2
                out.rectangle([x + o, y + o, x + o + s, y + o + s], fill=(255, 255, 255))
    return img


for s in (32, 180, 192, 512):
    icon(s).save(ROOT / f"icon-{s}.png", optimize=True)

manifest = {
    "name": "Mathe Kickstart",
    "short_name": "Mathe",
    "description": "Mathe wieder sicher: Einstufung, persönlicher Kurs, Verstehen und Üben in kleinen Schritten.",
    "start_url": "./",
    "scope": "./",
    "display": "standalone",
    "background_color": "#ffffff",
    "theme_color": "#ffffff",
    "lang": "de",
    "icons": [
        {"src": "icon-192.png", "sizes": "192x192", "type": "image/png"},
        {"src": "icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any maskable"},
    ],
}
(ROOT / "manifest.webmanifest").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
print("Icons und Manifest erzeugt")
