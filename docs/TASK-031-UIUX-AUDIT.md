# TASK-031 — ممیزی جامع UI/UX رومورا (Read-Only Audit)

- **شاخه ممیزی:** `feature/moh/task-031-uiux-audit`
- **پایه تاییدشده (Base):** `origin/feature/mhm/task-028-png-cap-boundary-fix` (`da42930`)
- **مرجع سیستم طراحی:** `TASK-020` (`src/design-system/tokens.ts`, `docs/TASK-020-DESIGN-PROPOSAL.md`)
- **نوع تغییر:** فقط مستندسازی (هیچ فایل کد برنامه تغییر داده نشده است)
- **تاریخ ممیزی:** ۱۴۰۵/۱۰/۰۵ (۲۰۲۶-۱۲-۲۶)

---

## ۱. خلاصه مدیریتی (Executive Summary)

در این ممیزی تمام سطوح کلیدی محصول شامل **Workspace Shell**، **TopToolbar**، **SidePanelNav**، **StatusBar**، **ViewportHost / SceneCanvas / SchematicRoomPreview**، **Inspector**، **Panels (Room, Materials, Curtains, Furniture, Lighting, Bathroom)**، **Modals (Projects, Export, ConfirmDialog)**، **UI Kit** و **توکن‌های سیستم طراحی TASK-020** در دو نمای **دسکتاپ (۱۴۴۰px)** و **موبایل (۳۹۰px)**، به همراه **RTL**، **دسترسی‌پذیری (WCAG 2.1 AA)**، **ناوبری صفحه‌کلید و مدیریت فوکوس** و **جریان‌های کاربری اصلی** بررسی شدند.

### آمار یافته‌ها (مجموع ۳۶ یافته مستند)

| شدت | تعداد | شرح کوتاه |
| --- | :---: | --- |
| **P0 — Critical (مسدودکننده UX)** | **۵** | تداخل مستقیم لایه‌های HUD روی سوییچ ۲D/۳D و برچسب فضا در دسکتاپ و موبایل، تداخل هدر موبایل روی نام پروژه، خروج `SelectedToolbar` از کادر موبایل، پوشیده شدن ۶۰٪ صحنه و دکمه‌های اکشن توسط `Inspector` در موبایل، و باگ بسته‌شدن هم‌زمان/دزدیده شدن فوکوس در `Modal` |
| **P1 — High (نقص مهم عملکردی/اعتماد/دسترسی‌پذیری)** | **۱۲** | گزارش خلاف‌واقع `StatusBar` در خطای ذخیره‌سازی، حذف بدون تایید و بدون Undo، اجرای چرخش هنگام `Ctrl+R`/`Cmd+R`، نبود حلقه فوکوس صفحه‌کلید روی `range` و اقلام شماتیک، رد شدن کنتراست `inkWarm-muted` و `white/terra` از WCAG AA، زمین سیاه `#1c2434` در صحنه ۳D، بزرگ‌نمایی قفل‌شده در موبایل، و توضیحات گمراه‌کننده `TAB_META` |
| **P2 — Medium (ناسازگاری UX و جریان کاربری)** | **۱۲** | دوگانگی کنترل‌های انتخاب بین `Inspector` و `SelectedToolbar`، پنهان بودن سوییچ اتاق/حمام در موبایل، آیکون اشتباه پنل RTL، نبود پیش‌نمایش و ابعاد پیکسلی خروجی PNG، نمایش مقادیر `۰..۱` و مقیاس اعشاری، نبود لیست اشیاء صحنه و جستجوی مبلمان، باگ بی‌صدایی `Ctrl+S` در خطا، بازماندن `flash` پس از بستن مودال، و تکراری بودن نام پروژه‌های جدید |
| **P3 — Low (پالایش بصری و یکپارچگی DS)** | **۷** | ناهماهنگی شعاع `borderRadius.xl < lg`، متادیتای قدیمی `theme-color`/`favicon`، استفاده پراکنده از `bg-white` و `<button>` خام به‌جای `Button`/`IconButton`، تکرار `WardrobeCredit`، متن انگلیسی `3D`/`WebGL`، و ۶ کامپوننت استفاده‌نشده در `src/components/ui/` |

### شواهد بصری بازبینی‌شده
یافته‌های چیدمان با اسکرین‌شات‌های واقعی مخزن در این مسیرها تطبیق داده شده‌اند:
- `docs/task-022-assets/01-after-3d-raised.png` (دسکتاپ ۱۴۴۰px — هم‌پوشانی HUDهای بالا و زمین تیره ۳D)
- `docs/task-022-assets/04-mobile-3d-raised.png` (موبایل ۳۹۰px — برخورد هدر، پوشانده شدن سوییچ ۲D/۳D، برش `SelectedToolbar` و `Inspector`)
- `docs/task-025-assets/02-modal-two-projects.png` و `docs/task-025-assets/07-mobile-modal.png` (شکستن خط بنر ذخیره و تاریخ، نام تکراری پروژه‌ها)
- `docs/task-026-assets/01-export-modal.png` و `docs/task-026-assets/05-mobile-export-modal.png` (نبود پیش‌نمایش/ابعاد، برچسب فنی `WebGL`)

---

## ۲. یافته‌های تفصیلی (با مسیر فایل، شماره خط، شدت، سناریوی بازتولید، راه‌حل و وابستگی)

---

### بخش الف: بحرانی (P0 — Critical)

#### A-01. هم‌پوشانی مستقیم HUDهای `SceneCanvas` روی HUDهای `ViewportHost` (دسکتاپ و موبایل)
- **شدت:** `P0 — Critical`
- **فایل‌ها و خطوط:**
  - `src/components/workspace/ViewportHost.tsx:53-79` (`z-10` — پیل وضعیت `چیدمان فضا` در راست و `SegmentedControl` سوییچ `نمای شماتیک / سه‌بعدی زنده` در چپ)
  - `src/scene/SceneCanvas.tsx:426-434` (`StatsChip` در `left-3 top-3 z-20`)
  - `src/scene/SceneCanvas.tsx:436-486` (`ViewportControls` در `left-3 top-12 z-20`)
  - `src/scene/SceneCanvas.tsx:536-541` (`hint chip` در `right-3 top-3 z-20`)
- **سناریوی بازتولید:**
  1. برنامه را در حالت پیش‌فرض (`سه‌بعدی زنده`) باز کنید.
  2. در دسکتاپ (`docs/task-022-assets/01-after-3d-raised.png`)، `StatsChip` (`z-20`) روی نصف دکمه `سه‌بعدی زنده` می‌نشیند و `hint chip` (`z-20`) پیل `چیدمان فضا · ۲۴٫۸ مترمربع` را کاملاً می‌پوشاند.
  3. در موبایل ۳۹۰px (`docs/task-022-assets/04-mobile-3d-raised.png`)، ردیف `همه دیوارها / نمای باز / بدون دیوار` کاملاً روی `SegmentedControl` می‌افتد و سوییچ بین نمای ۲D و ۳D را **غیرممکن** می‌کند.
