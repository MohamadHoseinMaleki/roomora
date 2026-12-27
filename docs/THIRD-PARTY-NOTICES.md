# Roomora — Third-Party Notices (canonical, prepared in Task 013)

> Prepared **before** the asset files are copied (Stage S2) so licences can
> never be lost in transfer. Source inventory: Task 012 audit
> (`docs/ASSET-AUDIT-012.md` on `feature/yousef/task-012-assets` @ `d4869a5`).

## 1. Kenney Furniture Kit — CC0 1.0 (26 GLBs)

- **Files:** `public/models/kenney-furniture/*.glb` (26 models: sofa, armchair,
  coffee-table, bookshelf, dining-table, chair, bed, desk, floor-lamp, plant,
  bathtub, toilet, sink, shower, tv-modern, tv-stand, table-lamp, rug,
  round-table, side-table, bathroom-cabinet, mirror-wall, bench, books,
  pillow, coat-rack) — total 411,752 B.
- **Author:** Kenney — https://kenney.nl/assets/furniture-kit
- **Licence:** Creative Commons Zero (CC0 1.0),
  https://creativecommons.org/publicdomain/zero/1.0/
- Free to use in personal, educational and commercial projects; credit is
  appreciated but **not required**.
- **Transfer rule (S2):** copy `LICENSE-CC0.txt` verbatim next to the models:
  `public/models/kenney-furniture/LICENSE-CC0.txt`.

## 2. Low Poly Wardrobe by vinish.dev — CC BY 4.0 (1 GLB, attribution REQUIRED)

- **File:** `public/models/third-party/wardrobe.glb` (23,040 B, 372 tris).
- **Credit (required, must stay visible):**
  “Low Poly Wardrobe” by vinish.dev (https://vinish.dev/free-3d-models/),
  CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
- **Transfer rules (S2):**
  1. Copy `LICENSE-VINISH-CC-BY.txt` verbatim to
     `public/models/third-party/`.
  2. Keep the credit line in `README.md` (بخش مجوزها), in
     `public/catalog/roomora-assets.json` (license record of `wardrobe`),
     and in the in-app credits/about surface when the wardrobe becomes
     selectable (acceptance criterion of S2/S4).
  3. Never rename the GLB without updating the license record.

## 3. Roomora procedural assets

Models generated in-repo (`FurnitureModel`, canvas textures) are Roomora's
own work; no third-party licence applies.

## 4. Fonts

Vazirmatn — SIL Open Font License 1.1 (Google Fonts / local woff2 copies
from the assets branch are the same font). No action needed.

## 5. Verification (Stage S2 gate)

`python3 scripts/validate-assets.py` must pass with 0 errors **and** both
LICENSE files present on disk next to their models; `grep -r "vinish.dev"
README.md docs/THIRD-PARTY-NOTICES.md public/catalog/` must hit.

## 6. Status after S2 (Task 016)

All files above are now present verbatim in this repository
(`public/models/kenney-furniture/`, `public/models/third-party/`),
copied from the Task 012 branch without modification, LICENSE files
included. 15 of the 27 GLBs are wired to canonical furniture types via
`src/data/assetCatalogAdapter.ts`; the wardrobe (CC BY 4.0) credit line
is additionally surfaced in the furniture panel tooltip and README.
Source catalog snapshot: `public/catalog/roomora-assets.json` (verbatim).
