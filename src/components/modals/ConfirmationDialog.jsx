import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Modal } from './Modal.jsx';

export function ConfirmationDialog({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'primary'
}) {
  const isDanger = variant === 'danger';
  const Icon = isDanger ? AlertTriangle : CheckCircle2;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-[#52647C] bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className={`px-4 py-2 text-sm font-medium text-white rounded-lg transition-colors whitespace-nowrap ${
              isDanger
                ? 'bg-rose-600 hover:bg-rose-700'
                : 'bg-[#142B4A] hover:bg-[#0E1F36]'
            }`}
          >
            {confirmLabel}
          </button>
        </>
      }
    >
      <div className="flex items-start gap-3.5">
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
            isDanger ? 'bg-rose-50 text-rose-600' : 'bg-[#DCEBFA] text-[#142B4A]'
          }`}
        >
          <Icon className="w-5 h-5" />
        </div>
        <p className="text-sm text-[#142B4A] leading-relaxed pt-1">{message}</p>
      </div>
    </Modal>
  );
}