- **راه‌حل پیشنهادی:**
  - یک **مالک واحد برای HUDهای Viewport** تعریف شود (یا از طریق `ViewportHost` با slot کنترل‌ها، یا انتقال `StatsChip` و حذف تکرار با `ViewportHost`/`StatusBar`).
  - `ViewportControls` (`نمایش دیوارها` و `قالب ابعاد`) از `absolute left-3 top-12` جدا شده و به یک نوار ابزار تمیز پایینِ ردیف اول (`top-14` یا درون پنل تنظیمات / منوی کشویی موبایل) منتقل شود.
  - در `ViewportHost` از `z-20` برای HUD اصلی استفاده شود و `hint chip` به‌صورت یک toast گذرا یا فوتر کوچک داخل viewport جابه‌جا شود تا هرگز با هیچ دکمه‌ای هم‌پوشانی نداشته باشد.
- **وابستگی:** هماهنگی با مالک موتور سه‌بعدی (MHM / `src/scene/SceneCanvas.tsx` و `src/integration/engineSceneAdapter.tsx`).

#### A-02. برخورد دکمه‌های `TopToolbar` با فیلد «نام پروژه» در موبایل ۳۹۰px
- **شدت:** `P0 — Critical`
- **فایل‌ها و خطوط:**
  - `src/components/workspace/TopToolbar.tsx:76-119` (`h-[68px]`, `input` با `w-36`, نبود `overflow-hidden` یا breakpoint مناسب)
  - `src/components/workspace/TopToolbar.tsx:171-210` (۴ دکمه پایانی با `gap-2` بدون جمع‌شدن در موبایل)
- **سناریوی بازتولید:**
  1. ویوپورت را روی عرض `390px` قرار دهید (`docs/task-022-assets/04-mobile-3d-raised.png`).
  2. دکمه `بازنشانی نمای دوربین` (`Focus`) مستقیماً روی فیلد `پذیرایی رومورا` می‌افتد و نیمی از نام پروژه و آیکون‌ها را می‌پوشاند.
- **راه‌حل پیشنهادی:**
  - در `< 640px`، فیلد `نام پروژه` را به سطر دوم جمع‌وجور منتقل کنید یا `flex-1 min-w-0` داده و دکمه‌های ثانویه (`بازنشانی دوربین` و `بازنشانی فضا`) را در یک منوی «بیشتر» (`MoreVertical`) یا نوار کنترل شناور viewport قرار دهید.
  - حداقل فاصله لمس `40×40px` برای دکمه‌های اصلی موبایل حفظ شود.
- **وابستگی:** مستقل (فقط `TopToolbar.tsx`).

#### A-03. خروج افقی و برش کامل `SelectedToolbar` در عرض‌های موبایل/تبلت
- **شدت:** `P0 — Critical`
- **فایل و خط:** `src/scene/SceneCanvas.tsx:389-419` (`flex -translate-x-1/2 items-center` بدون `max-w`، `flex-wrap` یا اسکرول افقی)
- **سناریوی بازتولید:**
  1. در موبایل ۳۹۰px به نمای سه‌بعدی بروید و یک مبلمان (مثلاً مبل راحتی) انتخاب کنید (`docs/task-022-assets/04-mobile-3d-raised.png`).
  2. نوار پایینی از هر دو لبه چپ و راست برش می‌خورد: دکمه `جابه‌جایی` از راست و نام شیء و دکمه `حذف` کاملاً از چپ بیرون می‌روند و قابل کلیک نیستند.
  3. در دسکتاپ نیز نام `مبل راحتی` روی دو خط باریک شکسته می‌شود (`docs/task-022-assets/01-after-3d-raised.png`).
- **راه‌حل پیشنهادی:**
  - اضافه کردن `max-w-[calc(100%-1.5rem)] overflow-x-auto scroll-thin` و `whitespace-nowrap` به دکمه‌ها و برچسب شیء.
  - در موبایل (`< sm`) نمایش فقط آیکون + برچسب کوتاه برای حالت‌های `جابه‌جایی/چرخش/اندازه` و حذف اکشن‌های تکراری (`تکثیر`/`حذف`/`±۱۵°`) که در `Inspector` موجودند (یا ادغام در یک نوار واحد).
- **وابستگی:** هماهنگی با MHM (`SceneCanvas.tsx`) و تصمیم طراحی A-01 / C-01.

#### A-04. `Inspector` در موبایل بیش از نیمی از صحنه سه‌بعدی را می‌پوشاند و اکشن‌ها را مخفی می‌کند
- **شدت:** `P0 — Critical`
- **فایل‌ها و خطوط:**
  - `src/components/workspace/inspector/Inspector.tsx:61` (`max-h-[52vh]`)
  - `src/components/workspace/inspector/InspectorSlot.tsx:26-29` (`bottom-[76px]` در حالت `raised`)
- **سناریوی بازتولید:**
  1. در موبایل ۳۹۰px در نمای سه‌بعدی یک مبل را انتخاب کنید (`docs/task-022-assets/04-mobile-3d-raised.png`).
  2. `Inspector` با ارتفاع `52vh` بالای `SelectedToolbar` (`76px`) قرار می‌گیرد؛ عملاً حدود ۷۵٪ پایین صفحه پر شده و شیء انتخاب‌شده و گیزمو پشت کارت پنهان می‌شوند.
  3. دکمه‌های `تکثیر` و `حذف` پایین اسکرول قرار دارند و بدون نشانه اسکرول قابل‌مشاهده نیستند.
- **راه‌حل پیشنهادی:**
  - تبدیل `Inspector` در موبایل به یک **Bottom Sheet جمع‌شونده (collapsed peek bar)** که در حالت پیش‌فرض فقط نام شیء + دکمه‌های سریع `چرخش / تکثیر / حذف / گسترش` (~۶۴px) را نمایش دهد و با لمس کاربر تا `55vh` باز شود.
  - برای بخش اسکرول شونده یک fade/سایه راهنما و `sticky bottom-0` برای دکمه‌های `تکثیر / حذف` در نظر گرفته شود.
- **وابستگی:** مستقل در لایه شل (`Inspector.tsx`, `InspectorSlot.tsx`).

