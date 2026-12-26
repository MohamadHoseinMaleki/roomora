# گزارش تسک 018 — S4: پورت کیت UI موه به استک کانونیکال

- **شاخه:** `feature/mhm/task-018-s4-ui-primitives`
- **مبنا:** `feature/mhm/task-017-s3-ui-theme` @ `d18b74b` (S3 کامل و تأییدشده)
- **منبع کیت:** `feature/moh/task-011-ui-refinement` @ `fddde7e` — پوشهٔ `src/components/ui/` (۱۵ پریمیتیو)
- **وضعیت:** کامل، تست‌شده، کامیت و پوش شده — **بدون Merge** (طبق دستور: پس از بررسی S4 و S5، یکپارچه‌سازی نهایی انجام می‌شود). `main` دست‌نخورده @ `d3e0c5b`.

## هدف S4

پورت پریمیتیوهای کیت UI موه (تسک 011) روی استک کانونیکال (React 18 + Tailwind 3 + Zustand 4) با حفظ تم S3 (پس‌زمینهٔ کرم، سطوح سفید، اکسنت فیروزه‌ای) و سازگاری کامل با Store کانونیکال main. تغییر رفتار یا قرارداد موتور سه‌بعدی در این مرحله **ممنوع** بود و هیچ تغییری از این نوع انجام نشد.

## چه چیزی از کیت موه منتقل شد

۱۵ فایل از `fddde7e:src/components/ui/` به `src/components/ui/` کپی و برای Tailwind v3 / توکن‌های DS v2 سازگار شدند:

| پریمیتیو | کارکرد | وضعیت مصرف در اپ کانونیکال |
|---|---|---|
| `Button` | واریانت‌های primary/secondary/outline/ghost/danger، سایز sm/md/lg، loading، آیکون ابتدا/انتها، تمام‌عرض | ✅ مصرف‌کنندهٔ واقعی: ProjectPanel |
| `Slider` | اسلایدر با لیبل، مقدار فارسی (`valueLabel`)، متن راهنما | ✅ مصرف‌کنندهٔ واقعی: FurniturePanel، RoomPanel |
| `SegmentedControl` | کنترل سگمنت‌شدهٔ جنریک با `ariaLabel` | ✅ مصرف‌کنندهٔ واقعی: RoomPanel (نوع فضا) |
| `Badge` | برچسب وضعیت/تعداد | در کیت موجود؛ هنوز مصرف‌کننده ندارد |
| `Card` | کارت سطح | در کیت موجود؛ هنوز مصرف‌کننده ندارد |
| `EmptyState` / `ErrorState` / `LoadingState` | حالت‌های خالی/خطا/بارگذاری | در کیت موجود؛ آمادهٔ S5 |
| `IconButton` | دکمهٔ آیکونی | در کیت موجود؛ آمادهٔ S5 |
| `Input` | فیلد ورودی متنی | در کیت موجود؛ آمادهٔ S5 (فیلد نام پروژه هنوز Input کانونیکال خودش را دارد) |
| `Modal` | مودال | در کیت موجود؛ در اپ مونت نشده (وایرینگ جعلی انجام نشد) |
| `SectionHeader` | هدر بخش | در کیت موجود؛ آمادهٔ S5 |
| `SuccessBanner` | بنر موفقیت | در کیت موجود؛ آمادهٔ S5 |
| `Swatch` | نمونه‌رنگ | در کیت موجود (ColorSwatches کانونیکال روی آن پیاده شده) |
| `ToastContainer` | کانتینر تست | مونت نشده؛ تایپ `ToastMessage` محلی‌سازی شد (وابستگی به `contracts` موه حذف شد — قراردادهای کانونیکال دست نخوردند) |

## سازگاری با Tailwind v3 (اقتباس کلاس‌به‌کلاس)

کیت موه روی Tailwind v4 نوشته شده بود؛ ایدیوم‌های v4 که مستقیم در v3 کار نمی‌کنند، یکی‌یکی به معادل v3/DS v2 تبدیل شدند:

- `rounded-[var(--radius-*)]` → `rounded-sm/md/lg` و `rounded-[22px]` برای گردی بزرگ کارت‌ها
- `shadow-[var(--shadow-*)]` → `shadow-warm-xs/sm/md/lg`
- `border-border` / `border-border-strong` → `border-line` / `border-line-strong`
- `text-ink` → `text-inkWarm`؛ `text-ink-secondary`/`text-ink-muted` → `text-inkWarm-secondary` (تصمیم کنتراست AA در S3 حفظ شد)
- `terracotta` → `terra`
- `h-4.5`/`w-4.5` (v4) → `h-[18px]`/`w-[18px]`
- `border-black/12` → `border-black/10` (گام شفافیت استاندارد v3)
- `custom-scrollbar` (کلاس v4 موه) → `scroll-thin`
- کلاس `roomora-slider` موه حذف شد (به `w-full` تقلیل یافت)؛ گرادیان پرشدن اسلایدر از متغیرهای `--color-accent`/`--color-surface-muted` استفاده می‌کند که در `index.css` فعلی تعریف شده‌اند (تأیید شده)

انیمیشن‌های کیت (`animate-fade-up`، `animate-modal-in`) به `src/index.css` اضافه شدند همراه با بلوک `prefers-reduced-motion` که آن‌ها را خاموش می‌کند.

