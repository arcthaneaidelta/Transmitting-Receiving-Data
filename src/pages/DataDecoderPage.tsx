import React, { useMemo, useState } from 'react';
import { Plus, Trash2, Cpu, AlertTriangle } from 'lucide-react';
import { useSimulation } from '../simulation/SimulationContext';
import { DECODER_PROFILES } from '../simulation/sampleData';
import type { DecoderField } from '../simulation/types';
import {
  byteToHex,
  decodeFieldFromBytes,
  type Endianness,
  type FieldDataType,
} from '../utils/dataConversion';
import { StatusBadge } from '../components/StatusBadge';

const DATA_TYPES: FieldDataType[] = [
  'uint8',
  'int8',
  'uint16',
  'int16',
  'uint32',
  'int32',
  'float32',
  'ascii',
  'bitfield',
];

export const DataDecoderPage: React.FC = () => {
  const {
    packets,
    selectedPacket,
    selectPacket,
    decoderProfileId,
    decoderFields,
    selectDecoderProfile,
    setDecoderFields,
  } = useSimulation();

  const [hoveredFieldId, setHoveredFieldId] = useState<string | null>(null);

  const activeBytes = selectedPacket?.bytes ?? [];

  const decodedResults = useMemo(() => {
    return decoderFields.map((field) => ({
      field,
      result: decodeFieldFromBytes(
        activeBytes,
        field.offset,
        field.length,
        field.dataType,
        field.endianness,
        field.scaleFactor
      ),
    }));
  }, [activeBytes, decoderFields]);

  const hoveredField = decoderFields.find((f) => f.id === hoveredFieldId) ?? null;

  const updateField = (id: string, patch: Partial<DecoderField>) => {
    setDecoderFields((prev) => prev.map((f) => (f.id === id ? { ...f, ...patch } : f)));
  };

  const addField = () => {
    const nextOffset = decoderFields.reduce((max, f) => Math.max(max, f.offset + f.length), 0);
    setDecoderFields((prev) => [
      ...prev,
      {
        id: `f-${Date.now()}`,
        name: `Field ${prev.length + 1}`,
        offset: nextOffset,
        length: 1,
        dataType: 'uint8',
        endianness: 'big',
        scaleFactor: 1,
        unit: 'raw',
      },
    ]);
  };

  const removeField = (id: string) => {
    setDecoderFields((prev) => prev.filter((f) => f.id !== id));
  };

  const validCount = decodedResults.filter((r) => r.result.status === 'Valid').length;

  return (
    <div className="space-y-4">
      {/* Decoder Overview Bar */}
      <div className="bg-white border border-[#E3E7E0] rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-center">
        <div>
          <div className="text-[11px] font-mono uppercase text-[#929A94]">Selected Packet</div>
          <select
            value={selectedPacket?.id ?? ''}
            onChange={(e) => selectPacket(e.target.value)}
            className="mt-1 w-full px-2.5 py-1.5 rounded-lg border border-[#E3E7E0] bg-[#F5F6F2] text-xs font-mono text-[#222B29]"
            aria-label="Select packet to decode"
          >
            {packets.slice(0, 30).map((p) => (
              <option key={p.id} value={p.id}>
                {p.id} ({p.length}B — {p.direction})
              </option>
            ))}
          </select>
        </div>

        <div>
          <div className="text-[11px] font-mono uppercase text-[#929A94]">Decoder Profile</div>
          <select
            value={decoderProfileId}
            onChange={(e) => selectDecoderProfile(e.target.value)}
            className="mt-1 w-full px-2.5 py-1.5 rounded-lg border border-[#E3E7E0] bg-[#F5F6F2] text-xs text-[#222B29]"
            aria-label="Select decoder profile"
          >
            {DECODER_PROFILES.map((prof) => (
              <option key={prof.id} value={prof.id}>
                {prof.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <div className="text-[11px] font-mono uppercase text-[#929A94]">Payload Length</div>
          <div className="mt-1 text-sm font-mono font-semibold text-[#222B29] tabular-nums">
            {activeBytes.length} bytes
          </div>
        </div>

        <div>
          <div className="text-[11px] font-mono uppercase text-[#929A94]">Decoding Status</div>
          <div className="mt-1 flex items-center gap-2">
            <StatusBadge tone={validCount === decodedResults.length ? 'success' : 'warning'} dot>
              {validCount}/{decodedResults.length} Fields Valid
            </StatusBadge>
          </div>
        </div>
      </div>

      {/* Visual Byte-to-Field Link */}
      <div className="bg-white border border-[#E3E7E0] rounded-xl p-4">
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-[#365D50]" />
            <span className="text-xs font-semibold text-[#222B29]">Payload Byte Map</span>
          </div>
          <span className="text-[11px] text-[#68736D]">
            Hover a decoded field below to highlight its source bytes
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5 p-3 rounded-lg bg-[#F5F6F2] border border-[#E3E7E0] font-mono text-xs">
          {activeBytes.map((b, idx) => {
            const isHighlighted =
              hoveredField !== null &&
              idx >= hoveredField.offset &&
              idx < hoveredField.offset + hoveredField.length;
            return (
              <div
                key={idx}
                className={`flex flex-col items-center px-2 py-1 rounded border transition-colors ${
                  isHighlighted
                    ? 'bg-[#365D50] text-white border-[#365D50]'
                    : 'bg-white text-[#222B29] border-[#E3E7E0]'
                }`}
              >
                <span className="text-[9px] opacity-70">[{idx}]</span>
                <span className="font-semibold">{byteToHex(b)}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Decoded Output Table */}
      <div className="bg-white border border-[#E3E7E0] rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-[#E3E7E0] flex items-center justify-between">
          <h2 className="text-xs font-semibold text-[#222B29]">Live Decoded Output</h2>
          <span className="text-[11px] font-mono text-[#929A94]">Updates immediately on rule change</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-[#FAFBF8] text-[#68736D] font-mono text-[11px] border-b border-[#E3E7E0]">
              <tr>
                <th className="py-2 px-3 font-medium">Field</th>
                <th className="py-2 px-3 font-medium">Range</th>
                <th className="py-2 px-3 font-medium">Raw Hex</th>
                <th className="py-2 px-3 font-medium">Interpreted Value</th>
                <th className="py-2 px-3 font-medium">Unit</th>
                <th className="py-2 px-3 font-medium">Type</th>
                <th className="py-2 px-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3E7E0] tabular-nums">
              {decodedResults.map(({ field, result }) => (
                <tr
                  key={field.id}
                  onMouseEnter={() => setHoveredFieldId(field.id)}
                  onMouseLeave={() => setHoveredFieldId(null)}
                  className="hover:bg-[#DCE7DF]/40 transition-colors"
                >
                  <td className="py-2.5 px-3 font-medium text-[#222B29]">{field.name}</td>
                  <td className="py-2.5 px-3 font-mono text-[#68736D]">
                    [{field.offset}..{field.offset + field.length - 1}]
                  </td>
                  <td className="py-2.5 px-3 font-mono text-[#68736D]">{result.rawHex}</td>
                  <td className="py-2.5 px-3 font-mono font-semibold text-[#365D50]">
                    {result.interpretedValue}
                  </td>
                  <td className="py-2.5 px-3 text-[#68736D]">{field.unit}</td>
                  <td className="py-2.5 px-3 font-mono uppercase text-[#68736D]">
                    {field.dataType} ({field.endianness === 'big' ? 'BE' : 'LE'})
                  </td>
                  <td className="py-2.5 px-3">
                    {result.status === 'Valid' ? (
                      <StatusBadge tone="success">Valid</StatusBadge>
                    ) : (
                      <span
                        className="inline-flex items-center gap-1 text-[11px] text-[#B65F59]"
                        title={result.error}
                      >
                        <AlertTriangle className="w-3.5 h-3.5" />
                        {result.status}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Field Mapping Editor */}
      <div className="bg-white border border-[#E3E7E0] rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-[#E3E7E0] flex items-center justify-between">
          <div>
            <h2 className="text-xs font-semibold text-[#222B29]">Field Mapping Editor</h2>
            <p className="text-[11px] text-[#68736D]">
              Configure byte offsets, data types, endianness, and scaling factors.
            </p>
          </div>
          <button
            onClick={addField}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#365D50] hover:bg-[#2C4C41] text-white text-xs font-medium transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Field
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-[#FAFBF8] text-[#68736D] font-mono text-[11px] border-b border-[#E3E7E0]">
              <tr>
                <th className="py-2 px-3 font-medium">Name</th>
                <th className="py-2 px-3 font-medium">Offset</th>
                <th className="py-2 px-3 font-medium">Length</th>
                <th className="py-2 px-3 font-medium">Data Type</th>
                <th className="py-2 px-3 font-medium">Endianness</th>
                <th className="py-2 px-3 font-medium">Scale</th>
                <th className="py-2 px-3 font-medium">Unit</th>
                <th className="py-2 px-3 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3E7E0]">
              {decoderFields.map((field) => (
                <tr key={field.id} className="hover:bg-[#F5F6F2]">
                  <td className="py-2 px-3">
                    <input
                      type="text"
                      value={field.name}
                      onChange={(e) => updateField(field.id, { name: e.target.value })}
                      className="w-32 px-2 py-1 rounded border border-[#E3E7E0] bg-white text-xs"
                    />
                  </td>
                  <td className="py-2 px-3">
                    <input
                      type="number"
                      min={0}
                      value={field.offset}
                      onChange={(e) => updateField(field.id, { offset: Number(e.target.value) })}
                      className="w-16 px-2 py-1 rounded border border-[#E3E7E0] bg-white font-mono text-xs"
                    />
                  </td>
                  <td className="py-2 px-3">
                    <input
                      type="number"
                      min={1}
                      max={16}
                      value={field.length}
                      onChange={(e) => updateField(field.id, { length: Number(e.target.value) })}
                      className="w-16 px-2 py-1 rounded border border-[#E3E7E0] bg-white font-mono text-xs"
                    />
                  </td>
                  <td className="py-2 px-3">
                    <select
                      value={field.dataType}
                      onChange={(e) => updateField(field.id, { dataType: e.target.value as FieldDataType })}
                      className="px-2 py-1 rounded border border-[#E3E7E0] bg-white font-mono text-xs"
                    >
                      {DATA_TYPES.map((dt) => (
                        <option key={dt} value={dt}>
                          {dt}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-2 px-3">
                    <select
                      value={field.endianness}
                      onChange={(e) => updateField(field.id, { endianness: e.target.value as Endianness })}
                      className="px-2 py-1 rounded border border-[#E3E7E0] bg-white text-xs"
                    >
                      <option value="big">Big-endian</option>
                      <option value="little">Little-endian</option>
                    </select>
                  </td>
                  <td className="py-2 px-3">
                    <input
                      type="number"
                      step="0.01"
                      value={field.scaleFactor}
                      onChange={(e) => updateField(field.id, { scaleFactor: Number(e.target.value) })}
                      className="w-20 px-2 py-1 rounded border border-[#E3E7E0] bg-white font-mono text-xs"
                    />
                  </td>
                  <td className="py-2 px-3">
                    <input
                      type="text"
                      value={field.unit}
                      onChange={(e) => updateField(field.id, { unit: e.target.value })}
                      className="w-16 px-2 py-1 rounded border border-[#E3E7E0] bg-white text-xs"
                    />
                  </td>
                  <td className="py-2 px-3 text-right">
                    <button
                      onClick={() => removeField(field.id)}
                      className="p-1.5 rounded text-[#929A94] hover:text-[#B65F59] hover:bg-[#F6E8E7]"
                      aria-label={`Remove ${field.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