#### A-05. تداخل مدیریت فوکوس و بسته‌شدن هم‌زمان در مودال‌های تودرتو (`Modal` + `ProjectsModal` + `ConfirmDialog`)
- **شدت:** `P0 — Critical`
- **فایل‌ها و خطوط:**
  - `src/components/ui/Modal.tsx:37-76` (`window.addEventListener('keydown', handleKey)` روی همه نمونه‌های باز + `onClose` درون dependency array خط `76`)
  - `src/components/workspace/EditorWorkspace.tsx:269` (`onClose={() => setProjectsOpen(false)}` — ارجاع جدید در هر رندر)
  - `src/components/workspace/modals/ProjectsModal.tsx:310-324` (`ConfirmDialog` روی `ProjectsModal` + `onClose={() => setPendingDelete(null)}`)
- **سناریوی بازتولید:**
  1. **Esc دوگانه:** مودال «مدیریت پروژه» را باز کنید → روی «حذف پروژه» بزنید تا `ConfirmDialog` باز شود → کلید `Escape` را بزنید. چون **هر دو `Modal`** listener سراسری `window` دارند، هر دو پنجره هم‌زمان بسته می‌شوند (به‌جای اینکه فقط دیالوگ تایید بسته شود).
  2. **تداخل Focus Trap:** در همان حالت، کلید `Tab` توسط دو focus trap هم‌زمان کنترل می‌شود.
  3. **سرقت فوکوس حین ویرایش:** در `ProjectsModal` روی «تغییر نام» کلیک کنید؛ چون `EditorWorkspace` به `project` مشترک است و `onClose` یک arrow function جدید در هر رندر می‌سازد، هر آپدیت `project` (مثل autosave یا تایپ در شرایط رندر والد) `useEffect` مودال را دوباره اجرا کرده و فوکوس را به دکمه بستن (`X`) برمی‌گرداند.
- **راه‌حل پیشنهادی:**
  - نگهداری یک پشته ساده (Modal Stack) در سطح ماژول تا فقط **بالاترین مودال** به `Escape` و `Tab` پاسخ دهد.
  - نگهداری `onClose` در `useRef` داخل `Modal.tsx` و حذف آن از dependency array در `useEffect` (`[open]` کافی است).
  - استفاده از `useCallback` برای `onClose` در `EditorWorkspace.tsx` و `ProjectsModal.tsx`.
- **وابستگی:** مستقل (`Modal.tsx`, `EditorWorkspace.tsx`, `ProjectsModal.tsx`).

---

### بخش ب: بالا (P1 — High)

#### B-01. تناقض و گزارش خلاف‌واقع وضعیت ذخیره‌سازی در `StatusBar`
- **شدت:** `P1 — High`
- **فایل‌ها و خطوط:**
  - `src/components/workspace/StatusBar.tsx:57-62` (آیکون سبز `CheckCircle2` و متن `ذخیره خودکار` به‌صورت hardcode)
  - در مقایسه با `src/components/workspace/TopToolbar.tsx:128-135` که `storageStatus` را صادقانه نمایش می‌دهد.
- **سناریوی بازتولید:**
  1. حالت ذخیره‌سازی را غیرفعال/پُر (`QuotaExceededError` یا حالت خصوصی محدود مرورگر) شبیه‌سازی کنید.
  2. `TopToolbar` (فقط در `lg+`) هشدار «ذخیره موقت» یا «خطای ذخیره» می‌دهد، اما `StatusBar` (در همه سایزها از جمله موبایل) همچنان تیک سبز «ذخیره خودکار» نشان می‌دهد!
- **راه‌حل پیشنهادی:** `StatusBar` نیز با `useSyncExternalStore(subscribeStorageStatus, getStorageStatus, getStorageStatus)` وضعیت واقعی را بخواند و در حالت خطا/موقت آیکون `AlertTriangle` با رنگ `text-warning`/`text-danger` نمایش دهد.
- **وابستگی:** مستقل (`StatusBar.tsx`).

#### B-02. برخورد میانبر `R` با میانبر مرورگر `Ctrl+R` / `Cmd+R`
- **شدت:** `P1 — High`
- **فایل و خط:** `src/components/workspace/EditorWorkspace.tsx:132-135`
- **سناریوی بازتولید:**
  1. یک مبلمان را انتخاب کنید.
  2. کلیدهای `Ctrl+R` (یا `Cmd+R`) را برای تازه‌سازی صفحه بزنید.
  3. شرط `else if (e.key.toLowerCase() === 'r')` چک `!e.ctrlKey && !e.metaKey && !e.altKey` ندارد؛ بنابراین شیء انتخاب‌شده ۴۵ درجه می‌چرخد و در `localStorage` ذخیره می‌شود!
- **راه‌حل پیشنهادی:** افزودن گارد `if (!e.ctrlKey && !e.metaKey && !e.altKey)` برای `r` و کلیدهای جهت‌نما و `Delete`/`Backspace` (و پشتیبانی از `Shift+R` برای چرخش `-45°`).
- **وابستگی:** مستقل (`EditorWorkspace.tsx`).

#### B-03. حذف آنی و غیرقابل‌برگشت مبلمان (نبود تایید و نبود Undo/Redo)
- **شدت:** `P1 — High`
- **فایل‌ها و خطوط:**
  - `src/components/workspace/EditorWorkspace.tsx:135-138` (`Delete`/`Backspace` حذف بدون تایید)
  - `src/components/workspace/inspector/Inspector.tsx:194-203`
  - `src/scene/SceneCanvas.tsx:411-416`
- **سناریوی بازتولید:**
  1. یک شیء (مثلاً مبل سفارشی‌شده یا کمد) را انتخاب کرده و تصادفاً `Backspace` یا دکمه `حذف` را بزنید.
  2. شیء بلافاصله حذف و در `localStorage` ذخیره می‌شود؛ **هیچ دکمه Undo و هیچ toast بازگردانی وجود ندارد**.
- **راه‌حل پیشنهادی:**
  - در کوتاه‌مدت (بدون تاریخچه کامل): یک **Toast با دکمه «بازگردانی» (Undo delete snapshot)** به‌مدت ۵ ثانیه با استفاده از `ToastContainer` موجود (`src/components/ui/ToastContainer.tsx`) نمایش دهید.
  - در میان‌مدت: پیاده‌سازی پشته `Undo/Redo` واقعی در store مرکزی (هماهنگ با MHM) و بازگردانی میانبرهای `Ctrl+Z` / `Ctrl+Shift+Z`.
- **وابستگی:** کوتاه‌مدت مستقل؛ Undo/Redo کامل نیازمند هماهنگی معماری store با MHM.

