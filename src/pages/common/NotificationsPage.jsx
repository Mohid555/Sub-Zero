import { Bell, CheckCheck } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext.jsx';
import { formatDateTime } from '../../utils/dateHelpers.js';
import { EmptyState } from '../../components/common/EmptyState.jsx';

export function NotificationsView() {
  const { state, currentUser, markRead, markAllRead } = useAppData();

  const items = state.notifications.filter((n) => n.userId === currentUser?.id);
  const unreadCount = items.filter((n) => !n.isRead).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#142B4A] font-display">
            Activity Notifications
          </h2>
          <p className="text-xs text-[#52647C] tabular-nums">
            {unreadCount} unread notification{unreadCount === 1 ? '' : 's'}
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={markAllRead}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#142B4A] text-white rounded-lg hover:bg-[#0E1F36] transition-colors"
          >
            <CheckCheck className="w-4 h-4" />
            Mark All as Read
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications yet"
          description="Updates about donations, pickups, requests, and confirmations will appear here."
        />
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden">
          {items.map((n) => (
            <div
              key={n.id}
              className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                !n.isRead ? 'bg-[#F0F6FD]/70' : 'bg-white'
              }`}
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-semibold text-[#142B4A]">{n.type}</span>
                  {n.relatedRecordId && (
                    <>
                      <span aria-hidden="true" className="text-slate-400">·</span>
                      <span className="font-mono-num text-[#52647C]">{n.relatedRecordId}</span>
                    </>
                  )}
                  <span aria-hidden="true" className="text-slate-400">·</span>
                  <span className="font-mono-num text-slate-500">
                    {formatDateTime(n.createdDate)}
                  </span>
                </div>
                <p className="text-sm text-[#142B4A]">{n.message}</p>
              </div>
              {!n.isRead && (
                <button
                  type="button"
                  onClick={() => markRead(n.id)}
                  className="self-start sm:self-center px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 text-[#142B4A] rounded-lg hover:bg-slate-50 whitespace-nowrap"
                >
                  Mark Read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
