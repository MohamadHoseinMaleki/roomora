import type { FloorMaterialType } from '../../../types/room';
import { useProceduralTexture } from './useProceduralTexture';

/**
 * Procedural canvas texture per floor material — no external assets needed,
 * regenerated only when material type / colour changes, disposed on cleanup.
 */
export function useFloorTexture(material: FloorMaterialType, color: string) {
  return useProceduralTexture(material, color);
}