#### B-04. قفل شدن بزرگ‌نمایی لمسی موبایل (نقض WCAG 1.4.4)
- **شدت:** `P1 — High`
- **فایل و خط:** `index.html:5` (`<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />`)
- **سناریوی بازتولید:** روی موبایل یا تبلت تلاش کنید با دو انگشت صفحه را بزرگ کنید (pinch-to-zoom). مرورگر اجازه زوم نمی‌دهد.
- **راه‌حل پیشنهادی:** تغییر به `content="width=device-width, initial-scale=1.0"` و حذف `maximum-scale=1.0, user-scalable=no`.
- **وابستگی:** مستقل (`index.html`).

#### B-05. رد شدن کنتراست `inkWarm-muted` و `white/terra` از استاندارد WCAG 2.1 AA
- **شدت:** `P1 — High`
- **فایل‌ها و خطوط:**
  - `src/design-system/tokens.ts:31` (`muted: '#847d73'`), `tokens.ts:46` (`TERRA.DEFAULT: '#c85f3e'`)
  - `tailwind.config.js:18-20`
  - `src/index.css:35-40`
- **اندازه‌گیری دقیق نسبت کنتراست (WCAG 2.1 AA حداقل `4.5:1` برای متن معمولی و ریز `10px–11px`):**
  - `#847d73` روی `#fbf8f2` (`surface`): **`3.84:1` ❌ FAIL**
  - `#847d73` روی `#f6f1e8` (`canvas`): **`3.62:1` ❌ FAIL**
  - `#847d73` روی `#ede3d3` (`surface-muted`): **`3.20:1` ❌ FAIL**
  - `#ffffff` روی `#c85f3e` (`terra`): **`4.07:1` ❌ FAIL** (برای متن معمولی)
  - (در مقابل: `inkWarm-secondary` = `6.97:1` ✅، `accent` روی سفید = `5.42:1` ✅، `success` = `5.29:1` ✅، `warning` = `5.53:1` ✅، `danger` = `5.38:1` ✅)
- **سناریوی بازتولید:** تمام متون کمکی `10px–11px` در `StatusBar`، زیرعنوان `EditorWorkspace`، راهنمای `ExportModal`، `MaterialPanel` و `WardrobeCredit` از `text-inkWarm-muted` استفاده می‌کنند و روی نمایشگرهای کم‌نور ناخوانا می‌شوند.
- **راه‌حل پیشنهادی:**
  - تیره‌تر کردن `TEXT_INK.muted` به مقدار حداقل **`#6b645b`** (یا `#6e675e` — کنتراست ≥ `5.1:1` روی `#fbf8f2` و ≥ `4.8:1` روی `#f6f1e8`).
  - پرهیز از متن سفید کوچک روی `terra` (`#c85f3e`) و استفاده از `accent` (`#a8503c`) برای پس‌زمینه متن سفید.
- **وابستگی:** تایید تیم طراحی (TASK-020 tokens + `tokens.test.ts`).

#### B-06. نبود کامل حلقه فوکوس صفحه‌کلید (`:focus-visible`) روی کنترل‌های اصلی
- **شدت:** `P1 — High`
- **فایل‌ها و خطوط:**
  - `src/index.css:85-92` (`input[type='range'] { outline: none; }` بدون `:focus-visible`)
  - `src/components/workspace/SchematicRoomPreview.tsx:202` (`style={{ outline: 'none' }}` روی `<g role="button" tabIndex={0}>`)
  - `src/components/ui/Toggle.tsx:16-21`, `src/components/ui/ColorSwatches.tsx:36-45`, `src/components/ui/Button.tsx`, `src/components/ui/IconButton.tsx` (نبود استایل متمرکز `focus-visible`)
- **سناریوی بازتولید:** تنها با کلید `Tab` درون برنامه حرکت کنید؛ روی تمام اسلایدرها، اشیاء نمای شماتیک، سوییچ‌ها و انتخاب‌گر رنگ دلخواه هیچ نشانگر فوکوس قابل‌مشاهده‌ای نمایش داده نمی‌شود (نقض WCAG 2.4.7).
- **راه‌حل پیشنهادی:**
  - افزودن قانون سراسری در `src/index.css`: `:is(button, a, input, select, [tabindex="0"]):focus-visible { outline: 2px solid var(--color-accent); outline-offset: 2px; }` (با `focus-within:ring-2` برای `<label>` رنگ دلخواه).
  - در `SchematicRoomPreview.tsx` حذف `outline: 'none'` و رسم یک حلقه stroke خط‌چین متمایز هنگام `:focus-visible`.
- **وابستگی:** مستقل (`index.css`, `SchematicRoomPreview.tsx`, UI primitives).

#### B-07. نبود `aria-pressed` و `aria-label` روی دکمه‌های `SelectedToolbar` و `ViewportControls`
- **شدت:** `P1 — High`
- **فایل‌ها و خطوط:**
  - `src/scene/SceneCanvas.tsx:395-417` (دکمه‌های حالت گیزمو بدون `aria-pressed`؛ دکمه‌های `RotateCcw`/`RotateCw` بدون `aria-label`)
  - `src/scene/SceneCanvas.tsx:450-484` (گزینه‌های دیوار و قالب ابعاد بدون `aria-pressed`)
- **سناریوی بازتولید:** با صفحه‌خوان (VoiceOver / NVDA) روی نوار ابزار ۳D پیمایش کنید؛ حالت فعالِ جابه‌جایی/چرخش/اندازه یا دیوارهای فعال اعلام نمی‌شود.
- **راه‌حل پیشنهادی:** افزودن `aria-pressed={active}` به تمام دکمه‌های toggle و `aria-label` صریح به دکمه‌های آیکونی چرخش.
- **وابستگی:** هماهنگی با MHM (`SceneCanvas.tsx`).

#### B-08. صفحه نمایشگر/زمین تیره `#1c2434` در صحنه ۳D ناسازگار با سیستم طراحی TASK-020
- **شدت:** `P1 — High`
- **فایل و خط:** `src/scene/SceneCanvas.tsx:526-529` (`<meshStandardMaterial color="#1c2434" roughness={1} />`)
- **سناریوی بازتولید:** صحنه پیش‌فرض را ببینید (`docs/task-022-assets/01-after-3d-raised.png`). یک صفحه سیاه‌آبیِ بسیار سنگین زیر اتاق گرم کرم/شنی قرار دارد که تضاد شدیدی با تم روشن و گرم TASK-020 ایجاد می‌کند.
- **راه‌حل پیشنهادی:** تغییر رنگ زمین نمایش به یک تن گرم هماهنگ با پالت `surface-muted` / `canvas` (متناسب با روشنایی preset، مثلاً `#e8dfd0` در روز و خاکستری گرم تیره فقط در حالت «شب»).
- **وابستگی:** هماهنگی با MHM (`SceneCanvas.tsx` و `presets.ts`).

