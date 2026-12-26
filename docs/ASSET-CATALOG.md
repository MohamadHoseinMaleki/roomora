# کاتالوگ دارایی و متریال رومورا — ASSET CATALOG

**Task 004 — Agent 04 (Yousef)** · به‌روزرسانی Task 012
وضعیت: **۲۳ دارایی GLB** وصل‌شده و رندرشونده، ۴ دارایی آماده در Library، ۴ آیتم رویه‌ای داخلی (Placeholder استاندارد).
مجموع حجم GLBهای وصل‌شده: **۳۹۱٬۲۴۰ بایت (~۳۸۲ KB)** — هر فایل زیر ۶۵ KB.
بخش ۱۰ پایین، افزوده‌های Task 008 را مستند می‌کند؛ بخش ۱۱، ممیزی Task 012 و ارتقای کمد لباس به GLB واقعی را.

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
  thumbnails/kenney-furniture/  ۲۶ بندانگشتی PNG کنی
  thumbnails/third-party/       wardrobe.png (رندر داخلی ۵۱۲px)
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
  کاتالوگ ست کنید (مثل تخت دونفره: `90`؛ تلویزیون مدرن: `180` از Task 008).
- مدل رویه‌ای برای هر نوع مبلمان به‌عنوان **fallback هنگام بارگذاری GLB**
  نگه داشته شده است؛ حذفش نکنید.

### 1.4 افزودن دارایی جدید (دستورالعمل Agent 02)

  models/kenney-furniture/      ۲۶ فایل GLB کنی + LICENSE-CC0.txt
  models/third-party/           wardrobe.glb (Vinish, CC BY 4.0) + متن مجوز
   بندانگشتی را در `public/thumbnails/kenney-furniture/<assetId>.png`.
2. در `assetCatalog.ts` یک رکورد با `format: 'glb'` اضافه کنید
   (`fileSizeBytes` و `triangles` را از فایل واقعی بردارید).
3. `node scripts/export-asset-catalog.mjs` را اجرا کنید (راستی‌آزمایی اندازه).
4. جهت و مقیاس را با اسکرین‌شات صحنه بررسی کنید؛ در صورت نیاز
   `rotationOffsetY` / `fitBy` / `displayScale` را تنظیم کنید.
5. مجوز را در همان رکورد ثبت کنید؛ بدون مجوز روشن، دارایی وارد مخزن نشود.
6. اگر دارایی از Library ارتقا می‌یابد، رکورد Library را حذف کنید تا تکرار نباشد.

---

## 2. دارایی‌های وصل‌شده و رندرشونده (۲۳ GLB)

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
| تلویزیون مدرن | `tv-modern` | televisionModern.glb | 7.3 KB (7428 B) | 72 | 1.3×0.1×0.85 | — |
| میز تلویزیون | `tv-stand` | cabinetTelevision.glb | 12.8 KB (13092 B) | 154 | 1.7×0.5×0.55 | — |
| چراغ رومیزی | `table-lamp` | lampRoundTable.glb | 7.6 KB (7744 B) | 76 | 0.3×0.3×0.6 | — |
| فرش ساده | `rug` | rugRectangle.glb | 3.1 KB (3212 B) | 28 | 2.4×1.7×0.03 | — |
| میز عسلی | `side-table` | sideTable.glb | 10.3 KB (10520 B) | 118 | 0.55×0.45×0.77 | — |
| کابینت حمام | `bathroom-cabinet` | bathroomCabinet.glb | 7.6 KB (7768 B) | 64 | 0.7×0.4×0.78 | 3.4 KB |
| آینه دیواری حمام | `mirror-wall` | bathroomMirror.glb | 7.5 KB (7660 B) | 72 | 0.65×0.08×0.9 | 4.0 KB |
| کمد لباس | `wardrobe` | low-poly-wardrobe.glb (Vinish) | 22.5 KB (23040 B) | 372 | 1.04×0.645×2.0 | 9.2 KB |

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

## 4. کتابخانه آماده برای آینده (۴ GLB — در پوشه‌ها هست، هنوز آیتم کاتالوگ نیستند)

> ۷ دارایی دیگر Library در Task 008 به آیتم‌های واقعی کاتالوگ ارتقا یافتند و در جدول بخش ۲ آمده‌اند: `tv-modern`, `tv-stand`, `table-lamp`, `rug`, `round-table`, `side-table`, `bathroom-cabinet`, `mirror-wall`.

