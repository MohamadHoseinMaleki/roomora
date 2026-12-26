import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  SCHEMA_VERSION,
  clearStoredProject,
  loadStoredProject,
  saveStoredProject,
  serializeProject,
  setProjectStorageAdapter,
  unwrapStored,
  type ProjectStorageAdapter,
} from '../persistence/projectStorage';
import { createDefaultProject } from '../defaults';

// Task 009 — save/restore tests against an in-memory adapter (no DOM needed).

function memoryAdapter(): ProjectStorageAdapter {
  const map = new Map<string, string>();
  return {
    persistent: false,
    read: () => map.get('roomora-project-v1') ?? null,
    write: (v) => {
      map.set('roomora-project-v1', v);
    },
    remove: () => {
      map.delete('roomora-project-v1');
    },
  };
}

describe('projectStorage', () => {
  beforeEach(() => {
    setProjectStorageAdapter(memoryAdapter());
  });

  it('round-trips through the v1 envelope', () => {
    const project = { ...createDefaultProject(), name: 'رفت‌وبرگشت' };
    const text = serializeProject(project);
    const { candidate } = unwrapStored(text);
    const loaded = loadStoredProject(project);
    expect(loaded).toBeNull(); // nothing written to the adapter yet
    expect(saveStoredProject(project)).toBe(true);
    const restored = loadStoredProject(createDefaultProject());
    expect(restored?.name).toBe('رفت‌وبرگشت');
    expect(candidate).toMatchObject({ name: 'رفت‌وبرگشت' });
  });

  it('migrates legacy raw-project values (pre-envelope format)', () => {
    const legacy = { ...createDefaultProject(), name: 'قدیمی' };
    const adapter = memoryAdapter();
    adapter.write(JSON.stringify(legacy)); // bare project, no envelope
    setProjectStorageAdapter(adapter);
    const restored = loadStoredProject(createDefaultProject());
    expect(restored?.name).toBe('قدیمی');
  });

  it('returns null for corrupted data and future schema versions', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined); // expected reportError logs
    try {
    const adapter = memoryAdapter();
    setProjectStorageAdapter(adapter);
    adapter.write('{not json');
    expect(loadStoredProject(createDefaultProject())).toBeNull();

    adapter.write(
      JSON.stringify({ version: SCHEMA_VERSION + 99, savedAt: Date.now(), project: createDefaultProject() }),
    );
    expect(loadStoredProject(createDefaultProject())).toBeNull();
    } finally {
      vi.restoreAllMocks();
    }
  });

  it('clearStoredProject removes the saved project', () => {
    expect(saveStoredProject(createDefaultProject())).toBe(true);
    clearStoredProject();
    expect(loadStoredProject(createDefaultProject())).toBeNull();
  });
});
