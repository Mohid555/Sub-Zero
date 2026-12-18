import { Link, useNavigate } from 'react-router-dom';
import { Snowflake } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export function PublicLayout({ children }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handlePortalClick = () => {
    if (user) {
      navigate(`/${user.role}/dashboard`);
    } else {
      navigate('/login');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9FC] text-[#142B4A]">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-[#142B4A] font-display whitespace-nowrap shrink-0"
          >
            <span className="w-8 h-8 rounded-lg bg-[#142B4A] text-[#F59E0B] inline-flex items-center justify-center shrink-0">
              <Snowflake className="w-4 h-4" strokeWidth={2.2} />
            </span>
            <span>Blanket Run</span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#52647C]">
            <a
              href="/#how-it-works"
              className="hover:text-[#142B4A] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
            >
              How It Works
            </a>
            <a
              href="/#roles"
              className="hover:text-[#142B4A] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
            >
              Roles
            </a>
            <a
              href="/#impact"
              className="hover:text-[#142B4A] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
            >
              Impact
            </a>
            <a
              href="/#workflow"
              className="hover:text-[#142B4A] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
            >
              Process
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handlePortalClick}
              className="px-4 py-2 text-sm font-semibold text-white bg-[#142B4A] rounded-lg hover:bg-[#0E1F36] transition-colors whitespace-nowrap shrink-0 shadow-xs"
            >
              {user ? 'Open Dashboard' : 'Sign In'}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="bg-[#0E1F36] text-[#DCEBFA] border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-lg bg-white/10 text-[#F59E0B] inline-flex items-center justify-center shrink-0">
              <Snowflake className="w-4 h-4" />
            </span>
            <div>
              <p className="text-base font-bold text-white font-display">Blanket Run</p>
              <p className="text-xs text-[#DCEBFA]/75 mt-0.5">
                Every Blanket Counts. Every Delivery Matters.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs text-[#DCEBFA]/80">
            <Link to="/login" className="hover:text-white transition-colors">
              District Login
            </Link>
            <Link to="/register" className="hover:text-white transition-colors">
              Register Account
            </Link>
            <a href="/#impact" className="hover:text-white transition-colors">
              Winter Impact
            </a>
            <span className="text-[#DCEBFA]/55">Winter Relief Logistics Network</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
