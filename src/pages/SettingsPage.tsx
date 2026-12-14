import React from 'react';
import { RotateCcw } from 'lucide-react';
import { useSimulation } from '../simulation/SimulationContext';
import type { DataFormat } from '../utils/dataConversion';
import type { InterfaceType, StreamSpeed } from '../simulation/types';

export const SettingsPage: React.FC = () => {
  const { settings, updateSettings, resetSettings } = useSimulation();

  return (
    <div className="max-w-3xl space-y-4">
      <div className="bg-white border border-[#E3E7E0] rounded-xl p-5 space-y-5">
        <div className="flex items-center justify-between border-b border-[#E3E7E0] pb-3">
          <div>
            <h2 className="text-sm font-semibold text-[#222B29]">Workstation Preferences</h2>
            <p className="text-xs text-[#68736D] mt-0.5">
              Preferences are persisted automatically in browser localStorage.
            </p>
          </div>
          <button
            onClick={resetSettings}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E3E7E0] bg-white hover:bg-[#EEF0EA] text-xs text-[#68736D]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset to Defaults
          </button>
        </div>

        {/* General */}
        <div className="space-y-3">
          <h3 className="text-[11px] font-mono uppercase tracking-wider text-[#929A94]">General</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-[#68736D] mb-1">Default Data Format</label>
              <select
                value={settings.defaultFormat}
                onChange={(e) => updateSettings({ defaultFormat: e.target.value as DataFormat })}
                className="w-full px-2.5 py-1.5 rounded-lg border border-[#E3E7E0] bg-[#F5F6F2] font-mono uppercase"
              >
                <option value="hex">HEX</option>
                <option value="binary">BINARY</option>
                <option value="decimal">DECIMAL</option>
                <option value="ascii">ASCII</option>
              </select>
            </div>
            <div>
              <label className="block text-[#68736D] mb-1">Default Interface</label>
              <select
                value={settings.defaultInterface}
                onChange={(e) => updateSettings({ defaultInterface: e.target.value as InterfaceType })}
                className="w-full px-2.5 py-1.5 rounded-lg border border-[#E3E7E0] bg-[#F5F6F2]"
              >
                <option value="Serial">Serial</option>
                <option value="TCP/IP">TCP/IP</option>
                <option value="UDP">UDP</option>
                <option value="CAN (Simulated)">CAN (Simulated)</option>
              </select>
            </div>
          </div>
          <label className="flex items-center gap-2 text-xs text-[#222B29] cursor-pointer">
            <input
              type="checkbox"
              checked={settings.showMilliseconds}
              onChange={(e) => updateSettings({ showMilliseconds: e.target.checked })}
              className="accent-[#365D50]"
            />
            Display milliseconds in packet timestamps
          </label>
        </div>

        {/* Acquisition */}
        <div className="space-y-3 pt-3 border-t border-[#E3E7E0]">
          <h3 className="text-[11px] font-mono uppercase tracking-wider text-[#929A94]">Acquisition</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-[#68736D] mb-1">Default Stream Speed</label>
              <select
                value={settings.defaultStreamSpeed}
                onChange={(e) => updateSettings({ defaultStreamSpeed: e.target.value as StreamSpeed })}
                className="w-full px-2.5 py-1.5 rounded-lg border border-[#E3E7E0] bg-[#F5F6F2]"
              >
                <option value="Slow">Slow</option>
                <option value="Normal">Normal</option>
                <option value="Fast">Fast</option>
              </select>
            </div>
            <div>
              <label className="block text-[#68736D] mb-1">Max Displayed Packets</label>
              <input
                type="number"
                min={25}
                max={500}
                value={settings.maxDisplayedPackets}
                onChange={(e) => updateSettings({ maxDisplayedPackets: Number(e.target.value) })}
                className="w-full px-2.5 py-1.5 rounded-lg border border-[#E3E7E0] bg-[#F5F6F2] font-mono"
              />
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="space-y-2.5 pt-3 border-t border-[#E3E7E0]">
          <h3 className="text-[11px] font-mono uppercase tracking-wider text-[#929A94]">Notifications</h3>
          <label className="flex items-center gap-2 text-xs text-[#222B29] cursor-pointer">
            <input
              type="checkbox"
              checked={settings.notifySuccess}
              onChange={(e) => updateSettings({ notifySuccess: e.target.checked })}
              className="accent-[#365D50]"
            />
            Show success notifications
          </label>
          <label className="flex items-center gap-2 text-xs text-[#222B29] cursor-pointer">
            <input
              type="checkbox"
              checked={settings.notifyError}
              onChange={(e) => updateSettings({ notifyError: e.target.checked })}
              className="accent-[#365D50]"
            />
            Show error notifications
          </label>
          <label className="flex items-center gap-2 text-xs text-[#222B29] cursor-pointer">
            <input
              type="checkbox"
              checked={settings.notifyConnection}
              onChange={(e) => updateSettings({ notifyConnection: e.target.checked })}
              className="accent-[#365D50]"
            />
            Show connection status notifications
          </label>
        </div>
      </div>
    </div>
  );
};
