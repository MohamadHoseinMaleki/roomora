import { useRoomoraStore } from '../../../store';
import { Button, Modal } from '../../../components/ui';

export function ConfirmDialog() {
  const { confirmDialog, closeConfirm } = useRoomoraStore();

  if (!confirmDialog) return null;

  return (
    <Modal
      open={Boolean(confirmDialog)}
      onClose={closeConfirm}
      title={confirmDialog.title}
      size="sm"
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={closeConfirm}>
            {confirmDialog.cancelLabel ?? 'انصراف'}
          </Button>
          <Button
            variant={confirmDialog.tone === 'danger' ? 'danger' : 'primary'}
            size="sm"
            onClick={() => {
              confirmDialog.onConfirm();
              closeConfirm();
            }}
          >
            {confirmDialog.confirmLabel}
          </Button>
        </>
      }
    >
      <p className="text-sm text-ink-secondary leading-relaxed">{confirmDialog.description}</p>
    </Modal>
  );
}
