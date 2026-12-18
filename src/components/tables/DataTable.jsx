import { useState, useMemo } from 'react';
import { ArrowUpDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { SearchBar } from '../common/SearchBar.jsx';
import { FilterDropdown } from '../common/FilterDropdown.jsx';
import { EmptyState } from '../common/EmptyState.jsx';

export function DataTable({
  data = [],
  columns = [],
  searchPlaceholder = 'Search...',
  searchFields = [],
  statusOptions = [],
  statusField = 'status',
  dateField = null,
  pageSize = 8,
  emptyTitle = 'No matching records',
  emptyDescription = 'Adjust your filters or create a new record to see data here.',
  emptyActionLabel,
  onEmptyAction,
  extraFilters = null
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [dateFilter, setDateFilter] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: null, dir: 'desc' });
  const [page, setPage] = useState(1);

  const filteredData = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.filter((row) => {
      if (statusFilter !== 'ALL' && statusField && row[statusField] !== statusFilter) {
        return false;
      }
      if (dateFilter && dateField) {
        const val = String(row[dateField] || '').slice(0, 10);
        if (val !== dateFilter) return false;
      }
      if (q) {
        const fieldsToSearch =
          searchFields.length > 0 ? searchFields : Object.keys(row);
        const matches = fieldsToSearch.some((field) => {
          const val = row[field];
          if (val == null) return false;
          if (typeof val === 'object') {
            return JSON.stringify(val).toLowerCase().includes(q);
          }
          return String(val).toLowerCase().includes(q);
        });
        if (!matches) return false;
      }
      return true;
    });
  }, [data, search, statusFilter, dateFilter, searchFields, statusField, dateField]);

  const sortedData = useMemo(() => {
    if (!sortConfig.key) return filteredData;
    const copy = [...filteredData];
    copy.sort((a, b) => {
      const av = a[sortConfig.key] ?? '';
      const bv = b[sortConfig.key] ?? '';
      if (typeof av === 'number' && typeof bv === 'number') {
        return sortConfig.dir === 'asc' ? av - bv : bv - av;
      }
      return sortConfig.dir === 'asc'
        ? String(av).localeCompare(String(bv))
        : String(bv).localeCompare(String(av));
    });
    return copy;
  }, [filteredData, sortConfig]);

  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedData = sortedData.slice((safePage - 1) * pageSize, safePage * pageSize);

  const toggleSort = (key) => {
    setPage(1);
    setSortConfig((prev) => ({
      key,
      dir: prev.key === key && prev.dir === 'asc' ? 'desc' : 'asc'
    }));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <SearchBar
          value={search}
          onChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          placeholder={searchPlaceholder}
        />
        {statusOptions.length > 0 && (
          <FilterDropdown
            id="table-status-filter"
            label="Status"
            value={statusFilter}
            onChange={(val) => {
              setStatusFilter(val);
              setPage(1);
            }}
            options={statusOptions}
            allLabel="All Statuses"
          />
        )}
        {dateField && (
          <div className="flex items-center gap-2">
            <label htmlFor="table-date-filter" className="text-xs font-medium text-[#52647C]">
              Date
            </label>
            <input
              id="table-date-filter"
              type="date"
              value={dateFilter}
              onChange={(e) => {
                setDateFilter(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-[#142B4A] focus:outline-none focus:border-[#142B4A]"
            />
            {dateFilter && (
              <button
                type="button"
                onClick={() => setDateFilter('')}
                className="text-xs text-[#52647C] hover:text-[#142B4A] underline"
              >
                Clear
              </button>
            )}
          </div>
        )}
        {extraFilters}
      </div>

      {paginatedData.length === 0 ? (
        <EmptyState
          title={emptyTitle}
          description={emptyDescription}
          actionLabel={emptyActionLabel}
          onAction={onEmptyAction}
        />
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F7F9FC] border-b border-slate-200">
                  {columns.map((col) => (
                    <th
                      key={col.key}
                      className={`px-2 first:pl-3.5 last:pr-3.5 py-2.5 text-xs font-semibold text-[#52647C] whitespace-nowrap ${
                        col.align === 'right' ? 'text-right' : 'text-left'
                      }`}
                    >
                      {col.sortable ? (
                        <button
                          type="button"
                          onClick={() => toggleSort(col.key)}
                          className="inline-flex items-center gap-1 hover:text-[#142B4A] transition-colors"
                        >
                          <span>{col.label}</span>
                          <ArrowUpDown className="w-3.5 h-3.5 opacity-60" />
                        </button>
                      ) : (
                        col.label
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[13px]">
                {paginatedData.map((row, idx) => (
                  <tr
                    key={row.id || idx}
                    className="hover:bg-[#F0F6FD]/60 transition-colors"
                  >
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={`px-2 first:pl-3.5 last:pr-3.5 py-2.5 text-[#142B4A] ${
                          col.align === 'right' ? 'text-right tabular-nums' : ''
                        } ${col.nowrap ? 'whitespace-nowrap' : ''}`}
                      >
                        {col.render ? col.render(row) : row[col.key] ?? '—'}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="px-4 py-3 border-t border-slate-100 bg-[#F7F9FC] flex flex-wrap items-center justify-between gap-3 text-xs text-[#52647C]">
            <span className="tabular-nums">
              Showing {(safePage - 1) * pageSize + 1}–
              {Math.min(safePage * pageSize, sortedData.length)} of {sortedData.length} records
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={safePage <= 1}
                aria-label="Previous page"
                className="p-1.5 rounded-lg border border-slate-200 bg-white text-[#142B4A] disabled:opacity-40 hover:bg-slate-50"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-2.5 font-medium text-[#142B4A] tabular-nums">
                Page {safePage} of {totalPages}
              </span>
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={safePage >= totalPages}
                aria-label="Next page"
                className="p-1.5 rounded-lg border border-slate-200 bg-white text-[#142B4A] disabled:opacity-40 hover:bg-slate-50"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
