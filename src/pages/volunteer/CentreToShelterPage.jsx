import { useState, useMemo } from 'react';
import { Eye, Hand, ArrowRightCircle } from 'lucide-react';
import { VolunteerLayout } from './VolunteerLayout.jsx';
import { DataTable } from '../../components/tables/DataTable.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';
import { Modal } from '../../components/modals/Modal.jsx';
import { ConfirmationDialog } from '../../components/modals/ConfirmationDialog.jsx';
import { useAppData } from '../../context/AppDataContext.jsx';
import { VOLUNTEER_NEXT_STATUS, VOLUNTEER_ACTION_LABELS } from '../../utils/statusHelpers.js';

export function CentreToShelterPage() {
  const { state, currentUser, claimTask, advanceDelivery } = useAppData();
  const volId = currentUser?.id;

  const [detailRow, setDetailRow] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);

  const tasks = useMemo(() => {
    return state.deliveries.filter((d) => {
      if (d.type !== 'CENTRE_TO_SHELTER') return false;
      if (d.status === 'Available for Pickup' && !d.volunteerId) return true;
      return d.volunteerId === volId && !['Confirmed', 'Cancelled'].includes(d.status);
    });
  }, [state.deliveries, volId]);

  const columns = [
    {
      key: 'id',
      label: 'Delivery ID',
      sortable: true,
      nowrap: true,
      render: (r) => <span className="font-mono-num font-semibold">{r.id}</span>
    },
    {
      key: 'centreName',
      label: 'Collection Centre',
      sortable: true,
      render: (r) => (
        <span className="max-w-[115px] block truncate" title={r.centreName}>
          {r.centreName}
        </span>
      )
    },
    {
      key: 'centreDistrict',
      label: 'From',
      sortable: true,
      render: (r) => (
        <span className="max-w-[85px] block truncate" title={r.centreDistrict}>
          {r.centreDistrict}
        </span>
      )
    },
    {
      key: 'shelterName',
      label: 'Shelter Name',
      sortable: true,
      render: (r) => (
        <span className="max-w-[115px] block truncate" title={r.shelterName}>
          {r.shelterName}
        </span>
      )
    },
    {
      key: 'shelterDistrict',
      label: 'To',
      sortable: true,
      render: (r) => (
        <span className="max-w-[85px] block truncate" title={r.shelterDistrict}>
          {r.shelterDistrict}
        </span>
      )
    },
    {
      key: 'destinationAddress',
      label: 'Shelter Address',
      render: (r) => (
        <span className="text-xs text-[#52647C] max-w-[105px] block truncate" title={r.destinationAddress}>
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
      title="Collection Centre to Shelter"
      subtitle="Claim allocated centre-to-shelter runs and deliver blankets to shelters"
    >
      <DataTable
        data={tasks}
        columns={columns}
        searchPlaceholder="Search by Delivery ID, centre, or shelter..."
        searchFields={['id', 'centreName', 'centreDistrict', 'shelterName', 'shelterDistrict', 'status']}
        statusOptions={[
          'Available for Pickup',
          'Claimed',
          'Picked Up',
          'In Transit',
          'Awaiting Receiver Confirmation'
        ]}
        emptyTitle="No open Centre → Shelter deliveries"
        emptyDescription="Allocated shelter deliveries from collection centres will appear here."
      />

      <Modal
        isOpen={Boolean(detailRow)}
        onClose={() => setDetailRow(null)}
        title={detailRow ? `Delivery ${detailRow.id}` : ''}
        subtitle={detailRow ? `${detailRow.centreName} → ${detailRow.shelterName}` : ''}
      >
        {detailRow && (
          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-3 p-4 rounded-xl bg-[#F7F9FC] border border-slate-200">
              <div>
                <p className="text-[#52647C]">Request ID</p>
                <p className="font-mono-num font-semibold text-[#142B4A] mt-0.5">
                  {detailRow.requestId || '—'}
                </p>
              </div>
              <div>
                <p className="text-[#52647C]">Blankets</p>
                <p className="font-mono-num font-semibold text-[#142B4A] mt-0.5">
                  {detailRow.quantity} blankets
                </p>
              </div>
              <div className="col-span-2">
                <p className="text-[#52647C]">Pickup Centre Address</p>
                <p className="font-medium text-[#142B4A] mt-0.5">
                  {detailRow.centreName} — {detailRow.pickupAddress}
                </p>
              </div>
              <div className="col-span-2">
                <p className="text-[#52647C]">Assigned Volunteer</p>
                <p className="font-medium text-[#142B4A] mt-0.5">
                  {detailRow.volunteerName || 'Available to claim'}
                </p>
              </div>
              <div className="col-span-2">
                <p className="text-[#52647C]">Shelter Delivery Address</p>
                <p className="font-medium text-[#142B4A] mt-0.5">
                  {detailRow.shelterName} — {detailRow.destinationAddress}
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
            ? 'Claim Shelter Delivery'
            : confirmAction?.actionLabel || 'Update Delivery Status'
        }
        message={
          confirmAction?.type === 'claim'
            ? `Claim delivery ${confirmAction.row.id} (${confirmAction.row.quantity} blankets) from ${confirmAction.row.centreName} to ${confirmAction.row.shelterName}?`
            : confirmAction
            ? `Update delivery ${confirmAction.row.id} status to "${confirmAction.nextStatus}"?`
            : ''
        }
        confirmLabel={confirmAction?.type === 'claim' ? 'Claim Task' : 'Confirm Update'}
      />
    </VolunteerLayout>
  );
}
