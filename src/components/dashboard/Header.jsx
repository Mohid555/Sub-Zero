import { useState } from 'react';
import { Menu, RotateCcw, UserCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { NotificationPanel } from './NotificationPanel.jsx';
import { ConfirmationDialog } from '../modals/ConfirmationDialog.jsx';
import { useAppData } from '../../context/AppDataContext.jsx';

export function Header({
  title,
  subtitle,
  onOpenMobileMenu,
  notificationsPath,
  profilePath
}) {
  const { currentUser, resetDemoData } = useAppData();
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <header className="bg-white/95 backdrop-blur-xs border-b border-slate-200/90 px-4 sm:px-6 h-16 flex items-center justify-between gap-4 shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 rounded-lg text-[#142B4A] hover:bg-slate-100"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="min-w-0">
          <h1 className="text-base sm:text-lg font-extrabold text-[#142B4A] font-display truncate tracking-tight">
            {title}
          </h1>
          {subtitle && (
            <p className="hidden sm:block text-xs text-[#52647C] truncate">{subtitle}</p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={() => setConfirmReset(true)}
          title="Reset Demo Data"
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#52647C] bg-[#F7F9FC] border border-slate-200 rounded-lg hover:text-[#142B4A] hover:border-slate-300 transition-colors whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Demo
        </button>

        <NotificationPanel notificationsPath={notificationsPath} />

        {profilePath && (
          <Link
            to={profilePath}
            className="inline-flex items-center gap-2 pl-2.5 pr-3 py-1.5 rounded-lg bg-[#F7F9FC] border border-slate-200 hover:bg-[#DCEBFA]/50 hover:border-[#142B4A]/20 transition-colors whitespace-nowrap"
          >
            <UserCircle2 className="w-4 h-4 text-[#142B4A]" />
            <span className="hidden md:inline text-xs font-semibold text-[#142B4A] max-w-[140px] truncate">
              {currentUser?.name}
            </span>
          </Link>
        )}
      </div>

      <ConfirmationDialog
        isOpen={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={resetDemoData}
        title="Reset Demo Data"
        message="This will restore all donations, inventory, shelter requests, deliveries, and notifications to the original seeded state and sign you out. Continue?"
        confirmLabel="Restore Demo Data"
        variant="danger"
      />
    </header>
  );
}
