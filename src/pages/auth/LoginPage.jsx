import { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Snowflake,
  ArrowRight,
  HeartHandshake,
  Warehouse,
  Home,
  Truck,
  MapPin
} from 'lucide-react';
import { PublicLayout } from '../../layouts/PublicLayout.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useAppData } from '../../context/AppDataContext.jsx';
import { INDIA_STATES_AND_UTS } from '../../data/indiaLocations.js';

const ROLES = [
  {
    value: 'donor',
    label: 'Donor',
    hint: 'Donate blankets & track pickups',
    icon: HeartHandshake
  },
  {
    value: 'centre',
    label: 'Collection Centre',
    hint: 'Manage stock & allocate to shelters',
    icon: Warehouse
  },
  {
    value: 'shelter',
    label: 'Shelter',
    hint: 'Request blankets & confirm receipt',
    icon: Home
  },
  {
    value: 'volunteer',
    label: 'Volunteer',
    hint: 'Claim pickup & delivery tasks',
    icon: Truck
  }
];

const FEATURED_DISTRICTS = [
  'Erode',
  'Coimbatore',
  'Salem',
  'Chennai',
  'Bengaluru Urban',
  'New Delhi'
];

export function LoginPage() {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role');
  const validInitialRole = ROLES.some((r) => r.value === initialRole) ? initialRole : 'donor';

  const [role, setRole] = useState(validInitialRole);
  const [district, setDistrict] = useState('Erode');
  const [districtQuery, setDistrictQuery] = useState('');
  const [error, setError] = useState('');

  const { user, login } = useAuth();
  const { state } = useAppData();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate(`/${user.role}/dashboard`, { replace: true });
    }
  }, [user, navigate]);

  const isVolunteer = role === 'volunteer';

  const filteredDistrictGroups = useMemo(() => {
    const q = districtQuery.trim().toLowerCase();
    return INDIA_STATES_AND_UTS.map((group) => ({
      state: group.name,
      districts: group.districts.filter((d) =>
        !q ? true : d.toLowerCase().includes(q) || group.name.toLowerCase().includes(q)
      )
    })).filter((g) => g.districts.length > 0);
  }, [districtQuery]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!role) {
      setError('Please select a role.');
      return;
    }
    if (!isVolunteer && !district) {
      setError('Please select your district.');
      return;
    }

    const res = login({ role, district: isVolunteer ? '' : district });
    if (!res.ok) {
      setError(res.error);
      return;
    }
    navigate(`/${res.user.role}/dashboard`);
  };

  const totalBlankets = state.donations
    .filter((d) => d.status !== 'Cancelled')
    .reduce((sum, d) => sum + (d.quantity || 0), 0);

  return (
    <PublicLayout>
      <div className="min-h-[calc(100vh-140px)] bg-[#F7F9FC] py-8 lg:py-12 px-4 sm:px-6 lg:px-8 flex items-center">
        <div className="max-w-6xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden border border-slate-200 bg-white shadow-[0_16px_48px_rgba(20,43,74,0.08)]">
          {/* Left Showcase Panel */}
          <div className="lg:col-span-5 relative bg-gradient-to-br from-[#0E1F36] via-[#142B4A] to-[#1A3860] text-white p-8 sm:p-10 flex flex-col justify-between gap-8">
            <div
              className="absolute inset-0 opacity-15 pointer-events-none bg-cover bg-center"
              style={{
                backgroundImage:
                  'url("/src/assets/images/hero_winter_blankets_1797571093014.jpg")'
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#0E1F36]/85 via-[#142B4A]/90 to-[#0E1F36]/95 pointer-events-none" />

            <div className="relative z-10">
              <div className="inline-flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-[#F59E0B] text-[#142B4A] flex items-center justify-center">
                  <Snowflake className="w-4 h-4" strokeWidth={2.3} />
                </span>
                <span className="text-base font-bold font-display">Blanket Run Portal</span>
              </div>

              <h1 className="mt-6 text-2xl sm:text-3xl font-extrabold font-display tracking-tight leading-tight">
                District-Connected Winter Relief
              </h1>
              <p className="mt-3 text-sm text-[#DCEBFA]/85 leading-relaxed">
                No password required in this interactive demo. Choose your role
                {isVolunteer ? '' : ' and any Indian district'} to open your persistent portal.
              </p>

              <div className="mt-7 space-y-2.5">
                {ROLES.map((item) => {
                  const Icon = item.icon;
                  const active = role === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => {
                        setRole(item.value);
                        setError('');
                      }}
                      className={`w-full text-left px-4 py-3 rounded-xl border transition-all flex items-center gap-3 ${
                        active
                          ? 'bg-white/15 border-[#F59E0B] text-white'
                          : 'bg-white/[0.04] border-white/10 text-[#DCEBFA]/85 hover:bg-white/10'
                      }`}
                    >
                      <span
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                          active
                            ? 'bg-[#F59E0B] text-[#142B4A]'
                            : 'bg-white/10 text-[#DCEBFA]'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold font-display">{item.label}</p>
                        <p className="text-[11px] text-[#DCEBFA]/75 truncate">{item.hint}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="relative z-10 pt-6 border-t border-white/15 grid grid-cols-3 gap-4 text-xs">
              <div>
                <p className="font-mono-num text-lg font-bold text-white">
                  {totalBlankets.toLocaleString('en-IN')}
                </p>
                <p className="text-[#DCEBFA]/75">Blankets pledged</p>
              </div>
              <div>
                <p className="font-mono-num text-lg font-bold text-white">
                  {state.centres.length}
                </p>
                <p className="text-[#DCEBFA]/75">Active centres</p>
              </div>
              <div>
                <p className="font-mono-num text-lg font-bold text-[#F59E0B]">787</p>
                <p className="text-[#DCEBFA]/75">Districts ready</p>
              </div>
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="lg:col-span-7 p-7 sm:p-10 lg:p-12 flex flex-col justify-center">
            <div className="max-w-lg w-full mx-auto">
              <h2 className="text-2xl font-extrabold text-[#142B4A] font-display tracking-tight">
                Sign In to Your Portal
              </h2>
              <p className="mt-1.5 text-sm text-[#52647C]">
                Select your role{isVolunteer ? ' to manage volunteer dispatches.' : ' and district account below.'}
              </p>

              <form onSubmit={handleSubmit} className="mt-7 space-y-5">
                <div>
                  <label
                    htmlFor="login-role"
                    className="block text-xs font-semibold text-[#142B4A] mb-1.5"
                  >
                    Role <span className="text-rose-500">*</span>
                  </label>
                  <select
                    id="login-role"
                    value={role}
                    onChange={(e) => {
                      setRole(e.target.value);
                      setError('');
                    }}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl text-[#142B4A] focus:outline-none focus:ring-2 focus:ring-[#142B4A]/20 focus:border-[#142B4A]"
                  >
                    {ROLES.map((r) => (
                      <option key={r.value} value={r.value}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* District selector MUST NOT render when Role is Volunteer */}
                {!isVolunteer && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="login-district"
                        className="block text-xs font-semibold text-[#142B4A]"
                      >
                        District <span className="text-rose-500">*</span>
                      </label>
                      <span className="text-[11px] text-[#52647C]">
                        28 States · 8 UTs · 787 Districts
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {FEATURED_DISTRICTS.map((fd) => (
                        <button
                          key={fd}
                          type="button"
                          onClick={() => {
                            setDistrict(fd);
                            setDistrictQuery('');
                            setError('');
                          }}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                            district === fd
                              ? 'bg-[#142B4A] text-white border-[#142B4A]'
                              : 'bg-[#F7F9FC] text-[#52647C] border-slate-200 hover:border-[#142B4A]/40 hover:text-[#142B4A]'
                          }`}
                        >
                          <MapPin className="w-3 h-3" />
                          {fd}
                        </button>
                      ))}
                    </div>

                    <input
                      id="login-district-search"
                      type="text"
                      value={districtQuery}
                      onChange={(e) => setDistrictQuery(e.target.value)}
                      placeholder="Search any Indian district or state..."
                      aria-label="Search district"
                      className="w-full px-3.5 py-2 text-xs bg-[#F7F9FC] border border-slate-200 rounded-xl text-[#142B4A] placeholder:text-slate-400 focus:outline-none focus:border-[#142B4A]"
                    />
                    <select
                      id="login-district"
                      value={district}
                      onChange={(e) => {
                        setDistrict(e.target.value);
                        setError('');
                      }}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl text-[#142B4A] focus:outline-none focus:ring-2 focus:ring-[#142B4A]/20 focus:border-[#142B4A]"
                    >
                      <optgroup label="Featured Active Hubs">
                        {FEATURED_DISTRICTS.map((d) => (
                          <option key={`feat-${d}`} value={d}>
                            {d}
                          </option>
                        ))}
                      </optgroup>
                      {filteredDistrictGroups.map((group) => (
                        <optgroup key={group.state} label={group.state}>
                          {group.districts.map((d) => (
                            <option key={`${group.state}-${d}`} value={d}>
                              {d} ({group.state})
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                  </div>
                )}

                {isVolunteer && (
                  <div className="p-4 rounded-xl bg-[#F0F6FD] border border-[#DCEBFA] text-xs text-[#142B4A] leading-relaxed">
                    Volunteer fleet accounts operate across open Donor → Centre pickups and Centre
                    → Shelter deliveries without district restriction.
                  </div>
                )}

                {error && <p className="text-xs font-medium text-rose-600">{error}</p>}

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-bold text-[#142B4A] bg-[#F59E0B] hover:bg-[#D97706] hover:text-white rounded-xl transition-colors shadow-xs"
                >
                  <span>Continue to Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-[#52647C]">
                <span>Want to register a custom organization profile?</span>
                <Link
                  to="/register"
                  className="font-semibold text-[#142B4A] hover:text-[#D97706] transition-colors"
                >
                  Create custom profile
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
