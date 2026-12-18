import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, ShieldCheck, ArrowRight } from 'lucide-react';
import { PublicLayout } from '../../layouts/PublicLayout.jsx';
import { FormInput } from '../../components/common/FormInput.jsx';
import { LocationSelector } from '../../components/common/LocationSelector.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export function RegisterPage() {
  const [role, setRole] = useState('donor');
  const [stateName, setStateName] = useState('Tamil Nadu');
  const [district, setDistrict] = useState('Erode');
  const [name, setName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [vehicleType, setVehicleType] = useState('Compact Van');
  const [errors, setErrors] = useState({});

  const { register } = useAuth();
  const navigate = useNavigate();
  const isVolunteer = role === 'volunteer';

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!name.trim()) nextErrors.name = 'Name is required.';
    if (!isVolunteer && !stateName) nextErrors.state = 'State is required.';
    if (!isVolunteer && !district) nextErrors.district = 'District is required.';
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const res = register({
      role,
      stateName: isVolunteer ? 'Tamil Nadu' : stateName,
      district: isVolunteer ? '' : district,
      name,
      contactPerson,
      phone,
      email,
      address,
      vehicleType
    });

    if (res.ok) {
      navigate(`/${res.user.role}/dashboard`);
    }
  };

  return (
    <PublicLayout>
      <div className="py-8 lg:py-12 px-4 sm:px-6 lg:px-8 bg-[#F7F9FC]">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden border border-slate-200 bg-white shadow-[0_16px_48px_rgba(20,43,74,0.08)]">
          {/* Left Architectural Context Panel */}
          <div className="lg:col-span-5 bg-gradient-to-br from-[#0E1F36] to-[#142B4A] text-white p-8 sm:p-10 flex flex-col justify-between gap-8">
            <div>
              <div className="w-11 h-11 rounded-xl bg-[#F59E0B] text-[#142B4A] flex items-center justify-center mb-6">
                <UserPlus className="w-5 h-5" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold font-display tracking-tight">
                Join the Blanket Run Network
              </h1>
              <p className="mt-3 text-sm text-[#DCEBFA]/85 leading-relaxed">
                Register a custom Donor, Collection Centre, Shelter, or Volunteer profile. Every
                account persists locally across browser refreshes.
              </p>

              <div className="mt-8 space-y-4 text-xs text-[#DCEBFA]/90">
                <div className="p-4 rounded-xl bg-white/[0.06] border border-white/10">
                  <p className="font-semibold text-white">New Collection Centres</p>
                  <p className="mt-1 text-[#DCEBFA]/75">
                    Immediately appear in donor and shelter dropdowns for your district.
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-white/[0.06] border border-white/10">
                  <p className="font-semibold text-white">New Shelters</p>
                  <p className="mt-1 text-[#DCEBFA]/75">
                    Save an address snapshot per request so historical routes remain accurate.
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-white/15 flex items-start gap-3 text-xs text-[#DCEBFA]/80">
              <ShieldCheck className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" />
              <span>
                Frontend demo environment powered by localStorage — no external server required.
              </span>
            </div>
          </div>

          {/* Right Form */}
          <div className="lg:col-span-7 p-7 sm:p-10">
            <h2 className="text-xl font-bold text-[#142B4A] font-display">
              Account Registration
            </h2>
            <p className="text-xs text-[#52647C] mt-1 mb-6">
              Complete the details below to launch your portal
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <FormInput
                id="reg-role"
                label="Account Role"
                as="select"
                required
                value={role}
                onChange={(e) => {
                  setRole(e.target.value);
                  setErrors({});
                }}
              >
                <option value="donor">Donor</option>
                <option value="centre">Collection Centre</option>
                <option value="shelter">Shelter</option>
                <option value="volunteer">Volunteer</option>
              </FormInput>

              <FormInput
                id="reg-name"
                label={
                  role === 'centre'
                    ? 'Collection Centre Name'
                    : role === 'shelter'
                    ? 'Shelter Name'
                    : 'Full Name'
                }
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={
                  role === 'centre'
                    ? 'e.g., Tiruppur Winter Relief Centre'
                    : role === 'shelter'
                    ? 'e.g., Sunshine Night Refuge'
                    : 'e.g., Kavya Natarajan'
                }
                error={errors.name}
              />

              {!isVolunteer && (
                <LocationSelector
                  idPrefix="reg"
                  stateValue={stateName}
                  districtValue={district}
                  onStateChange={setStateName}
                  onDistrictChange={setDistrict}
                  stateError={errors.state}
                  districtError={errors.district}
                />
              )}

              {(role === 'centre' || role === 'shelter') && (
                <FormInput
                  id="reg-contact"
                  label="Contact Person"
                  value={contactPerson}
                  onChange={(e) => setContactPerson(e.target.value)}
                  placeholder="Coordinator full name"
                />
              )}

              {isVolunteer && (
                <FormInput
                  id="reg-vehicle"
                  label="Vehicle Type"
                  as="select"
                  value={vehicleType}
                  onChange={(e) => setVehicleType(e.target.value)}
                >
                  <option value="Compact Van">Compact Van</option>
                  <option value="Utility Pickup">Utility Pickup</option>
                  <option value="Hatchback">Hatchback</option>
                  <option value="SUV">SUV</option>
                  <option value="Cargo Auto">Cargo Auto</option>
                  <option value="Two-Wheeler Cargo">Two-Wheeler Cargo</option>
                </FormInput>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormInput
                  id="reg-phone"
                  label="Phone Number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98000 00000"
                />
                <FormInput
                  id="reg-email"
                  label="Email Address"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.org"
                />
              </div>

              {!isVolunteer && (
                <FormInput
                  id="reg-address"
                  label="Complete Address"
                  as="textarea"
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street, landmark, PIN code"
                />
              )}

              <button
                type="submit"
                className="w-full mt-2 inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-bold text-[#142B4A] bg-[#F59E0B] hover:bg-[#D97706] hover:text-white rounded-xl transition-colors"
              >
                <span>Create Account & Open Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <p className="mt-5 text-center text-xs text-[#52647C]">
              Already using a district account?{' '}
              <Link to="/login" className="font-semibold text-[#142B4A] hover:text-[#D97706]">
                Sign In here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
