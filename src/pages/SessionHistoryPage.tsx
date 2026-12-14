import React, { useMemo, useState } from 'react';
import { Download, Search, Trash2, ArrowUpDown } from 'lucide-react';
import { useSimulation } from '../simulation/SimulationContext';
import { formatTimestamp } from '../utils/dataConversion';
import { StatusBadge } from '../components/StatusBadge';
import type { EventLogEntry } from '../simulation/types';

export const SessionHistoryPage: React.FC = () => {
  const { events, clearEvents, settings, notify } = useSimulation();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | EventLogEntry['type']>('all');
  const [sortDesc, setSortDesc] = useState(true);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = events.filter((e) => {
      if (typeFilter !== 'all' && e.type !== typeFilter) return false;
      if (q && !e.message.toLowerCase().includes(q) && !(e.detail ?? '').toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
    return sortDesc ? list : [...list].reverse();
  }, [events, search, typeFilter, sortDesc]);

  const exportFile = (format: 'csv' | 'json') => {
    let content = '';
    let mime = 'application/json';
    if (format === 'json') {
      content = JSON.stringify(filtered, null, 2);
    } else {
      mime = 'text/csv;charset=utf-8;';
      const header = 'id,timestamp,type,message,detail\n';
      const rows = filtered
        .map(
          (e) =>
            `"${e.id}","${new Date(e.timestamp).toISOString()}","${e.type}","${e.message.replace(/"/g, '""')}","${(e.detail ?? '').replace(/"/g, '""')}"`
        )
        .join('\n');
      content = header + rows;
    }

    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `datum-session-history.${format}`;
    a.click();
    URL.revokeObjectURL(url);
    notify('success', `Exported ${filtered.length} events as ${format.toUpperCase()}.`);
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="bg-white border border-[#E3E7E0] rounded-xl p-3 flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-[#929A94] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search session events..."
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#F5F6F2] border border-[#E3E7E0] rounded-lg focus:outline-none focus:border-[#365D50]"
          />
        </div>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as 'all' | EventLogEntry['type'])}
          className="px-2.5 py-1.5 rounded-lg text-xs border border-[#E3E7E0] bg-white"
          aria-label="Filter by activity type"
        >
          <option value="all">All Activity</option>
          <option value="connection">Connection</option>
          <option value="acquisition">Acquisition</option>
          <option value="decoder">Decoder</option>
          <option value="generator">Generator</option>
          <option value="transmission">Transmission</option>
        </select>

        <button
          onClick={() => setSortDesc((s) => !s)}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs border border-[#E3E7E0] bg-white hover:bg-[#EEF0EA]"
        >
          <ArrowUpDown className="w-3.5 h-3.5" />
          {sortDesc ? 'Newest' : 'Oldest'}
        </button>

        <button
          onClick={() => exportFile('csv')}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs border border-[#E3E7E0] bg-white hover:bg-[#EEF0EA] text-[#222B29]"
        >
          <Download className="w-3.5 h-3.5 text-[#365D50]" />
          Export CSV
        </button>
        <button
          onClick={() => exportFile('json')}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs border border-[#E3E7E0] bg-white hover:bg-[#EEF0EA] text-[#222B29]"
        >
          <Download className="w-3.5 h-3.5 text-[#365D50]" />
          Export JSON
        </button>

        <button
          onClick={clearEvents}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs border border-[#E3E7E0] bg-white hover:bg-[#F6E8E7] text-[#B65F59]"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Clear
        </button>
      </div>

      {/* Events Table */}
      <div className="bg-white border border-[#E3E7E0] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-[#FAFBF8] text-[#68736D] font-mono text-[11px] border-b border-[#E3E7E0]">
              <tr>
                <th className="py-2.5 px-4 font-medium">Timestamp</th>
                <th className="py-2.5 px-4 font-medium">Category</th>
                <th className="py-2.5 px-4 font-medium">Event</th>
                <th className="py-2.5 px-4 font-medium">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3E7E0] tabular-nums">
              {filtered.map((ev) => (
                <tr key={ev.id} className="hover:bg-[#F5F6F2]">
                  <td className="py-2.5 px-4 font-mono text-[#68736D] whitespace-nowrap">
                    {formatTimestamp(ev.timestamp, settings.showMilliseconds)}
                  </td>
                  <td className="py-2.5 px-4">
                    <StatusBadge
                      tone={
                        ev.type === 'connection'
                          ? 'brand'
                          : ev.type === 'transmission'
                          ? 'success'
                          : 'neutral'
                      }
                    >
                      {ev.type.toUpperCase()}
                    </StatusBadge>
                  </td>
                  <td className="py-2.5 px-4 text-[#222B29] font-medium">{ev.message}</td>
                  <td className="py-2.5 px-4 font-mono text-[#68736D]">{ev.detail ?? '—'}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-10 text-center text-xs text-[#929A94]">
                    No session events recorded.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
