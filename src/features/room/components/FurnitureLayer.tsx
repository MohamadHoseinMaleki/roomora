import { useCallback, useEffect, useRef, useState } from 'react';
import { TransformControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { useRoomStore } from '../../../store/roomStore';
import type { FurnitureType } from '../../../types/room';
import { FurnitureItem } from './FurnitureItem';
import { clampPositionToRoom } from '../clampPosition';

interface FurnitureLayerProps {
  controlsRef: React.RefObject<OrbitControlsImpl>;
}

/**
 * Renders all furniture and wires selection + TransformControls (move/rotate).
 *
 * Perf: during a drag the gizmo mutates the Object3D locally (clamped every
 * frame) and the Zustand store is written only once on mouse-up, so dragging
 * does not trigger React re-renders per frame.
 */
export function FurnitureLayer({ controlsRef }: FurnitureLayerProps) {
  const furniture = useRoomStore((s) => s.furniture);
  const selectedId = useRoomStore((s) => s.selectedFurnitureId);
  const transformMode = useRoomStore((s) => s.transformMode);
  const selectFurniture = useRoomStore((s) => s.selectFurniture);
  const updateFurniture = useRoomStore((s) => s.updateFurniture);
  const dimensions = useRoomStore((s) => s.dimensions);

  const objectRefs = useRef<Map<string, THREE.Group>>(new Map());
  const [selectedObject, setSelectedObject] = useState<THREE.Object3D | null>(null);

  // Keep an up-to-date view of the selected item for gizmo event handlers
  // without re-creating them on every store change.
  const dragContextRef = useRef<{
    id: string;
    type: FurnitureType;
  } | null>(null);

  useEffect(() => {
    const item = furniture.find((f) => f.id === selectedId) ?? null;
    dragContextRef.current = item ? { id: item.id, type: item.type } : null;
    setSelectedObject(selectedId ? (objectRefs.current.get(selectedId) ?? null) : null);
  }, [selectedId, furniture]);

  const clampObject = useCallback(() => {
    const ctx = dragContextRef.current;
    const obj = selectedObject;
    if (!ctx || !obj) return;
    const clamped = clampPositionToRoom(
      [obj.position.x, obj.position.y, obj.position.z],
      obj.rotation.y,
      ctx.type,
      dimensions,
    );
    obj.position.set(clamped[0], clamped[1], clamped[2]);
  }, [selectedObject, dimensions]);

  const handleObjectChange = useCallback(() => {
    clampObject();
  }, [clampObject]);

  const handleMouseDown = useCallback(() => {
    if (controlsRef.current) controlsRef.current.enabled = false;
    clampObject();
  }, [clampObject, controlsRef]);

  const handleMouseUp = useCallback(() => {
    if (controlsRef.current) controlsRef.current.enabled = true;
    const ctx = dragContextRef.current;
    const obj = selectedObject;
    if (!ctx || !obj) return;
    const clamped = clampPositionToRoom(
      [obj.position.x, obj.position.y, obj.position.z],
      obj.rotation.y,
      ctx.type,
      dimensions,
    );
    obj.position.set(clamped[0], clamped[1], clamped[2]);
    updateFurniture(ctx.id, {
      position: clamped,
      rotationY: obj.rotation.y,
    });
  }, [selectedObject, dimensions, updateFurniture, controlsRef]);

  // Deselect when clicking empty space on the canvas.
  const handlePointerMissed = useCallback(() => selectFurniture(null), [selectFurniture]);

  const isTranslate = transformMode === 'translate';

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
          mode={transformMode}
          showX={isTranslate}
          showY={!isTranslate}
          showZ={isTranslate}
          translationSnap={0.05}
          rotationSnap={Math.PI / 12}
          size={0.85}
          onObjectChange={handleObjectChange}
          onMouseDown={handleMouseDown}
          onMouseUp={handleMouseUp}
        />
      )}
    </group>
  );
}
