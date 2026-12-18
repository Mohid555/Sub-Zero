import {
  LayoutDashboard,
  PlusCircle,
  ClipboardList,
  Truck,
  Bell,
  Settings
} from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout.jsx';

const SHELTER_NAV = [
  { to: '/shelter/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/shelter/request', label: 'Request Blankets', icon: PlusCircle },
  { to: '/shelter/my-requests', label: 'My Requests', icon: ClipboardList },
  { to: '/shelter/track-deliveries', label: 'Track Deliveries', icon: Truck },
  { to: '/shelter/notifications', label: 'Notifications', icon: Bell },
  { to: '/shelter/profile', label: 'Profile & Settings', icon: Settings }
];

export function ShelterLayout({ title, subtitle, children }) {
  return (
    <DashboardLayout
      title={title}
      subtitle={subtitle}
      roleLabel="Shelter Portal"
      navItems={SHELTER_NAV}
      notificationsPath="/shelter/notifications"
      profilePath="/shelter/profile"
    >
      {children}
    </DashboardLayout>
  );
}
