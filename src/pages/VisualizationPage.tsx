import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Activity } from 'lucide-react';
import { useSimulation } from '../simulation/SimulationContext';
import { StatusBadge } from '../components/StatusBadge';

type MetricKey = 'temperature' | 'pressure' | 'voltage' | 'frequency';
type ChartType = 'line' | 'area' | 'waveform';

const METRIC_META: Record<MetricKey, { label: string; unit: string; color: string }> = {
  temperature: { label: 'Temperature', unit: '°C', color: '#365D50' },
  pressure: { label: 'Pressure', unit: 'hPa', color: '#54738C' },
  voltage: { label: 'Rail Voltage', unit: 'V', color: '#B48B4E' },
  frequency: { label: 'Signal Frequency', unit: 'Hz', color: '#B65F59' },
};

export const VisualizationPage: React.FC = () => {
  const { telemetry, settings } = useSimulation();
  const [selectedMetric, setSelectedMetric] = useState<MetricKey>('temperature');
  const [chartType, setChartType] = useState<ChartType>(settings.defaultChartType);
  const [paused, setPaused] = useState(false);
  const [frozenData, setFrozenData] = useState(telemetry);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const waveformCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!paused) setFrozenData(telemetry);
  }, [telemetry, paused]);

  const dataSeries = paused ? frozenData : telemetry;
  const latest = dataSeries[dataSeries.length - 1];

  const stats = useMemo(() => {
    const vals = dataSeries.map((d) => d[selectedMetric]);
    if (vals.length === 0) return { min: 0, max: 0, avg: 0 };
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
    return { min, max, avg };
  }, [dataSeries, selectedMetric]);

  // Draw Line / Area Chart on Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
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
    const pad = { top: 18, right: 16, bottom: 26, left: 48 };
    const plotW = w - pad.left - pad.right;
    const plotH = h - pad.top - pad.bottom;

    ctx.clearRect(0, 0, w, h);

    const vals = dataSeries.map((d) => d[selectedMetric]);
    if (vals.length < 2) return;

    const minVal = Math.min(...vals);
    const maxVal = Math.max(...vals);
    const span = Math.max(maxVal - minVal, 0.1);
    const yMin = minVal - span * 0.15;
    const yMax = maxVal + span * 0.15;

    // Horizontal grid
    ctx.strokeStyle = '#E3E7E0';
    ctx.lineWidth = 1;
    ctx.font = '10px "JetBrains Mono", monospace';
    ctx.fillStyle = '#929A94';
    for (let i = 0; i <= 4; i++) {
      const y = pad.top + (plotH * i) / 4;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(w - pad.right, y);
      ctx.stroke();
      const labelVal = yMax - ((yMax - yMin) * i) / 4;
      ctx.fillText(labelVal.toFixed(1), 6, y + 3);
    }

    const color = METRIC_META[selectedMetric].color;
    ctx.beginPath();
    vals.forEach((v, idx) => {
      const x = pad.left + (idx / (vals.length - 1)) * plotW;
      const y = pad.top + ((yMax - v) / (yMax - yMin)) * plotH;
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.stroke();

    if (chartType === 'area') {
      ctx.lineTo(pad.left + plotW, pad.top + plotH);
      ctx.lineTo(pad.left, pad.top + plotH);
      ctx.closePath();
      ctx.fillStyle = `${color}22`;
      ctx.fill();
    }
  }, [dataSeries, selectedMetric, chartType]);

  // Animated 60 FPS Signal Waveform Viewer
  useEffect(() => {
    const canvas = waveformCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let phase = 0;

    const render = () => {
      if (!paused && !document.hidden) {
        phase += 0.045;
      }
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      if (canvas.width !== Math.floor(rect.width * dpr) || canvas.height !== Math.floor(rect.height * dpr)) {
        canvas.width = Math.floor(rect.width * dpr);
        canvas.height = Math.floor(rect.height * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const w = rect.width;
      const h = rect.height;
      ctx.clearRect(0, 0, w, h);

      // Subtle scope grid
      ctx.strokeStyle = '#EEF0EA';
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.strokeStyle = '#E3E7E0';
      ctx.stroke();

      // Primary waveform
      ctx.beginPath();
      for (let x = 0; x < w; x++) {
        const t = x * 0.025 + phase;
        const y = h / 2 + Math.sin(t) * (h * 0.3) + Math.sin(t * 2.7) * (h * 0.06);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = '#365D50';
      ctx.lineWidth = 1.75;
      ctx.stroke();

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [paused]);

  return (
    <div className="space-y-4">
      {/* Live Numerical Instruments */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {(Object.keys(METRIC_META) as MetricKey[]).map((key) => {
          const meta = METRIC_META[key];
          const val = latest ? latest[key] : 0;
          const active = selectedMetric === key;
          return (
            <button
              key={key}
              onClick={() => setSelectedMetric(key)}
              className={`text-left p-3.5 rounded-xl border transition-colors ${
                active
                  ? 'bg-[#DCE7DF]/50 border-[#789487]'
                  : 'bg-white border-[#E3E7E0] hover:bg-[#FAFBF8]'
              }`}
            >
              <div className="text-[11px] font-mono uppercase text-[#68736D]">{meta.label}</div>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="text-xl font-mono font-semibold text-[#222B29] tabular-nums">
                  {val.toFixed(2)}
                </span>
                <span className="text-xs font-mono text-[#68736D]">{meta.unit}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Live Chart */}
      <div className="bg-white border border-[#E3E7E0] rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#365D50]" />
            <h2 className="text-sm font-semibold text-[#222B29]">
              {METRIC_META[selectedMetric].label} Trend
            </h2>
            <StatusBadge tone={paused ? 'warning' : 'success'} dot>
              {paused ? 'Paused' : 'Live'}
            </StatusBadge>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center bg-[#EEF0EA] p-0.5 rounded-lg border border-[#E3E7E0]">
              {(['line', 'area'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setChartType(t)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium capitalize ${
                    chartType === t ? 'bg-white text-[#365D50] shadow-xs' : 'text-[#68736D]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <button
              onClick={() => setPaused((p) => !p)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E3E7E0] bg-white hover:bg-[#EEF0EA] text-xs"
            >
              {paused ? <Play className="w-3.5 h-3.5 text-[#365D50]" /> : <Pause className="w-3.5 h-3.5" />}
              {paused ? 'Resume' : 'Pause'}
            </button>
            <button
              onClick={() => setFrozenData(telemetry)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E3E7E0] bg-white hover:bg-[#EEF0EA] text-xs"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Sync
            </button>
          </div>
        </div>

        <div className="h-[240px] w-full">
          <canvas ref={canvasRef} className="w-full h-full block" />
        </div>

        <div className="grid grid-cols-3 gap-3 pt-2 border-t border-[#E3E7E0] text-xs font-mono tabular-nums">
          <div>
            <span className="text-[#929A94]">MIN: </span>
            <span className="text-[#222B29] font-medium">
              {stats.min.toFixed(2)} {METRIC_META[selectedMetric].unit}
            </span>
          </div>
          <div>
            <span className="text-[#929A94]">AVG: </span>
            <span className="text-[#222B29] font-medium">
              {stats.avg.toFixed(2)} {METRIC_META[selectedMetric].unit}
            </span>
          </div>
          <div>
            <span className="text-[#929A94]">MAX: </span>
            <span className="text-[#222B29] font-medium">
              {stats.max.toFixed(2)} {METRIC_META[selectedMetric].unit}
            </span>
          </div>
        </div>
      </div>

      {/* Waveform Scope */}
      <div className="bg-white border border-[#E3E7E0] rounded-xl p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-[#222B29]">Bus Signal Waveform (Simulated)</h2>
            <p className="text-xs text-[#68736D]">Continuous 60 FPS synthesized carrier &amp; harmonic trace.</p>
          </div>
          <span className="text-xs font-mono text-[#365D50] tabular-nums">
            {latest ? `${latest.frequency.toFixed(2)} Hz | ${latest.voltage.toFixed(2)} Vpp` : '—'}
          </span>
        </div>
        <div className="h-[160px] w-full rounded-lg border border-[#E3E7E0] bg-[#FAFBF8] overflow-hidden">
          <canvas ref={waveformCanvasRef} className="w-full h-full block" />
        </div>
      </div>
    </div>
  );
};
