import {
  LayoutDashboard,
  Inbox,
  Boxes,
  ClipboardList,
  Layers,
  Truck,
  History,
  Bell,
  Settings
} from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout.jsx';

const CENTRE_NAV = [
  { to: '/centre/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/centre/incoming-donations', label: 'Incoming Donations', icon: Inbox },
  { to: '/centre/inventory', label: 'Inventory', icon: Boxes },
  { to: '/centre/shelter-requests', label: 'Shelter Requests', icon: ClipboardList },
  { to: '/centre/allocations', label: 'Allocations', icon: Layers },
  { to: '/centre/deliveries', label: 'Outgoing Deliveries', icon: Truck },
  { to: '/centre/history', label: 'Donation History', icon: History },
  { to: '/centre/notifications', label: 'Notifications', icon: Bell },
  { to: '/centre/settings', label: 'Centre Settings', icon: Settings }
];

export function CentreLayout({ title, subtitle, children }) {
  return (
    <DashboardLayout
      title={title}
      subtitle={subtitle}
      roleLabel="Collection Centre"
      navItems={CENTRE_NAV}
      notificationsPath="/centre/notifications"
      profilePath="/centre/settings"
    >
      {children}
    </DashboardLayout>
  );
}
