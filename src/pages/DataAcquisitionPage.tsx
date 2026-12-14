import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, Pause, Trash2, RotateCcw, Plug, Unplug, AlertCircle } from 'lucide-react';
import { useSimulation } from '../simulation/SimulationContext';
import type { InterfaceType, StreamSpeed } from '../simulation/types';
import { bytesToHex, formatTimestamp } from '../utils/dataConversion';
import { StatusBadge } from '../components/StatusBadge';

export const DataAcquisitionPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    connectionStatus,
    connectionError,
    connectionConfig,
    setConnectionConfig,
    connect,
    disconnect,
    resetConnectionConfig,
    streamPaused,
    setStreamPaused,
    streamSpeed,
    setStreamSpeed,
    packets,
    selectPacket,
    clearPackets,
    settings,
  } = useSimulation();

  const [channelFilter, setChannelFilter] = useState<string>('ALL');

  const filteredStream = useMemo(() => {
    return packets
      .filter((p) => p.direction === 'RX')
      .filter((p) => (channelFilter === 'ALL' ? true : p.channel === channelFilter));
  }, [packets, channelFilter]);

  const isConnected = connectionStatus === 'Connected';
  const isConnecting = connectionStatus === 'Connecting';

  return (
    <div className="space-y-4">
      {/* Simulated Notice */}
      <div className="bg-[#EEF0EA] border border-[#E3E7E0] rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#68736D]">
        <span>
          <strong className="text-[#222B29]">Simulated Interface Mode:</strong> Port configurations and incoming
          packets are generated locally in the browser. No physical hardware is accessed.
        </span>
        <StatusBadge
          tone={
            connectionStatus === 'Connected'
              ? 'success'
              : connectionStatus === 'Connecting'
              ? 'warning'
              : connectionStatus === 'Error'
              ? 'error'
              : 'neutral'
          }
          dot
        >
          {connectionStatus}
        </StatusBadge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Connection Setup Panel */}
        <div className="lg:col-span-4 bg-white border border-[#E3E7E0] rounded-xl p-4 space-y-4 h-fit">
          <div>
            <h2 className="text-sm font-semibold text-[#222B29]">Interface Configuration</h2>
            <p className="text-xs text-[#68736D] mt-0.5">Select a simulated bus or communication port.</p>
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-[#68736D] mb-1.5">
              Interface Type
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {(['Serial', 'TCP/IP', 'UDP', 'CAN (Simulated)'] as InterfaceType[]).map((type) => (
                <button
                  key={type}
                  disabled={isConnected || isConnecting}
                  onClick={() => setConnectionConfig((c) => ({ ...c, interfaceType: type }))}
                  className={`px-2.5 py-2 rounded-lg text-xs font-medium border text-left transition-colors ${
                    connectionConfig.interfaceType === type
                      ? 'bg-[#DCE7DF] text-[#365D50] border-[#BBD2C3]'
                      : 'bg-white text-[#68736D] border-[#E3E7E0] hover:bg-[#F5F6F2]'
                  } disabled:opacity-60`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Dynamic Fields */}
          {connectionConfig.interfaceType === 'Serial' && (
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-[11px] text-[#68736D] mb-1">Port Name</label>
                <select
                  disabled={isConnected}
                  value={connectionConfig.serial.portName}
                  onChange={(e) =>
                    setConnectionConfig((c) => ({
                      ...c,
                      serial: { ...c.serial, portName: e.target.value },
                    }))
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#E3E7E0] bg-[#F5F6F2] font-mono"
                >
                  {['COM1', 'COM3', 'COM4', 'COM7'].map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-[#68736D] mb-1">Baud Rate</label>
                <select
                  disabled={isConnected}
                  value={connectionConfig.serial.baudRate}
                  onChange={(e) =>
                    setConnectionConfig((c) => ({
                      ...c,
                      serial: { ...c.serial, baudRate: Number(e.target.value) },
                    }))
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#E3E7E0] bg-[#F5F6F2] font-mono"
                >
                  {[9600, 19200, 38400, 57600, 115200, 921600].map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-[#68736D] mb-1">Data Bits</label>
                <select
                  disabled={isConnected}
                  value={connectionConfig.serial.dataBits}
                  onChange={(e) =>
                    setConnectionConfig((c) => ({
                      ...c,
                      serial: { ...c.serial, dataBits: Number(e.target.value) },
                    }))
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#E3E7E0] bg-[#F5F6F2] font-mono"
                >
                  {[7, 8].map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-[#68736D] mb-1">Parity</label>
                <select
                  disabled={isConnected}
                  value={connectionConfig.serial.parity}
                  onChange={(e) =>
                    setConnectionConfig((c) => ({
                      ...c,
                      serial: { ...c.serial, parity: e.target.value as 'None' | 'Even' | 'Odd' },
                    }))
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#E3E7E0] bg-[#F5F6F2]"
                >
                  {['None', 'Even', 'Odd'].map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {(connectionConfig.interfaceType === 'TCP/IP' || connectionConfig.interfaceType === 'UDP') && (
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] text-[#68736D] mb-1">Host Address</label>
                <input
                  type="text"
                  disabled={isConnected}
                  value={connectionConfig.network.host}
                  onChange={(e) =>
                    setConnectionConfig((c) => ({
                      ...c,
                      network: { ...c.network, host: e.target.value },
                    }))
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#E3E7E0] bg-[#F5F6F2] font-mono"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-[#68736D] mb-1">Port</label>
                  <input
                    type="number"
                    disabled={isConnected}
                    value={connectionConfig.network.port}
                    onChange={(e) =>
                      setConnectionConfig((c) => ({
                        ...c,
                        network: { ...c.network, port: Number(e.target.value) },
                      }))
                    }
                    className="w-full px-2.5 py-1.5 rounded-lg border border-[#E3E7E0] bg-[#F5F6F2] font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#68736D] mb-1">Mode</label>
                  <select
                    disabled={isConnected}
                    value={connectionConfig.network.mode}
                    onChange={(e) =>
                      setConnectionConfig((c) => ({
                        ...c,
                        network: { ...c.network, mode: e.target.value as 'Client' | 'Server' },
                      }))
                    }
                    className="w-full px-2.5 py-1.5 rounded-lg border border-[#E3E7E0] bg-[#F5F6F2]"
                  >
                    <option value="Client">Client</option>
                    <option value="Server">Server</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {connectionConfig.interfaceType === 'CAN (Simulated)' && (
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] text-[#68736D] mb-1">Bus Channel</label>
                <select
                  disabled={isConnected}
                  value={connectionConfig.can.busChannel}
                  onChange={(e) =>
                    setConnectionConfig((c) => ({
                      ...c,
                      can: { ...c.can, busChannel: e.target.value },
                    }))
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#E3E7E0] bg-[#F5F6F2] font-mono"
                >
                  {['can0', 'can1', 'vcan0'].map((ch) => (
                    <option key={ch} value={ch}>
                      {ch}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-[#68736D] mb-1">Bitrate</label>
                  <select
                    disabled={isConnected}
                    value={connectionConfig.can.bitrate}
                    onChange={(e) =>
                      setConnectionConfig((c) => ({
                        ...c,
                        can: { ...c.can, bitrate: e.target.value },
                      }))
                    }
                    className="w-full px-2.5 py-1.5 rounded-lg border border-[#E3E7E0] bg-[#F5F6F2] font-mono"
                  >
                    {['125 kbps', '250 kbps', '500 kbps', '1 Mbps'].map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] text-[#68736D] mb-1">Sample ID</label>
                  <input
                    type="text"
                    disabled={isConnected}
                    value={connectionConfig.can.sampleId}
                    onChange={(e) =>
                      setConnectionConfig((c) => ({
                        ...c,
                        can: { ...c.can, sampleId: e.target.value },
                      }))
                    }
                    className="w-full px-2.5 py-1.5 rounded-lg border border-[#E3E7E0] bg-[#F5F6F2] font-mono"
                  />
                </div>
              </div>
            </div>
          )}

          {connectionError && (
            <div className="flex items-start gap-2 p-2.5 rounded-lg bg-[#F6E8E7] border border-[#E6C5C3] text-xs text-[#9A4742]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{connectionError}</span>
            </div>
          )}

          <div className="pt-2 flex flex-wrap gap-2">
            {!isConnected ? (
              <button
                onClick={connect}
                disabled={isConnecting}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#365D50] hover:bg-[#2C4C41] text-white text-xs font-medium transition-colors disabled:opacity-60"
              >
                <Plug className="w-3.5 h-3.5" />
                {isConnecting ? 'Connecting...' : 'Connect'}
              </button>
            ) : (
              <button
                onClick={disconnect}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#B65F59] hover:bg-[#9E4F4A] text-white text-xs font-medium transition-colors"
              >
                <Unplug className="w-3.5 h-3.5" />
                Disconnect
              </button>
            )}
            <button
              onClick={resetConnectionConfig}
              disabled={isConnected || isConnecting}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E3E7E0] bg-white hover:bg-[#EEF0EA] text-xs text-[#68736D] disabled:opacity-50"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>
        </div>

        {/* Incoming Data Stream */}
        <div className="lg:col-span-8 bg-white border border-[#E3E7E0] rounded-xl overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-[#E3E7E0] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-[#222B29]">Incoming Data Stream</h2>
              <span className="text-[11px] font-mono text-[#929A94]">({filteredStream.length} frames)</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center bg-[#EEF0EA] p-0.5 rounded-lg border border-[#E3E7E0]">
                {(['Slow', 'Normal', 'Fast'] as StreamSpeed[]).map((spd) => (
                  <button
                    key={spd}
                    onClick={() => setStreamSpeed(spd)}
                    className={`px-2 py-1 rounded-md text-[11px] font-medium transition-colors ${
                      streamSpeed === spd ? 'bg-white text-[#365D50] shadow-xs' : 'text-[#68736D]'
                    }`}
                  >
                    {spd}
                  </button>
                ))}
              </div>

              <select
                value={channelFilter}
                onChange={(e) => setChannelFilter(e.target.value)}
                className="px-2 py-1 rounded-lg text-xs border border-[#E3E7E0] bg-white"
                aria-label="Filter stream by channel"
              >
                <option value="ALL">All Channels</option>
                <option value="CH-01">CH-01</option>
                <option value="CH-02">CH-02</option>
              </select>

              <button
                onClick={() => setStreamPaused(!streamPaused)}
                disabled={!isConnected}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs border border-[#E3E7E0] bg-white hover:bg-[#EEF0EA] disabled:opacity-50"
              >
                {streamPaused ? <Play className="w-3.5 h-3.5 text-[#365D50]" /> : <Pause className="w-3.5 h-3.5" />}
                {streamPaused ? 'Resume' : 'Pause'}
              </button>

              <button
                onClick={clearPackets}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs border border-[#E3E7E0] bg-white hover:bg-[#F6E8E7] text-[#B65F59]"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear
              </button>
            </div>
          </div>

          <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-[#FAFBF8] text-[#68736D] font-mono text-[11px] sticky top-0 border-b border-[#E3E7E0]">
                <tr>
                  <th className="py-2 px-3 font-medium">Packet ID</th>
                  <th className="py-2 px-3 font-medium">Timestamp</th>
                  <th className="py-2 px-3 font-medium">Channel</th>
                  <th className="py-2 px-3 font-medium">Len</th>
                  <th className="py-2 px-3 font-medium">Payload (Hex)</th>
                  <th className="py-2 px-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3E7E0] tabular-nums">
                {filteredStream.map((pkt) => (
                  <tr
                    key={pkt.id}
                    onClick={() => {
                      selectPacket(pkt.id);
                      navigate('/workspace/inspector');
                    }}
                    className="hover:bg-[#F5F6F2] cursor-pointer transition-colors"
                  >
                    <td className="py-2 px-3 font-mono font-medium text-[#365D50]">{pkt.id}</td>
                    <td className="py-2 px-3 font-mono text-[#68736D]">
                      {formatTimestamp(pkt.timestamp, settings.showMilliseconds)}
                    </td>
                    <td className="py-2 px-3 font-mono text-[#68736D]">{pkt.channel}</td>
                    <td className="py-2 px-3 font-mono text-[#68736D]">{pkt.length}B</td>
                    <td className="py-2 px-3 font-mono text-[#222B29]">{bytesToHex(pkt.bytes)}</td>
                    <td className="py-2 px-3">
                      <StatusBadge tone={pkt.status === 'Warning' ? 'warning' : 'success'}>
                        {pkt.status}
                      </StatusBadge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
