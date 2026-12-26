import { forwardRef, memo } from 'react';
import * as THREE from 'three';
import type { ThreeEvent } from '@react-three/fiber';
import { Edges } from '@react-three/drei';
import type { FurnitureItemState } from '../../../types/room';
import { FurnitureMesh } from './furnitureMeshes';

interface FurnitureItemProps {
  item: FurnitureItemState;
  selected: boolean;
  onSelect: (id: string) => void;
}

/**
 * Wraps a furniture group so it is pickable (click to select), highlightable,
 * and exposes its Object3D ref for TransformControls. Memoised so unrelated
 * store changes (other items, materials) do not re-render it.
 */
export const FurnitureItem = memo(
  forwardRef<THREE.Group, FurnitureItemProps>(function FurnitureItem(
    { item, selected, onSelect },
    ref,
  ) {
    const handleClick = (e: ThreeEvent<MouseEvent>) => {
      e.stopPropagation();
      onSelect(item.id);
    };

    return (
      <group
        ref={ref}
        name={`furniture-${item.id}`}
        position={item.position}
        rotation={[0, item.rotationY, 0]}
        onClick={handleClick}
      >
        <FurnitureMesh type={item.type} color={item.color} />
        {selected && (
          <group>
            <Edges threshold={15} color="#22d3ee" />
          </group>
        )}
      </group>
    );
  }),
);
