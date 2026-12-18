import { useState, useMemo } from 'react';
import { Eye, Hand, ArrowRightCircle } from 'lucide-react';
import { VolunteerLayout } from './VolunteerLayout.jsx';
import { DataTable } from '../../components/tables/DataTable.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';
import { Modal } from '../../components/modals/Modal.jsx';
import { ConfirmationDialog } from '../../components/modals/ConfirmationDialog.jsx';
import { useAppData } from '../../context/AppDataContext.jsx';
import { formatDate } from '../../utils/dateHelpers.js';
import { VOLUNTEER_NEXT_STATUS, VOLUNTEER_ACTION_LABELS } from '../../utils/statusHelpers.js';

export function DonorToCentrePage() {
  const { state, currentUser, claimTask, advanceDelivery } = useAppData();
  const volId = currentUser?.id;

  const [detailRow, setDetailRow] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);

  // Show open unclaimed DONOR_TO_CENTRE tasks + tasks claimed by THIS volunteer (never other volunteers' active tasks)
  const tasks = useMemo(() => {
    return state.deliveries
      .filter((d) => {
        if (d.type !== 'DONOR_TO_CENTRE') return false;
        if (d.status === 'Available for Pickup' && !d.volunteerId) return true;
        return d.volunteerId === volId && !['Confirmed', 'Cancelled'].includes(d.status);
      })
      .map((d) => ({
        ...d,
        // Mask exact street address on unclaimed listings
        visiblePickupLocation:
          d.volunteerId === volId ? d.pickupAddress : `${d.donorDistrict} District (Area revealed after claim)`
      }));
  }, [state.deliveries, volId]);

  const columns = [
    {
      key: 'donationId',
      label: 'Donation ID',
      sortable: true,
      nowrap: true,
      render: (r) => <span className="font-mono-num font-semibold">{r.donationId || r.id}</span>
    },
    {
      key: 'donorDistrict',
      label: 'District',
      sortable: true,
      render: (r) => (
        <span className="max-w-[95px] block truncate" title={r.donorDistrict}>
          {r.donorDistrict}
        </span>
      )
    },
    {
      key: 'donorState',
      label: 'State',
      sortable: true,
      render: (r) => (
        <span className="max-w-[90px] block truncate" title={r.donorState}>
          {r.donorState}
        </span>
      )
    },
    {
      key: 'visiblePickupLocation',
      label: 'Pickup Location',
      render: (r) => (
        <span className="text-xs text-[#52647C] max-w-[105px] block truncate" title={r.visiblePickupLocation}>
          {r.visiblePickupLocation}
        </span>
      )
    },
    {
      key: 'centreName',
      label: 'Destination Centre',
      sortable: true,
      render: (r) => (
        <span className="max-w-[120px] block truncate" title={r.centreName}>
          {r.centreName}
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
      key: 'preferredDate',
      label: 'Date',
      sortable: true,
      nowrap: true,
      render: (r) => <span className="font-mono-num text-xs">{formatDate(r.preferredDate)}</span>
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
        const isClaimable = r.status === 'Available for Pickup' && !r.volunteerId;
        const isMineToAdvance = r.volunteerId === volId && Boolean(nextStatus);

        return (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setDetailRow(r)}
              className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium bg-[#F0F6FD] text-[#142B4A] rounded-lg hover:bg-[#DCEBFA] whitespace-nowrap"
            >
              <Eye className="w-3.5 h-3.5" />
              View
            </button>
            {isClaimable && (
              <button
                type="button"
                onClick={() => setConfirmAction({ type: 'claim', row: r })}
                className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold bg-[#F59E0B] text-[#142B4A] rounded-lg hover:bg-[#D97706] hover:text-white whitespace-nowrap"
              >
                <Hand className="w-3.5 h-3.5" />
                Claim Task
              </button>
            )}
            {isMineToAdvance && (
              <button
                type="button"
                onClick={() =>
                  setConfirmAction({ type: 'advance', row: r, nextStatus, actionLabel })
                }
                className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold bg-[#142B4A] text-white rounded-lg hover:bg-[#0E1F36] whitespace-nowrap"
              >
                <ArrowRightCircle className="w-3.5 h-3.5" />
                {actionLabel}
              </button>
            )}
          </div>
        );
      }
    }
  ];

  const handleConfirmAction = () => {
    if (!confirmAction) return;
    if (confirmAction.type === 'claim') {
      claimTask(confirmAction.row.id);
    } else {
      advanceDelivery({
        deliveryId: confirmAction.row.id,
        nextStatus: confirmAction.nextStatus
      });
    }
  };

  return (
    <VolunteerLayout
      title="Donor to Collection Centre"
      subtitle="Claim open donor pickup tasks and deliver blankets to collection centres"
    >
      <DataTable
        data={tasks}
        columns={columns}
        searchPlaceholder="Search by Donation ID, district, or collection centre..."
        searchFields={['donationId', 'id', 'donorDistrict', 'donorState', 'centreName', 'status']}
        statusOptions={[
          'Available for Pickup',
          'Claimed',
          'Picked Up',
          'In Transit',
          'Awaiting Receiver Confirmation'
        ]}
        dateField="preferredDate"
        emptyTitle="No open Donor → Centre pickups"
        emptyDescription="New donor pickup requests will appear here as soon as donors submit them."
      />

      <Modal
        isOpen={Boolean(detailRow)}
        onClose={() => setDetailRow(null)}
        title={detailRow ? `Pickup ${detailRow.donationId || detailRow.id}` : ''}
        subtitle={detailRow ? `${detailRow.donorDistrict} District → ${detailRow.centreName}` : ''}
      >
        {detailRow && (
          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-3 p-4 rounded-xl bg-[#F7F9FC] border border-slate-200">
              <div>
                <p className="text-[#52647C]">Delivery Task ID</p>
                <p className="font-mono-num font-semibold text-[#142B4A] mt-0.5">{detailRow.id}</p>
              </div>
              <div>
                <p className="text-[#52647C]">Blankets</p>
                <p className="font-mono-num font-semibold text-[#142B4A] mt-0.5">
                  {detailRow.quantity} blankets
                </p>
              </div>
              <div className="col-span-2">
                <p className="text-[#52647C]">Pickup Location</p>
                <p className="font-medium text-[#142B4A] mt-0.5">
                  {detailRow.visiblePickupLocation}
                </p>
              </div>
              <div className="col-span-2">
                <p className="text-[#52647C]">Assigned Volunteer</p>
                <p className="font-medium text-[#142B4A] mt-0.5">
                  {detailRow.volunteerName || 'Available to claim'}
                </p>
              </div>
              <div className="col-span-2">
                <p className="text-[#52647C]">Destination Centre Address</p>
                <p className="font-medium text-[#142B4A] mt-0.5">
                  {detailRow.centreName} — {detailRow.destinationAddress}
                </p>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmationDialog
        isOpen={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        onConfirm={handleConfirmAction}
        title={
          confirmAction?.type === 'claim'
            ? 'Claim Pickup Task'
            : confirmAction?.actionLabel || 'Update Delivery Status'
        }
        message={
          confirmAction?.type === 'claim'
            ? `Claim pickup task ${confirmAction.row.donationId || confirmAction.row.id} (${confirmAction.row.quantity} blankets) from ${confirmAction.row.donorDistrict} District? Once claimed, other volunteers cannot claim it.`
            : confirmAction
            ? `Update ${confirmAction.row.donationId || confirmAction.row.id} status to "${confirmAction.nextStatus}"?`
            : ''
        }
        confirmLabel={confirmAction?.type === 'claim' ? 'Claim Task' : 'Confirm Update'}
      />
    </VolunteerLayout>
  );
}
