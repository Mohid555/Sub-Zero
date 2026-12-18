export function LoadingState({ rows = 4 }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3" aria-busy="true">
      <div className="h-5 w-44 bg-slate-100 rounded animate-pulse" />
      <div className="space-y-2.5 pt-2">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="h-10 bg-slate-50 border border-slate-100 rounded-lg animate-pulse" />
        ))}
      </div>
    </div>
  );
}
