// Shell bathroom tab (moh BathroomPanel equivalent): canonical bathroom
// zone config — enable, fixtures (tub/sink/toilet/shower), wall tile and
// floor materials (Task 019 / S5). Moh-only cosmetic fields (faucet color,
// vanity finish, mirror shape) are not in the canonical contract.
import { BathroomSection } from '@/components/panels/roomSections';

export function BathroomPanel() {
  return (
    <div className="space-y-4">
      <BathroomSection />
    </div>
  );
}
