import { useEffect, useRef, useState } from 'react';
import { TransformControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { useRoomStore } from '../../../store/roomStore';
import type { FurnitureType } from '../../../types/room';
import { FurnitureItem } from './FurnitureItem';
import { useClampToRoom, clampPositionToRoom } from '../hooks/useClampToRoom';

interface FurnitureLayerProps {
  controlsRef: React.RefObject<OrbitControlsImpl>;
}

/**
 * Renders all furniture and wires selection + TransformControls (move/rotate).
 * TransformControls automatically disables the default OrbitControls while
 * dragging (it finds `makeDefault`). On change we write clamped transforms
 * back into the Zustand store so furniture can never leave the room.
 */
export function FurnitureLayer({ controlsRef }: FurnitureLayerProps) {
  const furniture = useRoomStore((s) => s.furniture);
  const selectedId = useRoomStore((s) => s.selectedFurnitureId);
  const selectFurniture = useRoomStore((s) => s.selectFurniture);
  const updateFurniture = useRoomStore((s) => s.updateFurniture);
  const dimensions = useRoomStore((s) => s.dimensions);

  const objectRefs = useRef<Map<string, THREE.Group>>(new Map());
  const [selectedObject, setSelectedObject] = useState<THREE.Object3D | null>(null);

  const clamp = useClampToRoom(dimensions);

  useEffect(() => {
    if (selectedId) {
      const obj = objectRefs.current.get(selectedId);
      setSelectedObject(obj ?? null);
    } else {
      setSelectedObject(null);
    }
  }, [selectedId, furniture]);

  // Deselect when clicking empty space on the canvas.
  const handlePointerMissed = () => selectFurniture(null);

  const handleTransformChange = () => {
    if (!selectedObject || !selectedId) return;
    const item = furniture.find((f) => f.id === selectedId);
    if (!item) return;
    const pos = selectedObject.position;
    const rotY = selectedObject.rotation.y;
    const clamped = clampPositionToRoom(
      [pos.x, pos.y, pos.z],
      rotY,
      item.type as FurnitureType,
      dimensions,
    );
    pos.set(clamped[0], clamped[1], clamped[2]);
    updateFurniture(selectedId, {
      position: [clamped[0], clamped[1], clamped[2]],
      rotationY: rotY,
    });
  };

  return (
    <group name="furniture-layer" onPointerMissed={handlePointerMissed}>
      {furniture.map((item) => (
        <FurnitureItem
          key={item.id}
          item={item}
          selected={item.id === selectedId}
          onSelect={selectFurniture}
          ref={(g) => {
            if (g) objectRefs.current.set(item.id, g);
            else objectRefs.current.delete(item.id);
          }}
        />
      ))}

      {selectedObject && (
        <TransformControls
          object={selectedObject}
          mode="translate"
          showY={false}
          translationSnap={0.05}
          rotationSnap={Math.PI / 12}
          onObjectChange={handleTransformChange}
        />
      )}
    </group>
  );
}
