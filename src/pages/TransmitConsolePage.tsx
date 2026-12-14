import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Send, Pause, Square, CheckCircle2, AlertCircle } from 'lucide-react';
import { useSimulation } from '../simulation/SimulationContext';
import { bytesToHex, formatTimestamp, parsePayloadInput, type DataFormat } from '../utils/dataConversion';
import { StatusBadge } from '../components/StatusBadge';

type TxStatus = 'Prepared' | 'Sending' | 'Completed' | 'Paused' | 'Failed';

export const TransmitConsolePage: React.FC = () => {
  const navigate = useNavigate();
  const {
    connectionStatus,
    connectionConfig,
    packets,
    selectPacket,
    transmitPacket,
    presets,
    settings,
    notify,
  } = useSimulation();

  const [channel, setChannel] = useState('CH-01');
  const [outputFormat, setOutputFormat] = useState<DataFormat>('hex');
  const [intervalMs, setIntervalMs] = useState(400);
  const [repetitions, setRepetitions] = useState(5);
  const [payloadText, setPayloadText] = useState('A3 09 1E 03 F5 01 00 2A');
  const [txStatus, setTxStatus] = useState<TxStatus>('Prepared');
  const [sentProgress, setSentProgress] = useState(0);

  const timerRef = useRef<number | null>(null);
  const countRef = useRef(0);

  const parsed = useMemo(() => parsePayloadInput(payloadText, outputFormat), [payloadText, outputFormat]);
  const txHistory = useMemo(() => packets.filter((p) => p.direction === 'TX'), [packets]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  const stopTx = (nextState: TxStatus = 'Prepared') => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setTxStatus(nextState);
  };

  const handlePrepare = () => {
    if (parsed.error || parsed.bytes.length === 0) {
      setTxStatus('Failed');
      notify('error', parsed.error ?? 'Invalid payload.');
      return;
    }
    setSentProgress(0);
    setTxStatus('Prepared');
    notify('info', `Prepared ${parsed.bytes.length}-byte payload for ${channel}.`);
  };

  const handleTransmit = () => {
    if (parsed.error || parsed.bytes.length === 0) {
      setTxStatus('Failed');
      notify('error', parsed.error ?? 'Invalid payload.');
      return;
    }

    if (connectionStatus !== 'Connected') {
      setTxStatus('Failed');
      notify('error', 'No active simulated connection. Connect in Data Acquisition first.');
      return;
    }

    if (timerRef.current) window.clearInterval(timerRef.current);
    setTxStatus('Sending');
    countRef.current = 0;
    setSentProgress(0);

    const sendOne = () => {
      const ok = transmitPacket(parsed.bytes, outputFormat, channel);
      if (!ok) {
        stopTx('Failed');
        return;
      }
      countRef.current += 1;
      setSentProgress(countRef.current);
      if (countRef.current >= repetitions) {
        stopTx('Completed');
        notify('success', `Transmitted ${repetitions} simulated frames on ${channel}.`);
      }
    };

    sendOne();
    if (repetitions > 1) {
      timerRef.current = window.setInterval(sendOne, intervalMs);
    }
  };

  const statusTone =
    txStatus === 'Sending'
      ? 'warning'
      : txStatus === 'Completed'
      ? 'success'
      : txStatus === 'Failed'
      ? 'error'
      : 'neutral';

  return (
    <div className="space-y-4">
      {connectionStatus !== 'Connected' && (
        <div className="bg-[#F5EFE2] border border-[#E4D5B7] rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#8E6B32]">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>
              Simulated interface is currently <strong>{connectionStatus}</strong>. Connect an interface before
              transmitting frames.
            </span>
          </div>
          <Link
            to="/workspace/acquisition"
            className="px-3 py-1 rounded-lg bg-[#365D50] text-white font-medium hover:bg-[#2C4C41]"
          >
            Go to Data Acquisition
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Transmission Configuration */}
        <div className="lg:col-span-5 bg-white border border-[#E3E7E0] rounded-xl p-4 space-y-4 h-fit">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#222B29]">Transmission Configuration</h2>
            <StatusBadge tone={statusTone} dot>
              {txStatus}
            </StatusBadge>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block text-[11px] text-[#68736D] mb-1">Target Interface</label>
              <input
                type="text"
                readOnly
                value={connectionConfig.interfaceType}
                className="w-full px-2.5 py-1.5 rounded-lg border border-[#E3E7E0] bg-[#EEF0EA] font-mono text-[#68736D]"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#68736D] mb-1">Channel</label>
              <select
                value={channel}
                onChange={(e) => setChannel(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-[#E3E7E0] bg-[#F5F6F2] font-mono"
              >
                <option value="CH-01">CH-01</option>
                <option value="CH-02">CH-02</option>
                <option value="CH-03">CH-03</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-[#68736D] mb-1">Output Format</label>
              <select
                value={outputFormat}
                onChange={(e) => setOutputFormat(e.target.value as DataFormat)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-[#E3E7E0] bg-[#F5F6F2] font-mono uppercase"
              >
                <option value="hex">HEX</option>
                <option value="binary">BINARY</option>
                <option value="decimal">DECIMAL</option>
                <option value="ascii">ASCII</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-[#68736D] mb-1">Interval (ms)</label>
              <select
                value={intervalMs}
                onChange={(e) => setIntervalMs(Number(e.target.value))}
                className="w-full px-2.5 py-1.5 rounded-lg border border-[#E3E7E0] bg-[#F5F6F2] font-mono"
              >
                <option value={200}>200 ms</option>
                <option value={400}>400 ms</option>
                <option value={1000}>1000 ms</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-[#68736D] mb-1">Repetitions</label>
              <input
                type="number"
                min={1}
                max={50}
                value={repetitions}
                onChange={(e) => setRepetitions(Math.max(1, Number(e.target.value)))}
                className="w-full px-2.5 py-1.5 rounded-lg border border-[#E3E7E0] bg-[#F5F6F2] font-mono"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#68736D] mb-1">Load Preset</label>
              <select
                onChange={(e) => {
                  const p = presets.find((x) => x.id === e.target.value);
                  if (p) {
                    setOutputFormat(p.format);
                    setPayloadText(p.payload);
                  }
                }}
                defaultValue=""
                className="w-full px-2.5 py-1.5 rounded-lg border border-[#E3E7E0] bg-[#F5F6F2]"
              >
                <option value="" disabled>
                  Choose preset...
                </option>
                {presets.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] text-[#68736D] mb-1">Payload to Transmit</label>
            <textarea
              rows={2}
              value={payloadText}
              onChange={(e) => setPayloadText(e.target.value)}
              className="w-full p-2.5 rounded-lg border border-[#E3E7E0] bg-[#F5F6F2] font-mono text-xs"
            />
            {parsed.error ? (
              <div className="text-[11px] text-[#B65F59] mt-1">{parsed.error}</div>
            ) : (
              <div className="text-[11px] text-[#438568] mt-1">
                Ready: {parsed.bytes.length} bytes
              </div>
            )}
          </div>

          {/* Progress Bar */}
          {repetitions > 0 && (
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] font-mono text-[#68736D] tabular-nums">
                <span>Progress</span>
                <span>
                  {sentProgress} / {repetitions}
                </span>
              </div>
              <div className="h-1.5 bg-[#EEF0EA] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#365D50] transition-all duration-150"
                  style={{ width: `${Math.min(100, (sentProgress / repetitions) * 100)}%` }}
                />
              </div>
            </div>
          )}

          {/* Controls */}
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              onClick={handlePrepare}
              className="px-3 py-2 rounded-lg border border-[#E3E7E0] bg-white hover:bg-[#EEF0EA] text-xs font-medium text-[#222B29]"
            >
              <CheckCircle2 className="w-3.5 h-3.5 inline mr-1 text-[#68736D]" />
              Prepare
            </button>
            <button
              onClick={handleTransmit}
              disabled={txStatus === 'Sending'}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#365D50] hover:bg-[#2C4C41] text-white text-xs font-medium disabled:opacity-60"
            >
              <Send className="w-3.5 h-3.5" />
              Transmit
            </button>
            {txStatus === 'Sending' && (
              <>
                <button
                  onClick={() => stopTx('Paused')}
                  className="px-2.5 py-2 rounded-lg border border-[#E3E7E0] bg-white hover:bg-[#EEF0EA] text-xs"
                  aria-label="Pause transmission"
                >
                  <Pause className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => stopTx('Prepared')}
                  className="px-2.5 py-2 rounded-lg bg-[#B65F59] text-white text-xs"
                  aria-label="Stop transmission"
                >
                  <Square className="w-3.5 h-3.5" />
                </button>
              </>
            )}
          </div>
        </div>

        {/* Transmission History */}
        <div className="lg:col-span-7 bg-white border border-[#E3E7E0] rounded-xl overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-[#E3E7E0] flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#222B29]">
              Transmission History ({txHistory.length})
            </h2>
            <span className="text-[11px] font-mono text-[#929A94]">Click row to inspect</span>
          </div>
          <div className="overflow-x-auto max-h-[480px] overflow-y-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-[#FAFBF8] text-[#68736D] font-mono text-[11px] sticky top-0 border-b border-[#E3E7E0]">
                <tr>
                  <th className="py-2 px-3 font-medium">Timestamp</th>
                  <th className="py-2 px-3 font-medium">Packet ID</th>
                  <th className="py-2 px-3 font-medium">Dest</th>
                  <th className="py-2 px-3 font-medium">Len</th>
                  <th className="py-2 px-3 font-medium">Payload (Hex)</th>
                  <th className="py-2 px-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3E7E0] tabular-nums">
                {txHistory.map((pkt) => (
                  <tr
                    key={pkt.id}
                    onClick={() => {
                      selectPacket(pkt.id);
                      navigate('/workspace/inspector');
                    }}
                    className="hover:bg-[#F5F6F2] cursor-pointer"
                  >
                    <td className="py-2 px-3 font-mono text-[#68736D]">
                      {formatTimestamp(pkt.timestamp, settings.showMilliseconds)}
                    </td>
                    <td className="py-2 px-3 font-mono font-medium text-[#365D50]">{pkt.id}</td>
                    <td className="py-2 px-3 font-mono text-[#68736D]">{pkt.channel}</td>
                    <td className="py-2 px-3 font-mono text-[#68736D]">{pkt.length}B</td>
                    <td className="py-2 px-3 font-mono text-[#222B29]">{bytesToHex(pkt.bytes)}</td>
                    <td className="py-2 px-3">
                      <StatusBadge tone="success">{pkt.status}</StatusBadge>
                    </td>
                  </tr>
                ))}
                {txHistory.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-xs text-[#929A94]">
                      No transmitted packets yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
