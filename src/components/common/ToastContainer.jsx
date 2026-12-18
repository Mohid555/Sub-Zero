import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext.jsx';

export function ToastContainer() {
  const { toasts, dismissToast } = useAppData();
  if (!toasts.length) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none"
    >
      {toasts.map((toast) => {
        const isErr = toast.variant === 'error';
        const isInfo = toast.variant === 'info';
        const Icon = isErr ? AlertCircle : isInfo ? Info : CheckCircle2;
        const style = isErr
          ? 'bg-rose-950 text-white border-rose-800'
          : isInfo
          ? 'bg-[#142B4A] text-white border-[#1E3F6B]'
          : 'bg-emerald-950 text-white border-emerald-800';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 px-4 py-3 rounded-xl border shadow-lg text-sm animate-fade-in ${style}`}
          >
            <Icon className="w-4 h-4 mt-0.5 shrink-0" />
            <p className="flex-1 leading-snug">{toast.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="opacity-70 hover:opacity-100 p-0.5"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
