from PIL import Image
import os

path = r"z:\repo\mw-design\packages\assets\illustrations\rocksoul-universe\extended\the-shadow-pencil-action.png"
img = Image.open(path)
orig = os.path.getsize(path)
img = img.convert("RGBA").convert("P", palette=Image.Palette.ADAPTIVE, colors=256)
import io
for colors in [256, 128, 96, 64, 48, 32, 24, 16]:
    img2 = img.quantize(colors=colors, method=Image.MEDIANCUT)
    buf = io.BytesIO()
    img2.save(buf, format="PNG", optimize=True)
    size = buf.tell()
    if size <= 49152:
        with open(path, "wb") as f:
            f.write(buf.getvalue())
        print(f"OK: {orig} -> {size} bytes (colors {colors})")
        break
else:
    print(f"FAIL: {orig} bytes, could not get under 49152")
