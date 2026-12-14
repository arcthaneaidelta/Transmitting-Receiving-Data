import React, { useMemo, useState } from 'react';
import { Copy, Search, X, ArrowUpDown, Binary } from 'lucide-react';
import { useSimulation } from '../simulation/SimulationContext';
import {
  byteToAscii,
  byteToBinary,
  byteToDecimal,
  byteToHex,
  bytesToBinary,
  bytesToDecimal,
  bytesToHex,
  formatTimestamp,
  type DataFormat,
} from '../utils/dataConversion';
import { StatusBadge } from '../components/StatusBadge';

export const PacketInspectorPage: React.FC = () => {
  const { packets, selectedPacket, selectPacket, settings, notify } = useSimulation();

  const [search, setSearch] = useState('');
  const [directionFilter, setDirectionFilter] = useState<'ALL' | 'RX' | 'TX'>('ALL');
  const [channelFilter, setChannelFilter] = useState<string>('ALL');
  const [sortDesc, setSortDesc] = useState(true);
  const [activeTab, setActiveTab] = useState<DataFormat>(settings.defaultFormat);
  const [selectedByteIndices, setSelectedByteIndices] = useState<number[]>([0]);

  const channels = useMemo(() => {
    const set = new Set(packets.map((p) => p.channel));
    return ['ALL', ...Array.from(set)];
  }, [packets]);

  const filteredPackets = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = packets.filter((p) => {
      if (directionFilter !== 'ALL' && p.direction !== directionFilter) return false;
      if (channelFilter !== 'ALL' && p.channel !== channelFilter) return false;
      if (q) {
        const hex = bytesToHex(p.bytes).toLowerCase();
        if (!p.id.toLowerCase().includes(q) && !hex.includes(q) && !p.channel.toLowerCase().includes(q)) {
          return false;
        }
      }
      return true;
    });
    return sortDesc ? list : [...list].reverse();
  }, [packets, directionFilter, channelFilter, search, sortDesc]);

  const handleByteClick = (idx: number, e: React.MouseEvent) => {
    if (e.shiftKey || e.ctrlKey || e.metaKey) {
      setSelectedByteIndices((prev) =>
        prev.includes(idx) ? (prev.length > 1 ? prev.filter((i) => i !== idx) : prev) : [...prev, idx].sort((a, b) => a - b)
      );
    } else {
      setSelectedByteIndices([idx]);
    }
  };

  const copyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      notify('success', `Copied ${label} to clipboard.`);
    } catch {
      notify('error', 'Clipboard access unavailable.');
    }
  };

  const activeBytes = selectedPacket?.bytes ?? [];
  const primaryByteIdx = selectedByteIndices[0] ?? 0;
  const primaryByte = activeBytes[primaryByteIdx];

  return (
    <div className="space-y-4">
      {/* Top Filter Toolbar */}
      <div className="bg-white border border-[#E3E7E0] rounded-xl p-3 flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-[#929A94] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search packet ID, hex bytes, or channel..."
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#F5F6F2] border border-[#E3E7E0] rounded-lg focus:outline-none focus:border-[#365D50]"
          />
        </div>

        <div className="flex items-center gap-1.5">
          {(['ALL', 'RX', 'TX'] as const).map((dir) => (
            <button
              key={dir}
              onClick={() => setDirectionFilter(dir)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                directionFilter === dir
                  ? 'bg-[#DCE7DF] text-[#365D50] border-[#BBD2C3]'
                  : 'bg-white text-[#68736D] border-[#E3E7E0] hover:bg-[#EEF0EA]'
              }`}
            >
              {dir}
            </button>
          ))}
        </div>

        <select
          value={channelFilter}
          onChange={(e) => setChannelFilter(e.target.value)}
          className="px-2.5 py-1.5 rounded-lg text-xs bg-white border border-[#E3E7E0] text-[#222B29] focus:outline-none focus:border-[#365D50]"
          aria-label="Filter by channel"
        >
          {channels.map((ch) => (
            <option key={ch} value={ch}>
              {ch === 'ALL' ? 'All Channels' : ch}
            </option>
          ))}
        </select>

        <button
          onClick={() => setSortDesc((s) => !s)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs border border-[#E3E7E0] bg-white text-[#68736D] hover:bg-[#EEF0EA]"
        >
          <ArrowUpDown className="w-3.5 h-3.5" />
          {sortDesc ? 'Newest' : 'Oldest'}
        </button>

        {(search || directionFilter !== 'ALL' || channelFilter !== 'ALL') && (
          <button
            onClick={() => {
              setSearch('');
              setDirectionFilter('ALL');
              setChannelFilter('ALL');
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs text-[#B65F59] hover:bg-[#F6E8E7]"
          >
            <X className="w-3.5 h-3.5" />
            Clear
          </button>
        )}
      </div>

      {/* Main Split Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Packet Table */}
        <div className="xl:col-span-5 bg-white border border-[#E3E7E0] rounded-xl overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-[#E3E7E0] flex items-center justify-between">
            <span className="text-xs font-semibold text-[#222B29]">
              Captured Packets ({filteredPackets.length})
            </span>
            <span className="text-[11px] font-mono text-[#929A94]">Click row to inspect</span>
          </div>
          <div className="overflow-x-auto max-h-[520px] overflow-y-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-[#FAFBF8] text-[#68736D] font-mono text-[11px] sticky top-0 border-b border-[#E3E7E0]">
                <tr>
                  <th className="py-2 px-3 font-medium">ID</th>
                  <th className="py-2 px-3 font-medium">Time</th>
                  <th className="py-2 px-3 font-medium">Dir</th>
                  <th className="py-2 px-3 font-medium">Len</th>
                  <th className="py-2 px-3 font-medium">Ch</th>
                  <th className="py-2 px-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3E7E0] tabular-nums">
                {filteredPackets.map((pkt) => {
                  const isSelected = selectedPacket?.id === pkt.id;
                  return (
                    <tr
                      key={pkt.id}
                      onClick={() => {
                        selectPacket(pkt.id);
                        setSelectedByteIndices([0]);
                      }}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-[#DCE7DF]/60' : 'hover:bg-[#F5F6F2]'
                      }`}
                    >
                      <td className="py-2 px-3 font-mono font-medium text-[#222B29]">{pkt.id}</td>
                      <td className="py-2 px-3 font-mono text-[#68736D]">
                        {formatTimestamp(pkt.timestamp, settings.showMilliseconds)}
                      </td>
                      <td className="py-2 px-3">
                        <StatusBadge tone={pkt.direction === 'RX' ? 'brand' : 'neutral'}>
                          {pkt.direction}
                        </StatusBadge>
                      </td>
                      <td className="py-2 px-3 font-mono text-[#68736D]">{pkt.length}B</td>
                      <td className="py-2 px-3 font-mono text-[#68736D]">{pkt.channel}</td>
                      <td className="py-2 px-3">
                        <StatusBadge
                          tone={
                            pkt.status === 'Warning'
                              ? 'warning'
                              : pkt.status === 'Failed'
                              ? 'error'
                              : 'success'
                          }
                        >
                          {pkt.status}
                        </StatusBadge>
                      </td>
                    </tr>
                  );
                })}
                {filteredPackets.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-xs text-[#929A94]">
                      No packets match the current filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Raw Data Viewer + Byte Inspector */}
        <div className="xl:col-span-7 space-y-4">
          {selectedPacket ? (
            <>
              <div className="bg-white border border-[#E3E7E0] rounded-xl overflow-hidden">
                <div className="px-4 py-3 border-b border-[#E3E7E0] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Binary className="w-4 h-4 text-[#365D50]" />
                    <span className="text-xs font-semibold text-[#222B29]">
                      Payload Inspector — <span className="font-mono">{selectedPacket.id}</span>
                    </span>
                    <span className="text-[11px] font-mono text-[#929A94]">
                      ({selectedPacket.length} bytes)
                    </span>
                  </div>

                  {/* Format Tabs */}
                  <div className="flex items-center bg-[#EEF0EA] p-0.5 rounded-lg border border-[#E3E7E0]">
                    {(['hex', 'binary', 'decimal', 'ascii'] as DataFormat[]).map((fmt) => (
                      <button
                        key={fmt}
                        onClick={() => setActiveTab(fmt)}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-mono uppercase transition-colors ${
                          activeTab === fmt
                            ? 'bg-white text-[#365D50] font-semibold shadow-xs'
                            : 'text-[#68736D] hover:text-[#222B29]'
                        }`}
                      >
                        {fmt}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Interactive Byte Grid */}
                <div className="p-4">
                  <div className="text-[11px] text-[#68736D] mb-2.5 flex items-center justify-between">
                    <span>Click any byte to inspect. Hold Shift/Ctrl to select multiple bytes.</span>
                    <span className="font-mono text-[#929A94]">
                      Selected: {selectedByteIndices.map((i) => `[${i}]`).join(', ')}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5 p-3 rounded-lg bg-[#F5F6F2] border border-[#E3E7E0] font-mono text-xs">
                    {activeBytes.map((b, idx) => {
                      const isSel = selectedByteIndices.includes(idx);
                      const display =
                        activeTab === 'hex'
                          ? byteToHex(b)
                          : activeTab === 'binary'
                          ? byteToBinary(b)
                          : activeTab === 'decimal'
                          ? byteToDecimal(b)
                          : byteToAscii(b);
                      return (
                        <button
                          key={idx}
                          onClick={(e) => handleByteClick(idx, e)}
                          className={`px-2 py-1.5 rounded border transition-colors tabular-nums ${
                            isSel
                              ? 'bg-[#365D50] text-white border-[#365D50]'
                              : 'bg-white text-[#222B29] border-[#E3E7E0] hover:border-[#789487]'
                          }`}
                          title={`Offset ${idx} (0x${byteToHex(b)})`}
                        >
                          {display}
                        </button>
                      );
                    })}
                  </div>

                  {/* Copy Actions */}
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => copyText(bytesToHex(activeBytes), 'hexadecimal payload')}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs border border-[#E3E7E0] bg-white hover:bg-[#EEF0EA] text-[#222B29]"
                    >
                      <Copy className="w-3.5 h-3.5 text-[#68736D]" />
                      Copy Hex
                    </button>
                    <button
                      onClick={() => copyText(bytesToBinary(activeBytes), 'binary payload')}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs border border-[#E3E7E0] bg-white hover:bg-[#EEF0EA] text-[#222B29]"
                    >
                      <Copy className="w-3.5 h-3.5 text-[#68736D]" />
                      Copy Binary
                    </button>
                    <button
                      onClick={() => copyText(bytesToDecimal(activeBytes), 'decimal payload')}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs border border-[#E3E7E0] bg-white hover:bg-[#EEF0EA] text-[#222B29]"
                    >
                      <Copy className="w-3.5 h-3.5 text-[#68736D]" />
                      Copy Decimal
                    </button>
                    {primaryByte !== undefined && (
                      <button
                        onClick={() =>
                          copyText(
                            `Offset ${primaryByteIdx}: 0x${byteToHex(primaryByte)} (${byteToDecimal(primaryByte)})`,
                            'selected byte'
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs border border-[#BBD2C3] bg-[#DCE7DF]/60 hover:bg-[#DCE7DF] text-[#365D50]"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        Copy Selected Byte
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Selected Byte Detail Panel */}
              {primaryByte !== undefined && (
                <div className="bg-white border border-[#E3E7E0] rounded-xl p-4">
                  <div className="text-xs font-semibold text-[#222B29] mb-3">
                    Byte Detail — Offset <span className="font-mono text-[#365D50]">[{primaryByteIdx}]</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    <div className="p-2.5 rounded-lg bg-[#F5F6F2] border border-[#E3E7E0]">
                      <div className="text-[10px] font-mono uppercase text-[#929A94]">Offset</div>
                      <div className="text-sm font-mono font-semibold text-[#222B29] mt-0.5 tabular-nums">
                        {primaryByteIdx} (0x{primaryByteIdx.toString(16).toUpperCase()})
                      </div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-[#F5F6F2] border border-[#E3E7E0]">
                      <div className="text-[10px] font-mono uppercase text-[#929A94]">Hexadecimal</div>
                      <div className="text-sm font-mono font-semibold text-[#365D50] mt-0.5 tabular-nums">
                        0x{byteToHex(primaryByte)}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-[#F5F6F2] border border-[#E3E7E0]">
                      <div className="text-[10px] font-mono uppercase text-[#929A94]">Binary</div>
                      <div className="text-sm font-mono font-semibold text-[#222B29] mt-0.5 tabular-nums">
                        {byteToBinary(primaryByte)}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-[#F5F6F2] border border-[#E3E7E0]">
                      <div className="text-[10px] font-mono uppercase text-[#929A94]">Decimal</div>
                      <div className="text-sm font-mono font-semibold text-[#222B29] mt-0.5 tabular-nums">
                        {byteToDecimal(primaryByte)}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-[#F5F6F2] border border-[#E3E7E0]">
                      <div className="text-[10px] font-mono uppercase text-[#929A94]">ASCII</div>
                      <div className="text-sm font-mono font-semibold text-[#222B29] mt-0.5">
                        {byteToAscii(primaryByte)}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="bg-white border border-[#E3E7E0] rounded-xl p-10 text-center text-xs text-[#929A94]">
              Select a packet from the table to inspect its payload.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
