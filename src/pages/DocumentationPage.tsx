import React, { useMemo, useState } from 'react';
import { Search, BookOpen } from 'lucide-react';

const DOC_SECTIONS = [
  {
    id: 'getting-started',
    title: 'Getting Started',
    body: 'DATUM is a unified engineering workstation for simulated data-bus acquisition, packet inspection, binary decoding, payload generation, and live visualization. All operations run locally in your browser without requiring external hardware.',
    example: 'Workflow: Data Acquisition (Connect) -> Packet Inspector -> Data Decoder -> Visualization',
  },
  {
    id: 'connection-config',
    title: 'Connection Configuration',
    body: 'Configure simulated Serial (COM1-COM7, 9600-921600 baud), TCP/IP, UDP, or CAN bus interfaces in the Data Acquisition module. Changing the interface type dynamically updates the required transport parameters.',
    example: 'Serial Preset: COM3 | 115200 baud | 8N1 | Flow Control: None',
  },
  {
    id: 'data-acquisition',
    title: 'Data Acquisition',
    body: 'Once connected, the local simulation engine emits structured telemetry frames at configurable speeds (Slow, Normal, Fast). You can pause, resume, filter by channel, or clear the bounded in-memory buffer.',
    example: 'RX Frame: A3 09 1E 03 F5 01 00 2A (8 bytes, CH-01)',
  },
  {
    id: 'packet-inspection',
    title: 'Packet Inspection',
    body: 'Inspect any captured RX or TX packet across four synchronized representations—Hexadecimal, Binary, Decimal, and ASCII—all derived from the exact same underlying byte array. Click any byte to inspect its offset and representations.',
    example: 'Byte 0xA3 -> Binary: 10100011 | Decimal: 163 | ASCII: .',
  },
  {
    id: 'decoder-config',
    title: 'Decoder Configuration',
    body: 'Select a predefined decoder profile or customize field mappings with byte offsets, lengths, data types (UINT8-32, INT8-32, FLOAT32, ASCII, Bitfield), endianness (Big/Little), and scale factors.',
    example: 'Temperature: Offset 1, Length 2, INT16 (BE), Scale 0.01 -> 0x091E = 23.34 °C',
  },
  {
    id: 'data-generation',
    title: 'Data Generation & Transmission',
    body: 'Construct payloads manually or from templates, auto-convert between formats, save local presets, and transmit repeated frames via the Transmit Console when a simulated interface is connected.',
    example: 'Template 01: A3 09 1E 03 F5 01 00 2A | Interval: 500 ms | Count: 10',
  },
];

export const DocumentationPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [activeId, setActiveId] = useState(DOC_SECTIONS[0].id);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return DOC_SECTIONS;
    return DOC_SECTIONS.filter(
      (s) => s.title.toLowerCase().includes(q) || s.body.toLowerCase().includes(q)
    );
  }, [search]);

  const activeSection = filtered.find((s) => s.id === activeId) ?? filtered[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <div className="lg:col-span-4 bg-white border border-[#E3E7E0] rounded-xl p-4 space-y-3 h-fit">
        <div className="relative">
          <Search className="w-4 h-4 text-[#929A94] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search documentation..."
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#F5F6F2] border border-[#E3E7E0] rounded-lg focus:outline-none focus:border-[#365D50]"
          />
        </div>
        <nav className="space-y-1">
          {filtered.map((sec) => (
            <button
              key={sec.id}
              onClick={() => setActiveId(sec.id)}
              className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                activeSection?.id === sec.id
                  ? 'bg-[#DCE7DF] text-[#365D50]'
                  : 'text-[#68736D] hover:bg-[#F5F6F2]'
              }`}
            >
              {sec.title}
            </button>
          ))}
        </nav>
      </div>

      <div className="lg:col-span-8 bg-white border border-[#E3E7E0] rounded-xl p-6 space-y-4">
        {activeSection ? (
          <>
            <div className="flex items-center gap-2 text-[#365D50]">
              <BookOpen className="w-4 h-4" />
              <span className="text-[11px] font-mono uppercase tracking-wider">Technical Reference</span>
            </div>
            <h2 className="text-lg font-display font-semibold text-[#222B29]">{activeSection.title}</h2>
            <p className="text-sm text-[#68736D] leading-relaxed">{activeSection.body}</p>
            <div className="p-3.5 rounded-lg bg-[#F5F6F2] border border-[#E3E7E0] font-mono text-xs text-[#222B29]">
              {activeSection.example}
            </div>
          </>
        ) : (
          <div className="text-xs text-[#929A94]">No documentation sections match your search.</div>
        )}
      </div>
    </div>
  );
};
