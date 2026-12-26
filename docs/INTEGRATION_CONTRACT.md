# Roomora — قرارداد ادغام رابط کاربری (TASK 003 / Agent 03: MOH)

این سند قراردادهای مستقل رابط کاربری، استور `Zustand` و نقطه اتصال موتور سه‌بعدی (`RoomScene`) را برای ادغام با خروجی **MHM** و سایر ایجنت‌ها مستند می‌کند.

## ۱. اصل معماری

تمام صفحه‌ها و پنل‌های رابط کاربری فقط از یک استور واحد (`useRoomoraStore`) در مسیر `src/store/useRoomoraStore.ts` می‌خوانند و می‌نویسند. هیچ وضعیت مستقل/دوگانه‌ای برای اتاق، متریال، مبلمان، نورپردازی یا حمام درون کامپوننت‌ها نگهداری نمی‌شود.

## ۲. مالکیت فایل‌ها (TASK 003)

- `src/styles/` — توکن‌های طراحی، تایپوگرافی `Vazirmatn`، قواعد RTL و کنترل‌های اسلایدر/اسکرول‌بار
- `src/components/ui/` — کامپوننت‌های پایه قابل استفاده مجدد (`Button`, `IconButton`, `Badge`, `Card`, `Slider`, `Swatch`, `SegmentedControl`, `Input`, `Modal`, `ToastContainer`, `EmptyState`, `LoadingState`, `SectionHeader`)
- `src/components/editor/` — نوار ابزار بالا، نوار عمودی ابزارها، میزبان پیش‌نمایش (`ViewportHost`)، پلان شماتیک تعاملی (`SchematicRoomPreview`)، نوار ویرایش مبلمان انتخاب‌شده (`FurnitureInspectorBar`) و نوار وضعیت (`StatusBar`)
- `src/features/editor-ui/` — صفحه اصلی (`HomePage`)، فضای کاری ویرایشگر (`EditorWorkspace`)، پنل‌های تنظیمات (`RoomPanel`, `MaterialPanel`, `FurniturePanel`, `LightingPanel`, `BathroomPanel`) و مودال‌ها (`ProjectsModal`, `ExportModal`, `ConfirmDialog`)

### فایل‌های قرارداد مشترک (برای تطبیق توسط MHM)

- `src/contracts/roomora.ts` — تایپ‌ها و اینترفیس‌های مستقل از موتور سه‌بعدی
- `src/store/useRoomoraStore.ts` — استور واحد `Zustand` با undo/redo و ذخیره‌سازی `localStorage`
- `src/data/*.ts` — داده‌های نمونه بومی‌سازی‌شده (قابل جایگزینی با کاتالوگ واقعی GLB/GLTF)
- `src/utils/exportCanvas.ts` — تولید خروجی PNG شماتیک (وقتی `exportViewportHandler` موتور 3D متصل نیست)

## ۳. نحوه اتصال موتور سه‌بعدی مصطفی (`RoomScene`)

کامپوننت `EditorWorkspace` (و `App`) پراپ‌های زیر (`EditorIntegrationProps`) را می‌پذیرد:

```tsx
import { App } from './App';
import { RoomScene } from './scene/RoomScene'; // پیاده‌سازی موتور 3D مصطفی

<App
  roomSceneComponent={RoomScene}
  isSceneLoading={assetsLoading}
  sceneError={webglError}
  exportViewportHandler={async () => webglCanvas.toDataURL('image/png')}
/>
```

### اینترفیس الزامی `RoomSceneSlotProps`

