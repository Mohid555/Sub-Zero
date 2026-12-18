import { useState, useMemo } from 'react';
import { Eye, XCircle } from 'lucide-react';
import { CentreLayout } from './CentreLayout.jsx';
import { DataTable } from '../../components/tables/DataTable.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';
import { Modal } from '../../components/modals/Modal.jsx';
import { ConfirmationDialog } from '../../components/modals/ConfirmationDialog.jsx';
import { TrackingTimeline } from '../../components/dashboard/TrackingTimeline.jsx';
import { useAppData } from '../../context/AppDataContext.jsx';
import { formatDate } from '../../utils/dateHelpers.js';
import { getShelterDeliverySteps } from '../../utils/statusHelpers.js';

export function CentreDeliveriesPage() {
  const { state, currentUser, cancelDelivery } = useAppData();
  const centreId = currentUser?.centreId || currentUser?.id;

  const [detailRow, setDetailRow] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);

  const outgoingDeliveries = useMemo(
    () =>
      state.deliveries.filter(
        (d) => d.type === 'CENTRE_TO_SHELTER' && d.centreId === centreId
      ),
    [state.deliveries, centreId]
  );

  const columns = [
    {
      key: 'id',
      label: 'Delivery ID',
      sortable: true,
      nowrap: true,
      render: (r) => <span className="font-mono-num font-semibold">{r.id}</span>
    },
    { key: 'shelterName', label: 'Shelter Name', sortable: true },
    { key: 'shelterDistrict', label: 'Shelter District', sortable: true },
    {
      key: 'quantity',
      label: 'Quantity',
      sortable: true,
      align: 'right',
      render: (r) => <span className="font-mono-num font-semibold">{r.quantity}</span>
    },
    {
      key: 'volunteerName',
      label: 'Assigned Volunteer',
      sortable: true,
      render: (r) => r.volunteerName || <span className="text-xs text-[#52647C]">Unclaimed</span>
    },
    {
      key: 'preferredDate',
      label: 'Delivery Date',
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
          {!['Confirmed', 'Cancelled'].includes(r.status) && (
            <button
              type="button"
              onClick={() => setCancelTarget(r)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200 rounded-lg hover:bg-rose-100 whitespace-nowrap"
            >
              <XCircle className="w-3.5 h-3.5" />
              Cancel
            </button>
          )}
        </div>
      )
    }
  ];

  return (
    <CentreLayout
      title="Outgoing Deliveries"
      subtitle="Track centre-to-shelter dispatches and volunteer transit milestones"
    >
      <DataTable
        data={outgoingDeliveries}
        columns={columns}
        searchPlaceholder="Search by Delivery ID, shelter, or volunteer..."
        searchFields={['id', 'shelterName', 'shelterDistrict', 'volunteerName', 'status']}
        statusOptions={[
          'Available for Pickup',
          'Claimed',
          'Picked Up',
          'In Transit',
          'Awaiting Receiver Confirmation',
          'Confirmed',
          'Cancelled'
        ]}
        dateField="preferredDate"
        emptyTitle="No outgoing deliveries yet"
        emptyDescription="Allocate blankets to an approved shelter request to create a delivery record."
      />

      <Modal
        isOpen={Boolean(detailRow)}
        onClose={() => setDetailRow(null)}
        title={detailRow ? `Delivery ${detailRow.id}` : ''}
        subtitle={detailRow ? `${detailRow.shelterName} · ${detailRow.quantity} blankets` : ''}
      >
        {detailRow && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3 p-4 rounded-xl bg-[#F7F9FC] border border-slate-200 text-xs">
              <div>
                <p className="text-[#52647C]">Request ID</p>
                <p className="font-mono-num font-semibold text-[#142B4A] mt-0.5">
                  {detailRow.requestId || '—'}
                </p>
              </div>
              <div>
                <p className="text-[#52647C]">Volunteer</p>
                <p className="font-medium text-[#142B4A] mt-0.5">
                  {detailRow.volunteerName || 'Awaiting volunteer claim'}
                </p>
              </div>
              <div className="col-span-2">
                <p className="text-[#52647C]">Destination Address</p>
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
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={() => cancelTarget && cancelDelivery(cancelTarget.id)}
        title="Cancel Outgoing Delivery"
        message={
          cancelTarget
            ? `Cancelling ${cancelTarget.id} will release ${cancelTarget.quantity} reserved blankets back to available stock. Proceed?`
            : ''
        }
        confirmLabel="Cancel & Release Stock"
        variant="danger"
      />
    </CentreLayout>
  );
}
