import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sidebar } from '../components/dashboard/Sidebar.jsx';
import { Header } from '../components/dashboard/Header.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export function DashboardLayout({
  title,
  subtitle,
  roleLabel,
  navItems,
  notificationsPath,
  profilePath,
  children
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex bg-[#F7F9FC] text-[#142B4A]">
      <Sidebar
        navItems={navItems}
        roleLabel={roleLabel}
        user={user}
        onLogout={handleLogout}
        openMobile={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          title={title}
          subtitle={subtitle}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          notificationsPath={notificationsPath}
          profilePath={profilePath}
        />
        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
