<div dir="rtl">

# گزارش S2 — یکپارچه‌سازی دارایی‌ها (Task 016)

## شناسنامه

| مورد | مقدار |
|---|---|
| شاخه | `feature/mhm/task-016-s2-asset-integration` |
| مبنا | `feature/mhm/task-015-gizmo-scale-fix` @ `476fc91` (آخرین S1 تأییدشده) |
| منبع دارایی | `feature/yousef/task-012-assets` @ `d4869a5` — فایل‌های منبع و JSON کاتالوگ دست‌نخورده کپی شدند |
| وابستگی اضافه‌شده | **هیچ‌کدام** — روی React 18 / R3F 8 / three 0.169 خود پروژه (بدون React 19/R3F 9) |
| `main` | دست‌نخورده — Merge انجام نشده (منتظر تأیید) |

## چه چیزی منتقل شد (S2a — فایل استاتیک، verbatim)

- `public/models/kenney-furniture/` — ‏۲۶ فایل GLB ‏Kenney ‏CC0 ‏+ ‏`LICENSE-CC0.txt`
- `public/models/third-party/wardrobe.glb` + `LICENSE-VINISH-CC-BY.txt` ‏(CC BY 4.0)
- `public/thumbnails/**` ‏(۲۸ تصویر) · `public/textures/materials/*.jpg` ‏(۱۸)
- `public/catalog/roomora-assets.json` — اسنپ‌شات کاتالوگ منبع، بدون هیچ تغییری
- `scripts/validate-assets.py` (با یک اصلاح حداقلی مستند در خود فایل: چک پوشش
  متریال‌های استک منبع وقتی فایل‌های آن در درخت کانونی نیستند skip می‌شود)،
  `scripts/export-asset-catalog.mjs`، و اسناد ممیزی `ASSET-AUDIT-012`/`TEST-REPORT-TASK-012`

## چه چیزی وصل شد (S2b — کد)

- **قرارداد** (`AssetModelSource` به‌صورت additive): ‏`fitBy`، ‏`tintMaterials`،
  `rotationOffsetY`، ‏`licenseAttribution`
- **آداپتور کاتالوگ**: ‏۱۵ override از نوع `gltf` روی تایپ‌های کانونی موجود؛
  هشدار محوری ثبت شد — اندازه‌های کاتالوگ منبع `[W,D,H]` هستند و مستقیم کپی نمی‌شوند؛
  ابعاد canonical از `FurnitureDef` بر اساس نام محور می‌آید و GLB در runtime با bbox واقعی fit می‌شود
- **لودر** (`FurnitureModel.tsx`): `GLTFLoader` با کش session و catch کامل
  (هیچ unhandled rejection)، clone per-item، tint فقط روی متریال‌های نام‌برده،
  سایه‌ها فعال، مرکزدهی روی footprint و کف در y=0، fit یکنواخت بر اساس `fitBy`؛
  تا زمان لود و در صورت خطا، مدل رویه‌ای قبلی نمایش داده می‌شود (بدون جایگزینی بی‌دلیل دارایی‌های موجود)
- **انتساب CC BY**: خط استناد ‏vinish.dev در tooltip دکمه کمد در پنل مبلمان،
  در `README.md` و `docs/THIRD-PARTY-NOTICES.md` (همراه دو فایل LICENSE کنار مدل‌ها)
- **اصلاح چیدمان زون حمام** (`RoomShell.tsx`): آفست تجهیزات با ابعاد واقعی وان
  ۱٫۶ متری تنظیم شد تا در حمام کوچک پیش‌فرض از دیوار بیرون نزند و روی توالت نیفتد

## مدل‌های وصل‌شده (۱۵) و باقی‌مانده‌ها

**متصل و قابل انتخاب (GLB واقعی):** `sofa, armchair, coffeeTable, diningTable,
diningChair (chair.glb), bed (offset ‏۹۰°), wardrobe (CC BY), bookshelf,
tvStand, tv (tv-modern, offset ‏۱۸۰°), floorLamp, plant, toilet, sink, bathtub`

**کپی‌شده ولی فعلاً وصل‌نشده (۱۲ فایل، کتابخانه):** `desk, shower, table-lamp,
rug (ساده), round-table, side-table, bathroom-cabinet, mirror-wall, bench,
books, pillow, coat-rack` — تایپ کانونی معادل ندارند؛ به‌عنوان مدل واقعی معرفی نشده‌اند.

