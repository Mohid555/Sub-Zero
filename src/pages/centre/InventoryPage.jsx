import { useMemo } from 'react';
import { Warehouse, BookmarkCheck, Send, Boxes } from 'lucide-react';
import { CentreLayout } from './CentreLayout.jsx';
import { DashboardCard } from '../../components/common/DashboardCard.jsx';
import { DataTable } from '../../components/tables/DataTable.jsx';
import { useAppData } from '../../context/AppDataContext.jsx';
import { getAvailableStock, getCentreInventorySummary } from '../../services/inventoryService.js';
import { formatDateTime } from '../../utils/dateHelpers.js';

export function InventoryPage() {
  const { state, currentUser } = useAppData();
  const centreId = currentUser?.centreId || currentUser?.id;

  const summary = useMemo(
    () => getCentreInventorySummary(state.inventory, centreId),
    [state.inventory, centreId]
  );

  const inventoryRows = useMemo(
    () =>
      summary.records.map((rec) => ({
        ...rec,
        available: getAvailableStock(rec)
      })),
    [summary.records]
  );

  const historyRows = useMemo(
    () => state.inventoryHistory.filter((h) => h.centreId === centreId),
    [state.inventoryHistory, centreId]
  );

  const columns = [
    {
      key: 'id',
      label: 'Inventory ID',
      sortable: true,
      nowrap: true,
      render: (r) => <span className="font-mono-num font-semibold">{r.id}</span>
    },
    { key: 'category', label: 'Blanket Category', sortable: true },
    {
      key: 'totalReceived',
      label: 'Total Received',
      sortable: true,
      align: 'right',
      render: (r) => <span className="font-mono-num">{r.totalReceived}</span>
    },
    {
      key: 'reserved',
      label: 'Reserved',
      sortable: true,
      align: 'right',
      render: (r) => <span className="font-mono-num text-amber-700">{r.reserved}</span>
    },
    {
      key: 'dispatched',
      label: 'Dispatched',
      sortable: true,
      align: 'right',
      render: (r) => <span className="font-mono-num text-sky-700">{r.dispatched}</span>
    },
    {
      key: 'available',
      label: 'Available',
      sortable: true,
      align: 'right',
      render: (r) => <span className="font-mono-num font-bold text-emerald-700">{r.available}</span>
    },
    {
      key: 'lastUpdated',
      label: 'Last Updated',
      sortable: true,
      nowrap: true,
      render: (r) => <span className="font-mono-num text-xs text-[#52647C]">{formatDateTime(r.lastUpdated)}</span>
    }
  ];

  return (
    <CentreLayout
      title="Inventory Management"
      subtitle="Formula enforced: Available Stock = Total Received − Reserved − Dispatched"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <DashboardCard
            title="Total Received"
            value={summary.totalReceived}
            subtitle="Verified intake"
            icon={Warehouse}
            tone="navy"
          />
          <DashboardCard
            title="Reserved"
            value={summary.reserved}
            subtitle="Allocated to pending deliveries"
            icon={BookmarkCheck}
            tone="amber"
          />
          <DashboardCard
            title="Dispatched"
            value={summary.dispatched}
            subtitle="Confirmed by shelters"
            icon={Send}
            tone="slate"
          />
          <DashboardCard
            title="Available Stock"
            value={summary.available}
            subtitle="Allocatable right now"
            icon={Boxes}
            tone="emerald"
          />
        </div>

        <DataTable
          data={inventoryRows}
          columns={columns}
          searchPlaceholder="Search inventory by ID or blanket category..."
          searchFields={['id', 'category']}
          emptyTitle="No inventory records yet"
          emptyDescription="Confirm incoming donations to populate your collection centre stock."
        />

        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100">
            <h3 className="text-sm font-bold text-[#142B4A] font-display">
              Inventory Audit History
            </h3>
            <p className="text-xs text-[#52647C]">
              Automatic stock log for receipts, allocations, cancellations, and dispatches
            </p>
          </div>
          <div className="divide-y divide-slate-100">
            {historyRows.length === 0 ? (
              <p className="p-6 text-center text-xs text-[#52647C]">No stock movements yet.</p>
            ) : (
              historyRows.slice(0, 15).map((h) => (
                <div
                  key={h.id}
                  className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <span className="font-semibold text-[#142B4A]">{h.action}</span>
                    <span className="mx-2 text-slate-300">·</span>
                    <span className="font-mono-num text-[#52647C]">{h.referenceId}</span>
                    <p className="text-[#52647C] mt-0.5">{h.note}</p>
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    <span
                      className={`font-mono-num font-bold ${
                        h.quantityChange >= 0 ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {h.quantityChange >= 0 ? `+${h.quantityChange}` : h.quantityChange}
                    </span>
                    <span className="font-mono-num text-slate-400">
                      {formatDateTime(h.timestamp)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </CentreLayout>
  );
}
