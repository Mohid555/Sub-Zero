import { useState } from 'react';
import { Save } from 'lucide-react';
import { DonorLayout } from './DonorLayout.jsx';
import { NotificationsView } from '../common/NotificationsPage.jsx';
import { FormInput } from '../../components/common/FormInput.jsx';
import { LocationSelector } from '../../components/common/LocationSelector.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export function DonorNotificationsPage() {
  return (
    <DonorLayout
      title="Donor Notifications"
      subtitle="Status alerts for your blanket donations and pickup confirmations"
    >
      <NotificationsView />
    </DonorLayout>
  );
}

export function DonorProfilePage() {
  const { user, saveProfile } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    state: user?.state || 'Tamil Nadu',
    district: user?.district || 'Erode',
    address: user?.address || ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    saveProfile({ ...user, ...form });
  };

  return (
    <DonorLayout
      title="My Profile"
      subtitle="Only you can view your personal details — collection centres see only your district"
    >
      <div className="max-w-2xl bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormInput
            id="donor-prof-name"
            label="Full Name"
            required
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormInput
              id="donor-prof-email"
              label="Email"
              type="email"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            />
            <FormInput
              id="donor-prof-phone"
              label="Phone"
              value={form.phone}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
            />
          </div>
          <LocationSelector
            idPrefix="donor-prof"
            stateValue={form.state}
            districtValue={form.district}
            onStateChange={(st) => setForm((f) => ({ ...f, state: st }))}
            onDistrictChange={(dist) => setForm((f) => ({ ...f, district: dist }))}
          />
          <FormInput
            id="donor-prof-address"
            label="Default Pickup Address"
            as="textarea"
            rows={2}
            value={form.address}
            onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
          />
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
    </DonorLayout>
  );
}
