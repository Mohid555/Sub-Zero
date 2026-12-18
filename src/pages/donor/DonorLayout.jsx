import {
  LayoutDashboard,
  PlusCircle,
  Package,
  MapPin,
  Bell,
  UserCircle2
} from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout.jsx';

const DONOR_NAV = [
  { to: '/donor/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/donor/new-donation', label: 'New Donation', icon: PlusCircle },
  { to: '/donor/my-donations', label: 'My Donations', icon: Package },
  { to: '/donor/tracking', label: 'Donation Tracking', icon: MapPin },
  { to: '/donor/notifications', label: 'Notifications', icon: Bell },
  { to: '/donor/profile', label: 'My Profile', icon: UserCircle2 }
];

export function DonorLayout({ title, subtitle, children }) {
  return (
    <DashboardLayout
      title={title}
      subtitle={subtitle}
      roleLabel="Donor Account"
      navItems={DONOR_NAV}
      notificationsPath="/donor/notifications"
      profilePath="/donor/profile"
    >
      {children}
    </DashboardLayout>
  );
}
