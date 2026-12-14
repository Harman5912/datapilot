import React, { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Columns,
  ChevronLeft,
  ChevronRight,
  Database,
  Check,
  Download
} from 'lucide-react';
import { SheetProfile } from '../../types/dataset';

interface DataExplorerTabProps {
  records: Record<string, any>[];
  profile: SheetProfile;
}

export const DataExplorerTab: React.FC<DataExplorerTabProps> = ({ records, profile }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [visibleColumns, setVisibleColumns] = useState<Set<string>>(
    new Set(profile.headers)
  );
  const [showColumnPicker, setShowColumnPicker] = useState(false);

  // Sorting handler
  const handleSort = (col: string) => {
    if (sortColumn === col) {
      if (sortDirection === 'asc') {
        setSortDirection('desc');
      } else {
        setSortColumn(null);
        setSortDirection('asc');
      }
    } else {
      setSortColumn(col);
      setSortDirection('asc');
    }
    setCurrentPage(1);
  };

  // Toggle column visibility
  const toggleColumn = (col: string) => {
    const next = new Set(visibleColumns);
    if (next.has(col)) {
      if (next.size > 1) next.delete(col);
    } else {
      next.add(col);
    }
    setVisibleColumns(next);
  };

  // Filter & Sort
  const processedRecords = useMemo(() => {
    let result = records || [];

    // Search query across all fields
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter((r) => {
        return Object.values(r).some((v) =>
          v !== null && v !== undefined && String(v).toLowerCase().includes(q)
        );
      });
    }

    // Sort
    if (sortColumn) {
      result = [...result].sort((a, b) => {
        const valA = a[sortColumn];
        const valB = b[sortColumn];

        if (valA === valB) return 0;
        if (valA === null || valA === undefined) return 1;
        if (valB === null || valB === undefined) return -1;

        if (typeof valA === 'number' && typeof valB === 'number') {
          return sortDirection === 'asc' ? valA - valB : valB - valA;
        }

        const strA = String(valA);
        const strB = String(valB);
        return sortDirection === 'asc' ? strA.localeCompare(strB) : strB.localeCompare(strA);
      });
    }

    return result;
  }, [records, searchQuery, sortColumn, sortDirection]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(processedRecords.length / rowsPerPage));
  const paginatedRows = useMemo(() => {
    const start = (currentPage - 1) * rowsPerPage;
    return processedRecords.slice(start, start + rowsPerPage);
  }, [processedRecords, currentPage, rowsPerPage]);

  const displayedHeaders = profile.headers.filter((h) => visibleColumns.has(h));

  return (
    <div className="space-y-4">
      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-[#151920] border border-white/8">
        {/* Search */}
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9299A5]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search all records, categories, values..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#0B0D10] border border-white/10 focus:border-[#D6B36A] text-xs text-[#F4F0E8] placeholder-[#9299A5]/50 focus:outline-none font-mono"
          />
        </div>

        {/* Right side controls */}
        <div className="flex items-center space-x-3">
          {/* Column Picker Toggle */}
          <div className="relative">
            <button
              onClick={() => setShowColumnPicker(!showColumnPicker)}
              className="flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-mono text-[#F4F0E8] bg-[#0B0D10] border border-white/10 hover:border-[#D6B36A]/40 transition-all"
            >
              <Columns className="w-3.5 h-3.5 text-[#D6B36A]" />
              <span>Columns ({visibleColumns.size}/{profile.headers.length})</span>
            </button>

            {showColumnPicker && (
              <div className="absolute right-0 mt-2 w-56 p-3 rounded-xl bg-[#151920] border border-white/15 shadow-2xl z-30 space-y-1 max-h-64 overflow-y-auto font-mono text-xs">
                <span className="text-[10px] text-[#9299A5] uppercase tracking-wider block mb-1">
                  Toggle Columns
                </span>
                {profile.headers.map((h) => {
                  const isVisible = visibleColumns.has(h);
                  return (
                    <button
                      key={h}
                      onClick={() => toggleColumn(h)}
                      className="w-full flex items-center justify-between px-2 py-1.5 rounded hover:bg-white/5 text-left text-[#F4F0E8]"
                    >
                      <span className="truncate">{h}</span>
                      {isVisible && <Check className="w-3.5 h-3.5 text-[#D6B36A]" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Rows per page selector */}
          <div className="flex items-center space-x-1.5 text-xs font-mono text-[#9299A5]">
            <span>Show:</span>
            <select
              value={rowsPerPage}
              onChange={(e) => {
                setRowsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="px-2 py-1.5 rounded-lg bg-[#0B0D10] border border-white/10 text-xs text-[#F4F0E8] focus:border-[#D6B36A] focus:outline-none"
            >
              <option value={15}>15</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>
        </div>
      </div>

      {/* Spreadsheet Table Container */}
      <div className="rounded-2xl bg-[#151920] border border-white/8 overflow-hidden">
        <div className="overflow-x-auto max-h-[580px]">
          <table className="w-full text-left text-xs font-mono">
            <thead className="sticky top-0 bg-[#1C222B] text-[#D6B36A] uppercase text-[10px] tracking-wider border-b border-white/8 z-10">
              <tr>
                <th className="py-3 px-3 w-12 text-center text-[#9299A5]/60">#</th>
                {displayedHeaders.map((col) => {
                  const isSorted = sortColumn === col;
                  return (
                    <th
                      key={col}
                      onClick={() => handleSort(col)}
                      className="py-3 px-3 font-semibold whitespace-nowrap cursor-pointer hover:bg-white/5 transition-colors select-none"
                    >
                      <div className="flex items-center space-x-1.5">
                        <span>{col}</span>
                        {isSorted ? (
                          sortDirection === 'asc' ? (
                            <ArrowUp className="w-3 h-3 text-[#D6B36A]" />
                          ) : (
                            <ArrowDown className="w-3 h-3 text-[#D6B36A]" />
                          )
                        ) : (
                          <ArrowUpDown className="w-3 h-3 text-[#9299A5]/40" />
                        )}
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>

            <tbody className="divide-y divide-white/5 text-[#F4F0E8]/90">
              {paginatedRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={displayedHeaders.length + 1}
                    className="py-12 text-center text-[#9299A5] italic"
                  >
                    No records matched the current filter.
                  </td>
                </tr>
              ) : (
                paginatedRows.map((row, rIdx) => {
                  const globalIdx = (currentPage - 1) * rowsPerPage + rIdx + 1;
                  return (
                    <tr key={rIdx} className="hover:bg-white/[0.03] transition-colors">
                      <td className="py-2.5 px-3 text-center text-[#9299A5]/50">
                        {globalIdx}
                      </td>
                      {displayedHeaders.map((col) => {
                        const val = row[col];
                        const isNull = val === null || val === undefined || val === '';
                        const isNum = typeof val === 'number';

                        return (
                          <td key={col} className="py-2.5 px-3 whitespace-nowrap">
                            {isNull ? (
                              <span className="px-1.5 py-0.5 rounded text-[10px] bg-red-500/10 text-[#EF4444] border border-red-500/20 italic">
                                missing
                              </span>
                            ) : isNum ? (
                              <span className="text-[#F4F0E8] font-bold">
                                {val > 1000 ? val.toLocaleString() : val}
                              </span>
                            ) : (
                              <span>{String(val)}</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="flex flex-wrap items-center justify-between p-4 border-t border-white/8 text-xs font-mono text-[#9299A5]">
          <div>
            Showing {(currentPage - 1) * rowsPerPage + 1} to{' '}
            {Math.min(currentPage * rowsPerPage, processedRecords.length)} of{' '}
            {processedRecords.length.toLocaleString()} matching records (Total: {records.length.toLocaleString()})
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg bg-[#0B0D10] border border-white/10 hover:border-[#D6B36A] disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-[#F4F0E8] font-bold px-2">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg bg-[#0B0D10] border border-white/10 hover:border-[#D6B36A] disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
