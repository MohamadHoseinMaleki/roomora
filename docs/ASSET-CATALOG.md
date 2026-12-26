# کاتالوگ دارایی و متریال رومورا — ASSET CATALOG

**Task 004 — Agent 04 (Yousef)**
وضعیت: ۱۴ دارایی GLB وصل‌شده و رندرشونده، ۱۱ دارایی آماده در Library، ۵ آیتم رویه‌ای داخلی.
مجموع حجم GLBهای وصل‌شده: **۳۰۳ KB** — هر فایل زیر ۶۵ KB.

> اسکریپت تولید و راستی‌آزمایی خودکار: `node scripts/export-asset-catalog.mjs`
> (اندازه فایل‌های روی دیسک را با کاتالوگ مقایسه می‌کند و خروجی
> `public/catalog/roomora-assets.json` را می‌سازد.)
> بافت‌های متریال: `python3 scripts/generate-material-textures.py`

---

## 1. قرارداد یکپارچه‌سازی با Agent 02 (Integration Contract)

معماری موتور سه‌بعدی تغییر نکرده است. Agent 02 و UI فقط از این قرارداد مصرف می‌کنند:

### 1.1 منبع حقیقت داده

| فایل | نقش |
|---|---|
| `src/data/assetCatalog.ts` | رکورد هر دارایی: مسیر، ابعاد هدف، رنگ پیش‌فرض، متریال‌های قابل رنگ، مجوز، حجم، مثلث‌ها |
| `src/data/materials.ts` | کاتالوگ متریال (دیوار/کف/پرده/نور/حمام) |
| `public/catalog/roomora-assets.json` | خروجی JSON همین دو فایل برای مصرف‌کنندگان خارج از TS |
| `src/data/catalog.ts` | نمای سازگار قبلی (`CATALOG`, `getCatalogItem`, `CATEGORIES`) که از کاتالوگ ساخته می‌شود — دست نزنید، خودکار به‌روز می‌شود |

### 1.2 فیلدهای هر دارایی (`AssetCatalogEntry`)

```ts
{
  id: FurnitureType            // نوع مبلمان رومورا (پایدار)
  assetId: string              // شناسه فایل، مثلاً 'coffee-table'
  nameFa / categoryFa / descriptionFa
  format: 'glb' | 'procedural'
  assetPath: string | null     // /models/kenney-furniture/<assetId>.glb
  thumbnailPath: string | null // /thumbnails/kenney-furniture/<assetId>.png
  sourceFile: string | null    // نام فایل در منبع اصلی (ردیابی منشأ)
  fileSizeBytes: number | null // اندازه واقعی روی دیسک (با اسکریپت راستی‌آزمایی می‌شود)
  triangles: number | null
  sizeMeters: [w, d, h]        // ابعاد هدف در صحنه (متر) — مبنای clamp و نرمال‌سازی
  defaultColor: string         // رنگ پیش‌فرض نمونه جدید
  fitBy: 'height' | 'width'    // بُعد لنگر مقیاس یکنواخت GLB
  tintMaterials: string[]      // نام متریال‌های GLB که با رنگ آیتم رنگ می‌شوند
  glowMaterials?: string[]     // متریال درخشان هنگام روشن بودن چراغ (چراغ ایستاده)
  rotationOffsetY?: number     // اصلاح جهت فایل منبع نسبت به «رو به +Z» (درجه)
  displayScale?: number
  license: { spdx, authorFa, sourceNameFa, sourceUrl, licenseUrl,
             attributionRequired, notesFa }
  status: 'available' | 'missing-glb'
  lazy: boolean                // بارگذاری هنگام اولین استفاده در صحنه
}
```

### 1.3 قواعد فایل GLB

- واحد **متر**، مبدأ روی کف و مرکز footprint، جهت پیش‌فرض رو به **+Z**.
- نام‌گذاری سمتیک رومورا: `public/models/kenney-furniture/<assetId>.glb`
  و بندانگشتی متناظر `public/thumbnails/kenney-furniture/<assetId>.png`.
- رنگ‌آمیزی فقط از طریق `tintMaterials` (نام متریال داخل فایل GLB، مثل
  `carpet` برای پارچه مبل، `wood` برای چوب، `carpetWhite` برای سرامیک،
  `metal` برای قاب دوش). بقیه متریال‌های فایل دست‌نخورده می‌مانند.
- اگر جهت مدل برعکس بود، به‌جای چرخاندن در صحنه، `rotationOffsetY` را در
  کاتالوگ ست کنید (مثل تخت دونفره: `90`).
- مدل رویه‌ای برای هر نوع مبلمان به‌عنوان **fallback هنگام بارگذاری GLB**
  نگه داشته شده است؛ حذفش نکنید.

