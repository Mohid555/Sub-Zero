export function DashboardCard({ title, value, subtitle, icon: Icon, tone = 'navy', action }) {
  const toneClasses = {
    navy: 'bg-[#DCEBFA]/80 text-[#142B4A]',
    amber: 'bg-amber-50 text-amber-700',
    emerald: 'bg-emerald-50 text-emerald-700',
    slate: 'bg-slate-100 text-slate-700',
    rose: 'bg-rose-50 text-rose-700'
  };

  return (
    <div className="bg-white border border-slate-200/90 rounded-2xl p-5 flex flex-col justify-between gap-3.5 shadow-[0_1px_2px_rgba(20,43,74,0.04)] hover:shadow-[0_6px_16px_rgba(20,43,74,0.07)] hover:border-slate-300 transition-all duration-200">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[#52647C] truncate">{title}</p>
          <p className="mt-2 text-[28px] leading-none font-extrabold text-[#142B4A] font-display tabular-nums tracking-tight">
            {value}
          </p>
        </div>
        {Icon && (
          <div
            className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
              toneClasses[tone] || toneClasses.navy
            }`}
          >
            <Icon className="w-5 h-5" strokeWidth={1.8} />
          </div>
        )}
      </div>
      {(subtitle || action) && (
        <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-100 text-xs text-[#52647C]">
          <span className="truncate">{subtitle}</span>
          {action}
        </div>
      )}
    </div>
  );
}
