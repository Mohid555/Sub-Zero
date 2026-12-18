import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye } from 'lucide-react';
import { DonorLayout } from './DonorLayout.jsx';
import { DataTable } from '../../components/tables/DataTable.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';
import { Modal } from '../../components/modals/Modal.jsx';
import { TrackingTimeline } from '../../components/dashboard/TrackingTimeline.jsx';
import { useAppData } from '../../context/AppDataContext.jsx';
import { formatDate } from '../../utils/dateHelpers.js';
import { getDonorTrackingSteps } from '../../utils/statusHelpers.js';

export function MyDonationsPage() {
  const { state, currentUser } = useAppData();
  const navigate = useNavigate();
  const [selectedDonation, setSelectedDonation] = useState(null);

  const myDonations = useMemo(
    () =>
      state.donations
        .filter((d) => d.donorId === currentUser?.id)
        .map((d) => ({
          ...d,
          volunteerDisplay:
            d.volunteerName ||
            (d.deliveryMethod === 'Self Drop-off' ? 'Self Drop-off' : 'Pending Claim')
        })),
    [state.donations, currentUser?.id]
  );

  const columns = [
    {
      key: 'id',
      label: 'Donation ID',
      sortable: true,
      nowrap: true,
      render: (row) => <span className="font-mono-num font-semibold">{row.id}</span>
    },
    {
      key: 'donorDistrict',
      label: 'District',
      sortable: true,
      render: (row) => (
        <span className="max-w-[95px] block truncate" title={row.donorDistrict}>
          {row.donorDistrict}
        </span>
      )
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
      key: 'centreName',
      label: 'Collection Centre',
      sortable: true,
      render: (row) => (
        <span className="max-w-[130px] block truncate" title={row.centreName}>
          {row.centreName}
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
      label: 'Status',
      sortable: true,
      render: (row) => <StatusBadge status={row.status} />
    },
    {
      key: 'action',
      label: 'Action',
      render: (row) => (
        <button
          type="button"
          onClick={() => setSelectedDonation(row)}
          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-[#F0F6FD] text-[#142B4A] rounded-lg hover:bg-[#DCEBFA] whitespace-nowrap"
        >
          <Eye className="w-3.5 h-3.5" />
          Track
        </button>
      )
    }
  ];

  return (
    <DonorLayout
      title="My Donations"
      subtitle="View all your blanket pledges, volunteer assignments, and receipt confirmations"
    >
      <DataTable
        data={myDonations}
        columns={columns}
        searchPlaceholder="Search by ID, district, volunteer, or centre..."
        searchFields={[
          'id',
          'donorDistrict',
          'donorState',
          'centreName',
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
          'Awaiting Receiver Confirmation',
          'Confirmed',
          'Cancelled'
        ]}
        dateField="preferredDate"
        emptyTitle="No donations recorded"
        emptyDescription="Submit your first blanket donation to support shelters in your region."
        emptyActionLabel="Donate Blankets"
        onEmptyAction={() => navigate('/donor/new-donation')}
      />

      <Modal
        isOpen={Boolean(selectedDonation)}
        onClose={() => setSelectedDonation(null)}
        title={selectedDonation ? `Donation ${selectedDonation.id}` : ''}
        subtitle={
          selectedDonation
            ? `${selectedDonation.centreName} · ${selectedDonation.deliveryMethod}`
            : ''
        }
      >
        {selectedDonation && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3 p-4 rounded-xl bg-[#F7F9FC] border border-slate-200 text-xs">
              <div>
                <p className="text-[#52647C]">Quantity</p>
                <p className="font-semibold text-[#142B4A] font-mono-num mt-0.5">
                  {selectedDonation.quantity} blankets
                </p>
              </div>
              <div>
                <p className="text-[#52647C]">Current Status</p>
                <div className="mt-1">
                  <StatusBadge status={selectedDonation.status} />
                </div>
              </div>
              <div>
                <p className="text-[#52647C]">Location</p>
                <p className="font-medium text-[#142B4A] mt-0.5">
                  {selectedDonation.donorDistrict}, {selectedDonation.donorState}
                </p>
              </div>
              <div>
                <p className="text-[#52647C]">Assigned Volunteer</p>
                <p className="font-medium text-[#142B4A] mt-0.5">
                  {selectedDonation.volunteerName || 'Not applicable / Pending'}
                </p>
              </div>
              {selectedDonation.pickupAddress && (
                <div className="col-span-2">
                  <p className="text-[#52647C]">Pickup Address</p>
                  <p className="font-medium text-[#142B4A] mt-0.5">
                    {selectedDonation.pickupAddress}
                  </p>
                </div>
              )}
            </div>

            <div>
              <h4 className="text-xs font-semibold text-[#52647C] mb-3">
                Delivery Progress Timeline
              </h4>
              <TrackingTimeline
                steps={getDonorTrackingSteps(selectedDonation)}
                cancelled={selectedDonation.status === 'Cancelled'}
              />
            </div>
          </div>
        )}
      </Modal>
    </DonorLayout>
  );
}
