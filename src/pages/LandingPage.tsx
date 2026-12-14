import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Radio, Cpu, Activity, Sliders } from 'lucide-react';
import { DatumLogo } from '../components/DatumLogo';
import { HeroCanvas } from '../components/HeroCanvas';
import { StatusBadge } from '../components/StatusBadge';

export const LandingPage: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [stripStats, setStripStats] = useState({
    rxRate: 1.24,
    txRate: 864,
    packets: 1284,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setStripStats((s) => ({
        rxRate: Number((1.15 + Math.random() * 0.25).toFixed(2)),
        txRate: Math.round(820 + Math.random() * 90),
        packets: s.packets + Math.floor(1 + Math.random() * 4),
      }));
    }, 1500);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen bg-[#F5F6F2] text-[#222B29]">
      {/* Top Navigation */}
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-colors duration-200 ${
          scrolled ? 'bg-white/95 backdrop-blur-xs border-b border-[#E3E7E0]' : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/">
            <DatumLogo size="md" />
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-[#68736D]">
            <a href="#overview" className="hover:text-[#222B29] transition-colors">
              Overview
            </a>
            <a href="#capabilities" className="hover:text-[#222B29] transition-colors">
              Capabilities
            </a>
            <a href="#workflow" className="hover:text-[#222B29] transition-colors">
              Data workflow
            </a>
            <Link to="/documentation" className="hover:text-[#222B29] transition-colors">
              Documentation
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <a
              href="#contact"
              className="hidden sm:inline-block text-xs font-medium text-[#68736D] hover:text-[#222B29]"
            >
              Contact
            </a>
            <Link
              to="/workspace"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#365D50] hover:bg-[#2C4C41] text-white text-xs font-medium transition-colors"
            >
              Launch workstation
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section id="overview" className="relative pt-28 pb-20 sm:pt-36 sm:pb-28 overflow-hidden border-b border-[#E3E7E0]">
        <HeroCanvas />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-white/90 border border-[#E3E7E0] text-[10px] font-mono tracking-widest uppercase text-[#365D50] mb-5">
              DATA ACQUISITION / TRANSMISSION / ANALYSIS
            </div>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-[#222B29] leading-[1.08]">
              See your data.
              <br />
              Understand every signal.
            </h1>
            <p className="mt-5 text-base sm:text-lg text-[#68736D] leading-relaxed max-w-xl">
              Acquire, transmit, decode, and visualize structured data through one unified engineering
              workspace.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/workspace"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#365D50] hover:bg-[#2C4C41] text-white text-sm font-medium transition-colors"
              >
                Explore the workstation
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#capabilities"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-[#EEF0EA] border border-[#E3E7E0] text-[#222B29] text-sm font-medium transition-colors"
              >
                Explore capabilities
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Live Demonstration Strip */}
      <section className="bg-white border-b border-[#E3E7E0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4 font-mono text-xs tabular-nums">
          <div className="flex items-center gap-2">
            <span className="text-[#929A94]">CONNECTION:</span>
            <StatusBadge tone="neutral" dot>
              SIMULATED
            </StatusBadge>
          </div>
          <div>
            <span className="text-[#929A94]">RX RATE: </span>
            <span className="text-[#222B29] font-medium">{stripStats.rxRate.toFixed(2)} KB/s</span>
          </div>
          <div>
            <span className="text-[#929A94]">TX RATE: </span>
            <span className="text-[#222B29] font-medium">{stripStats.txRate} B/s</span>
          </div>
          <div>
            <span className="text-[#929A94]">PACKETS RECEIVED: </span>
            <span className="text-[#222B29] font-medium">{stripStats.packets.toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[#929A94]">CHANNEL STATUS:</span>
            <span className="text-[#438568] font-semibold">ACTIVE</span>
          </div>
        </div>
      </section>

      {/* Capabilities Section */}
      <section id="capabilities" className="py-20 max-w-7xl mx-auto px-4 sm:px-6">
        <div className="max-w-xl mb-12">
          <div className="text-[11px] font-mono uppercase tracking-widest text-[#365D50] mb-2">
            Capabilities
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#222B29]">
            Everything you need to work with structured data.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* A. Acquisition */}
          <div className="bg-white border border-[#E3E7E0] rounded-2xl p-6 flex flex-col justify-between gap-5">
            <div>
              <div className="w-9 h-9 rounded-lg bg-[#DCE7DF] text-[#365D50] flex items-center justify-center mb-4">
                <Radio className="w-4 h-4" />
              </div>
              <h3 className="font-display text-lg font-semibold text-[#222B29]">Data acquisition</h3>
              <p className="text-sm text-[#68736D] mt-1.5">
                Receive and monitor incoming data from configurable communication interfaces.
              </p>
            </div>
            <div className="p-3 rounded-xl bg-[#F5F6F2] border border-[#E3E7E0] font-mono text-[11px] space-y-1 text-[#222B29]">
              <div className="flex justify-between">
                <span className="text-[#365D50]">PKT-1042</span>
                <span>A3 09 1E 03 F5 01 00 2A</span>
                <span className="text-[#438568]">RX</span>
              </div>
              <div className="flex justify-between opacity-75">
                <span className="text-[#365D50]">PKT-1041</span>
                <span>F2 10 0A 6D 33 81 20 04</span>
                <span className="text-[#438568]">RX</span>
              </div>
            </div>
          </div>

          {/* B. Interpretation */}
          <div className="bg-white border border-[#E3E7E0] rounded-2xl p-6 flex flex-col justify-between gap-5">
            <div>
              <div className="w-9 h-9 rounded-lg bg-[#DCE7DF] text-[#365D50] flex items-center justify-center mb-4">
                <Cpu className="w-4 h-4" />
              </div>
              <h3 className="font-display text-lg font-semibold text-[#222B29]">Data interpretation</h3>
              <p className="text-sm text-[#68736D] mt-1.5">
                Decode raw data into meaningful values using configurable formats and interpretation rules.
              </p>
            </div>
            <div className="p-3 rounded-xl bg-[#F5F6F2] border border-[#E3E7E0] font-mono text-[11px] flex items-center justify-between gap-2">
              <span className="px-2 py-1 rounded bg-white border border-[#E3E7E0]">09 1E (INT16 BE)</span>
              <span className="text-[#929A94]">→</span>
              <span className="px-2 py-1 rounded bg-[#DCE7DF] text-[#365D50] font-semibold">23.34 °C</span>
            </div>
          </div>

          {/* C. Visualization */}
          <div className="bg-white border border-[#E3E7E0] rounded-2xl p-6 flex flex-col justify-between gap-5">
            <div>
              <div className="w-9 h-9 rounded-lg bg-[#DCE7DF] text-[#365D50] flex items-center justify-center mb-4">
                <Activity className="w-4 h-4" />
              </div>
              <h3 className="font-display text-lg font-semibold text-[#222B29]">Data visualization</h3>
              <p className="text-sm text-[#68736D] mt-1.5">
                Inspect binary, hexadecimal, and numerical representations alongside live graphical data.
              </p>
            </div>
            <div className="p-3 rounded-xl bg-[#F5F6F2] border border-[#E3E7E0] flex items-center justify-between">
              <div className="font-mono text-xs">
                <div className="text-[10px] text-[#929A94]">TEMPERATURE</div>
                <div className="text-base font-semibold text-[#365D50]">23.40 °C</div>
              </div>
              <svg width="120" height="32" viewBox="0 0 120 32" fill="none">
                <path
                  d="M2 22 L20 18 L38 24 L56 12 L74 16 L92 8 L118 14"
                  stroke="#365D50"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>

          {/* D. Generation */}
          <div className="bg-white border border-[#E3E7E0] rounded-2xl p-6 flex flex-col justify-between gap-5">
            <div>
              <div className="w-9 h-9 rounded-lg bg-[#DCE7DF] text-[#365D50] flex items-center justify-center mb-4">
                <Sliders className="w-4 h-4" />
              </div>
              <h3 className="font-display text-lg font-semibold text-[#222B29]">
                Data generation &amp; transmission
              </h3>
              <p className="text-sm text-[#68736D] mt-1.5">
                Generate structured test data and simulate transmission through configurable communication
                channels.
              </p>
            </div>
            <div className="p-3 rounded-xl bg-[#F5F6F2] border border-[#E3E7E0] font-mono text-[11px] flex items-center justify-between">
              <span className="text-[#68736D]">TX CH-01 · 500ms</span>
              <StatusBadge tone="success" dot>
                SENT 10/10
              </StatusBadge>
            </div>
          </div>
        </div>
      </section>

      {/* Product Showcase */}
      <section className="py-16 bg-white border-y border-[#E3E7E0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <div className="text-[11px] font-mono uppercase tracking-widest text-[#365D50] mb-2">
                Workstation Preview
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#222B29]">
                Engineered for clarity and density.
              </h2>
            </div>
            <Link
              to="/workspace/inspector"
              className="text-xs font-medium text-[#365D50] hover:underline inline-flex items-center gap-1"
            >
              Open interactive Packet Inspector <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="rounded-2xl border border-[#E3E7E0] bg-[#F5F6F2] p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 border-b border-[#E3E7E0]">
              <div className="flex items-center gap-2">
                <DatumLogo size="sm" />
                <span className="text-xs font-mono text-[#929A94]">/ Packet Inspector</span>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge tone="neutral">SIMULATION MODE</StatusBadge>
                <StatusBadge tone="success" dot>
                  1.24 KB/s
                </StatusBadge>
              </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 font-mono text-xs">
              <div className="bg-white border border-[#E3E7E0] rounded-xl p-4 space-y-2">
                <div className="text-[10px] uppercase text-[#929A94]">Hexadecimal</div>
                <div className="text-[#365D50] font-semibold">A3 09 1E 03 F5 01 00 2A</div>
                <div className="text-[10px] uppercase text-[#929A94] pt-2">Binary (Byte 0)</div>
                <div className="text-[#222B29]">10100011</div>
              </div>
              <div className="bg-white border border-[#E3E7E0] rounded-xl p-4 space-y-2">
                <div className="text-[10px] uppercase text-[#929A94]">Decoded Telemetry</div>
                <div className="flex justify-between">
                  <span className="text-[#68736D]">Temperature</span>
                  <span className="font-semibold text-[#222B29]">23.34 °C</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#68736D]">Pressure</span>
                  <span className="font-semibold text-[#222B29]">1013 hPa</span>
                </div>
              </div>
              <div className="bg-white border border-[#E3E7E0] rounded-xl p-4 flex flex-col justify-between">
                <div className="text-[10px] uppercase text-[#929A94]">Signal Integrity</div>
                <div className="text-2xl font-semibold text-[#365D50] tabular-nums">99.8%</div>
                <div className="text-[11px] text-[#68736D]">Checksum verified across CH-01</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Workflow Section */}
      <section id="workflow" className="py-20 max-w-7xl mx-auto px-4 sm:px-6">
        <div className="max-w-xl mb-12">
          <div className="text-[11px] font-mono uppercase tracking-widest text-[#365D50] mb-2">
            Data Workflow
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#222B29]">
            From raw signal to meaningful information.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            { num: '01', title: 'Acquire', desc: 'Receive structured data from a communication interface.' },
            { num: '02', title: 'Inspect', desc: 'Review individual packets and raw values.' },
            { num: '03', title: 'Interpret', desc: 'Apply decoding rules and extract meaningful information.' },
            { num: '04', title: 'Visualize', desc: 'Understand data through numerical and graphical representations.' },
          ].map((step) => (
            <div key={step.num} className="bg-white border border-[#E3E7E0] rounded-2xl p-5">
              <div className="font-mono text-xs font-semibold text-[#365D50] mb-2">{step.num}</div>
              <h3 className="font-display text-base font-semibold text-[#222B29]">{step.title}</h3>
              <p className="text-xs text-[#68736D] mt-1.5 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-16 bg-[#365D50] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold">
              Make your data easier to understand.
            </h2>
            <p className="text-sm text-[#DCE7DF] mt-2 max-w-xl">
              Explore a unified environment for receiving, generating, interpreting, and visualizing
              structured data.
            </p>
          </div>
          <Link
            to="/workspace"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-[#222B29] hover:bg-[#F5F6F2] text-sm font-medium transition-colors shrink-0"
          >
            Launch the workstation
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="bg-white border-t border-[#E3E7E0] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-8 border-b border-[#E3E7E0]">
            <div className="space-y-2.5">
              <DatumLogo size="sm" />
              <p className="text-xs text-[#68736D] max-w-xs leading-relaxed">
                A unified environment for data acquisition, transmission, and analysis.
              </p>
            </div>
            <div className="space-y-2 text-xs">
              <div className="font-mono uppercase text-[10px] text-[#929A94]">Navigation</div>
              <div className="flex flex-col gap-1.5 text-[#68736D]">
                <a href="#overview" className="hover:text-[#222B29]">Overview</a>
                <a href="#capabilities" className="hover:text-[#222B29]">Capabilities</a>
                <Link to="/workspace" className="hover:text-[#222B29]">Workstation</Link>
                <Link to="/documentation" className="hover:text-[#222B29]">Documentation</Link>
              </div>
            </div>
            <div className="space-y-2 text-xs">
              <div className="font-mono uppercase text-[10px] text-[#929A94]">Contact</div>
              <div className="flex flex-col gap-1.5 text-[#68736D]">
                <span>Get in touch — engineering@datum-demo.local</span>
                <span>Project inquiries — Client Demonstration Build</span>
              </div>
            </div>
          </div>
          <div className="pt-6 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#929A94] font-mono">
            <span>© 2026 DATUM. Engineering data, made understandable.</span>
            <span>FRONTEND SIMULATION ENVIRONMENT</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