#### B-09. زیرعنوان‌های گمراه‌کننده و مغایر با قابلیت واقعی در `TAB_META`
- **شدت:** `P1 — High`
- **فایل و خطوط:**
  - `src/components/workspace/EditorWorkspace.tsx:38-63`
    - خط `41`: `room.subtitle`: «انتخاب الگوهای ایرانی و تنظیم **متر فضا**» (نگارش نادرست فارسی)
    - خط `49`: `curtains.subtitle`: «**مدل دوخت، قد**، رنگ و میزان بازشو» (مغایر با `CurtainPanel.tsx:3-4` که می‌گوید مدل دوخت و قد وجود ندارد!)
    - خط `53`: `furniture.subtitle`: «افزودن، **انتخاب و مدیریت چیدمان**» (در `FurniturePanel` هیچ لیست انتخاب یا مدیریتی وجود ندارد)
    - خط `57`: `lighting.subtitle`: «پیش‌تنظیم‌های زمانی و **تنظیم دقیق نور**» (هیچ اسلایدر شدت یا جهت نور وجود ندارد)
    - خط `61`: `bathroom.subtitle`: «کاشی، روشویی، **شیرآلات و کابین دوش**» (مغایر با `BathroomPanel.tsx:3-4` که می‌گوید شیرآلات وجود ندارد!)
- **سناریوی بازتولید:** کاربر برای تغییر قد پرده، مدل دوخت، رنگ شیرآلات یا شدت نور وارد تب مربوطه می‌شود و هیچ کنترلی پیدا نمی‌کند.
- **راه‌حل پیشنهادی:** بازنویسی صادقانه زیرعنوان‌ها منطبق بر کنترل‌های واقعی موجود (مثل «نوع پارچه، رنگ و میزان بازشو» برای پرده، و «تنظیمات ابعاد فضا» برای اتاق).
- **وابستگی:** مستقل (`EditorWorkspace.tsx`).

#### B-10. نبود `aria-label` فارسی روی `ColorSwatches` و نبود کنتراست تیک روی رنگ‌های روشن
- **شدت:** `P1 — High`
- **فایل و خطوط:** `src/components/ui/ColorSwatches.tsx:21-33`
- **سناریوی بازتولید:** صفحه‌خوان روی سواچ‌های رنگ حرکت می‌کند و به‌جای نام فارسی رنگ، مقدار خام `title={color}` (مثل `#f8f5ef`) می‌خواند؛ همچنین تیک سفید روی رنگ‌های بسیار روشن (کرم/سفید) حتی با `drop-shadow` وضوح ضعیفی دارد.
- **راه‌حل پیشنهادی:** دریافت `label` اختیاری فارسی برای هر رنگ جهت `aria-label` و `title`، و انتخاب هوشمند رنگ تیک (تیره یا روشن) بر اساس luminance پس‌زمینه.
- **وابستگی:** مستقل (`ColorSwatches.tsx` + `src/data/materials.ts`).

#### B-11. برش محتوا در نمایش‌های با ارتفاع کم یا زوم بالا (`body { overflow: hidden }`)
- **شدت:** `P1 — High`
- **فایل و خط:** `src/index.css:54-62`
- **سناریوی بازتولید:** مرورگر را در ارتفاع `<= 520px` (مثلاً حالت افقی موبایل یا زوم ۲۰۰٪ دسکتاپ) باز کنید. با وجود `overflow: hidden` روی `body`، بخش‌هایی از هدر/پانل/اسپیس ۳D دیگر قابل دسترسی با اسکرول صفحه نیستند.
- **راه‌حل پیشنهادی:** بررسی `min-h-[100dvh]` به‌جای `h-full` ثابت و حذف قفل مطلق `overflow: hidden` در عرض/ارتفاع‌های کم (`@media (max-height: 560px)`).
- **وابستگی:** مستقل (`index.css`, `EditorWorkspace.tsx`).

#### B-12. بی‌اطلاعی کاربر در خطای ذخیره دستی (`Ctrl+S` / `Cmd+S`)
- **شدت:** `P1 — High`
- **فایل و خط:** `src/components/workspace/EditorWorkspace.tsx:101-109`
- **سناریوی بازتولید:** اگر `saveActiveProject(project)` مقدار `false` برگرداند (مثلاً فضای ذخیره‌سازی پر است)، فشردن `Ctrl+S` هیچ پیام خطایی به کاربر نشان نمی‌دهد و فقط silent fail رخ می‌دهد.
- **راه‌حل پیشنهادی:** نمایش Toast/پیام خطای واضح در `StatusBar` یا `ToastContainer` هنگامی که `saveActiveProject(project)` ناموفق است.
- **وابستگی:** مستقل (`EditorWorkspace.tsx`, `StatusBar.tsx`).

---

### بخش ج: متوسط (P2 — Medium)

#### C-01. دوگانگی کنترل‌های شیء انتخاب‌شده (`Inspector` در برابر `SelectedToolbar`)
- **شدت:** `P2 — Medium`
- **فایل‌ها و خطوط:** `src/components/workspace/inspector/Inspector.tsx:106-205` و `src/scene/SceneCanvas.tsx:370-424`
- **سناریوی بازتولید:** هنگام انتخاب مبل در نمای ۳D، هم کارت سمت چپ (`Inspector`) و هم نوار پایین (`SelectedToolbar`) نام شیء، دکمه‌های `تکثیر`، `حذف` و `±۱۵°` چرخش را هم‌زمان نمایش می‌دهند که باعث شلوغی شناختی و رقابت فضای صفحه می‌شود.
- **راه‌حل پیشنهادی:** تفکیک شفاف مسئولیت‌ها: `SelectedToolbar` فقط کنترل‌های گیزموی فضایی (`جابه‌جایی / چرخش / اندازه`) باشد و `Inspector` تمام ویرایش دقیق عددی، رنگ و اکشن‌های `تکثیر / حذف` را مالکیت کند.
- **وابستگی:** هماهنگی با MHM (`SceneCanvas.tsx`, `Inspector.tsx`).

#### C-02. پنهان بودن سوییچ سریع اتاق/حمام در تبلت و موبایل (`< lg`)
- **شدت:** `P2 — Medium`
- **فایل و خط:** `src/components/workspace/TopToolbar.tsx:140` (`hidden lg:flex`)
- **سناریوی بازتولید:** در عرض `< 1024px` کاربر برای جابه‌جایی سریع بین «طراحی اتاق» و «حمام و سرویس» باید کشوی تنظیمات را باز کند و سپس تب `حمام` را لمس کند (۲ لمس پنهان).
- **راه‌حل پیشنهادی:** افزودن دسترسی ۱ لمسی به حالت اتاق/حمام در `ViewportHost` یا بالای کشوی موبایل.
- **وابستگی:** مستقل (`TopToolbar.tsx` / `ViewportHost.tsx`).

