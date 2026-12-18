export function BarChartCard({ title, subtitle, items = [], valueSuffix = '' }) {
  const maxVal = Math.max(1, ...items.map((i) => i.value || 0));
  const totalVal = items.reduce((s, i) => s + (i.value || 0), 0);

  return (
    <div className="bg-white border border-slate-200/90 rounded-2xl p-6 flex flex-col justify-between shadow-[0_1px_2px_rgba(20,43,74,0.04)]">
      <div className="mb-5">
        <h3 className="text-sm font-bold text-[#142B4A] font-display">{title}</h3>
        {subtitle && <p className="text-xs text-[#52647C] mt-0.5">{subtitle}</p>}
      </div>

      {items.length === 0 ? (
        <div className="h-44 flex items-center justify-center text-xs text-[#52647C]">
          No chart data available
        </div>
      ) : (
        <div className="space-y-3.5">
          {items.map((item) => {
            const pct = Math.round(((item.value || 0) / maxVal) * 100);
            const share = totalVal > 0 ? Math.round(((item.value || 0) / totalVal) * 100) : 0;
            return (
              <div key={item.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#142B4A] truncate pr-2">{item.label}</span>
                  <span className="font-mono-num text-[#52647C] whitespace-nowrap">
                    <strong className="text-[#142B4A]">{item.value}</strong>
                    {valueSuffix} ({share}%)
                  </span>
                </div>
                <div className="h-2.5 w-full bg-[#F0F6FD] rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      item.color || 'bg-[#142B4A]'
                    }`}
                    style={{ width: `${Math.max(pct, item.value > 0 ? 5 : 0)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function ColumnChartCard({ title, subtitle, items = [], valueSuffix = '' }) {
  const maxVal = Math.max(1, ...items.map((i) => i.value || 0));

  return (
    <div className="bg-white border border-slate-200/90 rounded-2xl p-6 flex flex-col justify-between shadow-[0_1px_2px_rgba(20,43,74,0.04)]">
      <div className="mb-5">
        <h3 className="text-sm font-bold text-[#142B4A] font-display">{title}</h3>
        {subtitle && <p className="text-xs text-[#52647C] mt-0.5">{subtitle}</p>}
      </div>

      {items.length === 0 ? (
        <div className="h-44 flex items-center justify-center text-xs text-[#52647C]">
          No chart data available
        </div>
      ) : (
        <div className="relative pt-4">
          <div className="absolute inset-x-0 top-4 bottom-7 flex flex-col justify-between pointer-events-none">
            <div className="border-b border-dashed border-slate-100 w-full" />
            <div className="border-b border-dashed border-slate-100 w-full" />
            <div className="border-b border-dashed border-slate-100 w-full" />
          </div>
          <div className="relative h-48 flex items-end justify-around gap-4 pt-2 border-b border-slate-200">
            {items.map((item) => {
              const pct = Math.round(((item.value || 0) / maxVal) * 100);
              return (
                <div
                  key={item.label}
                  className="flex-1 max-w-[96px] flex flex-col items-center h-full justify-end group"
                >
                  <span className="text-xs font-mono-num font-semibold text-[#142B4A] mb-1.5">
                    {item.value}
                    {valueSuffix}
                  </span>
                  <div className="w-full max-w-[48px] flex-1 flex items-end bg-[#F7F9FC] rounded-t-lg overflow-hidden p-0.5">
                    <div
                      className={`w-full rounded-t-md transition-all duration-300 ${
                        item.color || 'bg-[#142B4A] group-hover:bg-[#F59E0B]'
                      }`}
                      style={{ height: `${Math.max(pct, item.value > 0 ? 10 : 2)}%` }}
                    />
                  </div>
                  <span
                    className="text-[11px] font-medium text-[#52647C] mt-2 truncate max-w-full"
                    title={item.label}
                  >
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

const DONUT_HEX = {
  navy: '#142B4A',
  amber: '#F59E0B',
  emerald: '#059669',
  sky: '#0284C7',
  rose: '#E11D48',
  slate: '#94A3B8'
};

export function DonutChartCard({
  title,
  subtitle,
  items = [],
  centerLabel = 'Total',
  valueSuffix = '',
  layout = 'row'
}) {
  const total = items.reduce((sum, item) => sum + (item.value || 0), 0);
  const radius = 52;
  const circumference = 2 * Math.PI * radius;

  let cumulativeOffset = 0;
  const segments = items
    .filter((i) => (i.value || 0) > 0)
    .map((item) => {
      const pct = total > 0 ? item.value / total : 0;
      const strokeLength = pct * circumference;
      const offset = cumulativeOffset;
      cumulativeOffset += strokeLength;
      return {
        ...item,
        hex: item.hex || DONUT_HEX[item.tone] || DONUT_HEX.navy,
        strokeLength,
        offset,
        pct: Math.round(pct * 100)
      };
    });

  const isStacked = layout === 'stack';

  return (
    <div className="bg-white border border-slate-200/90 rounded-2xl p-6 flex flex-col justify-between shadow-[0_1px_2px_rgba(20,43,74,0.04)]">
      <div className="mb-4">
        <h3 className="text-sm font-bold text-[#142B4A] font-display">{title}</h3>
        {subtitle && <p className="text-xs text-[#52647C] mt-0.5">{subtitle}</p>}
      </div>

      {total === 0 ? (
        <div className="h-44 flex items-center justify-center text-xs text-[#52647C]">
          No data recorded yet
        </div>
      ) : (
        <div
          className={`flex ${
            isStacked ? 'flex-col items-center gap-5' : 'flex-col sm:flex-row items-center gap-6'
          } my-auto`}
        >
          <div className={`relative ${isStacked ? 'w-32 h-32' : 'w-36 h-36'} shrink-0`}>
            <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90" aria-hidden="true">
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke="#F0F6FD"
                strokeWidth="18"
              />
              {segments.map((seg) => (
                <circle
                  key={seg.label}
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke={seg.hex}
                  strokeWidth="18"
                  strokeDasharray={`${seg.strokeLength} ${circumference}`}
                  strokeDashoffset={-seg.offset}
                  strokeLinecap="butt"
                />
              ))}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-xl font-extrabold text-[#142B4A] font-display tabular-nums leading-none">
                {total}
              </span>
              <span className="text-[11px] text-[#52647C] mt-1">{centerLabel}</span>
            </div>
          </div>

          <div className="flex-1 w-full space-y-2.5">
            {items.map((item) => {
              const hex = item.hex || DONUT_HEX[item.tone] || DONUT_HEX.navy;
              const pct = total > 0 ? Math.round(((item.value || 0) / total) * 100) : 0;
              return (
                <div key={item.label} className="flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-xs shrink-0"
                      style={{ backgroundColor: hex }}
                    />
                    <span className="font-medium text-[#142B4A] truncate">{item.label}</span>
                  </div>
                  <span className="font-mono-num text-[#52647C] whitespace-nowrap">
                    <strong className="text-[#142B4A]">{item.value}</strong>
                    {valueSuffix} ({pct}%)
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
