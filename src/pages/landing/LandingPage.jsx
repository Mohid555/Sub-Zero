import { Link, useNavigate } from 'react-router-dom';
import {
  HeartHandshake,
  Warehouse,
  Home,
  Truck,
  ArrowRight,
  ShieldCheck,
  MapPin,
  PackageCheck
} from 'lucide-react';
import { PublicLayout } from '../../layouts/PublicLayout.jsx';
import { useAppData } from '../../context/AppDataContext.jsx';

export function LandingPage() {
  const { state, currentUser } = useAppData();
  const navigate = useNavigate();

  const totalBlanketsDonated = state.donations
    .filter((d) => d.status !== 'Cancelled')
    .reduce((sum, d) => sum + (d.quantity || 0), 0);
  const totalCentres = state.centres.length;
  const totalShelters = state.shelters.length;
  const totalVolunteers = state.volunteers.length;
  const totalDeliveredToShelters = state.deliveries
    .filter((d) => d.type === 'CENTRE_TO_SHELTER' && d.status === 'Confirmed')
    .reduce((sum, d) => sum + (d.quantity || 0), 0);

  const openPickups = state.deliveries.filter(
    (d) => d.status === 'Available for Pickup' && !d.volunteerId
  ).length;
  const pendingRequests = state.requests.filter((r) => r.status === 'Pending').length;

  const handleDonateClick = () => {
    if (currentUser?.role === 'donor') {
      navigate('/donor/new-donation');
    } else {
      navigate('/login?role=donor');
    }
  };

  const handleRequestClick = () => {
    if (currentUser?.role === 'shelter') {
      navigate('/shelter/request');
    } else {
      navigate('/login?role=shelter');
    }
  };

  const roles = [
    {
      roleKey: 'donor',
      title: 'Donors',
      metric: `${state.donations.length} pledges recorded`,
      icon: HeartHandshake,
      accentBg: 'bg-[#DCEBFA]/70',
      description:
        'Contribute winter blankets from any Indian district via volunteer pickup or direct centre drop-off, and track every stage.',
      cta: 'Enter as Donor'
    },
    {
      roleKey: 'centre',
      title: 'Collection Centres',
      metric: `${totalCentres} verified district hubs`,
      icon: Warehouse,
      accentBg: 'bg-amber-50',
      description:
        'Verify incoming district donations while protecting donor privacy, manage live stock, and allocate blankets to shelters.',
      cta: 'Enter as Collection Centre'
    },
    {
      roleKey: 'shelter',
      title: 'Shelters',
      metric: `${pendingRequests} open shelter requests`,
      icon: Home,
      accentBg: 'bg-emerald-50',
      description:
        'Submit urgent winter blanket requests, track incoming deliveries in real time, and confirm receipt when blankets arrive.',
      cta: 'Enter as Shelter'
    },
    {
      roleKey: 'volunteer',
      title: 'Volunteers',
      metric: `${openPickups} tasks ready to claim`,
      icon: Truck,
      accentBg: 'bg-[#F0F6FD]',
      description:
        'Claim open pickup and shelter delivery tasks separately, update transit milestones, and coordinate last-mile relief.',
      cta: 'Enter as Volunteer'
    }
  ];

  const steps = [
    {
      num: '01.',
      title: 'Donate from Your District',
      body: 'Choose your Indian state, district, and collection centre. Schedule a volunteer pickup or drop blankets directly.',
      surface: 'bg-white border-slate-200'
    },
    {
      num: '02.',
      title: 'Verified Collection & Stock',
      body: 'Collection centres inspect and confirm incoming batches using district-only identifiers so donor privacy stays intact.',
      surface: 'bg-[#F0F6FD] border-[#DCEBFA]'
    },
    {
      num: '03.',
      title: 'Shelter Request Allocation',
      body: 'Registered winter shelters submit priority requests. Centres approve full or partial quantities directly from available stock.',
      surface: 'bg-[#F0F6FD] border-[#DCEBFA]'
    },
    {
      num: '04.',
      title: 'Confirmed Last-Mile Delivery',
      body: 'Volunteers transport allocated batches from centre to shelter, and shelters confirm final receipt on arrival.',
      surface: 'bg-white border-slate-200'
    }
  ];

  return (
    <PublicLayout>
      {/* Editorial Deep-Navy Winter Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0E1F36] via-[#142B4A] to-[#1A3860] text-white">
        <div
          className="absolute inset-0 opacity-[0.07] pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(to right, #DCEBFA 1px, transparent 1px), linear-gradient(to bottom, #DCEBFA 1px, transparent 1px)',
            backgroundSize: '48px 48px'
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-24 lg:pt-20 lg:pb-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-sm font-medium text-[#F59E0B] mb-3">
                Winter Relief Logistics Network · India
              </p>
              <h1
                className="font-display font-extrabold text-white tracking-tight leading-[1.08]"
                style={{ fontSize: 'clamp(2.25rem, 4.2vw, 3.65rem)', textWrap: 'balance' }}
              >
                Every Blanket Counts. Every Delivery Matters.
              </h1>
              <p className="mt-5 text-base sm:text-lg text-[#DCEBFA]/90 leading-relaxed max-w-xl">
                Blanket Run coordinates community donors, district collection centres, winter
                shelters, and delivery volunteers into one accountable relief chain across 787
                Indian districts.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={handleDonateClick}
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-bold text-[#142B4A] bg-[#F59E0B] hover:bg-[#D97706] hover:text-white rounded-xl transition-colors whitespace-nowrap shadow-lg shadow-[#0E1F36]/40"
                >
                  Donate Blankets
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleRequestClick}
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl transition-colors whitespace-nowrap"
                >
                  Request Blankets
                </button>
              </div>

              <div className="mt-8 pt-6 border-t border-white/10 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#DCEBFA]/80">
                <span>28 States & 8 Union Territories</span>
                <span aria-hidden="true">·</span>
                <span>District-Level Privacy</span>
                <span aria-hidden="true">·</span>
                <span>Verified Two-Stage Receipt</span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[300px] sm:min-h-[380px] rounded-2xl overflow-hidden border border-white/15 bg-[#0E1F36] shadow-2xl">
                <img
                  src="/src/assets/images/hero_winter_blankets_1797571093014.jpg"
                  alt="Neatly folded warm winter blankets stacked at a community relief collection centre"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0E1F36]/90 via-[#0E1F36]/25 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="text-xs font-medium text-[#F59E0B]">
                      Confirmed Relief Delivered
                    </p>
                    <p className="text-lg sm:text-xl font-bold font-display text-white mt-0.5 tabular-nums">
                      {totalDeliveredToShelters.toLocaleString('en-IN')} blankets verified at shelters
                    </p>
                  </div>
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/15 hover:bg-white/25 backdrop-blur-xs text-xs font-semibold text-white border border-white/20 transition-colors whitespace-nowrap"
                  >
                    Explore Portals
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Overlapping Architectural Impact Scorecard */}
      <section id="impact" className="relative z-10 -mt-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto bg-white border border-slate-200/90 rounded-2xl shadow-[0_12px_36px_rgba(20,43,74,0.08)] grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
          <div className="p-6 sm:p-7">
            <p className="text-xs font-medium text-[#52647C]">Blankets Donated</p>
            <p className="mt-2 text-3xl sm:text-4xl font-extrabold text-[#142B4A] font-display tabular-nums tracking-tight">
              {totalBlanketsDonated.toLocaleString('en-IN')}
            </p>
            <p className="text-xs text-[#52647C] mt-1.5">
              Active across {state.donations.length} pledges
            </p>
          </div>
          <div className="p-6 sm:p-7">
            <p className="text-xs font-medium text-[#52647C]">Collection Centres</p>
            <p className="mt-2 text-3xl sm:text-4xl font-extrabold text-[#142B4A] font-display tabular-nums tracking-tight">
              {totalCentres}
            </p>
            <p className="text-xs text-[#52647C] mt-1.5">Verified regional hubs</p>
          </div>
          <div className="p-6 sm:p-7">
            <p className="text-xs font-medium text-[#52647C]">Shelters Supported</p>
            <p className="mt-2 text-3xl sm:text-4xl font-extrabold text-[#142B4A] font-display tabular-nums tracking-tight">
              {totalShelters}
            </p>
            <p className="text-xs text-[#52647C] mt-1.5">Homes & night refuges</p>
          </div>
          <div className="p-6 sm:p-7">
            <p className="text-xs font-medium text-[#52647C]">Active Volunteers</p>
            <p className="mt-2 text-3xl sm:text-4xl font-extrabold text-[#D97706] font-display tabular-nums tracking-tight">
              {totalVolunteers}
            </p>
            <p className="text-xs text-[#52647C] mt-1.5">Coordinated transport fleet</p>
          </div>
        </div>
      </section>

      {/* How It Works — Asymmetric Bento Grid */}
      <section id="how-it-works" className="py-16 lg:py-24 bg-[#F7F9FC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-between gap-6">
              <div>
                <p className="text-xs font-semibold text-[#D97706] mb-2">
                  End-to-End Relief Flow
                </p>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#142B4A] font-display tracking-tight">
                  How Blanket Run Works
                </h2>
                <p className="mt-3 text-sm sm:text-base text-[#52647C] leading-relaxed">
                  Every blanket passes through verified custody checkpoints—from donor pledge to
                  shelter confirmation—so stock numbers stay accurate.
                </p>
              </div>
              <div className="rounded-2xl overflow-hidden border border-slate-200 bg-white aspect-[4/3] shadow-sm">
                <img
                  src="/src/assets/images/volunteer_delivery_care_1797571093687.jpg"
                  alt="Relief volunteer loading bundled winter blankets into a delivery van at dawn"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {steps.map((step) => (
                <div
                  key={step.num}
                  className={`border rounded-2xl p-6 flex flex-col justify-between gap-4 transition-colors hover:border-[#142B4A]/30 ${step.surface}`}
                >
                  <span className="text-2xl font-extrabold text-[#D97706] font-display tabular-nums">
                    {step.num}
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-[#142B4A] font-display">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm text-[#52647C] leading-relaxed">{step.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Four Dedicated Role Portals */}
      <section id="roles" className="py-16 lg:py-24 bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-[#D97706] mb-2">Role-Specific Portals</p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#142B4A] font-display tracking-tight">
                Four Connected Workspace Portals
              </h2>
              <p className="mt-2.5 text-sm sm:text-base text-[#52647C]">
                Select any role below to open its dedicated dashboard and explore the live
                coordinated workflow.
              </p>
            </div>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#142B4A] hover:text-[#D97706] transition-colors whitespace-nowrap"
            >
              Register a custom organization
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {roles.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.roleKey}
                  className="bg-[#F7F9FC] border border-slate-200/90 rounded-2xl p-6 flex flex-col justify-between gap-6 hover:bg-white hover:border-[#142B4A]/35 hover:shadow-[0_10px_28px_rgba(20,43,74,0.08)] transition-all duration-200"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-5">
                      <div
                        className={`w-12 h-12 rounded-xl ${item.accentBg} text-[#142B4A] flex items-center justify-center`}
                      >
                        <Icon className="w-5 h-5" strokeWidth={1.9} />
                      </div>
                      <span className="text-xs font-mono-num text-[#52647C]">{item.metric}</span>
                    </div>
                    <h3 className="text-lg font-bold text-[#142B4A] font-display">{item.title}</h3>
                    <p className="mt-2 text-sm text-[#52647C] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                  <Link
                    to={`/login?role=${item.roleKey}`}
                    className="inline-flex items-center justify-between px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm font-semibold text-[#142B4A] hover:bg-[#142B4A] hover:text-white hover:border-[#142B4A] transition-colors"
                  >
                    <span>{item.cta}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Chain of Custody & Privacy */}
      <section id="workflow" className="py-16 lg:py-24 bg-[#F7F9FC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div>
                <p className="text-xs font-semibold text-[#D97706] mb-2">
                  Accountability & Privacy
                </p>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#142B4A] font-display tracking-tight">
                  Transparent Chain of Custody
                </h2>
                <p className="mt-3 text-sm sm:text-base text-[#52647C] leading-relaxed">
                  From pickup to final shelter confirmation, inventory updates strictly when
                  physical custody is verified by the receiving hub or shelter.
                </p>
              </div>

              <div className="space-y-3.5">
                <div className="bg-white border border-slate-200/90 rounded-2xl p-5 flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-[#DCEBFA] text-[#142B4A] flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#142B4A] font-display">
                      District-Level Donor Privacy
                    </h3>
                    <p className="text-xs text-[#52647C] mt-1 leading-relaxed">
                      Collection centres view donations by district and ID only — personal donor
                      names, emails, and phone numbers remain private.
                    </p>
                  </div>
                </div>
                <div className="bg-white border border-slate-200/90 rounded-2xl p-5 flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 text-[#D97706] flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#142B4A] font-display">
                      All 28 States & 8 Union Territories
                    </h3>
                    <p className="text-xs text-[#52647C] mt-1 leading-relaxed">
                      Complete Indian state and district directory so every district operates as its
                      own persistent coordination account.
                    </p>
                  </div>
                </div>
                <div className="bg-white border border-slate-200/90 rounded-2xl p-5 flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                    <PackageCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#142B4A] font-display">
                      Dual-Confirmation Receipt Model
                    </h3>
                    <p className="text-xs text-[#52647C] mt-1 leading-relaxed">
                      Volunteers mark delivery arrival, and receiving centres or shelters confirm
                      final receipt before stock balances settle.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-2xl overflow-hidden border border-slate-200 bg-white aspect-[4/3] shadow-sm">
                <img
                  src="/src/assets/images/shelter_warmth_community_1797571094155.jpg"
                  alt="Clean shelter beds with warm quilted blankets under soft amber lighting"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-16 bg-gradient-to-r from-[#0E1F36] to-[#142B4A] text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl sm:text-3xl font-extrabold font-display tracking-tight">
            Ready to Coordinate This Winter’s Blanket Drive?
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#DCEBFA]/90 max-w-2xl mx-auto">
            Sign in instantly by choosing your role and district, or register a new shelter,
            centre, donor, or volunteer profile.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/login"
              className="px-6 py-3 text-sm font-bold bg-[#F59E0B] text-[#142B4A] rounded-xl hover:bg-[#D97706] hover:text-white transition-colors"
            >
              Sign In to Portal
            </Link>
            <Link
              to="/register"
              className="px-6 py-3 text-sm font-semibold bg-white/10 text-white border border-white/20 rounded-xl hover:bg-white/20 transition-colors"
            >
              Register Organization
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
