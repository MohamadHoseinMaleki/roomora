import {
  Armchair,
  ArrowLeft,
  Bath,
  Box,
  Download,
  FolderOpen,
  Layers,
  Maximize2,
  Palette,
  Save,
  Sun,
} from 'lucide-react';
import { ROOM_PRESETS } from '../../data';
import { useRoomoraStore } from '../../store';
import { formatArea, toPersianDigits } from '../../utils/format';
import { Badge, Button, Card } from '../../components/ui';

const FEATURES = [
  {
    icon: Maximize2,
    title: 'ابعاد دقیق و هوشمند',
    description:
      'عرض، طول و ارتفاع سقف را بر حسب متر تغییر دهید و چیدمان را همیشه هماهنگ با فضای واقعی نگه دارید.',
  },
  {
    icon: Palette,
    title: 'متریال، رنگ و پرده',
    description:
      'رنگ دیوار، بافت گچ و میکروسمنت، پارکت، سنگ تراورتن و پرده‌ها را با یک کلیک مقایسه کنید.',
  },
  {
    icon: Armchair,
    title: 'کاتالوگ مبلمان و دکوراتیو',
    description:
      'مبل، تخت، میز، صندلی، کمد و فرش ایرانی مدرن را اضافه کنید، روی پلان بکشید و بچرخانید.',
  },
  {
    icon: Sun,
    title: 'پیش‌تنظیم‌های نورپردازی',
    description:
      'نور روز، عصر طلایی، شب دنج و نور استودیویی را همراه با شدت و دمای رنگ تنظیم کنید.',
  },
  {
    icon: Bath,
    title: 'طراحی اختصاصی حمام و سرویس',
    description:
      'کاشی دیوار، کف ضدلغزش، روشویی، شیرآلات، نوع دوش و آینه بک‌لایت را در بخش مجزا سفارشی کنید.',
  },
  {
    icon: Save,
    title: 'ذخیره، بازیابی و خروجی تصویر',
    description:
      'طرح‌های خود را در مرورگر ذخیره کنید و خروجی PNG باکیفیت یا پشتیبان JSON بگیرید.',
  },
];

