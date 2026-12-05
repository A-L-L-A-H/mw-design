# Changelog

All notable changes to `@moonwitness/assets` are documented in this file.

## 1.0.0-rc.2

### Asset Collection

- Adopted 11 original AI-generated art masters into the new `z-arts` pack at `source/art/z-arts/`, collected from the local Z: art workspace (`Z:/data/downloads/mw/ARTS/`) so the canonical asset owner holds every unique PNG instead of leaving them scattered outside the repository.
- Registered all 11 masters in `manifest.json` as `kind: "source"`, `variant: "z-arts-source-master"`, `status: "review"`, with matching `sourceAssets` provenance entries in `licenses.json` (ISC, source-only distribution pending visual acceptance and derivative export).
- Filenames normalised to the repository path convention (`Bakso-Move Along.png` → `allah-promise-bakso-move-along.png`; the two `image(2).png` masters disambiguated as `image-2.png` and `image-2-alt.png`).
- Source masters are excluded from the published tarball (`"!source/**"` in the package `files` allowlist); they remain available to maintainers in-repo for derivative generation.
