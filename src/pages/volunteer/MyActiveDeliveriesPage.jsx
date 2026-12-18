import { useState, useMemo } from 'react';
import { ArrowRightCircle } from 'lucide-react';
import { VolunteerLayout } from './VolunteerLayout.jsx';
import { DataTable } from '../../components/tables/DataTable.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';
import { ConfirmationDialog } from '../../components/modals/ConfirmationDialog.jsx';
import { useAppData } from '../../context/AppDataContext.jsx';
import { VOLUNTEER_NEXT_STATUS, VOLUNTEER_ACTION_LABELS } from '../../utils/statusHelpers.js';

export function MyActiveDeliveriesPage() {
  const { state, currentUser, advanceDelivery } = useAppData();
  const volId = currentUser?.id;

  const [confirmAction, setConfirmAction] = useState(null);

  const activeRows = useMemo(() => {
    return state.deliveries
      .filter(
        (d) =>
          d.volunteerId === volId &&
          !['Confirmed', 'Cancelled'].includes(d.status)
      )
      .map((d) => ({
        ...d,
        volunteerDisplay: d.volunteerName || currentUser?.name || '—',
        workflowLabel:
          d.type === 'DONOR_TO_CENTRE' ? 'Donor → Centre' : 'Centre → Shelter',
        routeSummary:
          d.type === 'DONOR_TO_CENTRE'
            ? `${d.donorDistrict} District → ${d.centreName}`
            : `${d.centreName} → ${d.shelterName}`
      }));
  }, [state.deliveries, volId, currentUser?.name]);

  const columns = [
    {
      key: 'id',
      label: 'Delivery ID',
      sortable: true,
      nowrap: true,
      render: (r) => <span className="font-mono-num font-semibold">{r.id}</span>
    },
    { key: 'workflowLabel', label: 'Workflow', sortable: true, nowrap: true },
    {
      key: 'routeSummary',
      label: 'Route',
      render: (r) => (
        <span className="max-w-[170px] block truncate" title={r.routeSummary}>
          {r.routeSummary}
        </span>
      )
    },
    {
      key: 'volunteerDisplay',
      label: 'Volunteer',
      sortable: true,
      render: (r) => (
        <span className="font-medium text-[#142B4A] max-w-[115px] block truncate" title={r.volunteerDisplay}>
          {r.volunteerDisplay}
        </span>
      )
    },
    {
      key: 'pickupAddress',
      label: 'Pickup Address',
      render: (r) => (
        <span className="text-xs text-[#52647C] max-w-[130px] block truncate" title={r.pickupAddress}>
          {r.pickupAddress}
        </span>
      )
    },
    {
      key: 'destinationAddress',
      label: 'Drop Address',
      render: (r) => (
        <span className="text-xs text-[#52647C] max-w-[130px] block truncate" title={r.destinationAddress}>
          {r.destinationAddress}
        </span>
      )
    },
    {
      key: 'quantity',
      label: 'Qty',
      sortable: true,
      align: 'right',
      render: (r) => <span className="font-mono-num font-semibold">{r.quantity}</span>
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (r) => <StatusBadge status={r.status} />
    },
    {
      key: 'action',
      label: 'Action',
      render: (r) => {
        const nextStatus = VOLUNTEER_NEXT_STATUS[r.status];
        const actionLabel = VOLUNTEER_ACTION_LABELS[r.status];
        if (!nextStatus) {
          return (
            <span className="text-xs text-[#52647C]">Awaiting receiver</span>
          );
        }
        return (
          <button
            type="button"
            onClick={() => setConfirmAction({ row: r, nextStatus, actionLabel })}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold bg-[#142B4A] text-white rounded-lg hover:bg-[#0E1F36] whitespace-nowrap"
          >
            <ArrowRightCircle className="w-3.5 h-3.5" />
            {actionLabel}
          </button>
        );
      }
    }
  ];

  return (
    <VolunteerLayout
      title="My Active Deliveries"
      subtitle="Advance delivery milestones for tasks assigned to you"
    >
      <DataTable
        data={activeRows}
        columns={columns}
        searchPlaceholder="Search active tasks by ID, route, or volunteer..."
        searchFields={['id', 'workflowLabel', 'routeSummary', 'volunteerDisplay', 'status']}
        statusOptions={[
          'Claimed',
          'Picked Up',
          'In Transit',
          'Awaiting Receiver Confirmation'
        ]}
        emptyTitle="No active deliveries assigned"
        emptyDescription="Claim a task from Donor to Collection Centre or Collection Centre to Shelter to begin."
      />

      <ConfirmationDialog
        isOpen={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        onConfirm={() =>
          confirmAction &&
          advanceDelivery({
            deliveryId: confirmAction.row.id,
            nextStatus: confirmAction.nextStatus
          })
        }
        title={confirmAction?.actionLabel || 'Update Status'}
        message={
          confirmAction
            ? `Advance delivery ${confirmAction.row.id} (${confirmAction.row.routeSummary}) to "${confirmAction.nextStatus}"?`
            : ''
        }
        confirmLabel="Confirm Status Update"
      />
    </VolunteerLayout>
  );
}
