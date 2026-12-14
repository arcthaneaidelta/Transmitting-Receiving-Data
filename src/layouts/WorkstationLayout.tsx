import React, { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Radio,
  Binary,
  Cpu,
  Activity,
  Sliders,
  Send,
  History,
  BookOpen,
  Settings,
  Menu,
  X,
  HelpCircle,
  Bell,
} from 'lucide-react';
import { DatumLogo } from '../components/DatumLogo';
import { StatusBadge } from '../components/StatusBadge';
import { useSimulation } from '../simulation/SimulationContext';

const NAV_GROUPS = [
  {
    label: 'WORKSPACE',
    items: [
      { to: '/workspace', label: 'Overview', icon: LayoutDashboard, end: true },
      { to: '/workspace/acquisition', label: 'Data Acquisition', icon: Radio },
      { to: '/workspace/inspector', label: 'Packet Inspector', icon: Binary },
      { to: '/workspace/decoder', label: 'Data Decoder', icon: Cpu },
      { to: '/workspace/visualization', label: 'Visualization', icon: Activity },
    ],
  },
  {
    label: 'TRANSMISSION',
    items: [
      { to: '/workspace/generator', label: 'Data Generator', icon: Sliders },
      { to: '/workspace/transmission', label: 'Transmit Console', icon: Send },
      { to: '/workspace/history', label: 'Session History', icon: History },
    ],
  },
  {
    label: 'SYSTEM',
    items: [
      { to: '/documentation', label: 'Documentation', icon: BookOpen },
      { to: '/settings', label: 'Settings', icon: Settings },
    ],
  },
];

const ROUTE_TITLES: Record<string, string> = {
  '/workspace': 'Engineering Overview',
  '/workspace/acquisition': 'Data Acquisition',
  '/workspace/inspector': 'Packet Inspector',
  '/workspace/decoder': 'Data Decoder',
  '/workspace/visualization': 'Live Visualization',
  '/workspace/generator': 'Data Generator',
  '/workspace/transmission': 'Transmit Console',
  '/workspace/history': 'Session History',
  '/documentation': 'Documentation Center',
  '/settings': 'Application Settings',
};

export const WorkstationLayout: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { connectionStatus, connectionConfig, rxRateKbps, notify } = useSimulation();

  const pageTitle = ROUTE_TITLES[location.pathname] ?? 'Workstation';
  const connectionTone =
    connectionStatus === 'Connected'
      ? 'success'
      : connectionStatus === 'Connecting'
      ? 'warning'
      : connectionStatus === 'Error'
      ? 'error'
      : 'neutral';

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-[#E3E7E0] w-[245px]">
      <div className="h-16 px-4 flex items-center justify-between border-b border-[#E3E7E0] shrink-0">
        <Link to="/" className="focus:outline-none">
          <DatumLogo size="sm" />
        </Link>
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-md text-[#68736D] hover:bg-[#EEF0EA]"
          aria-label="Close navigation"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6" aria-label="Workstation Navigation">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <div className="px-2.5 mb-1.5 text-[10px] font-mono font-semibold tracking-widest text-[#929A94] uppercase">
              {group.label}
            </div>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium transition-colors ${
                        isActive
                          ? 'bg-[#DCE7DF] text-[#365D50]'
                          : 'text-[#68736D] hover:bg-[#EEF0EA] hover:text-[#222B29]'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-[#E3E7E0] bg-[#FAFBF8] space-y-2 shrink-0">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-mono text-[#68736D]">ENV</span>
          <StatusBadge tone="neutral" dot>
            SIMULATION
          </StatusBadge>
        </div>
        <div className="flex items-center justify-between text-[11px] text-[#68736D]">
          <span>Eng. Workstation</span>
          <span className="font-mono text-[#929A94]">v2.4.0</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F5F6F2] text-[#222B29]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block shrink-0 sticky top-0 h-screen">{sidebarContent}</aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#222B29]/25"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}

      {/* Main Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Toolbar */}
        <header className="h-16 bg-white border-b border-[#E3E7E0] px-4 sm:px-6 flex items-center justify-between gap-3 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-1.5 rounded-lg border border-[#E3E7E0] text-[#222B29] hover:bg-[#EEF0EA]"
              aria-label="Open navigation"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] text-[#929A94] font-mono">
                <Link to="/workspace" className="hover:text-[#365D50]">
                  DATUM
                </Link>
                <span>/</span>
                <span className="truncate text-[#68736D]">{pageTitle}</span>
              </div>
              <h1 className="text-sm sm:text-base font-semibold text-[#222B29] truncate">{pageTitle}</h1>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-lg bg-[#EEF0EA] border border-[#E3E7E0] text-xs font-mono text-[#68736D]">
            <span className="text-[#222B29] font-medium">SIMULATION MODE</span>
            <span className="text-[#929A94]">|</span>
            <span>{connectionConfig.interfaceType}</span>
            {connectionStatus === 'Connected' && (
              <>
                <span className="text-[#929A94]">|</span>
                <span className="text-[#365D50] tabular-nums">{rxRateKbps.toFixed(2)} KB/s</span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <StatusBadge tone={connectionTone} dot>
              {connectionStatus}
            </StatusBadge>
            <button
              onClick={() => notify('info', 'All events are simulated locally in your browser.')}
              className="hidden sm:inline-flex p-2 rounded-lg text-[#68736D] hover:bg-[#EEF0EA] hover:text-[#222B29] transition-colors"
              aria-label="Notifications"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
            </button>
            <Link
              to="/documentation"
              className="hidden sm:inline-flex p-2 rounded-lg text-[#68736D] hover:bg-[#EEF0EA] hover:text-[#222B29] transition-colors"
              aria-label="Documentation"
              title="Documentation"
            >
              <HelpCircle className="w-4 h-4" />
            </Link>
            <Link
              to="/settings"
              className="p-2 rounded-lg text-[#68736D] hover:bg-[#EEF0EA] hover:text-[#222B29] transition-colors"
              aria-label="Settings"
              title="Settings"
            >
              <Settings className="w-4 h-4" />
            </Link>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 max-w-[1600px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