| آیتم فارسی | assetId | فایل منبع | حجم | مثلث | یادداشت اتصال |
|---|---|---|---|---|---|
| نیمکت چوبی | `bench` | bench.glb | 12.8 KB | 168 | نیازمند FurnitureType جدید |
| دسته کتاب | `books` | books.glb | 7.3 KB | 62 | دکور روی طبقه کتابخانه |
| بالش بلند | `pillow` | pillowLong.glb | 6.0 KB | 50 | جزئی از مدل تخت است |
| جالباسی ایستاده | `coat-rack` | coatRackStanding.glb | 16.4 KB | 190 | نیازمند FurnitureType جدید |

## 5. منابع و مجوزها

| منبع | مجوز | URL | توضیح |
|---|---|---|---|
| Kenney — Furniture Kit (1.0) | **CC0-1.0** | https://kenney.nl/assets/furniture-kit | هر ۲۶ فایل GLB این مخزن از این کیت است. متن مجوز در `public/models/kenney-furniture/LICENSE-CC0.txt` ضمیمه شده. ذکر منبع الزامی نیست؛ در هر رکورد کاتالوگ ثبت شده است. |
| PillowFort Store (تبدیل GLB + بندانگشتی + هش SHA-256) | CC0-1.0 (محتوای کیت) | https://github.com/JerryTheFly/pillowfort-store | فایل‌های GLB این مخزن نسخه تبدیل‌شده همان کیت Kenney هستند (متر، کف‌نشین، مرکز footprint). هش هر فایل هنگام کپی با `kit.json` آن مخزن مقایسه و تأیید شد. سایت Kenney برای ربات‌ها 403 می‌دهد؛ به همین دلیل منبع دانلود مستقیم این مخزن بود و منشأ Kenney در هر رکورد مستند است. |
| Vinish.Dev — Low Poly Wardrobe | **CC BY 4.0 (با ذکر منبع)** | https://vinish.dev/free-3d-models/low-poly-furniture | فقط مدل کمد (Task 012)؛ فایل در `public/models/third-party/wardrobe.glb` و اعتبار در README و همین سند ثبت شده است؛ فایل اصلی فیلد copyright داخلی دارد. |
| رومورا (مدل‌های رویه‌ای + بافت‌های Canvas) | داخلی | `src/components/Scene/FurnitureModel.tsx`, `src/lib/textures.ts` | ساخته‌شده با پرمیتیوهای Three.js؛ بدون تکسچر خارجی. |
| بافت‌های پیش‌نمایش متریال | CC0 (تولید داخلی) | `scripts/generate-material-textures.py` | ۱۸ فایل JPEG ‏۲۵۶px در `public/textures/materials/`، هرکدام ۳ تا ۹ KB؛ با PIL از روی پالت کاتالوگ تولید شده‌اند. |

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
  models/kenney-furniture/      26 فایل GLB + LICENSE-CC0.txt (مجموع ~417 KB)
  thumbnails/kenney-furniture/  25 بندانگشتی PNG متناظر
  textures/materials/           18 پیش‌نمایش بافت JPG (هرکدام ۳–۹ KB)
  catalog/roomora-assets.json   خروجی ماشین‌خوان کل کاتالوگ
src/
  data/assetCatalog.ts          رکورد دارایی‌ها + مجوزها
  data/materials.ts             کاتالوگ متریال + حمام
scripts/
  export-asset-catalog.mjs      تولید JSON + راستی‌آزمایی اندازه فایل‌ها
  validate-assets.py            ممیزی خودکار دارایی‌ها — Task 012
  generate-material-textures.py تولید بافت‌های پیش‌نمایش (قابل بازتولید)
