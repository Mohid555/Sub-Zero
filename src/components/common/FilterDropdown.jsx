export function FilterDropdown({ label, value, onChange, options, allLabel = 'All', id }) {
  return (
    <div className="flex items-center gap-2">
      {label && (
        <label htmlFor={id} className="text-xs font-medium text-[#52647C] whitespace-nowrap">
          {label}
        </label>
      )}
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-[#142B4A] focus:outline-none focus:ring-2 focus:ring-[#142B4A]/20 focus:border-[#142B4A]"
      >
        <option value="ALL">{allLabel}</option>
        {options.map((opt) => {
          const val = typeof opt === 'string' ? opt : opt.value;
          const text = typeof opt === 'string' ? opt : opt.label;
          return (
            <option key={val} value={val}>
              {text}
            </option>
          );
        })}
      </select>
    </div>
  );
}
