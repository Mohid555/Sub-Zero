import { useState, useMemo } from 'react';
import { Eye, CheckCircle2, ShieldCheck } from 'lucide-react';
import { CentreLayout } from './CentreLayout.jsx';
import { DataTable } from '../../components/tables/DataTable.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';
import { Modal } from '../../components/modals/Modal.jsx';
import { ConfirmationDialog } from '../../components/modals/ConfirmationDialog.jsx';
import { useAppData } from '../../context/AppDataContext.jsx';
import { sanitizeDonationForCentre } from '../../services/donationService.js';
import { formatDate } from '../../utils/dateHelpers.js';

export function IncomingDonationsPage() {
  const { state, currentUser, confirmDonation } = useAppData();
  const centreId = currentUser?.centreId || currentUser?.id;

  const [detailRow, setDetailRow] = useState(null);
  const [confirmTarget, setConfirmTarget] = useState(null);

  // Strip personal donor names/contacts strictly
  const incomingRows = useMemo(() => {
    return state.donations
      .filter((d) => d.centreId === centreId && !['Confirmed', 'Cancelled'].includes(d.status))
      .map((d) => {
        const clean = sanitizeDonationForCentre(d);
        return {
          ...clean,
          volunteerDisplay:
            clean.volunteerName ||
            (clean.deliveryMethod === 'Self Drop-off' ? 'Self Drop-off' : 'Pending Claim')
        };
      });
  }, [state.donations, centreId]);

  const canConfirmRow = (row) => {
    if (row.deliveryMethod === 'Self Drop-off') {
      return row.status === 'Pending' || row.status === 'Awaiting Receiver Confirmation';
    }
    return row.status === 'Awaiting Receiver Confirmation';
  };

  const columns = [
    {
      key: 'id',
      label: 'Donation ID',
      sortable: true,
      nowrap: true,
      render: (row) => <span className="font-mono-num font-semibold">{row.id}</span>
    },
    {
      key: 'donorDistrictLabel',
      label: 'Donor District',
      sortable: true,
      render: (row) => <span className="font-medium">{row.donorDistrictLabel}</span>
    },
    {
      key: 'donorState',
      label: 'State',
      sortable: true,
      render: (row) => (
        <span className="max-w-[90px] block truncate" title={row.donorState}>
          {row.donorState}
        </span>
      )
    },
    {
      key: 'quantity',
      label: 'Qty',
      sortable: true,
      align: 'right',
      render: (row) => <span className="font-mono-num font-semibold">{row.quantity}</span>
    },
    {
      key: 'preferredDate',
      label: 'Date',
      sortable: true,
      nowrap: true,
      render: (row) => <span className="font-mono-num text-xs">{formatDate(row.preferredDate)}</span>
    },
    { key: 'deliveryMethod', label: 'Method', sortable: true, nowrap: true },
    {
      key: 'volunteerDisplay',
      label: 'Volunteer',
      sortable: true,
      render: (row) =>
        row.volunteerName ? (
          <span className="font-medium text-[#142B4A] max-w-[115px] block truncate" title={row.volunteerName}>
            {row.volunteerName}
          </span>
        ) : (
          <span className="text-xs text-[#52647C] whitespace-nowrap">{row.volunteerDisplay}</span>
        )
    },
    {
      key: 'status',
      label: 'Delivery Status',
      sortable: true,
      render: (row) => <StatusBadge status={row.status} />
    },
    {
      key: 'action',
      label: 'Action',
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setDetailRow(row)}
            className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium bg-[#F0F6FD] text-[#142B4A] rounded-lg hover:bg-[#DCEBFA] whitespace-nowrap"
          >
            <Eye className="w-3.5 h-3.5" />
            View
          </button>
          {canConfirmRow(row) && (
            <button
              type="button"
              onClick={() => setConfirmTarget(row)}
              className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 whitespace-nowrap"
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
    <CentreLayout
      title="Incoming Donations"
      subtitle="Verify incoming district batches and confirm receipt to update centre stock"
    >
      <div className="space-y-4">
        <div className="p-3.5 rounded-xl bg-[#F0F6FD] border border-[#DCEBFA] flex items-center gap-2.5 text-xs text-[#142B4A]">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>
            Donor Privacy Active: Personal donor names, emails, and phone numbers are masked. Donors appear strictly by district name.
          </span>
        </div>

        <DataTable
          data={incomingRows}
          columns={columns}
          searchPlaceholder="Search by Donation ID, district, or volunteer..."
          searchFields={[
            'id',
            'donorDistrictLabel',
            'donorState',
            'deliveryMethod',
            'volunteerName',
            'volunteerDisplay',
            'status'
          ]}
          statusOptions={[
            'Pending',
            'Available for Pickup',
            'Claimed',
            'Picked Up',
            'In Transit',
            'Awaiting Receiver Confirmation'
          ]}
          dateField="preferredDate"
          emptyTitle="No pending incoming donations"
          emptyDescription="All incoming blanket pledges for this centre have been processed."
        />
      </div>

      <Modal
        isOpen={Boolean(detailRow)}
        onClose={() => setDetailRow(null)}
        title={detailRow ? `Incoming Batch ${detailRow.id}` : ''}
        subtitle={detailRow ? `Origin: ${detailRow.donorDistrictLabel}, ${detailRow.donorState}` : ''}
      >
        {detailRow && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3 p-4 rounded-xl bg-[#F7F9FC] border border-slate-200 text-xs">
              <div>
                <p className="text-[#52647C]">Donor Origin</p>
                <p className="font-semibold text-[#142B4A] mt-0.5">{detailRow.donorDistrictLabel}</p>
              </div>
              <div>
                <p className="text-[#52647C]">Quantity</p>
                <p className="font-semibold text-[#142B4A] font-mono-num mt-0.5">
                  {detailRow.quantity} blankets
                </p>
              </div>
              <div>
                <p className="text-[#52647C]">Delivery Method</p>
                <p className="font-medium text-[#142B4A] mt-0.5">{detailRow.deliveryMethod}</p>
              </div>
              <div>
                <p className="text-[#52647C]">Assigned Volunteer</p>
                <p className="font-medium text-[#142B4A] mt-0.5">
                  {detailRow.volunteerName || 'Not assigned'}
                </p>
              </div>
              <div className="col-span-2">
                <p className="text-[#52647C]">Status</p>
                <div className="mt-1">
                  <StatusBadge status={detailRow.status} />
                </div>
              </div>
              {detailRow.instructions && (
                <div className="col-span-2">
                  <p className="text-[#52647C]">Packing Notes</p>
                  <p className="text-[#142B4A] mt-0.5">{detailRow.instructions}</p>
                </div>
              )}
            </div>
            {detailRow.deliveryMethod === 'Volunteer Pickup' &&
              detailRow.status !== 'Awaiting Receiver Confirmation' && (
                <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-3">
                  Receipt can be confirmed once the assigned volunteer marks the delivery as successful.
                </p>
              )}
          </div>
        )}
      </Modal>

      <ConfirmationDialog
        isOpen={Boolean(confirmTarget)}
        onClose={() => setConfirmTarget(null)}
        onConfirm={() => confirmTarget && confirmDonation(confirmTarget.id)}
        title="Confirm Blanket Receipt"
        message={
          confirmTarget
            ? `Confirm receipt of ${confirmTarget.quantity} blankets from ${confirmTarget.donorDistrictLabel} (${confirmTarget.id})? This will increase available inventory immediately.`
            : ''
        }
        confirmLabel="Confirm & Add to Stock"
      />
    </CentreLayout>
  );
}
