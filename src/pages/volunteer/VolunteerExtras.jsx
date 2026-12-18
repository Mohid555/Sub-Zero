import { useState } from 'react';
import { Save } from 'lucide-react';
import { VolunteerLayout } from './VolunteerLayout.jsx';
import { NotificationsView } from '../common/NotificationsPage.jsx';
import { FormInput } from '../../components/common/FormInput.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export function VolunteerNotificationsPage() {
  return (
    <VolunteerLayout
      title="Volunteer Notifications"
      subtitle="Updates on task claims and receiver confirmations"
    >
      <NotificationsView />
    </VolunteerLayout>
  );
}

export function VolunteerProfilePage() {
  const { user, saveProfile } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    vehicleType: user?.vehicleType || 'Compact Van'
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    saveProfile({ ...user, ...form });
  };

  return (
    <VolunteerLayout
      title="Volunteer Profile"
      subtitle="Update your volunteer contact and vehicle details"
    >
      <div className="max-w-xl bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormInput
            id="vol-prof-name"
            label="Full Name"
            required
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormInput
              id="vol-prof-email"
              label="Email"
              type="email"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            />
            <FormInput
              id="vol-prof-phone"
              label="Phone"
              value={form.phone}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
            />
          </div>
          <FormInput
            id="vol-prof-vehicle"
            label="Vehicle Type"
            as="select"
            value={form.vehicleType}
            onChange={(e) => setForm((f) => ({ ...f, vehicleType: e.target.value }))}
          >
            <option value="Compact Van">Compact Van</option>
            <option value="Utility Pickup">Utility Pickup</option>
            <option value="Hatchback">Hatchback</option>
            <option value="SUV">SUV</option>
            <option value="Cargo Auto">Cargo Auto</option>
            <option value="Two-Wheeler Cargo">Two-Wheeler Cargo</option>
            <option value="Mini Truck">Mini Truck</option>
          </FormInput>
          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#142B4A] text-white rounded-lg hover:bg-[#0E1F36]"
            >
              <Save className="w-4 h-4" />
              Save Profile
            </button>
          </div>
        </form>
      </div>
    </VolunteerLayout>
  );
}
