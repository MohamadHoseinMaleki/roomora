// Shell materials tab (moh MaterialPanel equivalent): wall finish/color
// and floor material (Task 019 / S5). Curtain material/color lives in the
// dedicated curtains tab, mirroring moh's own cross-reference note.
import { FloorSection, WallsSection } from '@/components/panels/roomSections';

export function MaterialPanel() {
  return (
    <div className="space-y-4">
      <WallsSection />
      <FloorSection />
      <p className="text-[11px] leading-relaxed text-inkWarm-muted">
        برای مدل، رنگ و میزان بازشو‌ی پرده از پنل اختصاصی «پرده» استفاده کنید.
      </p>
    </div>
  );
}