```

حجم کل دارایی‌ها روی دیسک (Task 012): مدل‌ها ~۴۳۶ KB + بندانگشتی‌ها ~۱۱۸ KB +
بافت‌ها ~۹۹ KB + JSON ‏۴۵ KB ≈ **۶۹۸ KB** (بدون فونت و کد).

---

## 10. افزوده‌های Task 008 — API کاتالوگ و استاندارد Placeholder

### 10.1 دارایی‌های تازه (۸ مورد ارتقایافته از Library)

| آیتم فارسی | شناسه | دسته | ابعاد واقعی هدف (متر) | مسیر فایل | نوع متریال/رنگ‌پذیری | توضیح |
|---|---|---|---|---|---|---|
| تلویزیون مدرن | `tv` | نشیمن | ۱٫۳×۰٫۱×۰٫۸۵ | `/models/kenney-furniture/tv-modern.glb` | بدنه ثابت تیره | جهت منبع ۱۸۰° اصلاح شد (`rotationOffsetY`) |
| میز تلویزیون | `tvStand` | نشیمن | ۱٫۷×۰٫۵×۰٫۵۵ | `/models/kenney-furniture/tv-stand.glb` | `wood` رنگ‌پذیر | کنسول چوبی؛ حین بارگذاری مدل رویه‌ای هم‌ابعاد نمایش داده می‌شود |
| چراغ رومیزی | `tableLamp` | دکور | ۰٫۳×۰٫۳×۰٫۶ | `/models/kenney-furniture/table-lamp.glb` | کلاهک درخشان (`lamp`) | هنگام نورپردازی گرم/شب می‌درخشد |
| فرش ساده | `rugPlain` | دکور | ۲٫۴×۱٫۷×۰٫۰۳ | `/models/kenney-furniture/rug.glb` | `carpet` رنگ‌پذیر | جایگزین مینیمال فرش سنتی رویه‌ای |
| میز گرد | `roundTable` | نشیمن | ۰٫۹×۰٫۹×۰٫۷۳ | `/models/kenney-furniture/round-table.glb` | `wood` رنگ‌پذیر | — |
| میز عسلی | `sideTable` | نشیمن | ۰٫۵۵×۰٫۴۵×۰٫۷۷ | `/models/kenney-furniture/side-table.glb` | `wood` رنگ‌پذیر | — |
| کابینت حمام | `bathroomCabinet` | حمام | ۰٫۷×۰٫۴×۰٫۷۸ | `/models/kenney-furniture/bathroom-cabinet.glb` | `wood` رنگ‌پذیر + پرداخت حمام | پرداخت اختصاصی در بخش تنظیمات حمام دارد |
| آینه دیواری حمام | `mirrorWall` | حمام | ۰٫۶۵×۰٫۰۸×۰٫۹ | `/models/kenney-furniture/mirror-wall.glb` | قاب `wood` رنگ‌پذیر، شیشه شفاف | گزینه سبک‌تر کنار آینه قدی رویه‌ای |

### 10.2 متریال‌های تازه

- **کاغذدیواری (۴ طرح)** — `WALLPAPER_OPTIONS` در `src/data/materials.ts`:
  داماسک کرم طلایی، داماسک سفالی، گلدار سبز مریم‌گلی، هندسی آبی خاکستری.
  هر گزینه `wallMaterial` + `wallColor` را یکجا ست می‌کند؛ بافت پیش‌نمایش:
  `public/textures/materials/wallpaper-*.jpg` و بافت رندر رویه‌ای در
  `src/lib/textures.ts` (الگوهای `damask`, `wallpaperFloral`, `wallpaperGeo`).
- **سنگ طبیعی** — دو کف‌پوش تازه در `FLOORING_OPTIONS` (تراورتن کرم، سنگ
  خاکستری؛ جنس `stone`، الگوی بلوک‌های نامنظم) + «دیوارپوش سنگ طبیعی» در
  جنس‌های دیوار. مرمر صیقلی (`marble`) همچنان جدا موجود است.
- سرامیک، پارکت بلوطی، کاشی ساده و کاشی حمام مثل Task 004 برقرارند.

### 10.3 استاندارد Placeholder (وقتی GLB مناسب نیست)

در کاتالوگ، فیلدهای `placeholder: true` و `placeholderReasonFa` مشخص می‌کنند
که آیتم فعلاً جایگزین موقت استاندارد است. مشخصات الزامی جایگزین:

1. ابعاد واقعی هدف با تلرانس حداکثر ۵ سانتی‌متر در هر بُعد (`sizeMeters`)
2. مبدأ روی کف و مرکز footprint؛ جهت پیش‌فرض رو به +Z
3. متریال‌های نام‌دار و رنگ‌پذیر از مسیر `tintMaterials`
4. بودجه حداکثر ۵۰۰۰ مثلث (مدل‌های رویه‌ای فعلی بسیار کمترند)
5. دلیل Placeholder و معیار جایگزینی با GLB نهایی در `placeholderReasonFa`

آیتم‌های فعلی Placeholder: کنسول تلویزیون ترکیبی، پاتختی، فرش ایرانی
نقش‌دار، آینه قدی — هر چهار مدل رویه‌ای با ابعاد واقعی‌اند. (کمد لباس در
Task 012 به GLB واقعی ارتقا یافت؛ بخش ۱۱ را ببینید.)

دو سطح نمایش Placeholder در موتور:
- **سطح تعاملی (پیش‌فرض):** همان مدل رویه‌ای دقیق ابعادی در صحنه.
- **سطح خطا:** اگر فایل GLB خراب/در دسترس نباشد، `PlaceholderModel`
  (پروکسی نیمه‌شفاف با خطوط لبه دقیقاً به ابعاد کاتالوگ) از طریق
  `GltfErrorBoundary` در `FurnitureModel.tsx` نمایش داده می‌شود تا
  چیدمان و برخوردها درست بمانند و خطا پنهان نشود.

### 10.4 مرجع API کاتالوگ (برای UI و موتور سه‌بعدی)

```ts
// داده
import { ASSET_CATALOG, ASSET_LIBRARY, getAssetEntry } from './data/assetCatalog';
import {
  WALL_MATERIAL_OPTIONS, WALLPAPER_OPTIONS, FLOORING_OPTIONS,
  CURTAIN_OPTIONS, LIGHTING_MATERIAL_OPTIONS,
  BATHROOM_FLOOR_TILES, BATHROOM_WALL_TILES, BATHROOM_FIXTURE_FINISHES,
} from './data/materials';
import { CATALOG, getCatalogItem, CATEGORIES } from './data/catalog'; // نمای UI

