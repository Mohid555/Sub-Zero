export function FormInput({
  label,
  id,
  error,
  hint,
  required = false,
  as = 'input',
  className = '',
  children,
  ...props
}) {
  const baseClass =
    'w-full px-3.5 py-2.5 text-sm bg-white border rounded-lg text-[#142B4A] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#142B4A]/20 focus:border-[#142B4A] transition-colors';
  const borderClass = error ? 'border-rose-400' : 'border-slate-200';

  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-[#142B4A]">
          {label}
          {required && <span className="text-rose-600 ml-0.5">*</span>}
        </label>
      )}
      {as === 'textarea' ? (
        <textarea id={id} className={`${baseClass} ${borderClass}`} {...props} />
      ) : as === 'select' ? (
        <select id={id} className={`${baseClass} ${borderClass}`} {...props}>
          {children}
        </select>
      ) : (
        <input id={id} className={`${baseClass} ${borderClass}`} {...props} />
      )}
      {hint && !error && <p className="text-xs text-[#52647C]">{hint}</p>}
      {error && <p className="text-xs text-rose-600 font-medium">{error}</p>}
    </div>
  );
}
