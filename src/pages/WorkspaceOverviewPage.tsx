import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Pause, Play, ArrowUpRight } from 'lucide-react';
import { useSimulation } from '../simulation/SimulationContext';
import { formatTimestamp } from '../utils/dataConversion';
import { StatusBadge } from '../components/StatusBadge';

export const WorkspaceOverviewPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    rxCount,
    txCount,
    rxRateKbps,
    txRateBps,
    channels,
    packets,
    events,
    telemetry,
    selectPacket,
    settings,
  } = useSimulation();

  const [chartPaused, setChartPaused] = useState(false);
  const [range, setRange] = useState<'30s' | '1m' | '5m'>(settings.defaultChartRange);
  const chartRef = useRef<HTMLCanvasElement | null>(null);

  const activeChannelCount = channels.filter((c) => c.status === 'Active').length;

  useEffect(() => {
    if (chartPaused) return;
    const canvas = chartRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const w = rect.width;
    const h = rect.height;
    const pad = { top: 14, right: 12, bottom: 20, left: 36 };
    const plotW = w - pad.left - pad.right;
    const plotH = h - pad.top - pad.bottom;

    ctx.clearRect(0, 0, w, h);

    const sliceCount = range === '30s' ? 20 : range === '1m' ? 30 : 60;
    const pts = telemetry.slice(-sliceCount);
    if (pts.length < 2) return;

    const maxRate = Math.max(2.5, ...pts.map((p) => Math.max(p.rxRate, p.txRate)));

    ctx.strokeStyle = '#E3E7E0';
    ctx.lineWidth = 1;
    ctx.font = '10px "JetBrains Mono", monospace';
    ctx.fillStyle = '#929A94';
    for (let i = 0; i <= 3; i++) {
      const y = pad.top + (plotH * i) / 3;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(w - pad.right, y);
      ctx.stroke();
      ctx.fillText((maxRate - (maxRate * i) / 3).toFixed(1), 4, y + 3);
    }

    const drawSeries = (vals: number[], color: string) => {
      ctx.beginPath();
      vals.forEach((v, idx) => {
        const x = pad.left + (idx / (vals.length - 1)) * plotW;
        const y = pad.top + ((maxRate - v) / maxRate) * plotH;
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.stroke();
    };

    drawSeries(
      pts.map((p) => p.rxRate),
      '#365D50'
    );
    drawSeries(
      pts.map((p) => p.txRate),
      '#789487'
    );
  }, [telemetry, chartPaused, range]);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-base font-semibold text-[#222B29]">Engineering Overview</h2>
        <p className="text-xs text-[#68736D] mt-0.5">
          Monitor acquisition activity, inspect data streams, and manage transmission sessions.
        </p>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {[
          { label: 'Received Packets', value: rxCount.toLocaleString() },
          { label: 'Transmitted Packets', value: txCount.toLocaleString() },
          { label: 'Current RX Rate', value: `${rxRateKbps.toFixed(2)} KB/s` },
          { label: 'Current TX Rate', value: `${txRateBps} B/s` },
          { label: 'Active Channels', value: `${activeChannelCount} / ${channels.length}` },
        ].map((m) => (
          <div key={m.label} className="bg-white border border-[#E3E7E0] rounded-xl p-3.5">
            <div className="text-[11px] font-mono uppercase text-[#68736D]">{m.label}</div>
            <div className="mt-1 text-lg font-mono font-semibold text-[#222B29] tabular-nums">{m.value}</div>
          </div>
        ))}
      </div>

      {/* Live Traffic Chart + Channel Status */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 bg-white border border-[#E3E7E0] rounded-xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <h3 className="text-xs font-semibold text-[#222B29]">Live RX / TX Traffic (KB/s)</h3>
              <div className="flex items-center gap-3 text-[11px] text-[#68736D]">
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#365D50]" /> RX
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#789487]" /> TX
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex bg-[#EEF0EA] p-0.5 rounded-lg border border-[#E3E7E0]">
                {(['30s', '1m', '5m'] as const).map((r) => (
                  <button
                    key={r}
                    onClick={() => setRange(r)}
                    className={`px-2 py-0.5 rounded text-[11px] font-mono ${
                      range === r ? 'bg-white text-[#365D50] font-semibold' : 'text-[#68736D]'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
              <button
                onClick={() => setChartPaused((p) => !p)}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-[#E3E7E0] text-xs hover:bg-[#EEF0EA]"
              >
                {chartPaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
                {chartPaused ? 'Resume' : 'Pause'}
              </button>
            </div>
          </div>
          <div className="h-[190px] w-full">
            <canvas ref={chartRef} className="w-full h-full block" />
          </div>
        </div>

        {/* Channel Status */}
        <div className="lg:col-span-4 bg-white border border-[#E3E7E0] rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-[#222B29]">Channel Status</h3>
            <button
              onClick={() => navigate('/workspace/acquisition')}
              className="text-[11px] text-[#365D50] hover:underline inline-flex items-center gap-0.5"
            >
              Configure <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>
          <div className="space-y-2">
            {channels.map((ch) => (
              <button
                key={ch.id}
                onClick={() => navigate('/workspace/acquisition')}
                className="w-full flex items-center justify-between p-2.5 rounded-lg border border-[#E3E7E0] hover:bg-[#F5F6F2] text-left transition-colors"
              >
                <div>
                  <div className="text-xs font-medium text-[#222B29]">{ch.name}</div>
                  <div className="text-[11px] font-mono text-[#68736D]">{ch.interfaceType}</div>
                </div>
                <StatusBadge
                  tone={
                    ch.status === 'Active' ? 'success' : ch.status === 'Standby' ? 'warning' : 'neutral'
                  }
                  dot
                >
                  {ch.status}
                </StatusBadge>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Packet Activity + Recent Events */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 bg-white border border-[#E3E7E0] rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E3E7E0] flex items-center justify-between">
            <h3 className="text-xs font-semibold text-[#222B29]">Recent Packet Activity</h3>
            <button
              onClick={() => navigate('/workspace/inspector')}
              className="text-[11px] text-[#365D50] hover:underline"
            >
              Open Inspector
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-[#FAFBF8] text-[#68736D] font-mono text-[11px] border-b border-[#E3E7E0]">
                <tr>
                  <th className="py-2 px-3 font-medium">Timestamp</th>
                  <th className="py-2 px-3 font-medium">Dir</th>
                  <th className="py-2 px-3 font-medium">Packet ID</th>
                  <th className="py-2 px-3 font-medium">Length</th>
                  <th className="py-2 px-3 font-medium">Format</th>
                  <th className="py-2 px-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3E7E0] tabular-nums">
                {packets.slice(0, 10).map((pkt) => (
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
                    <td className="py-2 px-3">
                      <StatusBadge tone={pkt.direction === 'RX' ? 'brand' : 'neutral'}>
                        {pkt.direction}
                      </StatusBadge>
                    </td>
                    <td className="py-2 px-3 font-mono font-medium text-[#365D50]">{pkt.id}</td>
                    <td className="py-2 px-3 font-mono text-[#68736D]">{pkt.length}B</td>
                    <td className="py-2 px-3 font-mono uppercase text-[#68736D]">{pkt.format}</td>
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

        <div className="lg:col-span-4 bg-white border border-[#E3E7E0] rounded-xl p-4 space-y-3">
          <h3 className="text-xs font-semibold text-[#222B29]">Recent Events</h3>
          <div className="space-y-2.5 max-h-[320px] overflow-y-auto">
            {events.slice(0, 10).map((ev) => (
              <div key={ev.id} className="border-l-2 border-[#DCE7DF] pl-2.5 py-0.5">
                <div className="text-xs text-[#222B29] leading-snug">{ev.message}</div>
                <div className="text-[10px] font-mono text-[#929A94] mt-0.5">
                  {formatTimestamp(ev.timestamp, false)} · {ev.type.toUpperCase()}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
