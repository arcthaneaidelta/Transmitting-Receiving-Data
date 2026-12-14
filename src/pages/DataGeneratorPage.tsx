import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Play, Square, Shuffle, Trash2, Save, CheckCircle2, AlertCircle } from 'lucide-react';
import { useSimulation } from '../simulation/SimulationContext';
import {
  bytesToAscii,
  bytesToBinary,
  bytesToDecimal,
  bytesToHex,
  formatBytes,
  parsePayloadInput,
  type DataFormat,
} from '../utils/dataConversion';
import { StatusBadge } from '../components/StatusBadge';

type GenerationMode = 'manual' | 'template' | 'incrementing' | 'random' | 'repeating';
type GeneratorStatus = 'Idle' | 'Configured' | 'Generating' | 'Completed' | 'Error';

export const DataGeneratorPage: React.FC = () => {
  const { presets, savePreset, deletePreset, recordGeneratedPacket, logEvent, notify } = useSimulation();

  const [format, setFormat] = useState<DataFormat>('hex');
  const [mode, setMode] = useState<GenerationMode>('template');
  const [payloadInput, setPayloadInput] = useState<string>('A3 09 1E 03 F5 01 00 2A');
  const [packetLength, setPacketLength] = useState<number>(8);
  const [intervalMs, setIntervalMs] = useState<number>(500);
  const [packetCount, setPacketCount] = useState<number | 'continuous'>(10);
  const [status, setStatus] = useState<GeneratorStatus>('Configured');
  const [generatedCount, setGeneratedCount] = useState<number>(0);
  const [presetName, setPresetName] = useState<string>('');

  const timerRef = useRef<number | null>(null);
  const seqRef = useRef<number>(0);

  const parsed = useMemo(() => parsePayloadInput(payloadInput, format), [payloadInput, format]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  const handleFormatSwitch = (nextFmt: DataFormat) => {
    if (parsed.bytes.length > 0 && !parsed.error) {
      setPayloadInput(formatBytes(parsed.bytes, nextFmt));
    }
    setFormat(nextFmt);
  };

  const handleLoadTemplate = (tplId: string) => {
    const tpl = presets.find((p) => p.id === tplId);
    if (!tpl) return;
    setFormat(tpl.format);
    setPayloadInput(tpl.payload);
    setMode('template');
    setStatus('Configured');
  };

  const handleRandomPayload = () => {
    const len = Math.max(1, Math.min(32, packetLength));
    const bytes = Array.from({ length: len }, () => Math.floor(Math.random() * 256));
    setPayloadInput(formatBytes(bytes, format));
    setStatus('Configured');
  };

  const stopGeneration = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setStatus('Completed');
    notify('info', 'Packet generation stopped.');
  };

  const startGeneration = () => {
    if (parsed.error || parsed.bytes.length === 0) {
      setStatus('Error');
      notify('error', parsed.error ?? 'Invalid payload.');
      return;
    }

    if (timerRef.current) window.clearInterval(timerRef.current);
    setStatus('Generating');
    setGeneratedCount(0);
    seqRef.current = 0;

    const emitOne = () => {
      let bytes = [...parsed.bytes];
      if (mode === 'random') {
        bytes = Array.from({ length: Math.max(1, Math.min(32, packetLength)) }, () =>
          Math.floor(Math.random() * 256)
        );
      } else if (mode === 'incrementing') {
        const idx = bytes.length - 1;
        bytes[idx] = (bytes[idx] + seqRef.current) & 0xff;
      }

      recordGeneratedPacket(bytes, format, 'CH-01');
      seqRef.current += 1;
      setGeneratedCount(seqRef.current);

      if (packetCount !== 'continuous' && seqRef.current >= packetCount) {
        if (timerRef.current) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
        setStatus('Completed');
        logEvent('generator', `Generated ${seqRef.current} simulated packets (${format.toUpperCase()})`);
        notify('success', `Generated ${seqRef.current} packets.`);
      }
    };

    emitOne();
    if (packetCount === 'continuous' || packetCount > 1) {
      timerRef.current = window.setInterval(emitOne, intervalMs);
    }
  };

  const handleSavePreset = () => {
    if (!presetName.trim()) {
      notify('error', 'Enter a preset name first.');
      return;
    }
    if (parsed.error || parsed.bytes.length === 0) {
      notify('error', 'Cannot save an invalid payload.');
      return;
    }
    savePreset({
      name: presetName.trim(),
      format,
      payload: payloadInput,
      description: `Custom ${parsed.bytes.length}-byte ${format.toUpperCase()} preset.`,
    });
    setPresetName('');
  };

  const statusTone =
    status === 'Generating'
      ? 'warning'
      : status === 'Completed'
      ? 'success'
      : status === 'Error'
      ? 'error'
      : 'neutral';

  return (
    <div className="space-y-4">
      {/* Header Status */}
      <div className="bg-white border border-[#E3E7E0] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-[#222B29]">Data Generator</h2>
          <p className="text-xs text-[#68736D] mt-0.5">
            Construct structured payloads, configure output parameters, and generate simulated frames.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono text-[#68736D] tabular-nums">
            Generated: <strong className="text-[#222B29]">{generatedCount}</strong>
          </span>
          <StatusBadge tone={statusTone} dot>
            {status}
          </StatusBadge>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Configuration & Templates */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border border-[#E3E7E0] rounded-xl p-4 space-y-4">
            <h3 className="text-xs font-semibold text-[#222B29]">Generator Parameters</h3>

            <div>
              <label className="block text-[11px] font-mono uppercase text-[#68736D] mb-1.5">
                Data Format (Auto-converts payload)
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {(['hex', 'binary', 'decimal', 'ascii'] as DataFormat[]).map((fmt) => (
                  <button
                    key={fmt}
                    onClick={() => handleFormatSwitch(fmt)}
                    className={`py-1.5 rounded-lg text-xs font-mono uppercase border transition-colors ${
                      format === fmt
                        ? 'bg-[#DCE7DF] text-[#365D50] border-[#BBD2C3] font-semibold'
                        : 'bg-white text-[#68736D] border-[#E3E7E0] hover:bg-[#F5F6F2]'
                    }`}
                  >
                    {fmt}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-[11px] text-[#68736D] mb-1">Generation Mode</label>
                <select
                  value={mode}
                  onChange={(e) => setMode(e.target.value as GenerationMode)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#E3E7E0] bg-[#F5F6F2]"
                >
                  <option value="manual">Manual Payload</option>
                  <option value="template">Predefined Template</option>
                  <option value="incrementing">Incrementing Sequence</option>
                  <option value="random">Random Data</option>
                  <option value="repeating">Repeating Pattern</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-[#68736D] mb-1">Packet Length (Bytes)</label>
                <input
                  type="number"
                  min={1}
                  max={32}
                  value={packetLength}
                  onChange={(e) => setPacketLength(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#E3E7E0] bg-[#F5F6F2] font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#68736D] mb-1">Interval</label>
                <select
                  value={intervalMs}
                  onChange={(e) => setIntervalMs(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#E3E7E0] bg-[#F5F6F2] font-mono"
                >
                  <option value={100}>100 ms</option>
                  <option value={250}>250 ms</option>
                  <option value={500}>500 ms</option>
                  <option value={1000}>1 second</option>
                  <option value={2000}>2 seconds</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-[#68736D] mb-1">Number of Packets</label>
                <select
                  value={packetCount}
                  onChange={(e) =>
                    setPacketCount(e.target.value === 'continuous' ? 'continuous' : Number(e.target.value))
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#E3E7E0] bg-[#F5F6F2] font-mono"
                >
                  <option value={1}>1 packet</option>
                  <option value={10}>10 packets</option>
                  <option value={50}>50 packets</option>
                  <option value={100}>100 packets</option>
                  <option value="continuous">Continuous</option>
                </select>
              </div>
            </div>

            <div className="pt-2 flex gap-2">
              {status !== 'Generating' ? (
                <button
                  onClick={startGeneration}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#365D50] hover:bg-[#2C4C41] text-white text-xs font-medium transition-colors"
                >
                  <Play className="w-3.5 h-3.5" />
                  Generate Packets
                </button>
              ) : (
                <button
                  onClick={stopGeneration}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#B65F59] hover:bg-[#9E4F4A] text-white text-xs font-medium transition-colors"
                >
                  <Square className="w-3.5 h-3.5" />
                  Stop Generation
                </button>
              )}
            </div>
          </div>

          {/* Predefined Templates & Presets */}
          <div className="bg-white border border-[#E3E7E0] rounded-xl p-4 space-y-3">
            <h3 className="text-xs font-semibold text-[#222B29]">Templates &amp; Saved Presets</h3>
            <div className="space-y-1.5 max-h-[220px] overflow-y-auto">
              {presets.map((tpl) => (
                <div
                  key={tpl.id}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-lg border border-[#E3E7E0] hover:bg-[#F5F6F2] transition-colors"
                >
                  <button
                    onClick={() => handleLoadTemplate(tpl.id)}
                    className="text-left flex-1 min-w-0"
                  >
                    <div className="text-xs font-medium text-[#222B29] truncate">{tpl.name}</div>
                    <div className="text-[11px] font-mono text-[#68736D] truncate mt-0.5">{tpl.payload}</div>
                  </button>
                  {!tpl.id.startsWith('tpl-') && (
                    <button
                      onClick={() => deletePreset(tpl.id)}
                      className="p-1 text-[#929A94] hover:text-[#B65F59]"
                      aria-label={`Delete ${tpl.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-[#E3E7E0] flex gap-2">
              <input
                type="text"
                value={presetName}
                onChange={(e) => setPresetName(e.target.value)}
                placeholder="Save current payload as preset..."
                className="flex-1 px-2.5 py-1.5 rounded-lg border border-[#E3E7E0] bg-[#F5F6F2] text-xs"
              />
              <button
                onClick={handleSavePreset}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E3E7E0] bg-white hover:bg-[#EEF0EA] text-xs font-medium text-[#222B29]"
              >
                <Save className="w-3.5 h-3.5" />
                Save
              </button>
            </div>
          </div>
        </div>

        {/* Right: Payload Editor & Live Multi-Format Preview */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white border border-[#E3E7E0] rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-semibold text-[#222B29]">
                Payload Editor (<span className="font-mono uppercase text-[#365D50]">{format}</span>)
              </h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleRandomPayload}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#E3E7E0] bg-white hover:bg-[#EEF0EA] text-xs text-[#222B29]"
                >
                  <Shuffle className="w-3.5 h-3.5 text-[#68736D]" />
                  Random
                </button>
                <button
                  onClick={() => setPayloadInput('')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#E3E7E0] bg-white hover:bg-[#F6E8E7] text-xs text-[#B65F59]"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Clear
                </button>
              </div>
            </div>

            <textarea
              rows={3}
              value={payloadInput}
              onChange={(e) => setPayloadInput(e.target.value)}
              placeholder={
                format === 'hex'
                  ? 'A3 1F 08 7C 2B 90 44 01'
                  : format === 'binary'
                  ? '10100011 00011111'
                  : format === 'decimal'
                  ? '163, 31, 8, 124'
                  : 'DATUM TEST'
              }
              className="w-full p-3 rounded-lg border border-[#E3E7E0] bg-[#F5F6F2] font-mono text-xs text-[#222B29] focus:outline-none focus:border-[#365D50]"
            />

            {parsed.error ? (
              <div className="flex items-center gap-2 text-xs text-[#B65F59]">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{parsed.error}</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-xs text-[#438568]">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Valid payload — {parsed.bytes.length} bytes ready.</span>
              </div>
            )}
          </div>

          {/* Live Synchronized Preview */}
          <div className="bg-white border border-[#E3E7E0] rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-[#222B29]">Live Multi-Format Preview</h3>
              <span className="text-[11px] font-mono text-[#929A94] tabular-nums">
                Total: {parsed.bytes.length} bytes
              </span>
            </div>

            <div className="space-y-2.5 text-xs font-mono">
              <div className="p-2.5 rounded-lg bg-[#F5F6F2] border border-[#E3E7E0]">
                <div className="text-[10px] uppercase text-[#929A94] mb-1">Hexadecimal</div>
                <div className="text-[#365D50] break-all">
                  {parsed.bytes.length ? bytesToHex(parsed.bytes) : '—'}
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-[#F5F6F2] border border-[#E3E7E0]">
                <div className="text-[10px] uppercase text-[#929A94] mb-1">Binary</div>
                <div className="text-[#222B29] break-all">
                  {parsed.bytes.length ? bytesToBinary(parsed.bytes) : '—'}
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-[#F5F6F2] border border-[#E3E7E0]">
                <div className="text-[10px] uppercase text-[#929A94] mb-1">Decimal</div>
                <div className="text-[#222B29] break-all">
                  {parsed.bytes.length ? bytesToDecimal(parsed.bytes) : '—'}
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-[#F5F6F2] border border-[#E3E7E0]">
                <div className="text-[10px] uppercase text-[#929A94] mb-1">ASCII</div>
                <div className="text-[#222B29] break-all">
                  {parsed.bytes.length ? bytesToAscii(parsed.bytes) : '—'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