| پراپ | نوع | توضیح |
| --- | --- | --- |
| `editorMode` | `'room' \| 'bathroom'` | تعیین نمایش صحنه اتاق یا صحنه حمام |
| `dimensions` | `{ width, length, height }` | ابعاد فضا بر حسب متر (`X`, `Z`, `Y`) |
| `materials` | `MaterialConfig` | شناسه رنگ دیوار، بافت دیوار، کف‌پوش و پرده |
| `curtain` | `CurtainConfig` | فعال/غیرفعال، رنگ، مدل دوخت (`sheer_linen`, `double_layer`, `pleated_velvet`, `roman_blind`)، قد (`floor`/`sill`) و میزان بازشو (`0..100`) |
| `lighting` | `LightingConfig` | شناسه پیش‌تنظیم، شدت (`0.3..1.4`)، گرما (`0..100`) و نورهای تاکیدی |
| `furniture` | `PlacedFurnitureItem[]` | آرایه مبلمان شامل `catalogId`, `label`, `x`, `z`, `rotation`, `color`, `scale`, `locked` |
| `bathroom` | `BathroomConfig` | کاشی دیوار/کف، روشویی، شیرآلات، نوع دوش، آینه و آپشن‌ها |
| `selectedFurnitureId` | `string \| null` | شناسه شیء انتخاب‌شده |
| `onSelectFurniture` | `(id: string \| null) => void` | همگام‌سازی انتخاب شیء در UI و پنل مشخصات شیء (`SelectedObjectPanel`) |
| `onMoveFurniture` | `(id: string, x: number, z: number) => void` | همگام‌سازی جابه‌جایی شیء (بر حسب متر نسبت به مرکز اتاق؛ آیتم‌های `locked` نباید جابه‌جا شوند) |
| `onRotateFurniture` | `(id: string, rotationDeg: number) => void` | همگام‌سازی چرخش حول محور `Y` (درجه `0..359`) |

## ۴. به‌روزرسانی‌های TASK 007

- اضافه شدن `CurtainPanel` و `CurtainConfig` (همگام با `materials.curtainColorId` برای سازگاری عقب‌رو).
- اضافه شدن پنل اختصاصی `SelectedObjectPanel` در لبه چپ دسکتاپ برای ویرایش نام، رنگ، موقعیت X/Z، چرخش، مقیاس، قفل و کلید مدل GLB.
- اضافه شدن ورودی عددی دقیق ابعاد و چیپ‌های سریع ابعاد استاندارد ایرانی در `RoomPanel`.
- اضافه شدن کامپوننت‌های `ErrorState` و `SuccessBanner` و امکان تست چهار وضعیت (`idle`, `loading`, `error`, `ready`) در اسلات 3D.
- اضافه شدن ورود فایل پروژه (`importProjectJson`) در `ProjectsModal` و میانبر ذخیره (`Ctrl/Cmd + S`).

> نکته: هر آیتم در `FURNITURE_CATALOG` دارای فیلد `assetKey` (مثلاً `furniture/sofa-l-arghavan.glb`) و ابعاد واقعی (`width`, `depth`, `height`) است تا مپینگ فایل‌های GLB/GLTF توسط ایجنت 3D بدون تغییر UI انجام شود.

## ۴. تطبیق با Store مشترک MHM

اگر پروژه اصلی نام یا شکل متفاوتی برای فیلدهای Zustand Store داشته باشد، دو راه ساده وجود دارد:
1. جایگزینی داخلی `useRoomoraStore` با wrapper/selector متصل به store اصلی MHM، با حفظ signature اکشن‌ها.
2. تطبیق کلیدهای `MaterialConfig`، `LightingConfig`، `BathroomConfig` و `FurnitureCatalogItem.id` با کاتالوگ مرکزی پروژه.

## ۵. فرمت ذخیره‌سازی و خروجی JSON

کلید ذخیره‌سازی محلی در مرورگر: `roomora_projects_v1`

خروجی JSON دارای فیلد نسخه است:
```json
{
  "schema": "roomora.design.v1",
  "exportedAt": "...",
  "projectName": "...",
  "editorMode": "room",
  "presetId": "modern-iranian-living",
  "dimensions": { "width": 5.4, "length": 4.4, "height": 2.9 },
  "materials": { "wallColorId": "alabaster", "wallFinishId": "matte_plaster", "floorMaterialId": "oak_parquet", "curtainColorId": "linen_ivory" },
  "lighting": { "presetId": "daylight", "intensity": 1, "warmth": 28, "accentLightsEnabled": true },
  "furniture": [],
  "bathroom": {}
}
```
