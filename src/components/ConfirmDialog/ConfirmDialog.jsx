import { useShopStore } from '../../store/useShopStore';
import { useEscapeKey } from '../../hooks/useEscapeKey';
import './ConfirmDialog.css';

export function ConfirmDialog() {
  const confirmDialog = useShopStore((state) => state.confirmDialog);
  const isCheckingOut = useShopStore((state) => state.isCheckingOut);
  const closeConfirmDialog = useShopStore((state) => state.closeConfirmDialog);
  const confirmDialogAction = useShopStore((state) => state.confirmDialogAction);

  useEscapeKey(Boolean(confirmDialog) && !isCheckingOut, closeConfirmDialog);

  if (!confirmDialog) return null;

  return (
    <div
      className="dialog-backdrop"
      onClick={closeConfirmDialog}
      role="presentation"
    >
      <div
        className="dialog-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="dialog-title" className="dialog-title">
          {confirmDialog.title}
        </h2>
        <p className="dialog-message">{confirmDialog.message}</p>

        <div className="dialog-actions">
          <button
            type="button"
            className="dialog-btn cancel"
            onClick={closeConfirmDialog}
            disabled={isCheckingOut}
          >
            Cancel
          </button>
          <button
            type="button"
            className={`dialog-btn confirm ${confirmDialog.variant}`}
            onClick={confirmDialogAction}
            disabled={isCheckingOut}
          >
            {isCheckingOut ? 'Processing...' : confirmDialog.confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
