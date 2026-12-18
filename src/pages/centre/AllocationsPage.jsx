import { useState, useMemo, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Layers, AlertCircle } from 'lucide-react';
import { CentreLayout } from './CentreLayout.jsx';
import { FormInput } from '../../components/common/FormInput.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';
import { ConfirmationDialog } from '../../components/modals/ConfirmationDialog.jsx';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { useAppData } from '../../context/AppDataContext.jsx';
import { getCentreInventorySummary } from '../../services/inventoryService.js';

export function AllocationsPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { state, currentUser, allocateBlankets } = useAppData();
  const centreId = currentUser?.centreId || currentUser?.id;

  const invSummary = useMemo(
    () => getCentreInventorySummary(state.inventory, centreId),
    [state.inventory, centreId]
  );

  const allocatableRequests = useMemo(() => {
    return state.requests.filter((r) => {
      if (r.centreId !== centreId) return false;
      const remaining = (r.approvedQuantity || 0) - (r.allocatedQuantity || 0);
      return (
        ['Approved', 'Partially Approved', 'Allocated', 'In Progress'].includes(r.status) &&
        remaining > 0
      );
    });
  }, [state.requests, centreId]);

  const paramId = searchParams.get('requestId');
  const [selectedReqId, setSelectedReqId] = useState(
    paramId || allocatableRequests[0]?.id || ''
  );
  const [quantity, setQuantity] = useState('');
  const [error, setError] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);

  const selectedReq = useMemo(
    () => allocatableRequests.find((r) => r.id === selectedReqId) || allocatableRequests[0] || null,
    [allocatableRequests, selectedReqId]
  );

  useEffect(() => {
    if (selectedReq) {
      const remaining = (selectedReq.approvedQuantity || 0) - (selectedReq.allocatedQuantity || 0);
      const suggested = Math.min(remaining, invSummary.available);
      setQuantity(suggested > 0 ? String(suggested) : '');
      setError('');
    }
  }, [selectedReq?.id, invSummary.available]);

  const remainingApproved = selectedReq
    ? (selectedReq.approvedQuantity || 0) - (selectedReq.allocatedQuantity || 0)
    : 0;

  const handleValidateAndConfirm = (e) => {
    e.preventDefault();
    if (!selectedReq) return;
    const qty = Number(quantity);
    if (!Number.isFinite(qty) || qty <= 0) {
      setError('Enter a valid quantity greater than 0.');
      return;
    }
    if (qty > remainingApproved) {
      setError(`Exceeds remaining approved quantity (${remainingApproved}).`);
      return;
    }
    if (qty > invSummary.available) {
      setError(`Insufficient available stock. Only ${invSummary.available} blankets available.`);
      return;
    }
    setConfirmOpen(true);
  };

  const handleExecuteAllocation = () => {
    if (!selectedReq) return;
    const res = allocateBlankets({
      requestId: selectedReq.id,
      quantity: Number(quantity)
    });
    if (res.ok) {
      navigate('/centre/deliveries');
    }
  };

  return (
    <CentreLayout
      title="Allocate Blankets"
      subtitle="Reserve stock for approved shelter requests and dispatch tasks to volunteers"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <p className="text-xs text-[#52647C]">Available Centre Stock</p>
            <p className="text-2xl font-bold text-emerald-700 font-display tabular-nums mt-1">
              {invSummary.available}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <p className="text-xs text-[#52647C]">Currently Reserved</p>
            <p className="text-2xl font-bold text-amber-700 font-display tabular-nums mt-1">
              {invSummary.reserved}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <p className="text-xs text-[#52647C]">Requests Ready for Allocation</p>
            <p className="text-2xl font-bold text-[#142B4A] font-display tabular-nums mt-1">
              {allocatableRequests.length}
            </p>
          </div>
        </div>

        {allocatableRequests.length === 0 ? (
          <EmptyState
            icon={Layers}
            title="No approved requests awaiting allocation"
            description="Approve a pending shelter request first, then return here to allocate blankets."
            actionLabel="View Shelter Requests"
            onAction={() => navigate('/centre/shelter-requests')}
          />
        ) : (
          <div className="max-w-2xl bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
            <form onSubmit={handleValidateAndConfirm} className="space-y-5">
              <FormInput
                id="alloc-request"
                label="Select Approved Shelter Request"
                as="select"
                required
                value={selectedReq?.id || ''}
                onChange={(e) => setSelectedReqId(e.target.value)}
              >
                {allocatableRequests.map((r) => {
                  const rem = (r.approvedQuantity || 0) - (r.allocatedQuantity || 0);
                  return (
                    <option key={r.id} value={r.id}>
                      {r.id} — {r.shelterName} ({rem} blankets remaining to allocate)
                    </option>
                  );
                })}
              </FormInput>

              {selectedReq && (
                <div className="p-4 rounded-xl bg-[#F7F9FC] border border-slate-200 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <p className="text-[#52647C]">Shelter</p>
                    <p className="font-semibold text-[#142B4A] mt-0.5">{selectedReq.shelterName}</p>
                  </div>
                  <div>
                    <p className="text-[#52647C]">Priority</p>
                    <div className="mt-1">
                      <StatusBadge status={selectedReq.priority} type="priority" />
                    </div>
                  </div>
                  <div>
                    <p className="text-[#52647C]">Remaining to Allocate</p>
                    <p className="font-bold text-[#142B4A] font-mono-num mt-0.5">
                      {remainingApproved} blankets
                    </p>
                  </div>
                  <div className="col-span-2 sm:col-span-3">
                    <p className="text-[#52647C]">Destination Snapshot</p>
                    <p className="font-medium text-[#142B4A] mt-0.5">
                      {selectedReq.addressSnapshot?.address}, {selectedReq.addressSnapshot?.district},{' '}
                      {selectedReq.addressSnapshot?.state}
                    </p>
                  </div>
                </div>
              )}

              {invSummary.available === 0 && (
                <div className="p-3.5 rounded-lg bg-rose-50 border border-rose-200 flex items-center gap-2 text-xs text-rose-800">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>
                    Available stock is 0. Confirm incoming donations before allocating blankets.
                  </span>
                </div>
              )}

              <FormInput
                id="alloc-quantity"
                label="Allocation Quantity"
                type="number"
                min="1"
                max={Math.min(remainingApproved, invSummary.available)}
                required
                value={quantity}
                onChange={(e) => {
                  setQuantity(e.target.value);
                  setError('');
                }}
                error={error}
                hint={`Max allocatable: ${Math.min(remainingApproved, invSummary.available)} blankets`}
              />

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/centre/shelter-requests')}
                  className="px-4 py-2.5 text-sm font-medium text-[#52647C] bg-white border border-slate-200 rounded-lg"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={invSummary.available === 0}
                  className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold bg-[#142B4A] text-white rounded-lg hover:bg-[#0E1F36] disabled:opacity-40 transition-colors"
                >
                  <Layers className="w-4 h-4" />
                  Allocate & Create Volunteer Task
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      <ConfirmationDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleExecuteAllocation}
        title="Confirm Blanket Allocation"
        message={
          selectedReq
            ? `Reserve ${quantity} blankets for ${selectedReq.shelterName} (${selectedReq.id}) and publish a volunteer delivery task?`
            : ''
        }
        confirmLabel="Confirm Allocation"
      />
    </CentreLayout>
  );
}
