# رومورا — استودیو طراحی داخلی سه‌بعدی (Roomora)

اپلیکیشن وب **فارسی و راست‌چین** برای طراحی داخلی سه‌بعدی با سبک ایرانی: انتخاب چیدمان آماده، تغییر ابعاد اتاق، رنگ و متریال دیوار و کف، پرده، افزودن/جابه‌جایی/چرخش مبلمان، نورپردازی، سرویس بهداشتی، ذخیره خودکار پروژه و خروجی تصویر PNG.

## اجرای سریع

```bash
npm install
npm run dev      # توسعه — http://localhost:5173
npm run build    # بررسی تایپ + بیلد تولید (tsc + vite)
npm test         # تست‌های واحد Vitest (validation/persistence/store)
npm run preview  # پیش‌نمایش بیلد تولید
```

نیازی به هیچ کلید API یا سرویس خارجی نیست. فونت وزیرمتن از Google Fonts لود می‌شود (در صورت نبود شبکه، فونت جایگزین Tahoma استفاده می‌شود).

## قابلیت‌های MVP

- **چیدمان‌های آماده ایرانی:** پذیرایی ایرانی، اتاق خواب آرام، حمام و سرویس (ابعاد + مبلمان + نور با یک کلیک)
- **ابعاد اتاق:** عرض/عمق/ارتفاع با اسلایدر (مبلمان هنگام کوچک‌شدن اتاق خودکار داخل محدوده می‌مانند)
- **دیوار و کف:** ۶ متریال دیوار (رنگ، کاغذدیواری، آجر، چوب، کاشی، بتن) و ۶ متریال کف (پارکت، چوب، سرامیک، مرمر، سنگ، فرش‌ماشینی) با بافت‌های رویه‌ای تولیدشده در Canvas + پالت رنگ و رنگ دلخواه
- **پرده:** فعال/غیرفعال، جنس (نخی، مخمل، کتان، ابریشم)، رنگ و اسلایدر «باز بودن پرده» با چین‌های سه‌بعدی واقعی روی پنجره
- **مبلمان:** کاتالوگ ۲۰ قلمی در ۶ دسته؛ کلیک برای انتخاب، **کشیدن روی بدنه** برای جابه‌جایی، دستگیره سه‌بعدی (TransformControls) برای جابه‌جایی/چرخش/تغییر اندازه، تکثیر، حذف، رنگ بدنه، و ویرایش دقیق با اسلایدر در پنل
- **نورپردازی:** ۶ پریست (صبح، ظهر، غروب، شب، نور گرم، نور سرد) با سایه‌های واقعی؛ چراغ ایستاده و لوستر نور نقطه‌ای واقعی تولید می‌کنند
- **سرویس بهداشتی:** ناحیه مجزا در گوشه اتاق با پارتیشن کاشی و شیشه، وان/روشویی+آینه/توالت/دوش قابل انتخاب، متریال و رنگ کاشی و کف مجزا
- **پروژه:** ذخیره خودکار در حافظه مرورگر (localStorage)، خروجی/ورود JSON برای اشتراک با تیم، خروجی تصویر PNG از صحنه، شروع پروژه جدید
- **رابط کاملاً فارسی RTL** با اعداد فارسی، تاریخ جلالی (Intl/fa-IR) و چیدمان ریسپانسیو دسکتاپ/تبلت/موبایل

## معماری

```
src/
  store/
    types.ts               # تایپ‌های دامنه (Project, FurnitureItem, ...)
    useRoomoraStore.ts     # ریشه ترکیب استور (ساخته‌شده از slices)
    slices/                # ماژول‌های Room/Materials/Furniture/Lighting/Project/Editor
    persistence/           # ذخیره‌سازی نسخه‌دار localStorage (envelope v1 + مهاجرت)
    validation.ts          # normalizeProject — دروازه داده‌های ورودی
  data/
    furniture.ts           # کاتالوگ مبلمان (ابعاد، رنگ پیش‌فرض، دسته‌بندی)
    materials.ts           # متریال‌ها و پالت رنگ‌ها
    presets.ts             # پریست‌های نور و چیدمان آماده
  scene/
    SceneCanvas.tsx        # Canvas + نور + TransformControls + نوار ابزار انتخاب
    RoomShell.tsx          # پوسته اتاق: دیوار/پنجره/پرده/پارتیشن حمام
    FurnitureModel.tsx     # مدل سه‌بعدی هر قلم (ساخته‌شده از پریمیتیوهای Three)
    textures.ts            # بافت‌های رویه‌ای Canvas (آجر، کاشی، چوب، مرمر...)
    canvasBridge.ts        # پل خروجی PNG و بازنشانی دوربین
  components/
    Header.tsx, ControlPanel.tsx, ui.tsx
    panels/                # RoomPanel, FurniturePanel, LightingPanel, ProjectPanel
  lib/utils.ts             # اعداد فارسی، دانلود فایل، تاریخ
```

