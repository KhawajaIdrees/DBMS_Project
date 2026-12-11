import React from 'react';

function ConfirmDialog({ open, title = 'Confirm Delete', message, confirmText = 'Delete', onConfirm, onCancel, busy = false }) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1050,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.45)',
        padding: '1rem'
      }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) onCancel();
      }}
    >
      <div className="card shadow" style={{ width: 'min(420px, 100%)' }}>
        <div className="card-body p-3">
          <h5 id="confirm-dialog-title" className="card-title mb-2">{title}</h5>
          <p className="mb-3">{message}</p>
          <div className="d-flex justify-content-end gap-2">
            <button type="button" className="btn btn-secondary" disabled={busy} onClick={onCancel}>Cancel</button>
            <button type="button" className="btn btn-danger" disabled={busy} onClick={onConfirm}>
              {busy ? 'Deleting...' : confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ConfirmDialog;
