import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Warehouse,
  Boxes,
  BookmarkCheck,
  Send,
  Inbox,
  ClipboardList,
  Truck,
  CheckCircle2,
  ArrowRight
} from 'lucide-react';
import { CentreLayout } from './CentreLayout.jsx';
import { DashboardCard } from '../../components/common/DashboardCard.jsx';
import { BarChartCard, ColumnChartCard, DonutChartCard } from '../../components/charts/WinterCharts.jsx';
import { useAppData } from '../../context/AppDataContext.jsx';
import { getCentreInventorySummary } from '../../services/inventoryService.js';

export function CentreDashboard() {
  const { state, currentUser } = useAppData();
  const centreId = currentUser?.centreId || currentUser?.id;

  const invSummary = useMemo(
    () => getCentreInventorySummary(state.inventory, centreId),
    [state.inventory, centreId]
  );

  const centreDonations = useMemo(
    () => state.donations.filter((d) => d.centreId === centreId),
    [state.donations, centreId]
  );

  const centreRequests = useMemo(
    () => state.requests.filter((r) => r.centreId === centreId),
    [state.requests, centreId]
  );

  const centreDeliveries = useMemo(
    () =>
      state.deliveries.filter(
        (d) => d.type === 'CENTRE_TO_SHELTER' && d.centreId === centreId
      ),
    [state.deliveries, centreId]
  );

  const incomingCount = centreDonations.filter(
    (d) => !['Confirmed', 'Cancelled'].includes(d.status)
  ).length;

  const pendingReqCount = centreRequests.filter((r) =>
    ['Pending', 'Approved', 'Partially Approved'].includes(r.status)
  ).length;

  const activeDeliveriesCount = centreDeliveries.filter(
    (d) => !['Confirmed', 'Cancelled'].includes(d.status)
  ).length;

  const completedDeliveriesCount = centreDeliveries.filter(
    (d) => d.status === 'Confirmed'
  ).length;

  const inventoryChartData = [
    { label: 'Available Stock', value: invSummary.available, tone: 'emerald' },
    { label: 'Reserved', value: invSummary.reserved, tone: 'amber' },
    { label: 'Dispatched', value: invSummary.dispatched, tone: 'sky' }
  ];

  const monthlyDonationsData = useMemo(() => {
    const groups = { 'Dec 01–07': 0, 'Dec 08–14': 0, 'Dec 15+': 0 };
    for (const d of centreDonations) {
      if (d.status === 'Cancelled') continue;
      const day = Number((d.preferredDate || '').slice(8, 10)) || 15;
      if (day <= 7) groups['Dec 01–07'] += d.quantity;
      else if (day <= 14) groups['Dec 08–14'] += d.quantity;
      else groups['Dec 15+'] += d.quantity;
    }
    return Object.entries(groups).map(([label, value]) => ({
      label,
      value,
      color: 'bg-[#142B4A]'
    }));
  }, [centreDonations]);

  const requestStatsData = useMemo(() => {
    const counts = {
      Pending: 0,
      'Approved / Allocated': 0,
      'In Transit / Delivered': 0,
      Confirmed: 0,
      Rejected: 0
    };
    for (const r of centreRequests) {
      if (r.status === 'Pending') counts.Pending += 1;
      else if (['Approved', 'Partially Approved', 'Allocated'].includes(r.status)) {
        counts['Approved / Allocated'] += 1;
      } else if (['In Progress', 'Delivered'].includes(r.status)) {
        counts['In Transit / Delivered'] += 1;
      } else if (r.status === 'Confirmed') counts.Confirmed += 1;
      else if (r.status === 'Rejected') counts.Rejected += 1;
    }
    return Object.entries(counts).map(([label, value]) => ({
      label,
      value,
      color: label === 'Rejected' ? 'bg-rose-500' : 'bg-[#F59E0B]'
    }));
  }, [centreRequests]);

  return (
    <CentreLayout
      title="Collection Centre Dashboard"
      subtitle={`${currentUser?.name} · ${currentUser?.district} District`}
    >
      <div className="space-y-6">
        <div className="bg-gradient-to-r from-[#0E1F36] to-[#142B4A] text-white rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4 shadow-sm">
          <div>
            <p className="text-xs font-medium text-[#F59E0B]">
              {currentUser?.district} District Hub Operations
            </p>
            <h2 className="text-lg sm:text-xl font-bold font-display mt-1">
              {invSummary.available} blankets available for shelter allocation
            </h2>
            <p className="text-xs text-[#DCEBFA]/85 mt-1">
              {incomingCount} incoming district donations and {pendingReqCount} shelter requests awaiting review.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/centre/incoming-donations"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold bg-[#F59E0B] text-[#142B4A] hover:bg-[#D97706] hover:text-white rounded-xl transition-colors whitespace-nowrap"
            >
              Review Incoming
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              to="/centre/shelter-requests"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold bg-white/10 text-white border border-white/20 hover:bg-white/20 rounded-xl transition-colors whitespace-nowrap"
            >
              Shelter Requests
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <DashboardCard
            title="Total Blankets Received"
            value={invSummary.totalReceived}
            subtitle="Confirmed incoming stock"
            icon={Warehouse}
            tone="navy"
          />
          <DashboardCard
            title="Available Stock"
            value={invSummary.available}
            subtitle="Ready for allocation"
            icon={Boxes}
            tone="emerald"
          />
          <DashboardCard
            title="Reserved Blankets"
            value={invSummary.reserved}
            subtitle="Allocated to shelter runs"
            icon={BookmarkCheck}
            tone="amber"
          />
          <DashboardCard
            title="Dispatched Blankets"
            value={invSummary.dispatched}
            subtitle="Confirmed at shelters"
            icon={Send}
            tone="slate"
          />
          <DashboardCard
            title="Incoming Donations"
            value={incomingCount}
            subtitle="Awaiting arrival or receipt"
            icon={Inbox}
            tone="amber"
          />
          <DashboardCard
            title="Pending Shelter Requests"
            value={pendingReqCount}
            subtitle="Needs review or allocation"
            icon={ClipboardList}
            tone="navy"
          />
          <DashboardCard
            title="Active Deliveries"
            value={activeDeliveriesCount}
            subtitle="Outgoing centre-to-shelter"
            icon={Truck}
            tone="navy"
          />
          <DashboardCard
            title="Completed Deliveries"
            value={completedDeliveriesCount}
            subtitle="Verified by shelters"
            icon={CheckCircle2}
            tone="emerald"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <ColumnChartCard
            title="Winter Donation Intake"
            subtitle="Blankets pledged across December waves"
            items={monthlyDonationsData}
          />
          <DonutChartCard
            title="Inventory Allocation"
            subtitle="Available = Received − Reserved − Dispatched"
            items={inventoryChartData}
            centerLabel="Received"
            valueSuffix=" bkts"
            layout="stack"
          />
          <BarChartCard
            title="Shelter Request Statistics"
            subtitle="Requests routed to this centre"
            items={requestStatsData}
            valueSuffix=" reqs"
          />
        </div>
      </div>
    </CentreLayout>
  );
}
