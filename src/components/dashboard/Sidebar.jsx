import { NavLink } from 'react-router-dom';
import { Snowflake, LogOut, X } from 'lucide-react';

export function Sidebar({ navItems = [], roleLabel, user, onLogout, openMobile, onCloseMobile }) {
  const sidebarBody = (
    <div className="flex flex-col h-full bg-gradient-to-b from-[#0E1F36] to-[#142B4A] text-white w-[264px] border-r border-white/10">
      <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between">
        <NavLink to="/" className="flex items-center gap-2.5 whitespace-nowrap">
          <div className="w-8 h-8 rounded-lg bg-[#F59E0B] text-[#142B4A] flex items-center justify-center shrink-0 shadow-xs">
            <Snowflake className="w-4 h-4" strokeWidth={2.2} />
          </div>
          <span className="text-base font-bold font-display tracking-tight text-white">
            Blanket Run
          </span>
        </NavLink>
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="lg:hidden p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <div className="mx-3 mt-4 px-3.5 py-3 rounded-xl bg-white/[0.06] border border-white/10">
        <p className="text-[11px] font-medium text-[#DCEBFA]/75">{roleLabel}</p>
        <p className="text-sm font-semibold text-white truncate mt-0.5">{user?.name}</p>
        {user?.district && (
          <p className="text-xs text-[#F59E0B] truncate mt-0.5 font-medium">
            {user.district} District
          </p>
        )}
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Dashboard navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onCloseMobile}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-150 whitespace-nowrap ${
                  isActive
                    ? 'bg-[#F59E0B] text-[#142B4A] font-semibold shadow-sm'
                    : 'text-[#DCEBFA]/90 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              {Icon && <Icon className="w-4 h-4 shrink-0" />}
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/10">
        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#DCEBFA] hover:bg-white/10 hover:text-white transition-colors"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block shrink-0">{sidebarBody}</aside>
      {openMobile && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#0E1F36]/60 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{sidebarBody}</div>
        </div>
      )}
    </>
  );
}
