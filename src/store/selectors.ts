import { useRoomoraStore } from './useRoomoraStore';
import type { FurnitureItem } from './types';

// ---------------------------------------------------------------------------
// Documented selector hooks (Task 005) — the supported way for UI/scene code
// to read slices without subscribing to the whole store:
//   const project = useProject();
//   const selected = useSelectedItem();
// Prefer these in new code; plain `useRoomoraStore((s) => ...)` remains
// valid (same store, same contract).
// ---------------------------------------------------------------------------

export function useProject() {
  return useRoomoraStore((s) => s.project);
}

export function useSelectedId() {
  return useRoomoraStore((s) => s.selectedId);
}

/** The currently selected furniture item, or null. Stable reference. */
export function useSelectedItem(): FurnitureItem | null {
  return useRoomoraStore((s) => s.project.furniture.find((f) => f.id === s.selectedId) ?? null);
}

export function useTransformMode() {
  return useRoomoraStore((s) => s.transformMode);
}

export function useDragging() {
  return useRoomoraStore((s) => s.dragging);
}
