import type { RoomoraStore } from '@/shared/contracts';
import type { Slice } from './shared';

// ---------------------------------------------------------------------------
// Editor-interaction module (Task 005): selection, gizmo mode, drag flag.
// This is ephemeral UI/scene interaction state — deliberately NOT part of
// the saved DesignProject. Persistence watches `project` only, so these
// fields never trigger a save by themselves.
// ---------------------------------------------------------------------------

export const createEditorSlice: Slice<
  Pick<
    RoomoraStore,
    'selectedId' | 'transformMode' | 'dragging' | 'select' | 'setTransformMode' | 'setDragging'
  >
> = (set) => ({
  selectedId: null,
  transformMode: 'translate',
  dragging: false,

  select: (id) => set({ selectedId: id }),
  setTransformMode: (mode) => set({ transformMode: mode }),
  setDragging: (v) => set({ dragging: v }),
});
