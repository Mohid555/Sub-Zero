import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ClipboardCheck,
  Truck,
  ArrowDownToLine,
  ArrowUpFromLine,
  CheckCircle2,
  XCircle,
  ArrowRight
} from 'lucide-react';
import { VolunteerLayout } from './VolunteerLayout.jsx';
import { DashboardCard } from '../../components/common/DashboardCard.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';
import { BarChartCard, DonutChartCard } from '../../components/charts/WinterCharts.jsx';
import { useAppData } from '../../context/AppDataContext.jsx';
import { formatDateTime } from '../../utils/dateHelpers.js';

export function VolunteerDashboard() {
  const { state, currentUser } = useAppData();
  const volId = currentUser?.id;

  const availableDonorToCentre = useMemo(
    () =>
      state.deliveries.filter(
        (d) =>
          d.type === 'DONOR_TO_CENTRE' &&
          d.status === 'Available for Pickup' &&
          !d.volunteerId
      ),
    [state.deliveries]
  );

  const availableCentreToShelter = useMemo(
    () =>
      state.deliveries.filter(
        (d) =>
          d.type === 'CENTRE_TO_SHELTER' &&
          d.status === 'Available for Pickup' &&
          !d.volunteerId
      ),
    [state.deliveries]
  );

  const myDeliveries = useMemo(
    () => state.deliveries.filter((d) => d.volunteerId === volId),
    [state.deliveries, volId]
  );

  const myActive = myDeliveries.filter(
    (d) => !['Confirmed', 'Cancelled'].includes(d.status)
  );
  const myCompleted = myDeliveries.filter((d) => d.status === 'Confirmed');
  const myCancelled = myDeliveries.filter((d) => d.status === 'Cancelled');

  const workflowChartData = [
    {
      label: 'Donor → Centre (Open)',
      value: availableDonorToCentre.length,
      color: 'bg-[#F59E0B]'
    },
    {
      label: 'Centre → Shelter (Open)',
      value: availableCentreToShelter.length,
      color: 'bg-[#142B4A]'
    },
    {
      label: 'My Active Runs',
      value: myActive.length,
      color: 'bg-sky-600'
    },
    {
      label: 'My Completed',
      value: myCompleted.length,
      color: 'bg-emerald-600'
    }
  ];

  const blanketVolumeData = [
    {
      label: 'Donor → Centre',
      value: myDeliveries
        .filter((d) => d.type === 'DONOR_TO_CENTRE' && d.status !== 'Cancelled')
        .reduce((s, d) => s + d.quantity, 0),
      tone: 'navy'
    },
    {
      label: 'Centre → Shelter',
      value: myDeliveries
        .filter((d) => d.type === 'CENTRE_TO_SHELTER' && d.status !== 'Cancelled')
        .reduce((s, d) => s + d.quantity, 0),
      tone: 'amber'
    }
  ];

  return (
    <VolunteerLayout
      title="Volunteer Dashboard"
      subtitle={`Welcome, ${currentUser?.name} (${currentUser?.vehicleType || 'Relief Volunteer'})`}
    >
      <div className="space-y-6">
        <div className="bg-gradient-to-r from-[#0E1F36] to-[#142B4A] text-white rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4 shadow-sm">
          <div>
            <p className="text-xs font-medium text-[#F59E0B]">
              Volunteer Fleet Dispatch · {currentUser?.vehicleType || 'Relief Vehicle'}
            </p>
            <h2 className="text-lg sm:text-xl font-bold font-display mt-1">
              {availableDonorToCentre.length + availableCentreToShelter.length} open delivery runs ready to claim
            </h2>
            <p className="text-xs text-[#DCEBFA]/85 mt-1">
              Coordinate donor pickups and shelter dispatches through separated task queues.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/volunteer/donor-to-centre"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold bg-[#F59E0B] text-[#142B4A] hover:bg-[#D97706] hover:text-white rounded-xl transition-colors whitespace-nowrap"
            >
              Donor → Centre ({availableDonorToCentre.length})
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              to="/volunteer/centre-to-shelter"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold bg-white/10 text-white border border-white/20 hover:bg-white/20 rounded-xl transition-colors whitespace-nowrap"
            >
              Centre → Shelter ({availableCentreToShelter.length})
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <DashboardCard
            title="Available Tasks"
            value={availableDonorToCentre.length + availableCentreToShelter.length}
            subtitle="Open tasks ready to claim"
            icon={ClipboardCheck}
            tone="amber"
          />
          <DashboardCard
            title="Active Deliveries"
            value={myActive.length}
            subtitle="Currently assigned to you"
            icon={Truck}
            tone="navy"
          />
          <DashboardCard
            title="Donor to Centre"
            value={availableDonorToCentre.length}
            subtitle="Open donor pickups"
            icon={ArrowDownToLine}
            tone="navy"
            action={
              <Link to="/volunteer/donor-to-centre" className="text-xs font-semibold text-[#142B4A] hover:text-[#D97706]">
                Open
              </Link>
            }
          />
          <DashboardCard
            title="Centre to Shelter"
            value={availableCentreToShelter.length}
            subtitle="Open shelter dispatches"
            icon={ArrowUpFromLine}
            tone="amber"
            action={
              <Link to="/volunteer/centre-to-shelter" className="text-xs font-semibold text-[#142B4A] hover:text-[#D97706]">
                Open
              </Link>
            }
          />
          <DashboardCard
            title="Completed Deliveries"
            value={myCompleted.length}
            subtitle="Confirmed by receivers"
            icon={CheckCircle2}
            tone="emerald"
          />
          <DashboardCard
            title="Cancelled Deliveries"
            value={myCancelled.length}
            subtitle="Historical cancellations"
            icon={XCircle}
            tone="rose"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <BarChartCard
            title="Task Queue & Fleet Breakdown"
            subtitle="Live counts across both volunteer workflows"
            items={workflowChartData}
            valueSuffix=" tasks"
          />
          <DonutChartCard
            title="Blankets Transported by Workflow"
            subtitle="Assigned blanket volume across both workflows"
            items={blanketVolumeData}
            centerLabel="Blankets"
            valueSuffix=" bkts"
          />
        </div>

        <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-[0_1px_2px_rgba(20,43,74,0.04)]">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#142B4A] font-display">
                My Recent Activity
              </h3>
              <p className="text-xs text-[#52647C]">Latest tasks assigned to you</p>
            </div>
            <Link
              to="/volunteer/active-deliveries"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#142B4A] hover:text-[#D97706]"
            >
              Manage active runs
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {myDeliveries.length === 0 ? (
              <p className="p-6 text-center text-xs text-[#52647C]">
                No tasks claimed yet. Visit Donor to Collection Centre or Collection Centre to Shelter to claim a run.
              </p>
            ) : (
              myDeliveries.slice(0, 5).map((d) => (
                <div
                  key={d.id}
                  className="px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 text-sm hover:bg-[#F0F6FD]/40 transition-colors"
                >
                  <div>
                    <p className="font-semibold text-[#142B4A]">
                      <span className="font-mono-num">{d.id}</span> ·{' '}
                      {d.type === 'DONOR_TO_CENTRE'
                        ? `${d.sourceLabel} → ${d.centreName}`
                        : `${d.centreName} → ${d.shelterName}`}
                    </p>
                    <p className="text-xs text-[#52647C] mt-0.5 font-mono-num">
                      {d.quantity} blankets · Volunteer: {d.volunteerName || currentUser?.name} · Updated{' '}
                      {formatDateTime(d.updatedAt)}
                    </p>
                  </div>
                  <StatusBadge status={d.status} />
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </VolunteerLayout>
  );
}
