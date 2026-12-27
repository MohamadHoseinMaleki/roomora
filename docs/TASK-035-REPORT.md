# TASK-035 — گزارش اصلاح نهایی Responsive UI & UX

- **Branch:** `feature/moh/task-035-ui-final`
- **Base:** `origin/feature/mhm/task-028-png-cap-boundary-fix` (`da42930`)
- **مالکیت فایل‌ها:** هیچ فایلی در `src/scene/**` (مصطفی) یا `src/store/**` (MHM) تغییر داده نشد.

## ۱. اصلاحات انجام‌شده

### A. موبایل و چیدمان
1. **`src/components/workspace/TopToolbar.tsx`**: هدر موبایل (`< sm`) به دو ردیف تمیز تبدیل شد (ردیف ۱: دکمه پنل + لوگو + اکشن‌ها؛ ردیف ۲: فیلد نام پروژه + سوییچ سریع اتاق/حمام). عرض فیلد نام پروژه در تبلت (`768px`) نیز تنظیم شد تا هیچ برخوردی با دکمه‌ها نداشته باشد.
2. **`src/components/workspace/ViewportHost.tsx`**: نوار کنترل بالا (`چیدمان فضا · مساحت` + سوییچ `نمای شماتیک / سه‌بعدی زنده`) به‌صورت یک نوار مجزا و غیرهم‌پوشان (`shrink-0 border-b`) بالای کانتینر بوم قرار گرفت تا بدون دست‌زدن به `SceneCanvas.tsx`، **هیچ هم‌پوشانی** بین سوییچ ۲D/۳D و HUDهای داخلی `SceneCanvas` در `390px`، `768px` و `1440px` رخ ندهد.
3. **`src/components/workspace/inspector/Inspector.tsx` & `InspectorSlot.tsx`**:
   - در موبایل (`< sm`) کارت `Inspector` به **Bottom Sheet جمع‌شونده** تبدیل شد؛ به‌صورت پیش‌فرض در حالت فشرده (`height=55px` با دکمه چرخش ۴۵°، حذف و بازکردن) باز می‌شود تا صحنه و گیزمو دیده شوند، و هنگام گسترش به `max-h-[46vh]` با نوار اکشن ثابت پایین (`تکثیر / حذف`) جدا از ناحیه اسکرول نمایش داده می‌شود.
   - محدوده اسلایدر موقعیت افقی/عمقی با **`rotatedHalfExtents`** (import‌شده از `src/store/slices/furnitureSlice.ts` بدون تغییر Store) همگام شد تا ناحیه مُرده اسلایدر حذف شود.
   - برچسب دکمه‌های چرخش سریع (`−۱۵°`, `+۱۵°`, `+۴۵°`, `۹۰°`) در `<span dir="ltr">` قرار گرفت تا در RTL به‌درستی نمایش داده شوند.
4. **`src/components/workspace/EditorWorkspace.tsx`**: کشوی موبایل به‌صورت `absolute inset-0` داخل بدنه ویرایشگر تغییر یافت تا با هدر دوردیفه موبایل همیشه دقیقاً زیر `TopToolbar` قرار گیرد.

### B. مودال و عملیات
5. **`src/components/ui/Modal.tsx`**: پشته ماژولی (`openModalStack`) برای مودال‌های تودرتو اضافه شد تا `Escape` و Focus Trap (`Tab`) فقط روی **بالاترین مودال** اجرا شوند؛ همچنین `onClose` درون `useRef` نگه‌داری شد تا تغییر ارجاع تابع در رندرهای والد، فوکوس را از فیلد تغییر نام پروژه ندزدد.
6. **`src/components/workspace/modals/ProjectsModal.tsx`**: فشردن `Escape`/`Enter` داخل فیلد تغییر نام پروژه با `stopPropagation()` و `preventDefault()` مهار شد تا `Escape` ابتدا حالت ویرایش را لغو کند و کل مودال را نبندد.
7. **`src/components/workspace/EditorWorkspace.tsx` & `src/components/ui/ToastContainer.tsx`**: حذف وسیله از `Inspector` یا کلید `Delete`/`Backspace` یک Toast بازگردانی ساده ۶ ثانیه‌ای («بازگردانی» تک‌آیتم — بدون ساخت Undo/Redo کامل) نمایش می‌دهد.

