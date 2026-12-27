# ممیزی دارایی‌ها — Task 012 (ASSET-AUDIT-012)

تولیدشده با `scripts/validate-assets.py` از روی `public/catalog/roomora-assets.json` و فایل‌های واقعی دیسک.

## خلاصه

- رکوردهای کاتالوگ: **27** | Library: **4**
- فایل‌های GLB بررسی‌شده: **27** | مجموع حجم: **434,792 B** | مجموع مثلث: **5,080**
- آیتم‌های رویه‌ای (Placeholder): **4** (tvConsole, nightstand, rug, mirror)
- ارجاع‌های بافت متریال بررسی‌شده: **18**
- گروه‌های متریال: curtains=5، flooring=8، lighting=4، wall=8، wallStructures=5، wallpaper=4
- خطا: **0** | هشدار: **0**

## مدل‌های GLB

| assetId | فایل | حجم (B) | مثلث | ابعاد دنیای واقعی bbox (x×y×z متر) | minY | متریال‌ها | تکسچر embedded | مجوز |
|---|---|---:|---:|---|---:|---|---:|---|
| `sofa` | `/models/kenney-furniture/sofa.glb` | 11,680 | 128 | 1.96×0.92×0.82 | 0.0 | carpet, wood | 0 | CC0-1.0 |
| `armchair` | `/models/kenney-furniture/armchair.glb` | 11,680 | 128 | 0.98×0.92×0.82 | 0.0 | carpet, wood | 0 | CC0-1.0 |
| `coffeeTable` | `/models/kenney-furniture/coffee-table.glb` | 10,032 | 124 | 1.322×0.46×0.8 | 0.0 | wood | 0 | CC0-1.0 |
| `bookshelf` | `/models/kenney-furniture/bookshelf.glb` | 22,332 | 320 | 0.8×1.76×0.5 | 0.0 | wood | 0 | CC0-1.0 |
| `diningTable` | `/models/kenney-furniture/dining-table.glb` | 9,980 | 120 | 1.683×0.6535×0.8947 | 0.0 | wood | 0 | CC0-1.0 |
| `chair` | `/models/kenney-furniture/chair.glb` | 15,152 | 196 | 0.4×0.92×0.4 | 0.0 | wood, carpet | 0 | CC0-1.0 |
| `bed` | `/models/kenney-furniture/bed.glb` | 27,832 | 264 | 1.912×0.75×2.25 | -0.0 | carpet, carpetWhite, wood, metal | 0 | CC0-1.0 |
| `wardrobe` | `/models/third-party/wardrobe.glb` | 23,040 | 372 | 1.04×2.0×0.645 | 0.0 | Wood_Dark, Paint_White, Paint_Sage, Metal | 0 | CC-BY-4.0 |
| `desk` | `/models/kenney-furniture/desk.glb` | 18,260 | 198 | 1.469×0.7688×0.7846 | 0.0 | wood, metal | 0 | CC0-1.0 |
| `floorLamp` | `/models/kenney-furniture/floor-lamp.glb` | 7,740 | 76 | 0.3041×1.72×0.3511 | 0.0 | metal, lamp | 0 | CC0-1.0 |
| `plant` | `/models/kenney-furniture/plant.glb` | 8,536 | 60 | 0.4241×1.308×0.4829 | 0.0 | plant, wood, woodDark | 0 | CC0-1.0 |
| `bathtub` | `/models/kenney-furniture/bathtub.glb` | 44,384 | 602 | 2.38×0.84×1.12 | 0.0 | carpetWhite, metalLight, metalDark | 0 | CC0-1.0 |
| `toilet` | `/models/kenney-furniture/toilet.glb` | 21,984 | 232 | 0.6251×0.9019×0.9544 | 0.0 | _defaultMat, carpetWhite, metalLight, metalDark | 0 | CC0-1.0 |
| `sink` | `/models/kenney-furniture/sink.glb` | 28,360 | 316 | 0.68×1.12×0.58 | -0.0 | _defaultMat, metalLight, carpetWhite | 0 | CC0-1.0 |
| `shower` | `/models/kenney-furniture/shower.glb` | 64,984 | 810 | 1.1236×2.1881×1.1636 | 0.0 | glass, metal, carpetWhite, metalDark | 0 | CC0-1.0 |
| `tv` | `/models/kenney-furniture/tv-modern.glb` | 7,428 | 72 | 1.3696×0.9095×0.2568 | -0.0 | metalDark, metal | 0 | CC0-1.0 |
| `tvStand` | `/models/kenney-furniture/tv-stand.glb` | 13,092 | 154 | 1.6×0.62×0.5 | 0.0 | wood | 0 | CC0-1.0 |
| `tableLamp` | `/models/kenney-furniture/table-lamp.glb` | 7,744 | 76 | 0.3041×0.6285×0.3511 | 0.0 | metal, lamp | 0 | CC0-1.0 |
| `rugPlain` | `/models/kenney-furniture/rug.glb` | 3,212 | 28 | 3.14×0.02×1.84 | 0.0 | carpet, carpetDarker | 0 | CC0-1.0 |
| `roundTable` | `/models/kenney-furniture/round-table.glb` | 7,840 | 80 | 1.3856×0.7335×1.6 | -0.0 | wood | 0 | CC0-1.0 |
| `sideTable` | `/models/kenney-furniture/side-table.glb` | 10,520 | 118 | 1.069×0.7688×0.44 | 0.0 | wood, _defaultMat | 0 | CC0-1.0 |
| `bathroomCabinet` | `/models/kenney-furniture/bathroom-cabinet.glb` | 7,768 | 64 | 0.46×0.78×0.26 | -0.0 | wood, woodDark, metal | 0 | CC0-1.0 |
| `mirrorWall` | `/models/kenney-furniture/mirror-wall.glb` | 7,660 | 72 | 0.6027×0.8693×0.2888 | -0.0 | wood, metal, glass | 0 | CC0-1.0 |
| `bench` | `/models/kenney-furniture/bench.glb` | 13,128 | 168 | 0.8×0.94×0.4 | 0.0 | wood | 0 | CC0-1.0 |
| `books` | `/models/kenney-furniture/books.glb` | 7,520 | 62 | 0.3009×0.2078×0.189 | 0.0 | carpetDarker, carpetWhite, plant, metal | 0 | CC0-1.0 |
| `pillow` | `/models/kenney-furniture/pillow.glb` | 6,128 | 50 | 0.7732×0.4443×0.177 | -0.0 | carpet | 0 | CC0-1.0 |
| `coat-rack` | `/models/kenney-furniture/coat-rack.glb` | 16,776 | 190 | 0.5456×1.54×0.5456 | 0.0 | wood | 0 | CC0-1.0 |

## Placeholderهای رویه‌ای

- `tvConsole` — GLB یکپارچه کنسول+تلویزیون در کیت نیست؛ tv و tvStand جدا در کاتالوگ‌اند. جایگزینی: ترکیب GLB tvStand+tv پس از تأیید Agent 02.
- `nightstand` — sideTableDrawers کیت نسبت ابعادی نامتناسب دارد؛ side-table رویه‌ای با ابعاد واقعی نگه داشته شد.
- `rug` — نسخه GLB ساده (rugPlain) جدا در کاتالوگ است؛ فرش فعلی نقش سنتی ایرانی دارد و تا یافتن GLB نقش‌دار نگه داشته می‌شود.
- `mirror` — GLB کیت آینه دیواری کوچک است (mirrorWall جدا اضافه شد)؛ آینه قدی پایه‌دار GLB ندارد.

## هشدارها

- موردی نیست.

## خطاها

- موردی نیست. ✅
