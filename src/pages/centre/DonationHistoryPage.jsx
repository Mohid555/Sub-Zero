import { useMemo } from 'react';
import { CentreLayout } from './CentreLayout.jsx';
import { DataTable } from '../../components/tables/DataTable.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';
import { useAppData } from '../../context/AppDataContext.jsx';
import { sanitizeDonationForCentre } from '../../services/donationService.js';
import { formatDate } from '../../utils/dateHelpers.js';

export function DonationHistoryPage() {
  const { state, currentUser } = useAppData();
  const centreId = currentUser?.centreId || currentUser?.id;

  const historyRows = useMemo(() => {
    return state.donations
      .filter((d) => d.centreId === centreId && ['Confirmed', 'Cancelled'].includes(d.status))
      .map((d) => {
        const clean = sanitizeDonationForCentre(d);
        return {
          ...clean,
          volunteerDisplay:
            clean.volunteerName ||
            (clean.deliveryMethod === 'Self Drop-off' ? 'Self Drop-off' : 'Not Assigned')
        };
      });
  }, [state.donations, centreId]);

  const columns = [
    {
      key: 'id',
      label: 'Donation ID',
      sortable: true,
      nowrap: true,
      render: (r) => <span className="font-mono-num font-semibold">{r.id}</span>
    },
    { key: 'donorDistrictLabel', label: 'Donor District', sortable: true },
    { key: 'donorState', label: 'State', sortable: true },
    {
      key: 'quantity',
      label: 'Qty',
      sortable: true,
      align: 'right',
      render: (r) => <span className="font-mono-num font-semibold">{r.quantity}</span>
    },
    { key: 'deliveryMethod', label: 'Method', sortable: true, nowrap: true },
    {
      key: 'volunteerDisplay',
      label: 'Volunteer',
      sortable: true,
      render: (r) =>
        r.volunteerName ? (
          <span className="font-medium text-[#142B4A] max-w-[130px] block truncate" title={r.volunteerName}>
            {r.volunteerName}
          </span>
        ) : (
          <span className="text-xs text-[#52647C] whitespace-nowrap">{r.volunteerDisplay}</span>
        )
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
    }
  ];

  return (
    <CentreLayout
      title="Donation History"
      subtitle="Archive of confirmed and cancelled donations (donor personal details masked)"
    >
      <DataTable
        data={historyRows}
        columns={columns}
        searchPlaceholder="Search history by ID, district, volunteer, or method..."
        searchFields={[
          'id',
          'donorDistrictLabel',
          'donorState',
          'deliveryMethod',
          'volunteerName',
          'volunteerDisplay',
          'status'
        ]}
        statusOptions={['Confirmed', 'Cancelled']}
        dateField="preferredDate"
        emptyTitle="No completed or cancelled donations"
        emptyDescription="Confirmed and cancelled donations will appear in this archive."
      />
    </CentreLayout>
  );
}