#### C-03. جهت اشتباه آیکون باز/بسته کردن پنل تنظیمات در RTL
- **شدت:** `P2 — Medium`
- **فایل و خطوط:** `src/components/workspace/TopToolbar.tsx:21-22, 85`
- **سناریوی بازتولید:** در رابط راست‌به‌چپ (RTL)، پنل تنظیمات از سمت **راست** باز می‌شود، اما دکمه آن از آیکون‌های `PanelLeftClose` / `PanelLeftOpen` (سمت چپ!) استفاده می‌کند.
- **راه‌حل پیشنهادی:** جایگزینی با `PanelRightClose` / `PanelRightOpen` از `lucide-react`.
- **وابستگی:** مستقل (`TopToolbar.tsx`).

#### C-04. نقص برچسب‌های bidi در دکمه‌های چرخش سریع `Inspector`
- **شدت:** `P2 — Medium`
- **فایل و خط:** `src/components/workspace/inspector/Inspector.tsx:113-118`
- **سناریوی بازتولید:** در `docs/task-022-assets/01-after-3d-raised.png` و `04-mobile-3d-raised.png`، علامت `+` و `−` در سمت راست عدد رندر می‌شوند (`۱۵°+`، `۴۵°+`، `۱۵°−`) و کد از کاراکتر نامرئی LRM (`\u200E`) داخل رشته استفاده کرده که فقط روی اولین گزینه بوده و شکننده است.
- **راه‌حل پیشنهادی:** حذف کاراکتر نامرئی LRM و قرار دادن متن دکمه داخل `<span dir="ltr">{chip.label}</span>` (یا استفاده از `tabular-nums` با علامت استاندارد LTR).
- **وابستگی:** مستقل (`Inspector.tsx`).

#### C-05. بازماندن پیام `flash` پس از بستن و باز کردن مجدد `ProjectsModal` و `ExportModal`
- **شدت:** `P2 — Medium`
- **فایل‌ها و خطوط:** `src/components/workspace/EditorWorkspace.tsx:269-270`, `src/components/workspace/modals/useFlash.ts:10-27`
- **سناریوی بازتولید:** در `ExportModal` خروجی PNG بگیرید تا بنر سبز نمایش داده شود → بلافاصله مودال را ببندید و دوباره باز کنید؛ چون مودال همچنان mount می‌ماند و `flash` پاک نمی‌شود، پیام موفقیت عملیات قبلی هنوز نمایش داده می‌شود.
- **راه‌حل پیشنهادی:** افزودن `clearFlash()` در `useFlash` و پاک‌سازی پیام در `useEffect` هنگام تغییر `open` به `false` (یا mount شرطی مودال‌ها مانند `ConfirmDialog`).
- **وابستگی:** مستقل (`useFlash.ts`, `ProjectsModal.tsx`, `ExportModal.tsx`).

#### C-06. نبود پیش‌نمایش تصویر، ابعاد خروجی و دکمه جابه‌جایی سریع در `ExportModal`
- **شدت:** `P2 — Medium`
- **فایل‌ها و خطوط:** `src/components/workspace/modals/ExportModal.tsx:90-156`
- **سناریوی بازتولید:**
  1. کاربر قبل از فشردن دکمه دانلود نمی‌بیند تصویر خروجی چه کادری دارد و گزینه‌های `۲ برابر` / `۳ برابر` چه ابعادی (مثلاً `۲۵۶۰×۱۴۴۰`) می‌سازند و آیا به سقف `TASK-028` برخورد می‌کنند یا نه.
  2. در حالت «نمای شماتیک»، کاربر با پیام غیرفعال مواجه می‌شود اما هیچ دکمه‌ای برای سوئیچ مستقیم به «سه‌بعدی زنده» داخل مودال ندارد.
- **راه‌حل پیشنهادی:**
  - نمایش ابعاد تقریبی پیکسل هر مقیاس (`1x/2x/3x`) و اطلاع‌رسانی شفاف هنگام اعمال سقف رزولوشن `TASK-028`.
  - افزودن یک دکمه «رفتن به نمای سه‌بعدی» هنگام باز شدن مودال در حالت شماتیک.
  - افزودن پیش‌نمایش بندانگشتی اختیاری از صحنه زنده.
- **وابستگی:** `canvasBridge.ts` و هماهنگی callback تغییر حالت با `EditorWorkspace.tsx`.

#### C-07. مشکلات چیدمان و نام‌گذاری در `ProjectsModal`
- **شدت:** `P2 — Medium`
- **فایل‌ها و خطوط:**
  - `src/components/workspace/modals/ProjectsModal.tsx:169-182` (شکستن نازیبای بنر وضعیت و تاریخ در `docs/task-025-assets/07-mobile-modal.png`)
  - `src/components/workspace/modals/ProjectsModal.tsx:231-243` (شکستن وسط تاریخ ویرایش در `docs/task-025-assets/02-modal-two-projects.png`)
  - `src/store/persistence/projectLibrary.ts:567` (ساخت پروژه جدید همیشه نام تکراری «پذیرایی رومورا» می‌گذارد — مشهود در `02-modal-two-projects.png`)
- **راه‌حل پیشنهادی:**
  - استفاده از `flex-col gap-1 sm:flex-row sm:items-center sm:justify-between` در بنر وضعیت و چیدمان عمودی تمیز اکشن‌ها در موبایل (`flex-wrap`).
  - قرار دادن تاریخ در `whitespace-nowrap` یا خط مجزا.
  - افزودن شماره ترتیبی هنگام ایجاد پروژه جدید در صورت وجود نام تکراری (مثلاً «پذیرایی رومورا ۲»).
- **وابستگی:** `ProjectsModal.tsx` و هماهنگی کوچک با `projectLibrary.ts` (MHM).

#### C-08. نمایش خام اعداد فنی (`۰..۱` برای پرده و `1.20` برای مقیاس) و نبود دکمه بازنشانی مقیاس
- **شدت:** `P2 — Medium`
- **فایل‌ها و خطوط:**
  - `src/components/panels/roomSections.tsx:169-175` (`valueLabel={faNum(curtain.open, 2)}` با راهنمای `۰ = کاملاً بسته • ۱ = کاملاً باز`)
  - `src/components/workspace/inspector/Inspector.tsx:136-143` (`valueLabel={faNum(item.scale, 2)}`)
