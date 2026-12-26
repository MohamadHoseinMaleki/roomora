# گزارش تسک 019 — S5: یکپارچه‌سازی پوستهٔ فضای کاری (Workspace Shell)

- **شاخه:** `feature/mhm/task-019-s5-workspace-shell`
- **مبنا:** `feature/mhm/task-018-s4-ui-primitives` @ `2f7733a` (S4 کامل)
- **منبع پوسته:** `feature/moh/task-011-ui-refinement` @ `fddde7e` — `features/editor-ui/*` و `components/editor/*`
- **وضعیت:** کامل، تست‌شده، کامیت و پوش شده — **بدون Merge**، `main` دست‌نخورده @ `d3e0c5b`. توقف برای بررسی مدیر پروژه.

## معماری انتقال (تصمیم‌ها)

پوستهٔ موه مستقیماً به استور خودش (`useRoomoraStore` موه با شکل دادهٔ متفاوت) و به دیتای موه کوپل بود؛ کپی‌کردن آن روی استک کانونیکال ممنوع و ناممکن بود. انتقال به‌صورت **کنترل‌شده و لایه‌ای** انجام شد:

1. **`src/integration/mohUiAdapter.ts`** — تنها لایهٔ ترجمه بین شکل دادهٔ پوسته و قرارداد کانونیکال (ابعاد `depth↔length`، آیتم‌ها `id/rotationY(rad)↔instanceId/rotationDeg`، نور `presetId`، پرده `open↔percent`، حالت ویرایش `RoomKind↔room/bathroom`). خالص و رفت‌وبرگشتی (round-trip)؛ clamp همچنان اختیار انحصاری استور کانونیکال است.
2. **`src/integration/engineSceneAdapter.tsx` + `useEngineConnected.ts`** — اتصال `ViewportHost` به موتور سه‌بعدی کانونیکال. `<Viewport/>` کانونیکال مستقیم از استور می‌خواند (قرارداد موجود S1)، پس آداپتر عمداً نازک است: مونت viewport + سیگنال صادقانهٔ «موتور 3D متصل» از روی `canvasBridge.renderer` + ریست دوربین. **هیچ کد صحنه‌ای تغییر نکرد.**
3. **هیچ‌یک از Store/Contracts/Data موه کپی یا ایمپورت نشد** (grep تأیید می‌کند؛ کلید ذخیره‌سازی موه `roomora_projects_v1` در کد اجرایی صفر مورد — فقط در README مستندات S1 ذکر شده). پوسته فقط از `useRoomoraStore` کانونیکال و اکشن‌های موجودش استفاده می‌کند.
4. **EditorPage** میزبان `EditorWorkspace` جدید شد. وضعیت‌های صرفاً رابطی (تب فعال، باز/بسته بودن دراور و اینسپکتور، حالت نما، مودال‌ها) در خود پوسته با `useState` نگه داشته می‌شوند و **هرگز** در پروژه ذخیره نمی‌شوند.
5. میانبرها فقط اکشن واقعی کانونیکال دارند: Ctrl+S = ذخیرهٔ فوری canonical، جهت‌نماها = حرکت ۰٫۱۵ متری انتخاب‌شده، R = چرخش ۴۵°، Delete = حذف. Undo/Redo، دکمهٔ «بازگشت به خانه» و «ذخیره» دستی موه **حذف شدند** چون معادل کانونیکال ندارند (autosave پیوسته است، history وجود ندارد) — کنترل جعلی ساخته نشد.

## تصمیم دربارهٔ SchematicRoomPreview (مطابق شرط تسک)

نسخهٔ اصلی موه (۳۱KB) مستقیم از استور موه و کاتالوگ‌های موه (`WALL_FINISHES` و…) می‌خواند و `moveFurniture/captureHistorySnapshot` موه را صدا می‌زند؛ پس «از دادهٔ canonical استفاده کند و منطق موازی نسازد» در نسخهٔ اصلی برقرار نبود و ایمپورت آن ممنوع بود. راه‌حل: **بازپیاده‌سازی کانونیکال با همان نقش و تعامل‌ها** (درگ برای جابه‌جایی، کلیک برای انتخاب، دابل‌کلیک = چرخش ۴۵°) که صرفاً presentational است: فقط props می‌گیرد (ساخته‌شده از استور کانونیکال از طریق آداپتر) و از طریق callback به اکشن‌های کانونیکال برمی‌گردد. ناحیهٔ سرویس در نما دقیقاً با ریاضی `BathroomZone` در `RoomShell` آینه شده (گوشهٔ پشتی-راست، سقف ابعاد یکسان) تا 2D و 3D هم‌نظر باشند. اثبات عملکردی در مرورگر: درگ مبل از X=۰ به ۰٫۹ رسید و درگ افراطی روی ۱٫۷ قفل شد (= سقف clamp استور)؛ اینسپکتور و صحنهٔ سه‌بعدی هر سه یک استور را می‌خوانند.

