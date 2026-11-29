from PIL import Image
import os, io

BASE = r"z:/repo/mw-design/packages/assets"
oversized = [
    "illustrations/rocksoul-universe/extended/baby-doll-pencil-action.png",
    "illustrations/rocksoul-universe/extended/blue-witch-pencil-action.png",
    "illustrations/rocksoul-universe/extended/electric-forest-pencil-action.png",
    "illustrations/rocksoul-universe/extended/indestructible-pencil-action.png",
    "illustrations/rocksoul-universe/extended/the-listener-pencil-action.png",
    "illustrations/rocksoul-universe/extended/the-shadow-pencil-action.png",
    "illustrations/rocksoul-universe/fourlah/fourlah-pencil-action.png",
    "illustrations/rocksoul-universe/fourlah/fourlah-pencil-relay.png",
    "illustrations/rocksoul-universe/walterwhite/walterwhite-expression-gloating.png",
    "illustrations/rocksoul-universe/walterwhite/walterwhite-expression-rough-pencil.png",
    "illustrations/rocksoul-universe/walterwhite/walterwhite-expression-sweeping.png",
    "illustrations/rocksoul-universe/walterwhite/walterwhite-pose-rough-pencil.png",
]

BUDGET = 49152

for rel in oversized:
    path = os.path.join(BASE, rel)
    img = Image.open(path)
    orig_size = os.path.getsize(path)
    img = img.convert("RGBA").convert("P", palette=Image.Palette.ADAPTIVE, colors=256)
    buf_size = None
    for colors in [64, 48, 32, 24, 16]:
        img2 = img.quantize(colors=colors, method=Image.MEDIANCUT)
        buf = io.BytesIO()
        img2.save(buf, format="PNG", optimize=True)
        size = buf.tell()
        if size <= BUDGET:
            buf_size = size
            with open(path, "wb") as f:
                f.write(buf.getvalue())
            print(f"OK {rel}: {orig_size} -> {size} bytes (colors {colors})")
            break
    if buf_size is None:
        print(f"FAIL {rel}: {orig_size} bytes, could not get under {BUDGET}")
