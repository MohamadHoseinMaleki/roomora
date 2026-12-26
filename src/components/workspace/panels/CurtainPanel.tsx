// Shell curtains tab (moh CurtainPanel equivalent): canonical curtain
// config — enable, material, color, openness (Task 019 / S5).
// Moh's extra "height/stitch model" fields are not in the canonical
// contract and are intentionally not faked here.
import { CurtainSection } from '@/components/panels/roomSections';

export function CurtainPanel() {
  return (
    <div className="space-y-4">
      <CurtainSection />
    </div>
  );
}
