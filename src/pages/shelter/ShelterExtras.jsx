import { useState } from 'react';
import { Save, Info } from 'lucide-react';
import { ShelterLayout } from './ShelterLayout.jsx';
import { NotificationsView } from '../common/NotificationsPage.jsx';
import { FormInput } from '../../components/common/FormInput.jsx';
import { LocationSelector } from '../../components/common/LocationSelector.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export function ShelterNotificationsPage() {
  return (
    <ShelterLayout
      title="Shelter Notifications"
      subtitle="Alerts for request approvals, blanket allocations, and arriving deliveries"
    >
      <NotificationsView />
    </ShelterLayout>
  );
}

export function ShelterProfilePage() {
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
    <ShelterLayout
      title="Shelter Profile & Settings"
      subtitle="Update your shelter details for future blanket requests"
    >
      <div className="max-w-2xl space-y-4">
        <div className="p-3.5 rounded-xl bg-[#F0F6FD] border border-[#DCEBFA] flex items-start gap-2.5 text-xs text-[#142B4A]">
          <Info className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            Location Snapshot Policy: Updating your shelter state, district, or address applies only to future blanket requests. Existing requests and active deliveries preserve their original destination address snapshot.
          </span>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <FormInput
              id="shl-name"
              label="Shelter Name"
              required
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            />
            <FormInput
              id="shl-contact"
              label="Contact Person"
              required
              value={form.contactPerson}
              onChange={(e) => setForm((f) => ({ ...f, contactPerson: e.target.value }))}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormInput
                id="shl-email"
                label="Email"
                type="email"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              />
              <FormInput
                id="shl-phone"
                label="Phone"
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
              />
            </div>
            <LocationSelector
              idPrefix="shl-prof"
              stateValue={form.state}
              districtValue={form.district}
              onStateChange={(st) => setForm((f) => ({ ...f, state: st }))}
              onDistrictChange={(dist) => setForm((f) => ({ ...f, district: dist }))}
            />
            <FormInput
              id="shl-address"
              label="Complete Address"
              as="textarea"
              rows={2}
              required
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
      </div>
    </ShelterLayout>
  );
}