**HomePage موه منتقل نشد:** بر «فهرست پروژه‌های ذخیره‌شده» موه بنا شده بود (چندپروژه‌ای + کلید ذخیرهٔ موه) که طبق تسک متعلق به S6 و در S5 ممنوع است. قابلیت شروع از الگوها با تب «اتاق» پوشش داده شده و ورودی اپ همان EditorPage کانونیکال مانده است.

## فایل‌به‌فایل

### جدید
| فایل | نقش |
|---|---|
| `src/integration/mohUiAdapter.ts` | تایپ‌های Shell + تبدیل‌های رفت‌وبرگشتی + view-model + اعتبار مجوز |
| `src/integration/__tests__/mohUiAdapter.test.ts` | ۱۶ تست: round-trip ابعاد/آیتم/پچ، view-model، حالت ویرایش، اعتبار CC BY، و JSON رفت‌وبرگشتی از مسیر validation اصلی |
| `src/integration/engineSceneAdapter.tsx` | `CanonicalSceneViewport` (مونت `<Viewport/>` کانونیکال) |
| `src/integration/useEngineConnected.ts` | سیگنال اتصال WebGL + ریست دوربین از bridge |
| `src/components/workspace/EditorWorkspace.tsx` | میزبان پوسته: چیدمان موه، تب‌ها، دراور موبایل، اینسپکتور، میانبرها، مودال‌ها |
| `src/components/workspace/TopToolbar.tsx` | برند + نام پروژه + نشان ذخیره خودکار + سوییچ اتاق/حمام + اکشن‌های واقعی (دوربین/بازنشانی/پروژه‌ها/خروجی/پنل‌ها) |
| `src/components/workspace/SidePanelNav.tsx` | پورت موه (ریل عمودی/افقی)، با توکن‌های DS v2 |
| `src/components/workspace/StatusBar.tsx` | ابعاد/مساحت/تعداد اشیا/نور فعال/وضعیت موتور/ذخیره خودکار |
| `src/components/workspace/ViewportHost.tsx` | HUD + سوییچ «نمای شماتیک/سه‌بعدی زنده» + میزبانی صحنه یا شماتیک |
| `src/components/workspace/SchematicRoomPreview.tsx` | نمای دوبعدی کانونیکال (بالا) — بدون هیچ استور/دیتای موه |
| `src/components/workspace/FurnitureInspectorBar.tsx` | نوار اکشن سریع آیتم انتخاب‌شده روی نمای شماتیک |
| `src/components/workspace/WardrobeCredit.tsx` | اعتبار CC BY 4.0 مدل کمد، خوانده‌شده از کاتالوگ کانونیکال |
| `src/components/workspace/panels/{Room,Material,Curtain,Bathroom}Panel.tsx` | تب‌های موه، composed از سکشن‌های کانونیکال |
| `src/components/workspace/panels/SelectedObjectPanel.tsx` | اینسپکتور: موقعیت/چرخش/مقیاس/رنگ/تکثیر/حذف + EmptyState |
| `src/components/workspace/modals/{ConfirmDialog,ExportModal,ProjectsModal}.tsx` | تأیید بازنشانی/پروژه جدید؛ خروجی PNG از bridge + JSON؛ مدیریت پروژهٔ فعال کانونیکال (ذخیره فوری/خروجی/ورود/جدید) |
| `src/components/workspace/modals/useFlash.ts` | پیام گذرای موفقیت/خطا در مودال‌ها |
| `src/components/workspace/__tests__/Modal.test.tsx` | ۵ تست jsdom: فوکوس اولیه، Escape، تلهٔ Tab، بازگردانی فوکوس |
| `src/components/panels/roomSections.tsx` | استخراج ۶ سکشن RoomPanel قبلی به کامپوننت‌های مستقل (JSX و فراخوانی استور عیناً حفظ شد) |
| `docs/task-019-assets/01..14*.png` | شواهد تصویری دسکتاپ/موبایل/مودال/درگ |

### تغییرکرده
| فایل | تغییر |
|---|---|
| `src/pages/EditorPage.tsx` | میزبانی `EditorWorkspace` به‌جای Header+ControlPanel+Viewport |
| `src/components/ui/Modal.tsx` | مدیریت فوکوس: فوکوس اولیه داخل دیالوگ، تلهٔ Tab، بازگردانی فوکوس هنگام بستن (Escape از قبل بود) |
| `vitest.config.ts` | include کردن `*.test.tsx` برای تست‌های jsdom (محیط پیش‌فرض همچنان node) |
| `package.json` / `package-lock.json` | devDeps تست: `@testing-library/react@^14.3.1` + `jsdom@^24` |

### حذف‌شده (بازنشستگی پس از تأیید برابری — جدول زیر)
`src/components/Header.tsx`، `src/components/ControlPanel.tsx`، `src/components/panels/ProjectPanel.tsx`، `src/components/panels/RoomPanel.tsx` (ترکیبی؛ سکشن‌هایش در `roomSections.tsx` زنده‌اند).

## جدول برابری قابلیت‌های پوستهٔ قدیمی (شرط بازنشستگی)

