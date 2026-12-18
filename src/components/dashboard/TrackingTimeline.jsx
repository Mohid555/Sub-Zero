import { Check } from 'lucide-react';

export function TrackingTimeline({ steps = [], cancelled = false }) {
  if (cancelled) {
    return (
      <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-800">
        This record was cancelled and will not proceed further.
      </div>
    );
  }

  return (
    <ol className="space-y-3">
      {steps.map((step, idx) => {
        const isLast = idx === steps.length - 1;
        return (
          <li key={step.key} className="flex items-start gap-3">
            <div className="flex flex-col items-center">
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold border transition-colors ${
                  step.completed
                    ? 'bg-[#142B4A] border-[#142B4A] text-white'
                    : 'bg-white border-slate-300 text-slate-400'
                }`}
              >
                {step.completed ? <Check className="w-3.5 h-3.5" /> : idx + 1}
              </div>
              {!isLast && (
                <div
                  className={`w-0.5 h-5 mt-1 ${
                    step.completed ? 'bg-[#142B4A]' : 'bg-slate-200'
                  }`}
                />
              )}
            </div>
            <div className="pt-0.5">
              <p
                className={`text-sm font-medium ${
                  step.completed ? 'text-[#142B4A]' : 'text-[#52647C]'
                }`}
              >
                {step.label}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