## چهار معادل کانونیکال (بدون همتای موه، با حفظ API قدیمی `ui.tsx`)

این چهار کامپوننت در کیت موه وجود ندارند ولی در اپ کانونیکال مصرف‌کننده داشتند؛ با همان API قبلی و استایل DS v2 بازنویسی شدند (به‌علاوهٔ اتربیوت‌های دسترس‌پذیری):

- `Section.tsx` — بخش‌بندی پنل‌ها (مصرف: هر ۴ پنل)
- `Toggle.tsx` — سوییچ با `role="switch"` و `aria-checked`
- `MaterialChips.tsx` — چیپ‌های جنس با `aria-pressed`
- `ColorSwatches.tsx` — سواچ‌های رنگ با `aria-pressed`

سپس فایل قدیمی تک‌فایلی `src/components/ui.tsx` حذف شد تا همهٔ ایمپورت‌های `from '../ui'` به ایندکس کیت (`src/components/ui/index.ts`) resolve شوند.

## مهاجرت مصرف‌کننده‌ها (بدون تغییر رفتار)

- **FurniturePanel:** چهار `SliderRow` قدیمی → `Slider` کیت با `valueLabel` فارسی («متر»/«درجه»).
- **RoomPanel:** `SegButtons` → `SegmentedControl` (نوع فضا، با `fullWidth` و `ariaLabel="نوع فضا"`)؛ چهار `SliderRow` → `Slider` (ابعاد اتاق + پرده؛ راهنمای پرده از طریق `helperText`).
- **ProjectPanel:** چهار `ActionButton` → `Button` کیت (primary/secondary/danger، سایز `sm`، `fullWidth`).

هیچ‌یک از `SliderRow`/`SegButtons`/`ActionButton` قدیمی دیگر مصرف‌کننده‌ای ندارند.

## دست‌نخورده‌ها (مرزبندی S4)

- `src/store/**`، `src/shared/contracts.ts`، `src/scene/**`، `src/data/**` — بدون هیچ تغییر (Store و قراردادها و رفتار سه‌بعدی دقیقاً متعلق به mainline ماندند).
- پس‌زمینهٔ تیرهٔ صحنه (`presets.ts: background:'#0b1220'`) طبق تصمیم S3 همچنان حفظ شده (رفتار موتور سه‌بعدی، خارج از اسکوپ S3/S4).
- تم S3 (کرم/سفید/فیروزه‌ای، فونت وزیرمتن، RTL کامل) دست نخورد؛ توکن‌های ساخته‌شده روی DS v2 سوار شدند.

## گیت‌های کیفیت (همه سبز)

| گیت | نتیجه |
|---|---|
| `npm run typecheck` | ✅ بدون خطا |
| `npm test` | ✅ 33/33 (۶ فایل تست) |
| `npm run lint` | ✅ ۰ خطا، ۱ هشدار از پیش‌پذیرفته‌شده (`react-refresh/only-export-components` در FurniturePanel — همان هشدار S2/S3) |
| `npm run build` | ✅ CSS ‏26.66kB، JS ‏1,157kB (gzip ‏319.88kB) |

## تأیید مرورگر واقعی (Playwright + Chromium)

- دسکتاپ 1440×900: هر چهار تب پنل (اتاق، مبلمان، نور، پروژه) با پریمیتیوهای جدید رندر شدند — **۰ خطای صفحه**.
- موبایل 390×844: چیدمان ریسپانسیو و RTL سالم.
- شواهد: `docs/task-018-assets/01-room-panel.png` تا `05-mobile.png`.

نکتهٔ عملیاتی ثبت‌شده: پس از حذف `ui.tsx`، دولوپ‌سرور در حال اجرا گراف ماژول قدیمی را کش کرده بود و صفحهٔ سفید نشان می‌داد (404 برای `ui.tsx` کش‌شده)؛ با restart سرور برطرف شد — مشکل از کد نبود، از کش HMR بود. بیلد تولیدی از ابتدا درست بود.

## محدودیت‌های صادقانه

- پریمیتیوهای بدون مصرف‌کنندهٔ فعلی (Modal، ToastContainer، EmptyState، ErrorState، LoadingState، Input، IconButton، Badge، Card، SectionHeader، SuccessBanner) آگاهانه **وایر نشدند** تا دکمه/ویجت نمایشی ساخته نشود؛ این‌ها برای پوستهٔ فضای کاری S5 در دسترس‌اند.
- `Toggle` و `ColorSwatches` در بخش‌های پایین‌تر پنل اتاق (پرده‌ها) قرار دارند و در اسکرین‌شات‌های بالای صفحه دیده نمی‌شوند، اما کامپایل، تایپ‌چک و رندر بدون خطای هر چهار پنل آن‌ها را تأیید می‌کند.

## گام بعد

طبق دستور کاربر: S5 (پوستهٔ فضای کاری — تصمیم‌گاه) روی همین شاخهٔ S4 ساخته می‌شود؛ پس از بررسی هر دو مرحله توسط کاربر، یکپارچه‌سازی نهایی انجام خواهد شد. هیچ Mergeای در این مرحله انجام نشده است.
