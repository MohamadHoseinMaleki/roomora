import type { WallMaterialType } from '../../../types/room';
import { useProceduralTexture } from './useProceduralTexture';

/** Procedural wall-surface texture (painted/plaster/tile/wood panel). */
export function useWallTexture(material: WallMaterialType, color: string) {
  return useProceduralTexture(material, color);
}
