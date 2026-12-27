// @vitest-environment jsdom
// Task 025 (S6 Commit B) — ProjectsModal library UI: rows render from the
// v2 library summaries, the active project is badged, duplicate works from
// the row action, and the last project's delete button is disabled.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useRoomoraStore } from '@/store/useRoomoraStore';
import { createDefaultProject } from '@/store/defaults';
import {
  LIBRARY_KEY,
  getProjectSummaries,
  setLibraryStorageAdapter,
  type LibraryStorageAdapter,
} from '@/store/persistence/projectLibrary';
import {
  setProjectStorageAdapter,
  type ProjectStorageAdapter,
} from '@/store/persistence/projectStorage';
import { ProjectsModal } from '../modals/ProjectsModal';

function memoryLibraryAdapter(): LibraryStorageAdapter & { map: Map<string, string> } {
  const map = new Map<string, string>();
  return {
    map,
    persistent: false,
    get: (k) => map.get(k) ?? null,
    set: (k, v) => {
      map.set(k, v);
    },
    remove: (k) => {
      map.delete(k);
    },
    keys: () => [...map.keys()],
  };
}

function memoryV1Adapter(): ProjectStorageAdapter {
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

let lib: ReturnType<typeof memoryLibraryAdapter>;

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  lib = memoryLibraryAdapter();
  setProjectStorageAdapter(memoryV1Adapter());
  setLibraryStorageAdapter(lib);
  const first = { ...createDefaultProject(), id: 'm1', name: 'نام اول' };
  const second = { ...createDefaultProject(), id: 'm2', name: 'نام دوم' };
  lib.map.set(LIBRARY_KEY, JSON.stringify({ version: 2, savedAt: 1, activeProjectId: 'm1', projects: [first, second] }));
  useRoomoraStore.getState().openProject('m1');
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('ProjectsModal (S6 library UI)', () => {
  it('lists library projects with the active one badged and deletable rows', () => {
    render(<ProjectsModal open onClose={() => undefined} />);
    expect(screen.getByText('نام اول')).toBeTruthy();
    expect(screen.getByText('نام دوم')).toBeTruthy();
    expect(screen.getAllByText('پروژه فعال')).toHaveLength(1);
    expect(screen.getByText('باز کردن')).toBeTruthy(); // only inactive rows
    const deleteButtons = screen.getAllByLabelText('حذف پروژه');
    expect(deleteButtons).toHaveLength(2);
    for (const btn of deleteButtons) expect((btn as HTMLButtonElement).disabled).toBe(false);
  });

  it('duplicate row action adds a copy to the list', () => {
    render(<ProjectsModal open onClose={() => undefined} />);
    const duplicateButtons = screen.getAllByLabelText('کپی گرفتن از پروژه');
    fireEvent.click(duplicateButtons[0]);
    expect(getProjectSummaries()).toHaveLength(3);
    expect(screen.getByText('نام اول (کپی)')).toBeTruthy();
  });

  it('disables delete when only one project remains', () => {
    useRoomoraStore.getState().deleteProject('m2');
    render(<ProjectsModal open onClose={() => undefined} />);
    const guard = screen.getByLabelText('پروژه آخر قابل حذف نیست');
    expect((guard as HTMLButtonElement).disabled).toBe(true);
    expect(screen.queryByLabelText('حذف پروژه')).toBeNull();
  });
});