### 1.4 افزودن دارایی جدید (دستورالعمل Agent 02)

1. فایل GLB را در `public/models/kenney-furniture/<assetId>.glb` بگذارید و
   بندانگشتی را در `public/thumbnails/kenney-furniture/<assetId>.png`.
2. در `assetCatalog.ts` یک رکورد با `format: 'glb'` اضافه کنید
   (`fileSizeBytes` و `triangles` را از فایل واقعی بردارید).
3. `node scripts/export-asset-catalog.mjs` را اجرا کنید (راستی‌آزمایی اندازه).
4. جهت و مقیاس را با اسکرین‌شات صحنه بررسی کنید؛ در صورت نیاز
   `rotationOffsetY` / `fitBy` / `displayScale` را تنظیم کنید.
5. مجوز را در همان رکورد ثبت کنید؛ بدون مجوز روشن، دارایی وارد مخزن نشود.

---

## 2. دارایی‌های وصل‌شده و رندرشونده (۱۴ GLB)

منبع همه: **Kenney Furniture Kit — مجوز CC0-1.0** (بخش ۵).
ابعاد = ابعاد هدف در صحنه به متر (عرض × عمق × ارتفاع).

| آیتم فارسی | assetId | فایل منبع | حجم GLB | مثلث | ابعاد (متر) | بندانگشتی |
|---|---|---|---|---|---|---|
| مبل راحتی دو نفره | `sofa` | loungeSofa.glb | 11.4 KB (11680 B) | 128 | 2.2×0.95×1.05 | 4.0 KB |
| مبل تک‌نفره | `armchair` | loungeChair.glb | 11.4 KB (11680 B) | 128 | 1.05×0.9×1.0 | 4.6 KB |
| میز جلو مبلی | `coffee-table` | tableCoffee.glb | 9.8 KB (10032 B) | 124 | 1.3×0.8×0.46 | 4.6 KB |
| کتابخانه چوبی | `bookshelf` | bookcaseOpen.glb | 21.8 KB (22332 B) | 320 | 0.95×0.45×1.9 | 5.0 KB |
| میز ناهارخوری | `dining-table` | table.glb | 9.7 KB (9980 B) | 120 | 1.95×1.05×0.76 | 4.4 KB |
| صندلی ناهارخوری | `chair` | chairCushion.glb | 14.8 KB (15152 B) | 196 | 0.44×0.44×0.92 | 4.6 KB |
| تخت دونفره | `bed` | bedDouble.glb | 27.2 KB (27832 B) | 264 | 1.8×2.25×0.78 | 5.6 KB |
| میز تحریر | `desk` | desk.glb | 17.8 KB (18260 B) | 198 | 1.4×0.68×0.8 | 3.6 KB |
| چراغ ایستاده | `floor-lamp` | lampRoundFloor.glb | 7.6 KB (7740 B) | 76 | 0.38×0.38×1.62 | 1.9 KB |
| گلدان تزئینی | `plant` | pottedPlant.glb | 8.3 KB (8536 B) | 60 | 0.42×0.42×1.15 | 3.6 KB |
| وان حمام | `bathtub` | bathtub.glb | 43.3 KB (44384 B) | 602 | 1.72×0.82×0.62 | 5.1 KB |
| توالت فرنگی | `toilet` | toilet.glb | 21.5 KB (21984 B) | 232 | 0.7×0.7×0.85 | 5.4 KB |
| روشویی | `sink` | bathroomSink.glb | 27.7 KB (28360 B) | 316 | 0.95×0.52×0.95 | 4.0 KB |
| کابین دوش | `shower` | shower.glb | 63.5 KB (64984 B) | 810 | 1.0×1.0×2.0 | 5.5 KB |

وضعیت بهینه‌سازی همه: بدون تکسچر (رنگ متریال تخت)، حداکثر ۸۱۰ مثلث،
بارگذاری تنبل هنگام اولین استفاده. فشرده‌سازی Meshopt/Draco لازم نشده چون
حجم‌ها زیر ۶۵ KB هستند؛ اگر دارایی سنگین‌تری اضافه شد باید اعمال شود.

## 3. دارایی‌های رویه‌ای داخلی (۵ آیتم — GLB موجود نیست یا ترجیح رویه‌ای)

| آیتم | assetId | دلیل |
|---|---|---|
| کنسول تلویزیون | `tv-console` | GLB مناسب ترکیبی (کنسول+نمایشگر) در کیت نیست؛ هر دو جزء جداگانه در Library هست (`tv-modern`) |
| کمد لباس | `wardrobe` | در Kenney Furniture Kit کمد لباس وجود ندارد — **دارایی گمشده** |
| پاتختی | `nightstand` | `sideTableDrawers` کیت نسبت ابعادی نامتناسب با پاتختی دارد؛ در Library نگه داشته شد |
| فرش ایرانی | `rug` | نسخه ساده GLB در Library هست، اما نقش سنتی ایرانی فقط در مدل رویه‌ای است |
| آینه قدی | `mirror` | نسخه GLB کیت آینه دیواری کوچک است (`mirror-wall` در Library)؛ آینه قدی پایه‌دار رویه‌ای ماند |

