import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye } from 'lucide-react';
import { ShelterLayout } from './ShelterLayout.jsx';
import { DataTable } from '../../components/tables/DataTable.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';
import { Modal } from '../../components/modals/Modal.jsx';
import { useAppData } from '../../context/AppDataContext.jsx';
import { formatDate } from '../../utils/dateHelpers.js';

export function MyRequestsPage() {
  const { state, currentUser } = useAppData();
  const navigate = useNavigate();
  const shelterId = currentUser?.shelterId || currentUser?.id;

  const [detailRow, setDetailRow] = useState(null);

  const myRequests = useMemo(() => {
    return state.requests
      .filter((r) => r.shelterId === shelterId)
      .map((r) => {
        const linkedDeliveries = state.deliveries.filter(
          (d) => d.requestId === r.id && d.status !== 'Cancelled'
        );
        const volNames = [
          ...new Set(linkedDeliveries.map((d) => d.volunteerName).filter(Boolean))
        ];
        const volunteerDisplay =
          volNames.length > 0
            ? volNames.join(', ')
            : linkedDeliveries.length > 0
            ? 'Awaiting Claim'
            : 'Pending Allocation';
        return {
          ...r,
          volunteerDisplay
        };
      });
  }, [state.requests, state.deliveries, shelterId]);

  const columns = [
    {
      key: 'id',
      label: 'Request ID',
      sortable: true,
      nowrap: true,
      render: (r) => <span className="font-mono-num font-semibold">{r.id}</span>
    },
    {
      key: 'requestedQuantity',
      label: 'Requested',
      sortable: true,
      align: 'right',
      render: (r) => <span className="font-mono-num font-semibold">{r.requestedQuantity}</span>
    },
    {
      key: 'approvedQuantity',
      label: 'Approved',
      sortable: true,
      align: 'right',
      render: (r) => <span className="font-mono-num">{r.approvedQuantity}</span>
    },
    {
      key: 'fulfilledQuantity',
      label: 'Fulfilled',
      sortable: true,
      align: 'right',
      render: (r) => <span className="font-mono-num text-emerald-700 font-semibold">{r.fulfilledQuantity}</span>
    },
    {
      key: 'volunteerDisplay',
      label: 'Volunteer',
      sortable: true,
      render: (r) =>
        r.volunteerDisplay === 'Awaiting Claim' || r.volunteerDisplay === 'Pending Allocation' ? (
          <span className="text-xs text-[#52647C] whitespace-nowrap">{r.volunteerDisplay}</span>
        ) : (
          <span className="font-medium text-[#142B4A] max-w-[130px] block truncate" title={r.volunteerDisplay}>
            {r.volunteerDisplay}
          </span>
        )
    },
    {
      key: 'requestDate',
      label: 'Date',
      sortable: true,
      nowrap: true,
      render: (r) => <span className="font-mono-num text-xs">{formatDate(r.requestDate)}</span>
    },
    {
      key: 'priority',
      label: 'Priority',
      sortable: true,
      render: (r) => <StatusBadge status={r.priority} type="priority" />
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
        <button
          type="button"
          onClick={() => setDetailRow(r)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-[#F0F6FD] text-[#142B4A] rounded-lg hover:bg-[#DCEBFA] whitespace-nowrap"
        >
          <Eye className="w-3.5 h-3.5" />
          Details
        </button>
      )
    }
  ];

  return (
    <ShelterLayout
      title="My Requests"
      subtitle="Monitor approval progress, volunteer assignments, and fulfillment"
    >
      <DataTable
        data={myRequests}
        columns={columns}
        searchPlaceholder="Search by Request ID, centre, volunteer, or priority..."
        searchFields={['id', 'centreName', 'volunteerDisplay', 'priority', 'status']}
        statusOptions={[
          'Pending',
          'Approved',
          'Partially Approved',
          'Rejected',
          'Allocated',
          'In Progress',
          'Delivered',
          'Confirmed'
        ]}
        dateField="requestDate"
        emptyTitle="No blanket requests yet"
        emptyDescription="Submit a blanket request when your shelter needs winter stock."
        emptyActionLabel="Request Blankets"
        onEmptyAction={() => navigate('/shelter/request')}
      />

      <Modal
        isOpen={Boolean(detailRow)}
        onClose={() => setDetailRow(null)}
        title={detailRow ? `Request ${detailRow.id}` : ''}
        subtitle={detailRow ? `Routed to ${detailRow.centreName}` : ''}
      >
        {detailRow && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3 p-4 rounded-xl bg-[#F7F9FC] border border-slate-200">
              <div>
                <p className="text-[#52647C]">Requested</p>
                <p className="font-semibold text-[#142B4A] font-mono-num mt-0.5">
                  {detailRow.requestedQuantity} blankets
                </p>
              </div>
              <div>
                <p className="text-[#52647C]">Approved</p>
                <p className="font-semibold text-[#142B4A] font-mono-num mt-0.5">
                  {detailRow.approvedQuantity} blankets
                </p>
              </div>
              <div>
                <p className="text-[#52647C]">Allocated</p>
                <p className="font-semibold text-[#142B4A] font-mono-num mt-0.5">
                  {detailRow.allocatedQuantity} blankets
                </p>
              </div>
              <div>
                <p className="text-[#52647C]">Fulfilled</p>
                <p className="font-semibold text-emerald-700 font-mono-num mt-0.5">
                  {detailRow.fulfilledQuantity} blankets
                </p>
              </div>
              <div className="col-span-2">
                <p className="text-[#52647C]">Assigned Volunteer(s)</p>
                <p className="font-medium text-[#142B4A] mt-0.5">
                  {detailRow.volunteerDisplay}
                </p>
              </div>
              <div className="col-span-2">
                <p className="text-[#52647C]">Delivery Address Snapshot</p>
                <p className="font-medium text-[#142B4A] mt-0.5">
                  {detailRow.addressSnapshot?.address}, {detailRow.addressSnapshot?.district},{' '}
                  {detailRow.addressSnapshot?.state}
                </p>
              </div>
              {detailRow.description && (
                <div className="col-span-2">
                  <p className="text-[#52647C]">Notes</p>
                  <p className="text-[#142B4A] mt-0.5">{detailRow.description}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </ShelterLayout>
  );
}
