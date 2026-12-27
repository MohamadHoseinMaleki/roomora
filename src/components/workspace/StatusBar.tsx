// StatusBar — ported from moh Task 011 (components/editor/StatusBar) in
// Task 019 (S5) and rewired to the canonical view-model. Canonical projects
// autosave (no dirty flag), so the saved indicator reports the autosave
// timestamp honestly instead of moh's isDirty/lastSavedAt pair.
import { useSyncExternalStore } from 'react';
import { AlertTriangle, CheckCircle2, PlugZap, Sun } from 'lucide-react';
import {
  getStorageStatus,
  subscribeStorageStatus,
} from '@/store/persistence/projectStorage';
import type { ShellViewModel } from '@/integration/mohUiAdapter';
import { faDate, faDigits, faNum } from '@/lib/utils';

export interface StatusBarProps {
  viewModel: ShellViewModel;
  is3DConnected: boolean;
  updatedAt: number;
  /** Transient "saved just now" feedback (e.g. after Ctrl+S). */
  justSaved?: boolean;
  /** Explicit manual-save failure message (e.g. failed Ctrl+S). */
  saveError?: string | null;
}

export function StatusBar({
  viewModel,
  is3DConnected,
  updatedAt,
  justSaved = false,
  saveError = null,
}: StatusBarProps) {
  const { dimensions, area, itemCount, editorMode, lightingLabel } = viewModel;
  const storageStatus = useSyncExternalStore(
    subscribeStorageStatus,
    getStorageStatus,
    getStorageStatus,
  );
  const errorText = saveError || storageStatus.lastError;
  const hasError = Boolean(errorText);
  const nonPersistent = !storageStatus.persistent;

  return (
    <footer className="h-8 shrink-0 border-t border-line bg-surface px-3 sm:px-4 flex items-center justify-between gap-2 text-[11px] text-inkWarm-muted overflow-hidden">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <span className="tabular-nums whitespace-nowrap">
          ابعاد:{' '}
          <strong className="font-semibold text-inkWarm-secondary">
            {faNum(dimensions.width, 1)} × {faNum(dimensions.length, 1)}
          </strong>{' '}
          متر
        </span>
        <span className="hidden sm:inline text-line-strong">•</span>
        <span className="hidden sm:inline tabular-nums whitespace-nowrap">
          مساحت:{' '}
          <strong className="font-semibold text-inkWarm-secondary">{faNum(area, 1)}</strong> مترمربع
        </span>
        {editorMode === 'room' && (
          <>
            <span className="hidden md:inline text-line-strong">•</span>
            <span className="hidden md:inline tabular-nums whitespace-nowrap">
              اشیا: <strong className="font-semibold text-inkWarm-secondary">{faDigits(itemCount)}</strong> عدد
            </span>
          </>
        )}
        <span className="hidden lg:inline text-line-strong">•</span>
        <span className="hidden lg:inline-flex items-center gap-1 whitespace-nowrap">
          <Sun className="h-3 w-3 text-terra" />
          <span>{lightingLabel}</span>
        </span>
      </div>

      <div className="flex items-center gap-3 shrink-0 min-w-0">
        <span className="hidden md:inline-flex items-center gap-1 whitespace-nowrap">
          <PlugZap className={`h-3 w-3 ${is3DConnected ? 'text-success' : 'text-inkWarm-muted'}`} />
          <span>{is3DConnected ? 'نمای سه‌بعدی متصل' : 'نمای شماتیک'}</span>
        </span>

        {hasError ? (
          <span
            className="inline-flex items-center gap-1 text-danger font-medium whitespace-nowrap"
            role="status"
            title={errorText ?? undefined}
          >
            <AlertTriangle className="h-3 w-3 shrink-0" />
            <span>خطای ذخیره</span>
          </span>
        ) : nonPersistent ? (
          <span
            className="inline-flex items-center gap-1 text-warning font-medium whitespace-nowrap"
            role="status"
          >
            <AlertTriangle className="h-3 w-3 shrink-0" />
            <span>ذخیره موقت</span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <CheckCircle2 className="h-3 w-3 shrink-0 text-success" />
            <span>
              {justSaved ? 'ذخیره شد' : updatedAt ? `ذخیره خودکار • ${faDate(updatedAt)}` : 'آماده طراحی'}
            </span>
          </span>
        )}
      </div>
    </footer>
  );
}
