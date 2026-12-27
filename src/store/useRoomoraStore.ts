import { create } from 'zustand';
import type { RoomoraStore, TransformMode } from '@/shared/contracts';
import { createDefaultProject } from './defaults';
import { createEditorSlice } from './slices/editorSlice';
import { createRoomSlice } from './slices/roomSlice';
import { createMaterialsSlice } from './slices/materialsSlice';
import { createFurnitureSlice } from './slices/furnitureSlice';
import { createLightingSlice } from './slices/lightingSlice';
import { createProjectSlice } from './slices/projectSlice';
import { attachProjectPersistence } from './persistence/projectStorage';
import { loadActiveProject, saveActiveProject } from './persistence/projectLibrary';

// ---------------------------------------------------------------------------
// Roomora store — composition root (Task 005 modularisation).
//
// The public surface is UNCHANGED from the monolithic store:
//   useRoomoraStore, DIM_LIMITS, defaultProject, TransformMode
// and the store still implements the frozen `RoomoraStore` contract from
// @/shared/contracts. Internally it is now assembled from domain slices:
//   editor (selection) · room · materials · furniture · lighting · project
// Persistence (autosave/restore) lives in ./persistence/projectStorage (v1
// envelope + shared StorageStatus) and ./persistence/projectLibrary (S6 v2
// multi-project store, boot/autosave backend); defaults/validation stay in
// ./defaults + ./validation.
// ---------------------------------------------------------------------------

export type { TransformMode };
export { DIM_LIMITS } from './slices/roomSlice';

/** Back-compat alias (pre-Task-005 name). Prefer createDefaultProject. */
export const defaultProject = createDefaultProject;

function loadInitialProject() {
  // S6 (Task 024): boot from the v2 project library (which transparently
  // migrates the v1 single-project key on first run and leaves it intact).
  // loadActiveProject never throws; failures land in StorageStatus.
  try {
    return loadActiveProject();
  } catch {
    return createDefaultProject();
  }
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

// Autosave: persist the active project into the v2 library (debounced,
// backup-before-overwrite) whenever it changes. Disposal is available via
// attachProjectPersistence's return value for tests/SSR; the app-lifetime
// subscription is intentional here.
attachProjectPersistence(useRoomoraStore, { saver: saveActiveProject });