## 4. کتابخانه آماده برای آینده (۱۱ GLB — در پوشه‌ها هست، هنوز آیتم کاتالوگ نیستند)

| آیتم فارسی | assetId | فایل منبع | حجم | مثلث | یادداشت اتصال |
|---|---|---|---|---|---|
| نیمکت چوبی | `bench` | bench.glb | 12.8 KB | 168 | نیازمند FurnitureType جدید |
| دسته کتاب | `books` | books.glb | 7.3 KB | 62 | دکور روی طبقه کتابخانه |
| بالش بلند | `pillow` | pillowLong.glb | 6.0 KB | 50 | جزئی از مدل تخت است |
| جالباسی ایستاده | `coat-rack` | coatRackStanding.glb | 16.4 KB | 190 | نیازمند FurnitureType جدید |
| چراغ رومیزی گرد | `table-lamp` | lampRoundTable.glb | 7.6 KB | 76 | برای پاتختی آینده |
| میز گرد | `round-table` | tableRound.glb | 7.7 KB | 80 | گونه جایگزین میز |
| کابینت حمام | `bathroom-cabinet` | bathroomCabinet.glb | 7.6 KB | 64 | حمام دیواری آینده |
| آینه دیواری حمام | `mirror-wall` | bathroomMirror.glb | 7.5 KB | 72 | مناسب حمام کوچک |
| تلویزیون مدرن | `tv-modern` | televisionModern.glb | 7.3 KB | 72 | ترکیب آینده با کنسول |
| فرش ساده مستطیل | `rug` | rugRectangle.glb | 3.1 KB | 28 | جایگزین ساده فرش |
| میز کنار مبل | `side-table` | sideTable.glb | 10.3 KB | 118 | گونه جایگزین پاتختی/میز عسلی |

## 5. منابع و مجوزها

| منبع | مجوز | URL | توضیح |
|---|---|---|---|
| Kenney — Furniture Kit (1.0) | **CC0-1.0** | https://kenney.nl/assets/furniture-kit | هر ۲۵ فایل این تسک-menu از این کیت است. متن مجوز در `public/models/kenney-furniture/LICENSE-CC0.txt` ضمیمه شده. ذکر منبع الزامی نیست؛ در هر رکورد کاتالوگ ثبت شده است. |
| PillowFort Store (تبدیل GLB + بندانگشتی + هش SHA-256) | CC0-1.0 (محتوای کیت) | https://github.com/JerryTheFly/pillowfort-store | فایل‌های GLB این مخزن نسخه تبدیل‌شده همان کیت Kenney هستند (متر، کف‌نشین، مرکز footprint). هش هر فایل هنگام کپی با `kit.json` آن مخزن مقایسه و تأیید شد. سایت Kenney برای ربات‌ها 403 می‌دهد؛ به همین دلیل منبع دانلود مستقیم این مخزن بود و منشأ Kenney در هر رکورد مستند است. |
| رومورا (مدل‌های رویه‌ای + بافت‌های Canvas) | داخلی | `src/components/Scene/FurnitureModel.tsx`, `src/lib/textures.ts` | ساخته‌شده با پرمیتیوهای Three.js؛ بدون تکسچر خارجی. |
| بافت‌های پیش‌نمایش متریال | CC0 (تولید داخلی) | `scripts/generate-material-textures.py` | ۱۲ فایل JPEG ‏۲۵۶px در `public/textures/materials/`، هرکدام ۳ تا ۹ KB؛ با PIL از روی پالت کاتالوگ تولید شده‌اند. |

هیچ دارایی دارای کپی‌رایت یا بدون مجوز روشن وارد مخزن نشده است.
گزینه بررسی‌شده ولی **واردنشده**: مدل‌های Quaternius (Ultimate House
Interiors،‏ CC0) از طریق Poly Pizza — کاندیدای مناسب برای **پرده**
(`Curtains Double`) و کمد؛ دانلود مستقیم راستی‌آزمایی‌شده در این تسک انجام
نشد و به‌عنوان کار بعدی ثبت شده است (بخش ۸).

## 6. کاتالوگ متریال (مصوب MVP — در UI زبانه «دیوار و کف»)

منبع: `src/data/materials.ts`