### C. اعتماد، دسترسی‌پذیری و زاویه
8. **`src/components/workspace/StatusBar.tsx`**: وضعیت واقعی ذخیره‌سازی با `useSyncExternalStore(subscribeStorageStatus, getStorageStatus, getStorageStatus)` و prop `saveError` متصل شد؛ در حالت خطا یا ذخیره موقت هیچ تیک سبزی نمایش داده نمی‌شود و «خطای ذخیره» / «ذخیره موقت» نشان داده می‌شود. همچنین واژه «موتور 3D متصل» به «نمای سه‌بعدی متصل» یکدست شد.
9. **`src/components/workspace/EditorWorkspace.tsx`**: گارد `if (e.ctrlKey || e.metaKey || e.altKey) return;` اضافه شد تا `Ctrl+R` / `Cmd+R` شیء را نچرخانند؛ `R` تنها بدون modifier (+ `Shift+R` معکوس) کار می‌کند. خطای ذخیره دستی `Ctrl+S` علاوه بر `StatusBar` یک Toast قرمز قابل‌مشاهده نمایش می‌دهد.
10. **`index.html`**: `maximum-scale=1.0, user-scalable=no` حذف شد تا `pinch-to-zoom` روی موبایل آزاد باشد.
11. **`src/lib/utils.ts`**: باگ `faNum` در حذف صفر انتهای اعداد صحیح اصلاح شد (`faNum(180, 0) === '۱۸۰'`، `faNum(90, 0) === '۹۰'`، `faNum(0, 0) === '۰'`).

## ۲. هماهنگی بین‌ایجنسی (خارج از مالکیت این شاخه)
- **مصطفی (`src/scene/SceneCanvas.tsx`):** نوار `SelectedToolbar` (`SceneCanvas.tsx:389-419`) همچنان در عرض `390px` از لبه‌های صفحه برش می‌خورد و نیاز به افزودن `max-w-[calc(100%-1.5rem)] overflow-x-auto` و `whitespace-nowrap` توسط مالک `SceneCanvas` دارد. همچنین `StatsChip` و `ViewportControls` اکنون از `ViewportHost` جدا شده‌اند و دیگر هم‌پوشانی ندارند.
- **MHM (`TASK033`):** تا لحظه بررسی مخزن (`origin/feature/mhm/*`)، شاخه `TASK033` روی remote وجود نداشت (آخرین شاخه: `task-029-architecture-store-audit`). هیچ تغییری در `src/store/**` انجام نشد.

## ۳. نتایج تست و گیت‌های کیفیت
| گیت | نتیجه |
| --- | --- |
| `npm run typecheck` | ✅ 0 errors |
| `npm run lint` | ✅ 0 errors (1 هشدار ازپیش‌موجود در `FurniturePanel.tsx:29`) |
| `npm test` | ✅ **114/114** تست (۱۴ فایل — شامل تست‌های جدید `Modal` nested Escape/focus و `faNum`) |
| `npm run build` | ✅ پاس (2231 modules) |
| Playwright E2E (`390px`, `768px`, `1440px`) | ✅ **23/23** چک قبول، `0` خطای صفحه |

## ۴. شواهد تصویری
- `docs/task-035-assets/01-desktop-1440-default.png`
- `docs/task-035-assets/02-desktop-1440-inspector.png`
- `docs/task-035-assets/03-tablet-768-inspector.png`
- `docs/task-035-assets/04-mobile-390-default.png`
- `docs/task-035-assets/05-mobile-390-inspector-collapsed.png`
- `docs/task-035-assets/06-mobile-390-inspector-expanded.png`
