import { useState } from 'react';
import { Save } from 'lucide-react';
import { CentreLayout } from './CentreLayout.jsx';
import { NotificationsView } from '../common/NotificationsPage.jsx';
import { FormInput } from '../../components/common/FormInput.jsx';
import { LocationSelector } from '../../components/common/LocationSelector.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export function CentreNotificationsPage() {
  return (
    <CentreLayout
      title="Centre Notifications"
      subtitle="Alerts for incoming donations, volunteer deliveries, and shelter confirmations"
    >
      <NotificationsView />
    </CentreLayout>
  );
}

export function CentreSettingsPage() {
  const { user, saveProfile } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    contactPerson: user?.contactPerson || '',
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
    <CentreLayout
      title="Collection Centre Settings"
      subtitle="Manage hub contact information and operating address"
    >
      <div className="max-w-2xl bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormInput
            id="centre-set-name"
            label="Collection Centre Name"
            required
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          />
          <FormInput
            id="centre-set-contact"
            label="Coordinator Name"
            value={form.contactPerson}
            onChange={(e) => setForm((f) => ({ ...f, contactPerson: e.target.value }))}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormInput
              id="centre-set-email"
              label="Email"
              type="email"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            />
            <FormInput
              id="centre-set-phone"
              label="Phone"
              value={form.phone}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
            />
          </div>
          <LocationSelector
            idPrefix="centre-set"
            stateValue={form.state}
            districtValue={form.district}
            onStateChange={(st) => setForm((f) => ({ ...f, state: st }))}
            onDistrictChange={(dist) => setForm((f) => ({ ...f, district: dist }))}
          />
          <FormInput
            id="centre-set-address"
            label="Centre Address"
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
              Save Settings
            </button>
          </div>
        </form>
      </div>
    </CentreLayout>
  );
}
