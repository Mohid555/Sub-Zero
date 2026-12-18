import { useState, useMemo } from 'react';
import { Eye, CheckCircle2 } from 'lucide-react';
import { ShelterLayout } from './ShelterLayout.jsx';
import { DataTable } from '../../components/tables/DataTable.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';
import { Modal } from '../../components/modals/Modal.jsx';
import { ConfirmationDialog } from '../../components/modals/ConfirmationDialog.jsx';
import { TrackingTimeline } from '../../components/dashboard/TrackingTimeline.jsx';
import { useAppData } from '../../context/AppDataContext.jsx';
import { formatDateTime } from '../../utils/dateHelpers.js';
import { getShelterDeliverySteps } from '../../utils/statusHelpers.js';

export function TrackDeliveriesPage() {
  const { state, currentUser, confirmShelterDelivery } = useAppData();
  const shelterId = currentUser?.shelterId || currentUser?.id;

  const [detailRow, setDetailRow] = useState(null);
  const [confirmTarget, setConfirmTarget] = useState(null);

  const myDeliveries = useMemo(
    () =>
      state.deliveries.filter(
        (d) => d.type === 'CENTRE_TO_SHELTER' && d.shelterId === shelterId
      ),
    [state.deliveries, shelterId]
  );

  const columns = [
    {
      key: 'id',
      label: 'Delivery ID',
      sortable: true,
      nowrap: true,
      render: (r) => <span className="font-mono-num font-semibold">{r.id}</span>
    },
    { key: 'centreName', label: 'Collection Centre', sortable: true },
    {
      key: 'volunteerName',
      label: 'Volunteer Name',
      sortable: true,
      render: (r) => r.volunteerName || <span className="text-xs text-[#52647C]">Awaiting Claim</span>
    },
    {
      key: 'quantity',
      label: 'Allocated Qty',
      sortable: true,
      align: 'right',
      render: (r) => <span className="font-mono-num font-semibold">{r.quantity}</span>
    },
    {
      key: 'destinationAddress',
      label: 'Destination',
      render: (r) => (
        <span className="text-xs text-[#52647C] max-w-[220px] block truncate" title={r.destinationAddress}>
          {r.destinationAddress}
        </span>
      )
    },
    {
      key: 'status',
      label: 'Delivery Status',
      sortable: true,
      render: (r) => <StatusBadge status={r.status} />
    },
    {
      key: 'updatedAt',
      label: 'Last Updated',
      sortable: true,
      nowrap: true,
      render: (r) => <span className="font-mono-num text-xs text-[#52647C]">{formatDateTime(r.updatedAt)}</span>
    },
    {
      key: 'action',
      label: 'Action',
      render: (r) => (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setDetailRow(r)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-[#F0F6FD] text-[#142B4A] rounded-lg hover:bg-[#DCEBFA] whitespace-nowrap"
          >
            <Eye className="w-3.5 h-3.5" />
            Track
          </button>
          {r.status === 'Awaiting Receiver Confirmation' && (
            <button
              type="button"
              onClick={() => setConfirmTarget(r)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 whitespace-nowrap"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Confirm Receipt
            </button>
          )}
        </div>
      )
    }
  ];

  return (
    <ShelterLayout
      title="Track Deliveries"
      subtitle="Follow incoming blanket dispatches and confirm receipt upon arrival"
    >
      <DataTable
        data={myDeliveries}
        columns={columns}
        searchPlaceholder="Search by Delivery ID, collection centre, or volunteer..."
        searchFields={['id', 'centreName', 'volunteerName', 'destinationAddress', 'status']}
        statusOptions={[
          'Available for Pickup',
          'Claimed',
          'Picked Up',
          'In Transit',
          'Awaiting Receiver Confirmation',
          'Confirmed',
          'Cancelled'
        ]}
        emptyTitle="No incoming deliveries yet"
        emptyDescription="Deliveries appear here once a collection centre allocates blankets to your request."
      />

      <Modal
        isOpen={Boolean(detailRow)}
        onClose={() => setDetailRow(null)}
        title={detailRow ? `Delivery ${detailRow.id}` : ''}
        subtitle={detailRow ? `${detailRow.centreName} → ${detailRow.shelterName}` : ''}
      >
        {detailRow && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3 p-4 rounded-xl bg-[#F7F9FC] border border-slate-200 text-xs">
              <div>
                <p className="text-[#52647C]">Allocated Blankets</p>
                <p className="font-semibold text-[#142B4A] font-mono-num mt-0.5">
                  {detailRow.quantity} blankets
                </p>
              </div>
              <div>
                <p className="text-[#52647C]">Volunteer</p>
                <p className="font-medium text-[#142B4A] mt-0.5">
                  {detailRow.volunteerName || 'Pending claim'}
                </p>
              </div>
              <div className="col-span-2">
                <p className="text-[#52647C]">Locked Destination Address</p>
                <p className="font-medium text-[#142B4A] mt-0.5">
                  {detailRow.destinationAddress}
                </p>
              </div>
            </div>
            <TrackingTimeline
              steps={getShelterDeliverySteps(detailRow)}
              cancelled={detailRow.status === 'Cancelled'}
            />
          </div>
        )}
      </Modal>

      <ConfirmationDialog
        isOpen={Boolean(confirmTarget)}
        onClose={() => setConfirmTarget(null)}
        onConfirm={() => confirmTarget && confirmShelterDelivery(confirmTarget.id)}
        title="Confirm Shelter Receipt"
        message={
          confirmTarget
            ? `Confirm that ${confirmTarget.quantity} blankets from ${confirmTarget.centreName} (${confirmTarget.id}) have physically arrived at your shelter?`
            : ''
        }
        confirmLabel="Confirm Receipt"
      />
    </ShelterLayout>
  );
}
