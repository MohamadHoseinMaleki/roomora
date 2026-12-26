# رومورا (Roomora) — Real-Time 3D Room Engine

موتور سه‌بعدی داخلی اتاق با React + TypeScript + Vite + Three.js (React Three Fiber / Drei).

> شاخه: `feature/mostafa/task-002-3d-engine` — ایجنت ۰۲ (Mostafa) · تسک ۰۰۲

## راه‌اندازی

```bash
npm install
npm run dev        # توسعه (http://localhost:5173)
npm run build      # تایپ‌چک + بیلد تولید
npm run preview    # پیش‌نمایش خروجی بیلد
```

## قابلیت‌ها (تحویل‌شده)

- **هندسه اتاق:** کف، چهار دیوار (با درگاه روی دیوار پشتی)، سقف با قابلیت نمایش/مخفی.
- **پیش‌فرض‌ها:** ۳×۴، ۴×۴، ۴×۵، ۵×۶ متر؛ تغییر ابعاد به‌صورت لحظه‌ای (اسلایدر).
- **دوربین:** Orbit / زوم / چرخش / پن + موقعیت پیش‌فرض مناسب + دکمه بازنشانی.
- **متریال:** تغییر رنگ دیوار/کف، نوع کف (چوب/کاشی/فرش/سنگ)، زبری، رنگ/نمای سقف — بدون بازسازی صحنه.
- **تعامل مبلمان:** انتخاب، هایلایت (Edges)، جابه‌جایی و چرخش با TransformControls، محدودکردن داخل اتاق (clamp).
- **نورپردازی:** روز / غروب / شب.
- **ذخیره/بازیابی:** در `localStorage` (کلید `roomora-project-v1`) + خروجی تصویر PNG.
- **عملکرد:** AdaptiveDpr، ContactShadows، dispose صحیح منابع، سابسکرایب انتخابی Zustand برای کمینه‌کردن رندرهای اضافی.

## ساختار

```
src/types/room.ts                       – انواع مشترک
src/store/roomStore.ts                  – استور Zustand
src/features/room/                      – منطق اتاق (presets, catalog, hooks)
src/features/room/components/           – کف، دیوار، سقف، مبلمان، هندسه
src/features/scene/                     – Lighting, CameraRig, ExportCanvas, RoomCanvas
src/features/controls/RoomControls.tsx  – پنل کنترل فارسی/RTL (دمو)
docs/SHARED-CONTRACTS.md                – قراردادهای مشترک پیشنهادی
```

## نکته ادغام (برای سایر ایجنت‌ها)

- پیش‌فرض‌ها و محدودیت بعدها در `features/room/presets.ts`.
- افزودن مدل GLB: در `furnitureCatalog.ts` فیلد `modelUrl` اضافه کرده و در
  `FurnitureMesh` پریمیتیو را با `<primitive object={gltf.scene} />` جایگزین کنید؛
  استور، انتخاب و TransformControls بدون تغییر می‌مانند.
- متریال حمام (تسک دیگر) باید زیرمجموعه‌ای به `RoomMaterials` اضافه کند (شکل پایه را حفظ کند).

## محدودیت‌های شناخته‌شده

- مبلمان فعلاً پریمیتیو (جایگزین GLB در مرحله بعد).
- درگاه فقط روی یک دیوار پیاده شده (سایر دیوارها صاف).
- خروجی تصویر از فریم WebGL فعلی می‌گیرد (بدون رندر باکیفیت‌تر با بالا بردن DPR).
- تست مرورگر خودکار در محیط سندباکس انجام نشد؛ صحت با `tsc` و `vite build` تأیید شده است.
