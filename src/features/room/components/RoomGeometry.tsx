import { Suspense } from 'react';
import { useRoomStore } from '../../../store/roomStore';
import { Floor } from './Floor';
import { Walls } from './Walls';
import { Ceiling } from './Ceiling';

/**
 * Composes floor + walls + (optional) ceiling from the store.
 * Geometry updates in place via prop args; materials update without
 * rebuilding the scene graph.
 */
export function RoomGeometry() {
  const dimensions = useRoomStore((s) => s.dimensions);
  const materials = useRoomStore((s) => s.materials);

  return (
    <group name="room">
      <Floor dimensions={dimensions} materials={materials} />
      <Walls dimensions={dimensions} materials={materials} />
      <Ceiling dimensions={dimensions} materials={materials} visible={materials.ceilingVisible} />
    </group>
  );
}
