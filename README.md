# رومورا (Roomora) — Real-Time 3D Room Engine

موتور سه‌بعدی داخلی اتاق با React + TypeScript + Vite + Three.js (React Three Fiber / Drei).

> شاخه: `feature/mostafa/task-006-3d-engine` — ایجنت ۰۲ (Mostafa) · تسک ۰۰۶

## راه‌اندازی

```bash
npm install
npm run dev        # توسعه (http://localhost:5173)
npm run build      # تایپ‌چک + بیلد تولید
npm run preview    # پیش‌نمایش خروجی بیلد
```

## قابلیت‌ها (تحویل‌شده)

- **هندسه اتاق:** کف، چهار دیوار (با درگاه تمام‌قد روی دیوار پشتی)، سقف با قابلیت نمایش/مخفی. وجوه داخلی دیوارها دقیقاً روی مرز کف‌اند؛ فضای مفید همان `عرض × عمق × ارتفاع` واقعی است.
- **پیش‌فرض‌ها:** ۳×۴، ۴×۴، ۴×۵، ۵×۶ متر؛ تغییر طول/عرض/ارتفاع به‌صورت لحظه‌ای (اسلایدر + clamp به محدوده مجاز).
- **دوربین:** Orbit / زوم / چرخش / پن با damping؛ حداکثر فاصله و موقعیت بازنشانی بر اساس ابعاد فعلی اتاق محاسبه می‌شود.
- **نمایش دیوارها:** سه حالت «همه دیوارها / نمای باز (مخفی‌کردن دیوار جلو و راست) / بدون دیوار» از طریق `wallVisibility`.
- **متریال:** تغییر رنگ و نوع دیوار (رنگ‌شده/گچ/کاشی/پنل چوبی)، رنگ و نوع کف (چوب/کاشی/فرش/سنگ)، زبری، رنگ/نمای سقف — تکسچرهای پروسیجرال لحظه‌ای و بدون بازسازی صحنه.
- **تعامل مبلمان:** افزودن، انتخاب، هایلایت (Edges)، جابه‌جایی و چرخش مستقیم با TransformControls (حالت translate/rotate)، حذف، و محدودکردن همیشه داخل اتاق (clamp در استور و آداپتور).
- **نورپردازی:** روز / غروب / شب.
- **ذخیره/بازیابی:** در `localStorage` (کلید `roomora-project-v1`) + خروجی تصویر PNG. بارگذاری از `normalizeRoomProject` رد می‌شود (داده قدیمی/ناقص امن مهاجرت می‌کند).
- **عملکرد:** AdaptiveDpr + `performance.min`، ContactShadows، dispose صحیح متریال/تکسچر، سلکتورهای باریک Zustand و کامپوننت‌های memo؛ درگ مبلمان فقط هنگام رهاکردن ماوس در استور ثبت می‌شود.
- **API اتصال:** `src/features/engine/` — آداپتور `createRoomEngineAdapter(store)` و هوک `useRoomEngine()` برای اتصال به Zustand Store اصلی (نمونه در `docs/SHARED-CONTRACTS.md`).

## ساختار

```
src/types/room.ts                       – انواع مشترک
src/store/roomStore.ts                  – استور Zustand (با clamp)
src/features/engine/                    – آداپتور اتصال به Store اصلی
src/features/room/                      – منطق اتاق (presets, catalog, project, clamp, hooks)
src/features/room/components/           – کف، دیوار، سقف، مبلمان، هندسه
src/features/scene/                     – Lighting, CameraRig, ExportCanvas, RoomCanvas
src/features/controls/RoomControls.tsx  – پنل تست حداقلی موتور (فارسی/RTL)
docs/SHARED-CONTRACTS.md                – قراردادهای مشترک پیشنهادی + API
```

## نکته ادغام (برای سایر ایجنت‌ها)

- پیش‌فرض‌ها و محدودیت بعدها در `features/room/presets.ts`.
- افزودن مدل GLB: در `furnitureCatalog.ts` فیلد `modelUrl` اضافه کرده و در
  `FurnitureMesh` پریمیتیو را با `<primitive object={gltf.scene} />` جایگزین کنید؛
  استور، انتخاب و TransformControls بدون تغییر می‌مانند.
- متریال حمام (تسک دیگر) باید زیرمجموعه‌ای به `RoomMaterials` اضافه کند (شکل پایه را حفظ کند).

## محدودیت‌های شناخته‌شده

- مبلمان فعلاً پریمیتیو (جایگزین GLB در مرحله بعد؛ فیلد `modelUrl` در کاتالوگ آماده است).
- درگاه فقط روی دیوار پشتی است (سایر دیوارها صاف).
- خروجی تصویر از فریم WebGL فعلی می‌گیرد (بدون رندر باکیفیت‌تر با بالا بردن DPR).
- تست خودکار مرورگر در سندباکس در دسترس نبود؛ صحت با `tsc`، `vite build` و تست Node آداپتور/نرمال‌ساز تأیید شده است.
