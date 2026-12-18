import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { HeartHandshake, Clock, CheckCircle2, Truck, PlusCircle, ArrowRight } from 'lucide-react';
import { DonorLayout } from './DonorLayout.jsx';
import { DashboardCard } from '../../components/common/DashboardCard.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';
import { BarChartCard, DonutChartCard } from '../../components/charts/WinterCharts.jsx';
import { useAppData } from '../../context/AppDataContext.jsx';
import { formatDate } from '../../utils/dateHelpers.js';

export function DonorDashboard() {
  const { state, currentUser } = useAppData();

  const myDonations = useMemo(
    () => state.donations.filter((d) => d.donorId === currentUser?.id),
    [state.donations, currentUser?.id]
  );

  const totalBlankets = myDonations
    .filter((d) => d.status !== 'Cancelled')
    .reduce((sum, d) => sum + (d.quantity || 0), 0);

  const pendingDonations = myDonations.filter((d) =>
    ['Pending', 'Available for Pickup'].includes(d.status)
  ).length;

  const completedDonations = myDonations.filter((d) => d.status === 'Confirmed').length;

  const activePickups = myDonations.filter((d) =>
    ['Claimed', 'Picked Up', 'In Transit', 'Awaiting Receiver Confirmation'].includes(d.status)
  ).length;

  const statusBreakdown = useMemo(() => {
    const counts = {
      Confirmed: 0,
      'In Progress': 0,
      Pending: 0,
      Cancelled: 0
    };
    for (const d of myDonations) {
      if (d.status === 'Confirmed') counts.Confirmed += d.quantity;
      else if (d.status === 'Cancelled') counts.Cancelled += d.quantity;
      else if (['Claimed', 'Picked Up', 'In Transit', 'Awaiting Receiver Confirmation'].includes(d.status)) {
        counts['In Progress'] += d.quantity;
      } else {
        counts.Pending += d.quantity;
      }
    }
    return [
      { label: 'Confirmed Blankets', value: counts.Confirmed, color: 'bg-emerald-600' },
      { label: 'Active Pickups', value: counts['In Progress'], color: 'bg-sky-600' },
      { label: 'Awaiting Pickup / Drop-off', value: counts.Pending, color: 'bg-[#F59E0B]' },
      { label: 'Cancelled', value: counts.Cancelled, color: 'bg-rose-500' }
    ];
  }, [myDonations]);

  const methodDistribution = useMemo(() => {
    let pickupQty = 0;
    let dropoffQty = 0;
    for (const d of myDonations) {
      if (d.status === 'Cancelled') continue;
      if (d.deliveryMethod === 'Self Drop-off') dropoffQty += d.quantity;
      else pickupQty += d.quantity;
    }
    return [
      { label: 'Volunteer Pickup', value: pickupQty, tone: 'navy' },
      { label: 'Self Drop-off', value: dropoffQty, tone: 'amber' }
    ];
  }, [myDonations]);

  return (
    <DonorLayout
      title="Donor Dashboard"
      subtitle={`Welcome back, ${currentUser?.name} (${currentUser?.district} District)`}
    >
      <div className="space-y-6">
        <div className="bg-gradient-to-r from-[#0E1F36] to-[#142B4A] text-white rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4 shadow-sm">
          <div>
            <p className="text-xs font-medium text-[#F59E0B]">
              {currentUser?.district} District Donor Portal
            </p>
            <h2 className="text-lg sm:text-xl font-bold font-display mt-1">
              Ready to contribute warm blankets this winter?
            </h2>
            <p className="text-xs text-[#DCEBFA]/85 mt-1">
              Schedule a volunteer pickup or drop off blankets directly at your district collection centre.
            </p>
          </div>
          <Link
            to="/donor/new-donation"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold bg-[#F59E0B] text-[#142B4A] hover:bg-[#D97706] hover:text-white rounded-xl transition-colors whitespace-nowrap"
          >
            <PlusCircle className="w-4 h-4" />
            New Blanket Donation
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <DashboardCard
            title="Total Blankets Donated"
            value={totalBlankets}
            subtitle={`${myDonations.length} total pledges`}
            icon={HeartHandshake}
            tone="navy"
          />
          <DashboardCard
            title="Pending Donations"
            value={pendingDonations}
            subtitle="Awaiting drop-off or claim"
            icon={Clock}
            tone="amber"
          />
          <DashboardCard
            title="Active Pickups"
            value={activePickups}
            subtitle="In volunteer custody"
            icon={Truck}
            tone="navy"
          />
          <DashboardCard
            title="Completed Donations"
            value={completedDonations}
            subtitle="Confirmed by centre"
            icon={CheckCircle2}
            tone="emerald"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <BarChartCard
            title="Donation Status Breakdown"
            subtitle="Blanket quantities grouped by verification stage"
            items={statusBreakdown}
            valueSuffix=" blankets"
          />
          <DonutChartCard
            title="Delivery Method Split"
            subtitle="Volunteer pickup vs direct centre drop-off"
            items={methodDistribution}
            centerLabel="Blankets"
            valueSuffix=" bkts"
          />
        </div>

        <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-[0_1px_2px_rgba(20,43,74,0.04)]">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#142B4A] font-display">
                Recent Donation History
              </h3>
              <p className="text-xs text-[#52647C]">Latest pledges from your account</p>
            </div>
            <Link
              to="/donor/my-donations"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#142B4A] hover:text-[#D97706] transition-colors"
            >
              View all
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F7F9FC] border-b border-slate-200 text-xs font-semibold text-[#52647C]">
                  <th className="px-5 py-3">Donation ID</th>
                  <th className="px-4 py-3">Collection Centre</th>
                  <th className="px-4 py-3 text-right">Qty</th>
                  <th className="px-4 py-3">Method</th>
                  <th className="px-4 py-3">Volunteer</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {myDonations.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-8 text-center text-xs text-[#52647C]">
                      No donations yet. Click "New Blanket Donation" to get started.
                    </td>
                  </tr>
                ) : (
                  myDonations.slice(0, 5).map((d) => (
                    <tr key={d.id} className="hover:bg-[#F0F6FD]/50 transition-colors">
                      <td className="px-5 py-3 font-mono-num font-semibold text-[#142B4A]">
                        {d.id}
                      </td>
                      <td className="px-4 py-3">{d.centreName}</td>
                      <td className="px-4 py-3 text-right font-mono-num">{d.quantity}</td>
                      <td className="px-4 py-3 text-xs text-[#52647C]">{d.deliveryMethod}</td>
                      <td className="px-4 py-3 text-xs text-[#142B4A] font-medium">
                        {d.volunteerName ||
                          (d.deliveryMethod === 'Self Drop-off' ? (
                            <span className="text-[#52647C] font-normal">Self Drop-off</span>
                          ) : (
                            <span className="text-[#52647C] font-normal">Pending Claim</span>
                          ))}
                      </td>
                      <td className="px-4 py-3 font-mono-num text-xs text-[#52647C]">
                        {formatDate(d.preferredDate)}
                      </td>
                      <td className="px-5 py-3">
                        <StatusBadge status={d.status} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DonorLayout>
  );
}
