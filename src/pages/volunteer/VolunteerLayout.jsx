import {
  LayoutDashboard,
  ArrowDownToLine,
  ArrowUpFromLine,
  Truck,
  History,
  Bell,
  UserCircle2
} from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout.jsx';

const VOLUNTEER_NAV = [
  { to: '/volunteer/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/volunteer/donor-to-centre', label: 'Donor to Collection Centre', icon: ArrowDownToLine },
  { to: '/volunteer/centre-to-shelter', label: 'Collection Centre to Shelter', icon: ArrowUpFromLine },
  { to: '/volunteer/active-deliveries', label: 'My Active Deliveries', icon: Truck },
  { to: '/volunteer/history', label: 'Delivery History', icon: History },
  { to: '/volunteer/notifications', label: 'Notifications', icon: Bell },
  { to: '/volunteer/profile', label: 'My Profile', icon: UserCircle2 }
];

export function VolunteerLayout({ title, subtitle, children }) {
  return (
    <DashboardLayout
      title={title}
      subtitle={subtitle}
      roleLabel="Volunteer Fleet"
      navItems={VOLUNTEER_NAV}
      notificationsPath="/volunteer/notifications"
      profilePath="/volunteer/profile"
    >
      {children}
    </DashboardLayout>
  );
}