function PresetFloorArtwork({
  wallColor,
  floorColor,
  accentColor,
}: {
  wallColor: string;
  floorColor: string;
  accentColor: string;
}) {
  return (
    <div
      className="relative h-40 w-full overflow-hidden rounded-[var(--radius-md)] border border-border/80 bg-architectural-dots flex items-center justify-center p-5"
      aria-hidden="true"
    >
      <div
        className="relative w-full h-full max-w-[230px] rounded-[6px] p-2.5 shadow-[var(--shadow-sm)] border border-[#463F37]/40 transition-transform duration-300 group-hover:scale-[1.03]"
        style={{ backgroundColor: wallColor }}
      >
        <div
          className="relative w-full h-full rounded-[3px] border border-[#463F37]/30 overflow-hidden"
          style={{ backgroundColor: floorColor }}
        >
          {/* Subtle floor grid */}
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(30,28,25,0.4) 1px, transparent 1px), linear-gradient(to bottom, rgba(30,28,25,0.4) 1px, transparent 1px)',
              backgroundSize: '20px 14px',
            }}
          />
          {/* Window bar */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-16 h-1.5 rounded-b-sm bg-[#D5E7EF] border border-[#3E6A75]/40" />
          {/* Rug */}
          <div
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-11 rounded-[2px] opacity-40 border border-white/60"
            style={{ backgroundColor: accentColor }}
          />
          {/* Sofa silhouette */}
          <div
            className="absolute bottom-2.5 left-1/2 -translate-x-1/2 w-24 h-5 rounded-[4px] border border-black/20 shadow-xs"
            style={{ backgroundColor: accentColor }}
          />
          {/* Table */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-[#EFEAE2] border border-black/15 shadow-xs" />
          {/* Side plant */}
          <div className="absolute top-2.5 left-3 w-4 h-4 rounded-full bg-[#5B7555] border border-black/15" />
        </div>
      </div>
    </div>
  );
}

export function HomePage() {
  const { startDesigning, savedProjects, setProjectsModalOpen, loadProject } = useRoomoraStore();

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-border/80 bg-surface/90 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-white shadow-[var(--shadow-xs)]">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9">
                <path d="M4 10.5L12 4l8 6.5V20a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1v-9.5Z" />
              </svg>
            </div>
            <div>
              <span className="block text-base font-extrabold tracking-tight text-ink leading-none">
                رومورا
              </span>
              <span className="block text-[10px] text-ink-muted mt-0.5">
                استودیوی طراحی داخلی فارسی
              </span>
            </div>
          </div>

          <nav aria-label="منوی اصلی" className="hidden md:flex items-center gap-6 text-xs font-medium text-ink-secondary">
            <a href="#presets" className="hover:text-ink transition-colors">
              الگوهای اتاق
            </a>
            <a href="#features" className="hover:text-ink transition-colors">
              امکانات ویرایشگر
            </a>
            <button
              type="button"
              onClick={() => startDesigning('calm-master-bedroom', 'bathroom')}
              className="hover:text-ink transition-colors"
            >
              طراحی حمام و سرویس
            </button>
          </nav>

          <div className="flex items-center gap-2">
            {savedProjects.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                iconStart={<FolderOpen className="h-4 w-4" />}
                onClick={() => setProjectsModalOpen(true)}
                className="hidden sm:inline-flex"
              >
                پروژه‌های من ({toPersianDigits(savedProjects.length)})
              </Button>
            )}
            <Button
              variant="primary"
              size="sm"
              iconEnd={<ArrowLeft className="h-4 w-4" />}
              onClick={() => startDesigning()}
            >
              شروع طراحی
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-border/70 bg-gradient-to-b from-surface to-canvas">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              {/* Right column (RTL Start): Text + CTAs */}
              <div className="lg:col-span-6 space-y-6 animate-fade-up">
                <Badge tone="accent">
                  <Layers className="h-3.5 w-3.5" />
                  <span>پلتفرم طراحی داخلی بومی و راست‌به‌چپ</span>
                </Badge>

                <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-ink leading-[1.35] tracking-tight">
                  چیدمان خانه ایرانی را
                  <span className="text-accent"> دقیق، آرام و هوشمند </span>
                  طراحی کنید.
                </h1>

                <p className="text-sm sm:text-base text-ink-secondary leading-[1.9] max-w-xl">
                  رومورا یک فضای کاری مینیمال و فارسی‌محور برای انتخاب الگوهای آماده ایرانی،
                  سفارشی‌سازی ابعاد، مقایسه رنگ دیوار و کف‌پوش، چیدمان مبلمان، تنظیم نور و
                  طراحی حمام و سرویس است — آماده اتصال به موتور سه‌بعدی در لحظه.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Button
                    variant="primary"
                    size="lg"
                    iconEnd={<ArrowLeft className="h-4 w-4" />}
                    onClick={() => startDesigning('modern-iranian-living', 'room')}
                  >
                    شروع طراحی فضا
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    iconStart={<Bath className="h-4 w-4 text-accent" />}
                    onClick={() => startDesigning(undefined, 'bathroom')}
                  >
                    طراحی حمام و سرویس
                  </Button>
                </div>

                <div className="pt-4 grid grid-cols-3 gap-4 border-t border-border/80 max-w-md">
                  <div>
                    <p className="text-lg font-extrabold text-ink tabular-nums">
                      {toPersianDigits(ROOM_PRESETS.length)}
                    </p>
                    <p className="text-[11px] text-ink-muted">الگوی آماده ایرانی</p>
                  </div>
                  <div>
                    <p className="text-lg font-extrabold text-ink tabular-nums">
                      {toPersianDigits(17)}+
                    </p>
                    <p className="text-[11px] text-ink-muted">مدل مبلمان و دکور</p>
                  </div>
                  <div>
                    <p className="text-lg font-extrabold text-ink">RTL</p>
                    <p className="text-[11px] text-ink-muted">فارسی بومی‌سازی‌شده</p>
                  </div>
                </div>
              </div>

              {/* Left column (RTL End): Architectural studio preview card */}
              <div className="lg:col-span-6 animate-fade-up">
                <div className="relative rounded-[26px] border border-border bg-surface p-4 sm:p-5 shadow-[var(--shadow-lg)]">
                  {/* Mock editor header bar */}
                  <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-border/80">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
                      <span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
                      <span className="text-xs font-bold text-ink mr-1">پذیرایی مدرن ایرانی</span>
                    </div>
                    <Badge tone="neutral">۵٫۴ × ۴٫۴ متر</Badge>
                  </div>

                  {/* Interactive architectural preview illustration */}
                  <div className="relative rounded-[18px] bg-architectural-grid border border-border/80 aspect-[16/11] p-6 sm:p-8 flex items-center justify-center overflow-hidden">
                    <div className="relative w-full h-full max-w-[380px] rounded-[8px] bg-[#F3EFE8] border-2 border-[#463F37] p-3.5 shadow-[var(--shadow-md)]">
                      <div className="relative w-full h-full bg-[#C8A57D] border border-[#463F37]/70 overflow-hidden">
                        {/* Parquet lines */}
                        <div
                          className="absolute inset-0 opacity-30"
                          style={{
                            backgroundImage:
                              'linear-gradient(to bottom, rgba(120,82,45,0.5) 1px, transparent 1px), linear-gradient(to right, rgba(120,82,45,0.28) 1px, transparent 1px)',
                            backgroundSize: '42px 18px',
                          }}
                        />
                        {/* Daylight window */}
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-2 bg-[#D7EAF1] border-x border-b border-[#3D6A74]/50" />
                        {/* Sheer curtains */}
                        <div className="absolute top-0 left-[calc(50%-68px)] w-6 h-3.5 rounded-b bg-[#F4EFE6] border border-black/15" />
                        <div className="absolute top-0 right-[calc(50%-68px)] w-6 h-3.5 rounded-b bg-[#F4EFE6] border border-black/15" />
                        {/* Persian Kashan Rug */}
                        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[58%] h-[52%] bg-[#9C4F41]/70 border-2 border-[#F4EFE6]/70 rounded-[2px]" />
                        {/* Sofa */}
                        <div className="absolute bottom-[12%] left-1/2 -translate-x-1/2 w-[54%] h-[19%] bg-[#E0D8CC] border border-black/25 rounded-[6px] shadow-sm flex items-end justify-center pb-1">
                          <span className="text-[9px] font-semibold text-ink/70">مبل ال ارغوان</span>
                        </div>
                        {/* Round coffee table */}
                        <div className="absolute left-1/2 top-[48%] -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-[#DDD0BC] border border-black/20 shadow-sm flex items-center justify-center">
                          <span className="text-[8px] font-semibold text-ink/65">سنگ</span>
                        </div>
                        {/* Armchair */}
                        <div className="absolute left-[10%] top-[44%] w-10 h-10 rounded-[8px] bg-[#BA7E58] border border-black/20 shadow-sm rotate-12" />
                        {/* Olive plant */}
                        <div className="absolute top-[10%] right-[8%] w-8 h-8 rounded-full bg-[#5B7555] border border-black/20 shadow-sm" />
                      </div>
                    </div>

                    {/* Floating material chip */}
                    <div className="hidden sm:flex items-center gap-2 absolute bottom-4 right-4 rounded-xl border border-border bg-surface/95 backdrop-blur-sm px-3 py-2 shadow-[var(--shadow-sm)]">
                      <div className="flex -space-x-1.5 space-x-reverse">
                        <span className="h-5 w-5 rounded-full bg-[#F3EFE8] border border-black/15" />
                        <span className="h-5 w-5 rounded-full bg-[#C8A57D] border border-black/15" />
                        <span className="h-5 w-5 rounded-full bg-[#1B5C63] border border-black/15" />
                      </div>
                      <div className="text-[10px]">
                        <p className="font-bold text-ink leading-none">پالت گچی و بلوط</p>
                        <p className="text-ink-muted mt-0.5">نور روز طبیعی</p>
                      </div>
                    </div>

                    {/* Floating 3D slot badge */}
                    <div className="hidden sm:flex items-center gap-1.5 absolute top-4 left-4 rounded-full border border-accent-border bg-surface/95 px-2.5 py-1 text-[10px] font-semibold text-accent shadow-[var(--shadow-xs)]">
                      <Box className="h-3.5 w-3.5" />
                      <span>آماده اتصال به RoomScene 3D</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Recent Saved Projects strip (only shown when user has saved projects) */}
        {savedProjects.length > 0 && (
          <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-12">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-ink">ادامه پروژه‌های ذخیره‌شده</h2>
              <button
                type="button"
                onClick={() => setProjectsModalOpen(true)}
                className="text-xs font-medium text-accent hover:underline"
              >
                مدیریت همه
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {savedProjects.slice(0, 3).map((proj) => (
                <Card
                  key={proj.id}
                  interactive
                  padding="md"
                  className="cursor-pointer flex items-center justify-between gap-3"
                  onClick={() => loadProject(proj.id)}
                >
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-ink truncate">{proj.name}</h3>
                    <p className="mt-0.5 text-[11px] text-ink-secondary tabular-nums">
                      {formatArea(proj.dimensions.width, proj.dimensions.length)} ·{' '}
                      {toPersianDigits(proj.furniture.length)} وسیله
                    </p>
                  </div>
                  <Badge tone="accent">باز کردن</Badge>
                </Card>
              ))}
            </div>
          </section>
        )}

        {/* Room Presets Gallery */}
        <section id="presets" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <Badge tone="terracotta" className="mb-2.5">
                الگوهای آماده فضا
              </Badge>
              <h2 className="text-2xl font-extrabold text-ink">
                از یک فضای ایرانی آماده شروع کنید
              </h2>
              <p className="mt-1.5 text-sm text-ink-secondary">
                هر الگو با ابعاد استاندارد، متریال هماهنگ و چیدمان اولیه باز می‌شود و کاملاً قابل شخصی‌سازی است.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {ROOM_PRESETS.map((preset) => (
              <Card
                key={preset.id}
                interactive
                padding="md"
                className="group flex flex-col justify-between gap-4"
              >
                <div className="space-y-3.5">
                  <PresetFloorArtwork
                    wallColor={preset.wallPreviewColor}
                    floorColor={preset.floorPreviewColor}
                    accentColor={preset.accentColor}
                  />
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-ink">{preset.name}</h3>
                      <Badge tone="neutral">{preset.styleTag}</Badge>
                    </div>
                    <p className="mt-1 text-xs text-ink-secondary leading-relaxed">
                      {preset.subtitle}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-border/80">
                  <span className="text-[11px] text-ink-muted tabular-nums">
                    {formatArea(preset.dimensions.width, preset.dimensions.length)}
                  </span>
                  <Button
                    size="sm"
                    variant="outline"
                    iconEnd={<ArrowLeft className="h-3.5 w-3.5" />}
                    onClick={() => startDesigning(preset.id, 'room')}
                  >
                    شروع با این الگو
                  </Button>
                </div>
              </Card>
            ))}

            {/* Special Bathroom Preset Entry Card */}
            <Card
              interactive
              padding="md"
              className="group flex flex-col justify-between gap-4 bg-accent-soft/35 border-accent-border/80"
            >
              <div className="space-y-3.5">
                <div className="h-40 w-full rounded-[var(--radius-md)] border border-accent-border/70 bg-surface flex flex-col items-center justify-center gap-2 p-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent border border-accent-border">
                    <Bath className="h-6 w-6" />
                  </div>
                  <span className="text-xs font-bold text-ink">کاشی، دوش، روشویی و شیرآلات</span>
                  <span className="text-[11px] text-ink-muted">فضای اختصاصی طراحی سرویس و حمام</span>
                </div>
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-ink">حمام و سرویس مدرن</h3>
                    <Badge tone="accent">ماژول مجزا</Badge>
                  </div>
                  <p className="mt-1 text-xs text-ink-secondary leading-relaxed">
                    سنگ تراورتن، کاشی سبز زمردی، شیرآلات برنجی یا مشکی مات و آینه بک‌لایت.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-accent-border/60">
                <span className="text-[11px] text-ink-muted">قابل تنظیم کامل</span>
                <Button
                  size="sm"
                  variant="primary"
                  iconEnd={<ArrowLeft className="h-3.5 w-3.5" />}
                  onClick={() => startDesigning(undefined, 'bathroom')}
                >
                  طراحی حمام
                </Button>
              </div>
            </Card>
          </div>
        </section>

        {/* Feature Highlights */}
        <section id="features" className="border-t border-border/70 bg-surface py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-xl mb-10">
              <h2 className="text-2xl font-extrabold text-ink">
                ابزارهای یک استودیوی حرفه‌ای، ساده و بدون شلوغی
              </h2>
              <p className="mt-2 text-sm text-ink-secondary leading-relaxed">
                تمام کنترل‌ها از طریق یک استور واحد Zustand مدیریت می‌شوند تا هماهنگی کامل با
                موتور سه‌بعدی در لحظه ادغام تضمین شود.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {FEATURES.map((feat) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={feat.title}
                    className="rounded-[var(--radius-lg)] border border-border bg-canvas/60 p-5 space-y-2.5"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface border border-border text-accent shadow-[var(--shadow-xs)]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-sm font-bold text-ink">{feat.title}</h3>
                    <p className="text-xs text-ink-secondary leading-[1.85]">{feat.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-canvas">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-ink-muted">
          <div className="flex items-center gap-2">
            <span className="font-bold text-ink">رومورا</span>
            <span>·</span>
            <span>استودیوی طراحی داخلی فارسی — آماده اتصال به موتور سه‌بعدی</span>
          </div>
          <div className="flex items-center gap-2">
            <Download className="h-3.5 w-3.5" />
            <span>خروجی PNG و JSON فعال · آماده اتصال به RoomScene 3D</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