- **دیوار (۸)**: سفید `#ffffff`، سفید گرم `#f6f0e4`، بژ `#dfd2b8`،
  خاکستری روشن `#d8d8d5`، خاکستری تیره `#6e6e6b`، زیتونی `#8b8c6d`،
  آبی `#93a9be`، سفالی `#b5654d` (+ رنگ سفارشی و جنس ساختاری:
  ساده/آجر/پنل/کاشی)
- **کف‌پوش (۶)**: چوب روشن، چوب تیره، بلوطی (پارکت)، مرمر، سرامیک روشن،
  سرامیک تیره — هر کدام با پیش‌نمایش بافت واقعی از
  `public/textures/materials/`
- **پرده (۵)**: سفید، کرم، خاکستری، بژ، سبز تیره (+ رنگ سفارشی)
- **نور (۴)**: نور روز ← `day`، نور گرم ← `evening`، نور خنثی ← `bright`،
  حال‌وهوای شب ← `night` (روی پیش‌تنظیم‌های موجود Agent 02 سوار شده‌اند؛
  قرارداد آن‌ها تغییر نکرده است)

## 7. سیستم پیکربندی حمام (گزینه‌های محدود MVP)

در زبانه «دیوار و کف» وقتی چیدمان حمام فعال است، بخش «تنظیمات حمام» نمایش داده می‌شود:

- **کاشی کف (۳)**: نعنایی روشن، سفید گرم، خاکستری — پیش‌نمایش بافت واقعی
- **کاشی دیوار (۳)**: سفید، نعنایی، آبی خاکستری — پیش‌نمایش بافت واقعی
- **وسایل**: وان (`bathtub`)، روشویی (`sink`)، توالت (`toilet`)،
  کابین دوش (`shower`)، آینه (`mirror`) — از کاتالوگ مبلمان دسته «حمام»
  اضافه/جابه‌جا می‌شوند
- **پرداخت وسایل (۳×۳)**: رنگ روشویی، قاب دوش، قاب آینه — روی همه
  نمونه‌های آن وسیله در صحنه اعمال می‌شود
- **نور حمام (۲)**: نور خنثی روشن / نور گرم

چیدمان پیش‌فرض حمام (`src/data/presets.ts`): وان کنار دیوار شمال، روشویی و
آینه زیر آن (آینه رو به بیننده)، دوش در گوشه شمال‌شرقی، توالت کنار دیوار غرب.

## 8. دارایی‌های گمشده و کارهای بعدی

| مورد | وضعیت | پیشنهاد |
|---|---|---|
| کمد لباس GLB | گمشده — در Kenney نیست | بررسی Quaternius ‏`Cabinet` (CC0، Poly Pizza) یا مدل‌سازی رویه‌ای فعلی بماند |
| پرده GLB | گمشده — در Kenney نیست | Quaternius ‏`Curtains Double` (CC0)؛ پرده فعلی در `Room.tsx` رویه‌ای و رنگ‌پذیر است |
| کنسول تلویزیون GLB یکپارچه | دو جزء جدا در Library هست | ترکیب `cabinetTelevision` + `televisionModern` در تسک بعدی Agent 02 |
| گره‌های دکور (کتاب روی طبقه، بالش روی مبل) | در Library هست (`books`, `pillow`) | نیازمند چیدمان تزئینی چند-آیتمی؛ فعلاً فقط کتابخانه خالی است |
| تابلو/ساعت دیواری GLB | بررسی نشده | کاندیدهای CC0 در تسک بعدی |
| آینه دیواری کوچک حمام | در Library هست (`mirror-wall`) | جایگزینی آینه قدی در حمام‌های کوچک |

## 9. سازمان پوشه‌ها

```
public/
  models/kenney-furniture/      25 فایل GLB + LICENSE-CC0.txt (مجموع ~404 KB)
  thumbnails/kenney-furniture/  25 بندانگشتی PNG متناظر
  textures/materials/           12 پیش‌نمایش بافت JPG (هرکدام ۳–۹ KB)
  catalog/roomora-assets.json   خروجی ماشین‌خوان کل کاتالوگ
src/
  data/assetCatalog.ts          رکورد دارایی‌ها + مجوزها
  data/materials.ts             کاتالوگ متریال + حمام
scripts/
  export-asset-catalog.mjs      تولید JSON + راستی‌آزمایی اندازه فایل‌ها
  generate-material-textures.py تولید بافت‌های پیش‌نمایش (قابل بازتولید)
```

حجم کل دارایی‌های Task 004 روی دیسک: مدل‌ها ~۴۰۴ KB + بندانگشتی‌ها ~۱۱۷ KB +
بافت‌ها ~۷۲ KB + JSON ‏۳۹ KB ≈ **۶۳۲ KB** (بدون فونت و کد).
