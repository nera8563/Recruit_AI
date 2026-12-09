import { useState } from "react";
import { Button } from "./Button";
import { Modal, btnDanger, btnGhost } from "./ui";

// In-app replacement for window.confirm(). onConfirm may be async; the dialog closes when it finishes.
const ConfirmDialog = ({ open, title = "Are you sure?", message, confirmText = "Confirm", cancelText = "Cancel", danger = true, onConfirm, onClose }) => {
  const [busy, setBusy] = useState(false);

  const handleConfirm = async () => {
    setBusy(true);
    try {
      await onConfirm?.();
    } finally {
      setBusy(false);
      onClose();
    }
  };

  return (
    <Modal open={open} onClose={busy ? () => {} : onClose} title={title}>
      {message && <div className="text-sm text-muted mb-6">{message}</div>}
      <div className="flex justify-end gap-3">
        <Button type="button" onClick={onClose} disabled={busy} className={btnGhost}>{cancelText}</Button>
        <Button type="button" onClick={handleConfirm} disabled={busy} className={danger ? btnDanger : "!bg-brand !text-on-brand !rounded-full !font-bold px-5 min-h-10 cursor-pointer"}>
          {busy ? "Please wait..." : confirmText}
        </Button>
      </div>
    </Modal>
  );
};

export default ConfirmDialog;