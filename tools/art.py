"""Makes public/art/ from the paintings in art/raw/, which are too large to keep in the repo: python3 tools/art.py. Needs Pillow."""
import os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); RAW, OUT = os.path.join(ROOT, "art/raw"), os.path.join(ROOT, "public/art")
raw = lambda name: Image.open(os.path.join(RAW, name + ".png")).convert("RGB")


def save(im, name, q=82):
    im.save(os.path.join(OUT, name), quality=q, **({"method": 6} if name.endswith("webp") else {})); print(name, im.size, os.path.getsize(os.path.join(OUT, name)) // 1024, "K")


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    save(raw("page-2"), "wide.webp"); save(raw("tall-2"), "tall.webp"); save(raw("front-2"), "front.webp")
    save(raw("front-2").crop((0, 96, 1344, 802)).resize((1200, 630), Image.LANCZOS), "card.jpg", 86)
    save(Image.open(os.path.join(ROOT, "../sablon-2600/site/print/book-small.jpg")).convert("RGB"), "book.jpg", 84)
    save(Image.open(os.path.join(ROOT, "../sablon-2600/site/img/m-judge.png")).convert("RGB"), "atari.png")
