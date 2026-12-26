import { useRoomStore } from '../../../store/roomStore';
import { Ceiling } from './Ceiling';
import { Floor } from './Floor';
import { Walls } from './Walls';

/**
 * Composes floor + walls + (optional) ceiling from the store.
 * Each child subscribes only to the primitive fields it needs (via narrow
 * selectors here + memoised children), so changing e.g. the wall colour
 * does not re-render the floor, and vice versa.
 */
export function RoomGeometry() {
  const dimensions = useRoomStore((s) => s.dimensions);
  const wallVisibility = useRoomStore((s) => s.wallVisibility);

  const wallColor = useRoomStore((s) => s.materials.wallColor);
  const wallMaterial = useRoomStore((s) => s.materials.wallMaterial);
  const wallRoughness = useRoomStore((s) => s.materials.wallRoughness);

  const floorColor = useRoomStore((s) => s.materials.floorColor);
  const floorMaterial = useRoomStore((s) => s.materials.floorMaterial);
  const floorRoughness = useRoomStore((s) => s.materials.floorRoughness);

  const ceilingVisible = useRoomStore((s) => s.materials.ceilingVisible);
  const ceilingColor = useRoomStore((s) => s.materials.ceilingColor);

  return (
    <group name="room">
      <Floor
        dimensions={dimensions}
        color={floorColor}
        materialType={floorMaterial}
        roughness={floorRoughness}
      />
      <Walls
        dimensions={dimensions}
        color={wallColor}
        materialType={wallMaterial}
        roughness={wallRoughness}
        visibility={wallVisibility}
      />
      <Ceiling dimensions={dimensions} color={ceilingColor} visible={ceilingVisible} />
    </group>
  );
}
