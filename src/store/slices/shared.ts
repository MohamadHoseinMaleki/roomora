import type { StateCreator } from 'zustand';
import type { RoomoraStore } from '@/shared/contracts';
import type { RoomoraProject } from '../types';

// ---------------------------------------------------------------------------
// Slice plumbing (Task 005). Each domain slice is a `StateCreator` returning
// only its own actions (plus editor-slice state). The composition root in
// useRoomoraStore.ts spreads them into the single public store, so the
// external contract (`RoomoraStore`) is unchanged.
// ---------------------------------------------------------------------------

export type Slice<TActions> = StateCreator<RoomoraStore, [], [], TActions>;

/** Refresh `updatedAt` — every project mutation except per-frame drags. */
export function touch(project: RoomoraProject): RoomoraProject {
  return { ...project, updatedAt: Date.now() };
}