- **سناریوی بازتولید:** کاربر ایرانی به‌جای «۶۵٪ باز» مقدار «۰٫۶۵» و به‌جای «۱۲۰٪» یا «۱٫۲×» عدد بدون واحد «۱٫۲» می‌بیند.
- **راه‌حل پیشنهادی:** تبدیل نمایش به درصد (`${faDigits(Math.round(curtain.open * 100))}٪` و `${faDigits(Math.round(item.scale * 100))}٪`) و افزودن دکمه کوچک «۱۰۰٪» برای بازنشانی سریع مقیاس.
- **وابستگی:** مستقل (`roomSections.tsx`, `Inspector.tsx`).

#### C-09. نبود ورود عددی دقیق در `RoomDimsSection` و نبود هم‌خوانی قالب‌های ابعاد با ۲D
- **شدت:** `P2 — Medium`
- **فایل‌ها و خطوط:**
  - `src/components/panels/roomSections.tsx:73-120` (فقط اسلایدر؛ نبود `<input type="number">`)
  - `src/scene/SceneCanvas.tsx:29-34` (`DIMENSION_TEMPLATES` فقط در حالت ۳D نمایش داده می‌شوند!)
- **سناریوی بازتولید:** کاربر در نمای شماتیک یا پنل «اتاق و ابعاد» به قالب‌های سریع `۳×۴`، `۴×۴`، `۴×۵`، `۵×۶` دسترسی ندارد و نمی‌تواند عدد دقیق مثل `4.35` متر را با صفحه‌کلید وارد کند.
- **راه‌حل پیشنهادی:** انتقال `DIMENSION_TEMPLATES` به `RoomDimsSection` (در کنار `RoomPresetsSection`) و افزودن امکان تایپ عدد دقیق کنار اسلایدرهای عرض/عمق/ارتفاع.
- **وابستگی:** مستقل (`roomSections.tsx`, `SceneCanvas.tsx`).

#### C-10. ناحیه مُرده (Dead Zone) در اسلایدر موقعیت `Inspector` برای اشیاء بزرگ
- **شدت:** `P2 — Medium`
- **فایل و خط:** `src/components/workspace/inspector/Inspector.tsx:83-102` (`min={-dims.width / 2 + 0.3}`)
- **سناریوی بازتولید:** تخت‌خواب یا کمد بزرگ را انتخاب کنید و اسلایدر موقعیت افقی را تا انتها بکشید؛ چون `updateItem` ابعاد واقعی شیء را clamp می‌کند، دسته اسلایدر در وسط یا ۸۰٪ مسیر قفل می‌شود و حس خرابی کنترل می‌دهد.
- **راه‌حل پیشنهادی:** محاسبه `min`/`max` اسلایدر دقیقاً با همان منطق `clampXZInsideRoom` با درنظرگرفتن ابعاد چرخیده و مقیاس شیء (در یک helper مشترک).
- **وابستگی:** استفاده از تابع مشترک `src/store/slices/furnitureSlice.ts` (`clampXZInsideRoom`).

#### C-11. نبود جستجو، فیلتر دسته‌بندی و «فهرست اشیاء موجود در صحنه» در `FurniturePanel`
- **شدت:** `P2 — Medium`
- **فایل و خط:** `src/components/panels/FurniturePanel.tsx:58-121`
- **سناریوی بازتولید:** در اتاقی با ۱۱+ شیء، اگر یک شیء کوچک (مثل گلدان یا چراغ) پشت دیوار یا مبل پنهان شود، کاربر در پنل هیچ لیستی از اشیاء صحنه برای انتخاب یا حذف سریع ندارد و برای افزودن از بین ۲۰ آیتم نیز جستجو/فیلتر دسته‌بندی نیست.
- **راه‌حل پیشنهادی:** افزودن فیلتر چیپی دسته‌بندی + نوار جستجو و یک بخش جمع‌شونده «اشیاء موجود در صحنه ({تعداد})» با دکمه انتخاب و حذف سریع.
- **وابستگی:** مستقل (`FurniturePanel.tsx`).

#### C-12. نبود نشانگر بارگذاری هنگام ورود فایل JSON و رندر اولیه سه‌بعدی
- **شدت:** `P2 — Medium`
- **فایل‌ها و خطوط:** `src/components/workspace/modals/ProjectsModal.tsx:79-111` (`await file.text()` بدون state بارگذاری) و `src/scene/SceneCanvas.tsx:523` (`<Suspense fallback={null}>`)
- **سناریوی بازتولید:** با ورود فایل JSON بزرگ یا بارگذاری اولیه GLB کمد، هیچ اسپینر یا پیام «در حال بارگذاری...» نمایش داده نمی‌شود و کاربر گمان می‌کند برنامه متوقف شده است.
- **راه‌حل پیشنهادی:** استفاده از `LoadingState` موجود در `src/components/ui/` و افزودن `importing` state در `ProjectsModal`.
- **وابستگی:** مستقل (`ProjectsModal.tsx`, `SceneCanvas.tsx`).

---

### بخش د: کم / پالایش (P3 — Low)

#### D-01. تناقض ریاضی در `borderRadius.xl` و متغیرهای قدیمی CSS
- **شدت:** `P3 — Low`
- **فایل‌ها و خطوط:**
  - `tailwind.config.js:35-38` (`lg: '1rem'` = **16px** در برابر `xl: '0.875rem'` = **14px**!)
  - `src/index.css:18-19` (`--radius-xl: 14px`, `--radius-2xl: 20px`)
  - در مقایسه با `src/design-system/tokens.ts:62` (`RADIUS.xl = 22`).
- **راه‌حل پیشنهادی:** اصلاح `tailwind.config.js` و `src/index.css` برای تطابق کامل با `tokens.ts` (`lg: 16px`, `xl: 22px`).

#### D-02. متادیتای قدیمی تم تیره و نارنجی در `index.html`
- **شدت:** `P3 — Low`
- **فایل و خطوط:** `index.html:6-7` (`theme-color="#0f172a"` و `fill='%23ea580c'` در favicon)
- **راه‌حل پیشنهادی:** همگام‌سازی با TASK-020 (`theme-color="#f6f1e8"` یا `#a8503c` و favicon `#a8503c`).

#### D-03. ناهماهنگی رنگ ناحیه سرویس بهداشتی در `SchematicRoomPreview`
- **شدت:** `P3 — Low`
- **فایل و خطوط:** `src/components/workspace/SchematicRoomPreview.tsx:147, 157` (`#a63d35` رنگ معنایی `danger` به‌صورت hardcode)
- **راه‌حل پیشنهادی:** استفاده از رنگ `accent` (`#a8503c`) یا `info`/خنثی گرم برای عدم القای خطا به کاربر.

