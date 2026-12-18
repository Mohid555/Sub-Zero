import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ClipboardList,
  CheckSquare,
  PackageCheck,
  Clock,
  Truck,
  CheckCircle2,
  PlusCircle,
  ArrowRight
} from 'lucide-react';
import { ShelterLayout } from './ShelterLayout.jsx';
import { DashboardCard } from '../../components/common/DashboardCard.jsx';
import { BarChartCard, DonutChartCard } from '../../components/charts/WinterCharts.jsx';
import { useAppData } from '../../context/AppDataContext.jsx';

export function ShelterDashboard() {
  const { state, currentUser } = useAppData();
  const shelterId = currentUser?.shelterId || currentUser?.id;

  const myRequests = useMemo(
    () => state.requests.filter((r) => r.shelterId === shelterId),
    [state.requests, shelterId]
  );

  const myDeliveries = useMemo(
    () =>
      state.deliveries.filter(
        (d) => d.type === 'CENTRE_TO_SHELTER' && d.shelterId === shelterId
      ),
    [state.deliveries, shelterId]
  );

  const totalRequested = myRequests.reduce((s, r) => s + (r.requestedQuantity || 0), 0);
  const totalApproved = myRequests.reduce((s, r) => s + (r.approvedQuantity || 0), 0);
  const totalDelivered = myRequests.reduce((s, r) => s + (r.fulfilledQuantity || 0), 0);
  const pendingCount = myRequests.filter((r) => r.status === 'Pending').length;
  const activeDeliveries = myDeliveries.filter(
    (d) => !['Confirmed', 'Cancelled'].includes(d.status)
  ).length;
  const completedRequests = myRequests.filter((r) => r.status === 'Confirmed').length;
  const awaitingConfirmation = myDeliveries.filter(
    (d) => d.status === 'Awaiting Receiver Confirmation'
  ).length;

  const requestBreakdown = [
    { label: 'Requested Blankets', value: totalRequested, color: 'bg-[#142B4A]' },
    { label: 'Approved Quantity', value: totalApproved, color: 'bg-[#F59E0B]' },
    { label: 'Confirmed Delivered', value: totalDelivered, color: 'bg-emerald-600' }
  ];

  const priorityData = useMemo(() => {
    const map = { Normal: 0, High: 0, Urgent: 0 };
    for (const r of myRequests) {
      map[r.priority || 'Normal'] = (map[r.priority || 'Normal'] || 0) + 1;
    }
    return [
      { label: 'Urgent', value: map.Urgent, tone: 'rose' },
      { label: 'High', value: map.High, tone: 'amber' },
      { label: 'Normal', value: map.Normal, tone: 'navy' }
    ];
  }, [myRequests]);

  return (
    <ShelterLayout
      title="Shelter Dashboard"
      subtitle={`${currentUser?.name} · ${currentUser?.district} District`}
    >
      <div className="space-y-6">
        {awaitingConfirmation > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-medium text-amber-900">
              {awaitingConfirmation} blanket delivery{awaitingConfirmation === 1 ? ' has' : 'ies have'} arrived and {awaitingConfirmation === 1 ? 'is' : 'are'} awaiting your receipt confirmation.
            </p>
            <Link
              to="/shelter/track-deliveries"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#142B4A] text-white rounded-xl hover:bg-[#0E1F36] transition-colors"
            >
              Confirm Delivery Receipt
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        <div className="bg-gradient-to-r from-[#0E1F36] to-[#142B4A] text-white rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4 shadow-sm">
          <div>
            <p className="text-xs font-medium text-[#F59E0B]">
              {currentUser?.district} District Shelter Portal
            </p>
            <h2 className="text-lg sm:text-xl font-bold font-display mt-1">
              Need winter blankets for your shelter residents?
            </h2>
            <p className="text-xs text-[#DCEBFA]/85 mt-1">
              Submit a priority blanket request with a locked delivery address snapshot.
            </p>
          </div>
          <Link
            to="/shelter/request"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold bg-[#F59E0B] text-[#142B4A] hover:bg-[#D97706] hover:text-white rounded-xl transition-colors whitespace-nowrap"
          >
            <PlusCircle className="w-4 h-4" />
            Request Blankets
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <DashboardCard
            title="Total Blankets Requested"
            value={totalRequested}
            subtitle={`${myRequests.length} total requests`}
            icon={ClipboardList}
            tone="navy"
          />
          <DashboardCard
            title="Approved Quantity"
            value={totalApproved}
            subtitle="Approved across hubs"
            icon={CheckSquare}
            tone="amber"
          />
          <DashboardCard
            title="Total Delivered"
            value={totalDelivered}
            subtitle="Confirmed at shelter"
            icon={PackageCheck}
            tone="emerald"
          />
          <DashboardCard
            title="Pending Requests"
            value={pendingCount}
            subtitle="Awaiting centre review"
            icon={Clock}
            tone="slate"
          />
          <DashboardCard
            title="Active Deliveries"
            value={activeDeliveries}
            subtitle="En route or awaiting confirmation"
            icon={Truck}
            tone="navy"
          />
          <DashboardCard
            title="Completed Requests"
            value={completedRequests}
            subtitle="Fully received"
            icon={CheckCircle2}
            tone="emerald"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <BarChartCard
            title="Request Fulfillment Overview"
            subtitle="Requested vs approved vs delivered blankets"
            items={requestBreakdown}
            valueSuffix=" blankets"
          />
          <DonutChartCard
            title="Requests by Priority"
            subtitle="Distribution across Urgent, High, and Normal"
            items={priorityData}
            centerLabel="Requests"
            valueSuffix=" reqs"
          />
        </div>
      </div>
    </ShelterLayout>
  );
}