**تصمیم مهم معماری — مدل‌های سه‌بعدی:** در MVP همه اقلام کاتالوگ به‌صورت رویه‌ای (primitiveهای Three.js) ساخته شده‌اند تا بدون هیچ فایل خارجی و به‌صورت آفلاین اجرا شوند و وزن باندل مدیریت شود. قرارداد `FurnitureModel` پایدار است؛ افزودن مدل GLB برای هر قلم فقط نیازمند یک `useGLTF` داخل همان کامپوننت است و بقیه سیستم (ذخیره، پنل‌ها، درگ) بدون تغییر کار می‌کند.

**مدل داده پروژه** (`RoomoraProject` در `src/store/types.ts`) بین همه ایجنت‌ها قرارداد مشترک است؛ تغییر آن نیازمند هماهنگی است.

## مستندات پروژه (هماهنگی ایجنت‌ها)

| سند | محتوا |
|---|---|
| [`docs/PRD.md`](docs/PRD.md) | نیازمندی محصول و اسکوپ MVP |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | معماری، لایه‌ها، قرارداد مختصات |
| [`docs/SHARED-CONTRACTS.md`](docs/SHARED-CONTRACTS.md) | قراردادهای مشترک تایپ‌اسکریپت و اکشن‌های استور |
| [`docs/AGENT-CONTRACTS.md`](docs/AGENT-CONTRACTS.md) | مالکیت فایل‌ها و قوانین برنچ/PR |
| [`docs/INTEGRATION.md`](docs/INTEGRATION.md) | نحوه اتصال پنل‌ها، صحنه و ذخیره‌سازی |
| [`docs/TASKS.md`](docs/TASKS.md) | فهرست وظایف و وابستگی‌ها |
| [`docs/AGENT-REPORT.md`](docs/AGENT-REPORT.md) | گزارش مدیریتی Agent 01 (MHM) + نقشه وابستگی |
| [`docs/INTEGRATION-PLAN.md`](docs/INTEGRATION-PLAN.md) | برنامه ادغام چند ایجنت (Task 009) |
| [`docs/DESIGN-SYSTEM.md`](docs/DESIGN-SYSTEM.md) | توکن‌ها و کامپوننت‌های سیستم طراحی |
| [`docs/INTEGRATION-EXECUTION-PLAN.md`](docs/INTEGRATION-EXECUTION-PLAN.md) | برنامه اجرایی انتقال Tasks 009–012 (S0–S7) |
| [`docs/THIRD-PARTY-NOTICES.md`](docs/THIRD-PARTY-NOTICES.md) | مجوزها و انتساب دارایی‌های شخص ثالث |
| مجوز دارایی تبلیغاتی | مدل «Low Poly Wardrobe» — vinish.dev، CC BY 4.0 (در S2 وارد می‌شود؛ متن انتساب در THIRD-PARTY-NOTICES) |

## وضعیت GitHub (⚠️ اقدام لازم — بلوکر هماهنگی)

این محیط اجرا به مخزن GitHub مشترک متصل نبوده و هیچ remoteای در دسترس نیست؛ بنابراین push و بازکردن PR از اینجا ممکن نبود. کد روی برنچ محلی زیر کامیت شده است:

```
feature/mhm/task-005-core-architecture
```

برای انتشار، صاحب مخزن remote را اضافه کند:

```bash
git remote add origin <git@github.com:ORG/roomora.git>
git push -u origin feature/mhm/task-005-core-architecture
```

سپس طبق قوانین پروژه روی `main` مستقیم کامیت نشود و برای این برنچ PR باز شود.

## محدودیت‌های شناخته‌شده و نقشه راه

- مدل‌ها low-poly و رویه‌ای‌اند (بهبود بصری با GLB در فاز بعد)
- همگام‌سازی ابری و حساب کاربری هنوز پیاده نشده (فعلاً ذخیره محلی + اشتراک JSON)
- دیوار راست به‌صورت «نیم‌دیوار» دولهاوس است تا دید صحنه مسدود نشود؛ سقف عمداً باز است
- تست خودکار واحد وجود ندارد؛ اعتبارسنجی فعلی = `tsc --noEmit` + تست دود مرورگر واقعی (رندر WebGL، سلکت/درگ، پریست‌ها، خروجی PNG)

---

## English summary

Roomora is a Persian-first, RTL, web-based 3D interior design studio (React + TS + Vite + Three.js + react-three-fiber/drei + zustand + Tailwind). It ships Iranian room presets, dimensions/material/curtain editing, a 20-item furniture catalog with drag + gizmo editing, lighting presets, a bathroom zone, autosave to localStorage, JSON import/export, and PNG export. Furniture is procedurally modelled (no external assets); the `FurnitureModel` interface is the integration point for future GLB assets. Local branch: `feature/mhm/task-005-core-architecture` (push pending remote configuration — see above).
