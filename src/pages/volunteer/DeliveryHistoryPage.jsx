import { useState, useMemo } from 'react';
import { VolunteerLayout } from './VolunteerLayout.jsx';
import { DataTable } from '../../components/tables/DataTable.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';
import { FilterDropdown } from '../../components/common/FilterDropdown.jsx';
import { useAppData } from '../../context/AppDataContext.jsx';
import { formatDate, formatDateTime } from '../../utils/dateHelpers.js';

export function DeliveryHistoryPage() {
  const { state, currentUser } = useAppData();
  const volId = currentUser?.id;
  const [typeFilter, setTypeFilter] = useState('ALL');

  const historyRows = useMemo(() => {
    return state.deliveries
      .filter((d) => {
        if (d.volunteerId !== volId) return false;
        if (!['Confirmed', 'Cancelled'].includes(d.status)) return false;
        if (typeFilter !== 'ALL' && d.type !== typeFilter) return false;
        return true;
      })
      .map((d) => ({
        ...d,
        volunteerDisplay: d.volunteerName || currentUser?.name || '—',
        workflowLabel:
          d.type === 'DONOR_TO_CENTRE' ? 'Donor → Centre' : 'Centre → Shelter',
        routeSummary:
          d.type === 'DONOR_TO_CENTRE'
            ? `${d.donorDistrict} District → ${d.centreName}`
            : `${d.centreName} → ${d.shelterName}`,
        updatedDate: String(d.updatedAt || '').slice(0, 10)
      }));
  }, [state.deliveries, volId, currentUser?.name, typeFilter]);

  const columns = [
    {
      key: 'id',
      label: 'Delivery ID',
      sortable: true,
      nowrap: true,
      render: (r) => <span className="font-mono-num font-semibold">{r.id}</span>
    },
    { key: 'workflowLabel', label: 'Delivery Type', sortable: true, nowrap: true },
    {
      key: 'routeSummary',
      label: 'Route',
      render: (r) => (
        <span className="max-w-[230px] block truncate" title={r.routeSummary}>
          {r.routeSummary}
        </span>
      )
    },
    {
      key: 'volunteerDisplay',
      label: 'Volunteer',
      sortable: true,
      render: (r) => (
        <span className="font-medium text-[#142B4A] max-w-[130px] block truncate" title={r.volunteerDisplay}>
          {r.volunteerDisplay}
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
      key: 'updatedAt',
      label: 'Completed',
      sortable: true,
      nowrap: true,
      render: (r) => (
        <span className="font-mono-num text-xs text-[#52647C]" title={formatDateTime(r.updatedAt)}>
          {formatDate(r.updatedAt)}
        </span>
      )
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (r) => <StatusBadge status={r.status} />
    }
  ];

  return (
    <VolunteerLayout
      title="Delivery History"
      subtitle="Archive of your completed and cancelled deliveries"
    >
      <DataTable
        data={historyRows}
        columns={columns}
        searchPlaceholder="Search history by Delivery ID, route, or volunteer..."
        searchFields={['id', 'workflowLabel', 'routeSummary', 'volunteerDisplay', 'status']}
        statusOptions={['Confirmed', 'Cancelled']}
        dateField="updatedDate"
        extraFilters={
          <FilterDropdown
            id="history-type-filter"
            label="Type"
            value={typeFilter}
            onChange={setTypeFilter}
            options={[
              { value: 'DONOR_TO_CENTRE', label: 'Donor → Centre' },
              { value: 'CENTRE_TO_SHELTER', label: 'Centre → Shelter' }
            ]}
            allLabel="All Types"
          />
        }
        emptyTitle="No completed or cancelled runs"
        emptyDescription="Confirmed and cancelled deliveries assigned to you will appear here."
      />
    </VolunteerLayout>
  );
}
