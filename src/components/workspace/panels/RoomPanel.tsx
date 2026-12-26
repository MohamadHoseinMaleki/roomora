// Shell room tab (moh RoomPanel equivalent): Iranian presets + room kind
// and dimensions, composed from canonical room sections (Task 019 / S5).
import { RoomDimsSection, RoomPresetsSection } from '@/components/panels/roomSections';

export function RoomPanel() {
  return (
    <div className="space-y-4">
      <RoomPresetsSection />
      <RoomDimsSection />
    </div>
  );
}
