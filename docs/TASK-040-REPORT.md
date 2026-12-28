# گزارش TASK040 — جایگذاری عمودی و اصلاح پیش‌فرض‌های تلویزیون

**برنچ:** `feature/mhm/task-040-vertical-tv-fix` (روی `62f0df3` از TASK039)
**وضعیت:** تکمیل، تست‌شده و پوش‌شده — **merge نشده** (در انتظار تأیید نهایی)
**تاریخ:** ۱۴۰۴/۱۰/۰۷ (۲۰۲۶-۱۲-۲۸)

---

## خلاصهٔ تغییرات

### ۱) محور Y در گیتزمو (`src/scene/SceneCanvas.tsx`)
- در حالت Translate هر سه محور X/Y/Z فعال شدند (`showY={transformMode !== 'scale'}`)؛ Rotate همچنان فقط حلقهٔ Y و Scale فقط دستگیرهٔ X (قرارداد داده‌ای بدون تغییر).
- کلمپ زندهٔ عمودی هنگام درگ (در `onObjectChange` و `buildPatchFromGroup` هر سه حالت) با همان تابع مشترک استور.

### ۲) کران‌های عمودی — یک منبع واحد (`src/store/slices/furnitureSlice.ts`)
- `effectiveItemHeight(size, scale, heightScale)` و `clampYInsideRoom(y, size, scale, heightScale, dims)` اضافه شدند.
- `clampItemInside` (که در add/update/duplicate، resize اتاق، پریست و لود پروژه صدا زده می‌شود) اکنون Y را در `[0, max(0, roomHeight − effectiveHeight)]` نگه می‌دارد؛ یعنی نه زیر کف و نه بالای سقف — با احتساب scale و heightScale. آیتم بلندتر از اتاق روی کف قفل می‌شود (هم‌رفتار حالت تباهیدهٔ XZ).
- `src/scene/roomBounds.ts`: ‏`ItemPositionRange` فیلدهای `minY/maxY` گرفت و `itemPositionRange(..., heightScale = 1)` پارامتر جدید دارد — قرارداد دقیقاً برابر کلمپ استور (با تست اثبات شده).

### ۳) جهت تلویزیون (`src/data/assetCatalogAdapter.ts`)
- `rotationOffsetY: Math.PI` حذف شد. **تأیید بصری قبل/بعد:** پیش از اصلاح، پشت TV رو به مبل و صفحه رو به دیوار بود؛ پس از اصلاح صفحه رو به مبل (+Z) است (`docs/task-040-assets/040-before-tv-backward-sunk.png` ← `040-tv-facing-sofa.png`).

### ۴) ارتفاع پیش‌فرض TV روی پایه (0.62m)
- پایهٔ TV: ‏`size[1] = 0.62` (بدون تغییر)؛ اسپاون TV در `spawnBaseY` از `FURNITURE.tvStand.size[1]` مشتق می‌شود (به‌جای 0.45 قبلی که TV را داخل پایه فرو می‌کرد).
- کاتالوگ: `FURNITURE.tv.baseY: 0.5 → 0.62`.
- پریست پذیرایی: TV از `[0, 0.45, -1.95]` به `[0, 0.62, -1.95]` (هم‌مکان XZ با پایه، بدون چرخش) — اسپاون و پریست حالا یکسان‌اند.

### ۵) Inspector — اسلایدر «ارتفاع از کف» (`Inspector.tsx`)
- در گروه «موقعیت» و زیر اسلایدرهای افقی/عمقی، اسلایدر سوم «ارتفاع از کف» (به متر) اضافه شد؛ محدوده‌اش از `itemPositionRange` با heightScale می‌آید و با `shellEditToPatch({ y })` می‌نویسد.
- اسلایدر مستقل «ارتفاع» (heightScale) در «ابعاد و اندازه‌ها» دست‌نخورده باقی ماند — جایگذاری عمودی ≠ تغییر ارتفاع فیزیکی شیء.

## سازگاری با پروژه‌های قدیمی
- پروژه‌های ذخیره‌شدهٔ قبلی (Tv با Y=0.45 و بدون heightScale) بدون تغییر لود می‌شوند؛ کلمپ سقفی فقط ارتفاع‌های ناممکن را اصلاح می‌کند (تست validation + تست لود در مرورگر).
- درگ بدنه (حرکت روی صفحهٔ افقی)، چرخش، مقیاس یکنواخت، تکثیر و ذخیره‌سازی بدون تغییر رفتار باقی ماندند؛ تکثیر Y و heightScale را حفظ می‌کند (تست شده).

## تست‌ها و QA
- **13 تست رگرسیون جدید** (مجموع **154/154**): کران عمودی در roomBounds و استور (کف/سقف، اثر scale و heightScale، فروپاشی حالت تباهیده)، اسپاون TV روی پایه، حفظ Y/heightScale در تکثیر، لود پروژهٔ قدیمی + کلمپ ارتفاع ناممکن، catalog/preset ‏TV (offset صفر، baseY=0.62، هم‌مکانی با پایه).
- TypeScript تمیز؛ Lint: ۰ خطا (۵ هشدار fast-refresh)؛ بیلد production موفق.
- مرورگر واقعی: **12/12 چک سبز، ۰ خطای صفحه** — اسلایدر واقعی Inspector در دسکتاپ و موبایل (390px، بدون overflow)، کلمپ سقفی با افزایش heightScale، تکثیر از دکمهٔ Inspector، لود پروژهٔ legacy در مرورگر. شواهد در `docs/task-040-assets/` (۵ شات).

## فایل‌های تغییرکرده
`src/store/slices/furnitureSlice.ts`، `src/scene/roomBounds.ts`، `src/scene/SceneCanvas.tsx`، `src/components/workspace/inspector/Inspector.tsx`، `src/data/assetCatalogAdapter.ts`، `src/data/furniture.ts`، `src/data/presets.ts` + تست‌های `roomBounds.test.ts`، `store.test.ts`، `validation.test.ts`، `assetCatalog.test.ts`.
**بدون تغییر:** لندینگ و صفحات TASK039، persistence، قراردادها.

## تحویل
- برنچ `feature/mhm/task-040-vertical-tv-fix` پوش شد.
- PR به `main` طبق دستور آماده می‌شود ولی **merge بدون تأیید انجام نمی‌شود**. توجه: چون TASK038/TASK039 هنوز در `main` نیستند، دیف PR نسبت به `main` تغییرات آن دو تسک را هم نشان می‌دهد؛ برای PR تمیزِ صرفاً TASK040 می‌توان هدف را برنچ `feature/mhm/task-039-immersive-landing` گذاشت (stacked).
