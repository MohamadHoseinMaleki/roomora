import type { EditorIntegrationProps } from './contracts';
import { ToastContainer } from './components/ui';
import { ConfirmDialog, EditorWorkspace, HomePage, ProjectsModal } from './features/editor-ui';
import { useRoomoraStore } from './store';

/**
 * Roomora Root Application
 * ---------------------------------------------------------------------------
 * Integration props allow MHM and the 3D engine agent to inject the real
 * Three.js / React Three Fiber `RoomScene` component and capture handler
 * without altering any UI screens or panels.
 */
export function App(integrationProps: EditorIntegrationProps) {
  const { appView, toasts, dismissToast } = useRoomoraStore();

  return (
    <>
      {appView === 'home' ? (
        <>
          <HomePage />
          <ProjectsModal />
        </>
      ) : (
        <EditorWorkspace {...integrationProps} />
      )}
      <ConfirmDialog />
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}

export default App;
