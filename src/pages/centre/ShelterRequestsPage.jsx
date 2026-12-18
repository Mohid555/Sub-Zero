import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, Check, XCircle, Layers } from 'lucide-react';
import { CentreLayout } from './CentreLayout.jsx';
import { DataTable } from '../../components/tables/DataTable.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';
import { Modal } from '../../components/modals/Modal.jsx';
import { ConfirmationDialog } from '../../components/modals/ConfirmationDialog.jsx';
import { FormInput } from '../../components/common/FormInput.jsx';
import { useAppData } from '../../context/AppDataContext.jsx';
import { getCentreInventorySummary } from '../../services/inventoryService.js';
import { formatDate } from '../../utils/dateHelpers.js';

export function ShelterRequestsPage() {
  const { state, currentUser, reviewRequest } = useAppData();
  const navigate = useNavigate();
  const centreId = currentUser?.centreId || currentUser?.id;

  const invSummary = useMemo(
    () => getCentreInventorySummary(state.inventory, centreId),
    [state.inventory, centreId]
  );

  const requests = useMemo(
    () =>
      state.requests
        .filter((r) => r.centreId === centreId)
        .map((r) => {
          const linked = state.deliveries.filter(
            (d) => d.requestId === r.id && d.status !== 'Cancelled'
          );
          const volNames = [...new Set(linked.map((d) => d.volunteerName).filter(Boolean))];
          const volunteerDisplay =
            volNames.length > 0
              ? volNames.join(', ')
              : linked.length > 0
              ? 'Awaiting Claim'
              : 'Unassigned';
          return {
            ...r,
            stateName: r.addressSnapshot?.state || '—',
            districtName: r.addressSnapshot?.district || '—',
            volunteerDisplay
          };
        }),
    [state.requests, state.deliveries, centreId]
  );

  const [viewReq, setViewReq] = useState(null);
  const [approveModalReq, setApproveModalReq] = useState(null);
  const [approveQty, setApproveQty] = useState('');
  const [approveError, setApproveError] = useState('');
  const [rejectTarget, setRejectTarget] = useState(null);

  const openApproveModal = (req) => {
    setApproveModalReq(req);
    const defaultQty = Math.min(req.requestedQuantity, Math.max(1, invSummary.available));
    setApproveQty(String(defaultQty));
    setApproveError('');
  };

  const handleConfirmApprove = () => {
    if (!approveModalReq) return;
    const qty = Number(approveQty);
    if (!Number.isFinite(qty) || qty <= 0 || qty > approveModalReq.requestedQuantity) {
      setApproveError(`Enter a quantity between 1 and ${approveModalReq.requestedQuantity}.`);
      return;
    }
    const res = reviewRequest({
      requestId: approveModalReq.id,
      decision: 'Approve',
      approvedQuantity: qty
    });
    if (res.ok) {
      setApproveModalReq(null);
    }
  };

  const columns = [
    {
      key: 'id',
      label: 'Request ID',
      sortable: true,
      nowrap: true,
      render: (r) => <span className="font-mono-num font-semibold">{r.id}</span>
    },
    { key: 'shelterName', label: 'Shelter Name', sortable: true },
    { key: 'stateName', label: 'State', sortable: true },
    { key: 'districtName', label: 'District', sortable: true },
    {
      key: 'requestedQuantity',
      label: 'Required Qty',
      sortable: true,
      align: 'right',
      render: (r) => (
        <span className="font-mono-num font-semibold">
          {r.requestedQuantity}
          {r.approvedQuantity > 0 && r.approvedQuantity < r.requestedQuantity && (
            <span className="block text-[11px] text-amber-700">
              Approved: {r.approvedQuantity}
            </span>
          )}
        </span>
      )
    },
    {
      key: 'priority',
      label: 'Priority',
      sortable: true,
      render: (r) => <StatusBadge status={r.priority} type="priority" />
    },
    {
      key: 'volunteerDisplay',
      label: 'Volunteer',
      sortable: true,
      render: (r) =>
        r.volunteerDisplay === 'Unassigned' || r.volunteerDisplay === 'Awaiting Claim' ? (
          <span className="text-xs text-[#52647C] whitespace-nowrap">{r.volunteerDisplay}</span>
        ) : (
          <span className="font-medium text-[#142B4A] max-w-[115px] block truncate" title={r.volunteerDisplay}>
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
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (r) => <StatusBadge status={r.status} />
    },
    {
      key: 'action',
      label: 'Action',
      render: (r) => {
        const canReview = r.status === 'Pending';
        const remainingAlloc = (r.approvedQuantity || 0) - (r.allocatedQuantity || 0);
        const canAllocate =
          ['Approved', 'Partially Approved', 'Allocated', 'In Progress'].includes(r.status) &&
          remainingAlloc > 0;

        return (
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => setViewReq(r)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-[#F0F6FD] text-[#142B4A] rounded-lg hover:bg-[#DCEBFA] whitespace-nowrap"
            >
              <Eye className="w-3.5 h-3.5" />
              View
            </button>
            {canReview && (
              <>
                <button
                  type="button"
                  onClick={() => openApproveModal(r)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold bg-[#142B4A] text-white rounded-lg hover:bg-[#0E1F36] whitespace-nowrap"
                >
                  <Check className="w-3.5 h-3.5" />
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() => setRejectTarget(r)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200 rounded-lg hover:bg-rose-100 whitespace-nowrap"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  Reject
                </button>
              </>
            )}
            {canAllocate && (
              <button
                type="button"
                onClick={() => navigate(`/centre/allocations?requestId=${r.id}`)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold bg-[#F59E0B] text-[#142B4A] rounded-lg hover:bg-[#D97706] hover:text-white whitespace-nowrap"
              >
                <Layers className="w-3.5 h-3.5" />
                Allocate ({remainingAlloc})
              </button>
            )}
          </div>
        );
      }
    }
  ];

  return (
    <CentreLayout
      title="Shelter Requests"
      subtitle={`Review full or partial approvals · Available stock: ${invSummary.available} blankets`}
    >
      <DataTable
        data={requests}
        columns={columns}
        searchPlaceholder="Search by Request ID, shelter name, volunteer, or district..."
        searchFields={['id', 'shelterName', 'stateName', 'districtName', 'volunteerDisplay', 'priority', 'status']}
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
        emptyTitle="No shelter requests found"
        emptyDescription="Incoming blanket requests from shelters in your coverage region appear here."
      />

      {/* View Request Modal */}
      <Modal
        isOpen={Boolean(viewReq)}
        onClose={() => setViewReq(null)}
        title={viewReq ? `Request ${viewReq.id}` : ''}
        subtitle={viewReq ? viewReq.shelterName : ''}
      >
        {viewReq && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3 p-4 rounded-xl bg-[#F7F9FC] border border-slate-200">
              <div>
                <p className="text-[#52647C]">Requested</p>
                <p className="font-semibold text-[#142B4A] font-mono-num mt-0.5">
                  {viewReq.requestedQuantity} blankets
                </p>
              </div>
              <div>
                <p className="text-[#52647C]">Approved</p>
                <p className="font-semibold text-[#142B4A] font-mono-num mt-0.5">
                  {viewReq.approvedQuantity} blankets
                </p>
              </div>
              <div>
                <p className="text-[#52647C]">Allocated</p>
                <p className="font-semibold text-[#142B4A] font-mono-num mt-0.5">
                  {viewReq.allocatedQuantity} blankets
                </p>
              </div>
              <div>
                <p className="text-[#52647C]">Fulfilled</p>
                <p className="font-semibold text-emerald-700 font-mono-num mt-0.5">
                  {viewReq.fulfilledQuantity} blankets
                </p>
              </div>
              <div className="col-span-2">
                <p className="text-[#52647C]">Assigned Volunteer(s)</p>
                <p className="font-medium text-[#142B4A] mt-0.5">{viewReq.volunteerDisplay}</p>
              </div>
              <div className="col-span-2">
                <p className="text-[#52647C]">Destination Snapshot</p>
                <p className="font-medium text-[#142B4A] mt-0.5">
                  {viewReq.addressSnapshot?.address}, {viewReq.districtName}, {viewReq.stateName}
                </p>
              </div>
              {viewReq.description && (
                <div className="col-span-2">
                  <p className="text-[#52647C]">Shelter Note</p>
                  <p className="text-[#142B4A] mt-0.5">{viewReq.description}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Approve / Partial Approve Modal */}
      <Modal
        isOpen={Boolean(approveModalReq)}
        onClose={() => setApproveModalReq(null)}
        title={approveModalReq ? `Review Request ${approveModalReq.id}` : ''}
        subtitle={
          approveModalReq
            ? `${approveModalReq.shelterName} requested ${approveModalReq.requestedQuantity} blankets`
            : ''
        }
        footer={
          <>
            <button
              type="button"
              onClick={() => setApproveModalReq(null)}
              className="px-4 py-2 text-sm font-medium text-[#52647C] bg-white border border-slate-200 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirmApprove}
              className="px-4 py-2 text-sm font-semibold bg-[#142B4A] text-white rounded-lg hover:bg-[#0E1F36]"
            >
              Confirm Approval
            </button>
          </>
        }
      >
        {approveModalReq && (
          <div className="space-y-4">
            <div className="p-3.5 rounded-lg bg-[#F0F6FD] border border-[#DCEBFA] text-xs text-[#142B4A]">
              Current Available Stock: <strong className="font-mono-num">{invSummary.available}</strong> blankets.
              You can approve the full request or a partial quantity.
            </div>
            <FormInput
              id="approve-qty-input"
              label="Approved Blanket Quantity"
              type="number"
              min="1"
              max={approveModalReq.requestedQuantity}
              value={approveQty}
              onChange={(e) => {
                setApproveQty(e.target.value);
                setApproveError('');
              }}
              error={approveError}
              hint={`Max requested: ${approveModalReq.requestedQuantity}`}
            />
          </div>
        )}
      </Modal>

      {/* Reject Confirmation */}
      <ConfirmationDialog
        isOpen={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        onConfirm={() =>
          rejectTarget &&
          reviewRequest({ requestId: rejectTarget.id, decision: 'Reject' })
        }
        title="Reject Shelter Request"
        message={
          rejectTarget
            ? `Are you sure you want to reject request ${rejectTarget.id} from ${rejectTarget.shelterName}?`
            : ''
        }
        confirmLabel="Reject Request"
        variant="danger"
      />
    </CentreLayout>
  );
}
