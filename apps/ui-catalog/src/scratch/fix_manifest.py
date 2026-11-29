import json, re, sys

MANIFEST = r"z:/repo/mw-design/packages/assets/manifest.json"
OUTPUT = r"C:/Users/bjo16/.gemini/antigravity/brain/bba04d9e-a072-4013-8e7f-40757e777d76/.system_generated/steps/22270/output.txt"

with open(OUTPUT, "r", encoding="utf-8") as f:
    text = f.read()

orphan_paths = sorted(set(re.findall(r'"path":"([^"]+)"', text)))

def kind_for(path):
    if path.endswith("-clip.json"):
        return "animation-clip"
    if path.endswith("-sheet.png"):
        return "animation-sheet"
    if path.endswith("-frame-") or "-frame-" in path:
        return "animation-frame"
    return "illustration"

def entry_for(path):
    kind = kind_for(path)
    if kind == "animation-clip":
        variant = path.split("/")[-1].replace("-clip.json", "")
        return {
            "path": path,
            "kind": kind,
            "variant": variant,
            "format": "json",
            "pack": "rocksoul-universe",
            "domain": "visual-universe",
            "status": "approved",
            "license": "ISC",
            "source": "packages/assets/scripts/generate-extended-lore-cast.mjs"
        }
    if kind == "animation-sheet":
        variant = path.split("/")[-1].replace("-sheet.png", "")
        return {
            "path": path,
            "kind": kind,
            "variant": variant,
            "format": "png",
            "width": 512,
            "height": 512,
            "pack": "rocksoul-universe",
            "domain": "visual-universe",
            "status": "approved",
            "license": "ISC",
            "source": "packages/assets/scripts/generate-extended-lore-cast.mjs"
        }
    if kind == "animation-frame":
        variant = path.split("/")[-1].replace(".png", "")
        m = re.search(r"-frame-(\d+)\.png$", path)
        frame_no = int(m.group(1)) if m else 1
        return {
            "path": path,
            "kind": kind,
            "variant": variant,
            "format": "png",
            "width": 512,
            "height": 512,
            "pack": "rocksoul-universe",
            "domain": "visual-universe",
            "status": "approved",
            "license": "ISC",
            "source": "packages/assets/scripts/generate-extended-lore-cast.mjs",
            "frameIndex": frame_no
        }
    # illustration
    variant = path.split("/")[-1].replace(".png", "").replace(".webp", "")
    return {
        "path": path,
        "kind": kind,
        "variant": variant,
        "format": "png" if path.endswith(".png") else "webp",
        "pack": "rocksoul-universe",
        "domain": "visual-universe",
        "status": "approved",
        "license": "ISC",
        "source": "packages/assets/scripts/generate-extended-lore-cast.mjs"
    }

with open(MANIFEST, "r", encoding="utf-8") as f:
    manifest_text = f.read()

data = json.loads(manifest_text)
existing_paths = {a["path"] for a in data["assets"]}

new_entries = [entry_for(p) for p in orphan_paths if p not in existing_paths]

insert_idx = len(data["assets"])
data["assets"] = data["assets"] + new_entries

with open(MANIFEST, "w", encoding="utf-8") as f:
    json.dump(data, f, indent=2)
    f.write("\n")

print(f"Added {len(new_entries)} manifest entries. Total assets: {len(data['assets'])}")