#### D-04. استفاده پراکنده از `<button>` خام و `bg-white` به‌جای کامپوننت‌های UI Kit
- **شدت:** `P3 — Low`
- **فایل‌ها و خطوط:**
  - `src/components/workspace/TopToolbar.tsx:115, 140, 179, 188, 195, 203` (دکمه‌های خام به‌جای `Button` / `IconButton` / `Input`)
  - `src/components/ui/Section.tsx:18`, `src/components/workspace/inspector/Inspector.tsx:61`, `src/components/workspace/modals/ExportModal.tsx:99`, `src/components/workspace/modals/ProjectsModal.tsx:209, 224` (`bg-white` خام به‌جای توکن)
- **راه‌حل پیشنهادی:** یکسان‌سازی با `Button`/`IconButton` و تعریف توکن صریح `SURFACE.elevated` (`#ffffff`) در `tokens.ts` در صورت حفظ تمایز کارت سفید روی `#fbf8f2`.

#### D-05. نمایش دوگانه `WardrobeCredit` در دو مکان هم‌زمان
- **شدت:** `P3 — Low`
- **فایل‌ها و خطوط:** `src/components/workspace/EditorWorkspace.tsx:177` (زیر `FurniturePanel`) و `src/components/workspace/inspector/Inspector.tsx:180-184`
- **راه‌حل پیشنهادی:** حفظ یک منبع مشخص (یا داخل `Inspector` هنگام انتخاب کمد + پاورقی کوتاه در `FurniturePanel` با لینک/توضیح واحد).

#### D-06. واژگان فنی انگلیسی در رابط کاربری فارسی
- **شدت:** `P3 — Low`
- **فایل‌ها و خطوط:**
  - `src/components/workspace/StatusBar.tsx:54` (`موتور 3D متصل`)
  - `src/components/workspace/modals/ExportModal.tsx:91` (`رندر WebGL آماده`)
- **راه‌حل پیشنهادی:** تغییر به «نمای سه‌بعدی متصل» و «نمای سه‌بعدی آماده».

#### D-07. کامپوننت‌های استفاده‌نشده در `src/components/ui/` و فشردگی `RoomPresetsSection`
- **شدت:** `P3 — Low`
- **فایل‌ها و خطوط:**
  - بررسی ارجاعات واقعی در `src/` (خارج از `__tests__`): `Card` (۰)، `EmptyState` (۰)، `Input` (۰)، `LoadingState` (۰)، و `ToastContainer` (فقط تعریف خود فایل) بدون مصرف‌کننده فعال هستند.
  - `src/components/panels/roomSections.tsx:55` (`grid-cols-3` داخل پنل `348px` که توضیحات هر کارت را در ۴ خط باریک می‌شکند — مشهود در `docs/task-022-assets/01-after-3d-raised.png`).
- **راه‌حل پیشنهادی:** استفاده از `Input` / `LoadingState` / `ToastContainer` در اصلاحات بالا (یا مستندسازی حذف کد مرده) و تغییر چیدمان کارت‌های `RoomPresetsSection` به `flex-col` افقی یا ۲ ستونه خواناتر.

---

## ۳. جمع‌بندی ارزیابی جریان‌های کاربری اصلی

| جریان کاربری | وضعیت فعلی | موانع کلیدی |
| --- | --- | --- |
| **ساخت پروژه جدید** | کارآمد اما مبهم | نام تکراری «پذیرایی رومورا» (C-07)؛ مودال در موبایل نیاز به بهبود فاصله تاریخ دارد |
| **ویرایش اتاق / متریال / مبلمان** | پرخطا در موبایل و کیبورد | هم‌پوشانی HUDهای ۳D (A-01)، خروج `SelectedToolbar` (A-03)، پوشیده شدن صحنه توسط `Inspector` (A-04)، `Ctrl+R` (B-02)، حذف بی‌برگشت (B-03)، زیرعنوان‌های گمراه‌کننده (B-09)، نبود لیست اشیاء (C-11) |
| **ذخیره (خودکار و دستی)** | ناامن در خطا | `StatusBar` همیشه سبز است (B-01)، خطای `Ctrl+S` بی‌صداست (B-12)، `Modal` تودرتو فوکوس/Esc را می‌شکند (A-05) |
| **خروجی تصویر و JSON** | سالم از نظر فنی، ناقص در UX | نبود پیش‌نمایش و ابعاد پیکسل خروجی (C-06)، ماندگاری پیام `flash` (C-05)، نبود دکمه رفتن به ۳D در حالت شماتیک (C-06)، واژه فنی `WebGL` (D-06) |

---

## ۴. نقشه راه پیشنهادی و ترتیب اجرا (بدون تغییر در این تسک)

1. **فاز ۱ — رفع فوری مسدودکننده‌های P0 (یک PR متمرکز):**
   - `A-01`, `A-02`, `A-03`, `A-04` (رفع کامل هم‌پوشانی‌های HUD و اصلاح موبایل ۳۹۰px — نیازمند هماهنگی با MHM روی `SceneCanvas.tsx`)
   - `A-05` (اصلاح Modal Stack و `onClose` ref در `Modal.tsx`)
2. **فاز ۲ — اعتماد، دسترسی‌پذیری و میانبرها (P1):**
   - `B-01` (`StatusBar` صادقانه)، `B-02` (گارد modifier کلیدها)، `B-03` (Toast بازگردانی حذف)، `B-04` (زوم موبایل)، `B-05` (کنتراست `inkWarm-muted`)، `B-06` (حلقه `:focus-visible`)، `B-07` (`aria-pressed`)، `B-08` (زمین گرم ۳D)، `B-09` (`TAB_META` صادقانه)، `B-10` (برچسب رنگ)، `B-11` (`overflow`)، `B-12` (خطای `Ctrl+S`).
3. **فاز ۳ — بهینه‌سازی جریان کاربری و پالایش DS (P2/P3):**
   - `C-01`..`C-12` و `D-01`..`D-07` (پیشنهاد تقسیم به دو PR: یکی پنل‌ها/مودال‌ها، یکی توکن‌های TASK-020 و تمیزکاری UI Kit).

---

## ۵. نکات پایانی ممیزی
- هیچ فایل کد برنامه (`src/**`, `index.html`, `tailwind.config.js`) تغییر داده نشد.
- این گزارش صرفاً شامل مشاهدات تاییدشده از کدبیس شاخه `origin/feature/mhm/task-028-png-cap-boundary-fix` (`da42930`)، اندازه‌گیری دقیق WCAG و اسکرین‌شات‌های واقعی مخزن است.
