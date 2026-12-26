import { ErrorBoundary } from '@/components/ErrorBoundary';
import { EditorWorkspace } from '@/components/workspace/EditorWorkspace';

/**
 * EditorPage — application shell host (Task 019 / S5).
 *
 * Since S5 the page hosts the ported moh workspace shell
 * (src/components/workspace/EditorWorkspace): TopToolbar + side-panel
 * tabs + ViewportHost (2D schematic <-> canonical live 3D) + selected
 * object inspector + StatusBar + modals. All feature state remains in
 * the canonical Zustand store; the 3D engine is reached only through
 * src/integration/engineSceneAdapter. The pre-S5 Header/ControlPanel
 * shell was retired after feature-parity confirmation (see
 * docs/TASK-019-REPORT.md); their panels live on as canonical sections
 * composed by the shell tabs.
 */
export default function EditorPage() {
  return (
    <div className="h-full">
      <ErrorBoundary title="ویرایشگر رومورا">
        <EditorWorkspace />
      </ErrorBoundary>
    </div>
  );
}
