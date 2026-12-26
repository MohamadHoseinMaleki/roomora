import { create } from 'zustand';
import type { RoomoraStore, TransformMode } from '@/shared/contracts';
import { createDefaultProject } from './defaults';
import { createEditorSlice } from './slices/editorSlice';
import { createRoomSlice } from './slices/roomSlice';
import { createMaterialsSlice } from './slices/materialsSlice';
import { createFurnitureSlice } from './slices/furnitureSlice';
import { createLightingSlice } from './slices/lightingSlice';
import { createProjectSlice } from './slices/projectSlice';
import { attachProjectPersistence, loadStoredProject } from './persistence/projectStorage';

// ---------------------------------------------------------------------------
// Roomora store — composition root (Task 005 modularisation).
//
// The public surface is UNCHANGED from the monolithic store:
//   useRoomoraStore, DIM_LIMITS, defaultProject, TransformMode
// and the store still implements the frozen `RoomoraStore` contract from
// @/shared/contracts. Internally it is now assembled from domain slices:
//   editor (selection) · room · materials · furniture · lighting · project
// Persistence (autosave/restore) lives in ./persistence/projectStorage and
// project defaults/validation in ./defaults + ./validation.
// ---------------------------------------------------------------------------

export type { TransformMode };
export { DIM_LIMITS } from './slices/roomSlice';

/** Back-compat alias (pre-Task-005 name). Prefer createDefaultProject. */
export const defaultProject = createDefaultProject;

function loadInitialProject() {
  // Stored project (envelope or legacy format) if present & valid,
  // otherwise a fresh default. loadStoredProject reports failures itself.
  return loadStoredProject() ?? createDefaultProject();
}

export const useRoomoraStore = create<RoomoraStore>()((...a) => ({
  project: loadInitialProject(),
  ...createEditorSlice(...a),
  ...createRoomSlice(...a),
  ...createMaterialsSlice(...a),
  ...createFurnitureSlice(...a),
  ...createLightingSlice(...a),
  ...createProjectSlice(...a),
}));

// Autosave: persist the project ( debounced, versioned envelope ) whenever
// it changes. Disposal is available via attachProjectPersistence's return
// value for tests/SSR; the app-lifetime subscription is intentional here.
attachProjectPersistence(useRoomoraStore);