| قابلیت قبلی | محل جدید |
|---|---|
| برند + نام پروژه + آخرین ذخیره (Header) | TopToolbar (نام قابل ویرایش) + نشان «ذخیره خودکار» + StatusBar/ProjectsModal (تاریخ) |
| بازگشت دوربین (Header) | TopToolbar (فقط در نمای سه‌بعدی فعال؛ در شماتیک صادقانه غیرفعال) |
| خروجی تصویر (Header/ProjectPanel) | دکمهٔ خروجی TopToolbar → ExportModal (PNG از bridge) |
| تب اتاق (ابعاد/متریال/پرده/سرویس) | چهار تب موه: اتاق/متریال/پرده/حمام با همان سکشن‌ها |
| تب مبلمان (افزودن/ویرایش) | تب مبلمان (`FurniturePanel` کانونیکال) + اینسپکتور و نوار سریع |
| تب نور | تب نورپردازی (`LightingPanel` کانونیکال) |
| تب پروژه (نام/ذخیره/JSON/ورود/جدید/وضعیت استوریج) | دکمهٔ «پروژه‌ها» → ProjectsModal با همان اکشن‌ها از مسیرهای canonical |
| یادداشت همگام‌سازی تیمی (متن ProjectPanel) | توضیحات مودال پروژه (JSON اشتراکی) — قابلیت نرم‌افزاری جداگانه‌ای نبود |

## دست‌نخورده‌ها
`src/store/**`، `src/shared/contracts.ts`، `src/scene/**`، `src/data/**`، سیستم Persistence و کلید `roomora-project-v1` — بدون تغییر. تم کرم/سفید/فیروزه‌ای DS v2، وزیرمتن و RTL کامل حفظ شد.

## تست و پذیرش

| مورد | نتیجه |
|---|---|
| `npm run typecheck` | ✅ بدون خطا |
| `npm test` | ✅ **54/54** (۳۳ قبلی + ۱۶ آداپتر/round-trip + ۵ Modal) |
| `npm run lint` | ✅ ۰ خطا، ۱ هشدار از پیش‌پذیرفته‌شده (`react-refresh` در FurniturePanel) |
| `npm run build` | ✅ CSS ‏29.73kB، JS ‏1,193.73kB (gzip ‏329.63kB) |
| تطبیق ابعاد/مبلمان/موقعیت/چرخش/متریال/پرده/نور | ✅ در تست‌های آداپتر (رفت‌وبرگشت بدون اتلاف) + شواهد تصویری همهٔ تب‌ها |
| جابه‌جایی 2D/3D | ✅ مرورگر واقعی: هر دو نما + درگ شماتیک با همگام‌سازی اینسپکتور و clamp استور |
| Import/Export JSON از Validation اصلی | ✅ تست round-trip (`normalizeProject`) + مسیر واقعی مودال پروژه |
| سازگاری نمونه‌های قدیمی | ✅ مسیر `loadStoredProject/normalizeProject` دست‌نخورده؛ تست‌های persistence/validation قبلی سبز |
| Modal: فوکوس/Escape/صفحه‌کلید | ✅ ۵ تست jsdom + بررسی واقعی مرورگر (Escape هر دو مودال را بست) |
| RTL و موبایل | ✅ اسکرین‌شات 390×844 و دراور کشویی با ناوبری افقی |

شواهد تصویری: `docs/task-019-assets/` — ‏01 نمای پیش‌فرض سه‌بعدی، 02 شماتیک، 03–09 تب‌ها و اعتبار کمد، 10 مودال پروژه، 11 مودال خروجی، 12–13 موبایل و دراور، 14 پس از درگ شماتیک. خطای صفحه در همهٔ سناریوها: **۰**.

## محدودیت‌های صادقانه

- **چندپروژه‌ای و HomePage موه** عمداً نیامده‌اند (S6)؛ مودال پروژه این را صریح می‌گوید و فقط پروژهٔ فعال کانونیکال را مدیریت می‌کند.
- فیلدهای صرفاً آرایشی موه که در قرارداد کانونیکال نیستند (قد/مدل دوخت پرده، رنگ شیرآلات و فینیش روشویی حمام، فاین‌تیون نور، رندر design-sheet) **ساخته نشدند** و در تب‌های مربوط ذکر شده‌اند؛ افزودنشان نیازمند تغییر قرارداد است و بدون تأیید انجام نمی‌شود.
- Undo/Redo در استور کانونیکال وجود ندارد؛ میانبر و دکمهٔ جعلی گذاشته نشد.
- اینسپکتور (`SelectedObjectPanel`) بخشی از کنترل‌های ویرایش را با تب مبلمان تکرار می‌کند — دقیقاً مانند الگوی خود موه (FurniturePanel + SelectedObjectPanel + InspectorBar).
- سیگنال «موتور 3D متصل» از حضور renderer در bridge می‌آید و با حالت نما ترکیب شده (در شماتیک «نمای شماتیک» نشان داده می‌شود) تا گمراه‌کننده نباشد.

## گام بعد

طبق دستور: **توقف برای بررسی مدیر پروژه**. Merge انجام نشده؛ پس از تأیید S4+S5، یکپارچه‌سازی نهایی و سپس S6 (Persistence v2/چندپروژه‌ای/فونت) انجام می‌شود.