const entry = getAssetEntry('sofa');        // AssetCatalogEntry (با مجوز، حجم، مسیر)
const item  = getCatalogItem('sofa');       // CatalogItem سبک UI (+assetPath/thumbnailPath)
```

- **JSON:** `GET /catalog/roomora-assets.json` — اسکیمای نسخه‌دار
  (`schemaVersion: 1`) شامل `materials`، `assets` (۲۷ رکورد) و `library` (۴ رکورد).
  تغییر اسکیما = bump نسخه؛ فیلدهای تازه باید اختیاری (backward compatible) باشند.
- **واحدها:** متر؛ `sizeMeters = [عرض x، عمق z، ارتفاع y]`؛ چرخش آیتم ۰ یعنی رو به +Z.
- **نام‌گذاری:** شناسه‌ها kebab-case انگلیسی؛ نام نمایشی همیشه فارسی؛
  مسیرها همیشه با `/models/...` و `/thumbnails/...` شروع می‌شوند.
- **چک‌لیست ورود دارایی تازه:** مجوز روشن و ثبت‌شده → کپی فایل و بندانگشتی →
  رکورد کاتالوگ با حجم/مثلث واقعی → اجرای `export-asset-catalog.mjs` →
  اسکرین‌شات صحنه برای جهت/مقیاس → به‌روزرسانی همین سند.


---

## 11. ممیزی Task 012 — تکمیل کتابخانه و یکپارچه‌سازی کاتالوگ

### 11.1 روش ممیزی

اسکریپت `scripts/validate-assets.py` همه دارایی‌ها را با فایل واقعی روی دیسک
مقایسه می‌کند: سلامت هدر و ساختار GLB، حجم فایل، تعداد مثلث (از روی
index buffer)، ابعاد دنیای واقعی (bbox جهانی با اعمال transform نودها)،
مبدأ (minY)، نام متریال‌ها، تعداد تصویر/تکسچر embedded، وجود بندانگشتی و
فایل پیش‌نمایش متریال، یکتایی `assetId`ها و پوشش همه شناسه‌های
`WallMaterialId`/`FloorMaterialId` در `src/lib/textures.ts`.
خروجی جدولی ممیزی: `docs/ASSET-AUDIT-012.md` (قابل بازتولید با اجرای اسکریپت).

نتیجه نهایی ممیزی: **۲۷ فایل GLB، ‏۰ خطا، ۰ هشدار** — حجم و مثلث همه رکوردها
با فایل واقعی مطابق است، همه مبدأها روی کف‌اند (minY ‏≈ ۰ پس از transform)،
هیچ GLBای تکسچر embedded ندارد (همه flat-color هستند) و هر ۱۸ ارجاع بافت
متریال فایل موجود دارد.

### 11.2 مدل‌های ضروری — وضعیت نهایی

| مدل ضروری | وضعیت |
|---|---|
| تخت | ✅ GLB کنی (`bedDouble`) |
| مبل / صندلی | ✅ GLB کنی (مبل، مبل تک، صندلی ناهارخوری) |
| میز | ✅ GLB کنی (ناهارخوری، جلو مبلی، تحریر، گرد، عسلی) |
| کمد | ✅ **GLB واقعی از Task 012** (بخش 11.3) |
| میز تلویزیون | ✅ GLB کنی (`cabinetTelevision`) + تلویزیون مدرن جدا |
| فرش | ✅ GLB ساده (`rug`) + فرش نقش‌دار ایرانی رویه‌ای (Placeholder مستند) |
| چراغ و آباژور | ✅ GLB کنی (ایستاده و رومیزی، با glow) |

جهت‌ها با رندر contact-sheet همه ۲۳ مدل wired کنترل شدند
(`docs/audit-contact-sheet-task012.png`)؛ اصلاح‌های زمان اجرا فقط همان دو
مورد مستندند: تخت `rotationOffsetY: 90` و تلویزیون مدرن `180`. جهت کمد از
نمای جلو (+Z) درست است و offset لازم ندارد. اثبات در صحنه:
`docs/preview-bedroom-task012.png`.

### 11.3 ارتقای کمد لباس (Wardrobe)

- فایل: `/models/third-party/wardrobe.glb` — «Low Poly Wardrobe» از **vinish.dev**
- مجوز: **CC BY 4.0** (ذکر منبع الزامی؛ در رکورد کاتالوگ با
  `attributionRequired: true` و در README ثبت شده). فایل اصلی داخل GLB
  فیلد `asset.copyright` و `extras.credit` دارد.
- حجم ۲۳٬۰۴۰ بایت، ۳۷۲ مثلث، بدون تکسچر embedded؛ ۴ متریال:
  `Wood_Dark`، `Paint_White`، `Paint_Sage`، `Metal`
- ابعاد واقعی فایل: ۱٫۰۴ × ۰٫۶۴۵ × ۲٫۰ متر، مبدأ دقیقاً روی کف (minY=0)
- رنگ‌پذیری: درهای `Paint_Sage` با رنگ آیتم tint می‌شوند
- بندانگشتی: رندر داخلی ۵۱۲px شفاف با همان صفحه رندر ممیزی
  (`/thumbnails/third-party/wardrobe.png`)
- کاندیدهای ردشده پس از بررسی: Closet کواترنیوس (CC0، اما دانلود مستقیم
  GLB از Poly Pizza در دسترس نبود) و مدل‌های واقع‌گرایانه ۱٫۳MB/‏۱۹هزار
  مثلثی (ناسازگار با بودجه حجم کاتالوگ)

### 11.4 متریال‌ها و تجهیزات حمام

ممیزی، کامل‌بودن مجموعه Task 008 را تأیید کرد: ۸ رنگ دیوار، ۴ کاغذدیواری،
پارکت بلوطی و چوب، سرامیک روشن/تیره، سنگ تراورتن و خاکستری (کف) و سنگ
طبیعی (دیوار)، کاشی ساده و کاشی حمام (۳ کف + ۳ دیوار)، ۵ پرده و ۴ preset نور.
پوشش الگو: همه شناسه‌های `WallMaterialId` و `FloorMaterialId` در
`WALL_PATTERN`/`FLOOR_PATTERN` مسیر بافت رویه‌ای دارند (اسکریپت ممیزی کنترل می‌کند).

تجهیزات حمام: وان، توالت فرنگی، روشویی، کابین دوش، کابینت حمام و آینه
دیواری همگی GLB واقعی‌اند؛ آینه قدی همچنان Placeholder رویه‌ای است.

### 11.5 بهینه‌سازی حجم و عملکرد

- همه ۲۷ فایل GLB زیر ۶۵KB هستند (بزرگ‌ترین: کابین دوش ۶۴٬۹۸۴B)؛ مجموع
  GLBهای wired: ‏۳۹۱٬۲۴۰B در ۴٬۶۱۰ مثلث — نیازی به Draco/Meshopt نیست.
- بارگذاری GLB تنبل (lazy هنگام اولین استفاده) و fallback رویه‌ای حفظ شده‌اند.
- بندانگشتی‌ها حداکثر ~۹KB و پیش‌نمایش‌های متریال ۲۵۶px و ۳ تا ۹KB هستند.
- هشدار باقی‌مانده Vite برای vendor bundle (‏۱٬۲۳۱KB) مربوط به JS برنامه
  است، نه دارایی‌ها؛ در اسکوپ این تسک (بدون ساخت اپ کامل) دست نخورده ماند.

### 11.6 متادیتای استانداردشده در این تسک

- اصلاح یکتایی شناسه: فرش نقش‌دار رویه‌ای `assetId: 'rug-patterned'` شد
  (قبلاً با `rugPlain` هر دو `rug` بودند).
- فیلد `task` در JSON خروجی به‌روز شد (اسکریپت export).
- اسکریپت `validate-assets.py` به‌عنوان گارد خودکار سازگاری کاتالوگ، فایل و
  قراردادهای `types.ts` اضافه شد و باید قبل از هر کامیت دارایی اجرا شود.

گزارش تست کامل: **`docs/TEST-REPORT-TASK-012.md`**.
