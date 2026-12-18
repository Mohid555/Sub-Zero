import { getStatusBadgeStyle, getPriorityBadgeStyle } from '../../utils/statusHelpers.js';

export function StatusBadge({ status, type = 'status' }) {
  const style =
    type === 'priority' ? getPriorityBadgeStyle(status) : getStatusBadgeStyle(status);

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium border whitespace-nowrap ${style}`}
    >
      {status}
    </span>
  );
}