**رویه‌ای باقی‌مانده (۵ — بدون GLB در کیت منبع):** `pouf, nightstand,
rug (نقش‌دار ایرانی), chandelier, mirror` — دقیقاً همان ۴ placeholder ممیزی
یوسف به‌علاوه pouf؛ `tvConsole` ترکیبی هم در کانونی جدا (`tv`+`tvStand`) پوشش دارد.

## نتایج تست واقعی

| تست | نتیجه |
|---|---|
| `python3 scripts/validate-assets.py` روی درخت کانونی | ‏۲۷ GLB، مجموع ‏434,792B، ‏5,080 مثلث — **0 خطا / 0 هشدار**؛ گزارش ممیزی بازتولیدشده عین نسخه منبع |
| HTTP روی همه مسیرهای JSON (GLB+thumbnail+texture) | **72/72 پاسخ 200** |
| پاسخ‌های GLB داخل مرورگر (سه preset) | ‏۱۳ فایل یکتا با 200: ‏sofa, coffee-table, armchair, tv-stand, tv-modern, bookshelf, floor-lamp, plant, bed, wardrobe, bathtub, sink, toilet |
| بارگذاری واقعی در صحنه (پذیرایی/اتاق‌خواب/حمام) | هر سه صحنه با مدل‌های GLB رندر شدند — اسکرین‌شات زیر |
| خطای صفحه / کنسول در لود عادی | **0 / 0** |
| Fallback (مسدودسازی همه ‎.glb`) | مدل‌های رویه‌ای قبلی نمایش داده شدند؛ pageerror ‏**0** (فقط ۸ لاگ شبکه‌ای مرورگر برای درخواست‌های قطع‌شده) |
| `npm test` | ✅ ‏33/33 (۵ تست جدید رجیستری کاتالوگ در `src/data/__tests__/assetCatalog.test.ts`) |
| typecheck / lint / build | ✅ / ✅ ‏(0 خطا، ۱ warning قدیمی) / ✅ |

## اسکرین‌شات‌ها (`docs/task-016-assets/`)

- `01-living-glb.png` — پذیرایی با GLBهای Kenney (مبل، میز، تلویزیون، قفسه)
- `02-bedroom-glb.png` — اتاق‌خواب (تخت + کمد Vinish)
- `03-bathroom-glb.png` — حمام پیش‌فرض · `06-bathroom-nowalls.png` — تجهیزات GLB بدون دیوار (وان/توالت/روشویی جدا از هم)
- `04-fallback-procedural.png` — همان صحنه با GLB مسدود: مدل‌های رویه‌ای قبلی

## مشکلات و محدودیت‌های صادقانه

- میز غذاخوری و صندلی GLB در presetها نیستند (فقط از کاتالوگ قابل افزودن‌اند)؛ مسیر لودشان همان مسیر تست‌شده است و فایل/HTTPشان تأیید شده، اما در اسکرین‌شات preset دیده نمی‌شوند.
- قفسه Kenney خالی است (کتاب‌ها فایل `books.glb` جداگانه و در کتابخانه‌اند؛ اتصالشان به قفسه در S2 انجام نشد).
- بافت‌های JPG کپی شدند اما رندر کانونی هنوز از بافت‌های Canvas رویه‌ای استفاده می‌کند — استفاده از JPGها کار آینده است.
- بندانگشتی‌ها کپی شدند ولی گرید کاتالوگ هنوز آیکون دارد (استفاده در UI مرحله بعد).
- زون حمام کوچک (۳٫۲×۳٫۴) متراکم است؛ آفست‌ها اصلاح شدند ولی آینه هنوز رویه‌ای است و در حالت «بدون دیوار» معلق دیده می‌شود (رفتار قبلی، مستقل از GLB).
- در صورت خطای لود GLB، کش session آن URL را evict می‌کند تا mount بعدی دوباره تلاش کند؛ fallback تا آن زمان رویه‌ای می‌ماند.

## Rollback

همه تغییر کد در چند کامیت روی همین برنچ است؛ revert آن‌ها پروژه را به S1 برمی‌گرداند
و فایل‌های `public/**` کپی‌شده مسیرهای جدیدند و حذفشان اثری روی کد قبلی ندارد.
کاتالوگ و فایل‌های منبع روی برنچ یوسف دست‌نخورده‌اند.

</div>
