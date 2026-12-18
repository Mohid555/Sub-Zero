import { Inbox } from 'lucide-react';

export function EmptyState({ title = 'No records found', description, actionLabel, onAction, icon: Icon = Inbox }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-10 text-center flex flex-col items-center justify-center">
      <div className="w-12 h-12 rounded-xl bg-[#F0F6FD] text-[#142B4A] flex items-center justify-center mb-4">
        <Icon className="w-6 h-6" strokeWidth={1.6} />
      </div>
      <h3 className="text-base font-semibold text-[#142B4A] font-display">{title}</h3>
      {description && <p className="mt-1.5 text-sm text-[#52647C] max-w-md">{description}</p>}
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 px-4 py-2 text-sm font-medium bg-[#142B4A] text-white rounded-lg hover:bg-[#0E1F36] transition-colors whitespace-nowrap"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
