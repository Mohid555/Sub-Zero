import { useState, useRef, useEffect } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext.jsx';
import { formatDateTime } from '../../utils/dateHelpers.js';
import { useNavigate } from 'react-router-dom';

export function NotificationPanel({ notificationsPath }) {
  const { state, currentUser, markRead, markAllRead } = useAppData();
  const [open, setOpen] = useState(false);
  const panelRef = useRef(null);
  const navigate = useNavigate();

  const userNotifications = state.notifications.filter(
    (n) => n.userId === currentUser?.id
  );
  const unreadCount = userNotifications.filter((n) => !n.isRead).length;

  useEffect(() => {
    const onOutside = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  return (
    <div className="relative" ref={panelRef}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={`Notifications (${unreadCount} unread)`}
        aria-expanded={open}
        className="relative p-2 rounded-lg text-[#142B4A] hover:bg-[#F0F6FD] border border-slate-200 transition-colors"
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#F59E0B] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-slate-200 rounded-xl shadow-xl z-40 overflow-hidden animate-fade-in">
          <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-[#142B4A] font-display">
                Notifications
              </h3>
              <p className="text-xs text-[#52647C] tabular-nums">
                {unreadCount} unread alert{unreadCount === 1 ? '' : 's'}
              </p>
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#142B4A] hover:text-[#F59E0B] transition-colors"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
            {userNotifications.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#52647C]">
                No notifications yet.
              </div>
            ) : (
              userNotifications.slice(0, 8).map((n) => (
                <div
                  key={n.id}
                  onClick={() => markRead(n.id)}
                  className={`px-4 py-3 cursor-pointer transition-colors hover:bg-[#F7F9FC] ${
                    !n.isRead ? 'bg-[#F0F6FD]/70' : 'bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-semibold text-[#142B4A]">
                      {n.type}
                    </span>
                    {!n.isRead && (
                      <span className="text-[11px] font-medium text-[#D97706]">New</span>
                    )}
                  </div>
                  <p className="text-xs text-[#52647C] mt-1 leading-relaxed">{n.message}</p>
                  <p className="text-[11px] text-slate-400 mt-1.5 font-mono-num">
                    {formatDateTime(n.createdDate)}
                  </p>
                </div>
              ))
            )}
          </div>

          {notificationsPath && (
            <div className="px-4 py-2.5 bg-[#F7F9FC] border-t border-slate-100 text-center">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  navigate(notificationsPath);
                }}
                className="text-xs font-semibold text-[#142B4A] hover:text-[#F59E0B]"
              >
                View all notifications
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
