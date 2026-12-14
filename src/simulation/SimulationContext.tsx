import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  createInitialPackets,
  createInitialTelemetry,
  DECODER_PROFILES,
  DEFAULT_CONNECTION_CONFIG,
  DEFAULT_SETTINGS,
  GENERATOR_PRESETS,
  INITIAL_CHANNELS,
} from './sampleData';
import type {
  AppSettings,
  ChannelInfo,
  ConnectionConfig,
  ConnectionStatus,
  DecoderField,
  EventLogEntry,
  GeneratorPreset,
  PacketRecord,
  StreamSpeed,
  TelemetryPoint,
} from './types';
import type { DataFormat } from '../utils/dataConversion';

const SETTINGS_STORAGE_KEY = 'datum_workstation_settings_v1';

interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

interface SimulationContextValue {
  connectionStatus: ConnectionStatus;
  connectionError: string | null;
  connectionConfig: ConnectionConfig;
  setConnectionConfig: React.Dispatch<React.SetStateAction<ConnectionConfig>>;
  connect: () => void;
  disconnect: () => void;
  resetConnectionConfig: () => void;

  streamPaused: boolean;
  setStreamPaused: (paused: boolean) => void;
  streamSpeed: StreamSpeed;
  setStreamSpeed: (speed: StreamSpeed) => void;

  packets: PacketRecord[];
  selectedPacketId: string;
  selectedPacket: PacketRecord | null;
  selectPacket: (id: string) => void;
  clearPackets: () => void;

  rxCount: number;
  txCount: number;
  rxRateKbps: number;
  txRateBps: number;
  channels: ChannelInfo[];
  updateChannelStatus: (id: string, status: ChannelInfo['status']) => void;

  events: EventLogEntry[];
  clearEvents: () => void;
  logEvent: (type: EventLogEntry['type'], message: string, detail?: string) => void;

  telemetry: TelemetryPoint[];

  decoderProfileId: string;
  decoderFields: DecoderField[];
  selectDecoderProfile: (profileId: string) => void;
  setDecoderFields: React.Dispatch<React.SetStateAction<DecoderField[]>>;

  presets: GeneratorPreset[];
  savePreset: (preset: Omit<GeneratorPreset, 'id'>) => void;
  deletePreset: (id: string) => void;
  recordGeneratedPacket: (bytes: number[], format: DataFormat, channel?: string) => PacketRecord;
  transmitPacket: (bytes: number[], format: DataFormat, channel: string) => boolean;

  settings: AppSettings;
  updateSettings: (partial: Partial<AppSettings>) => void;
  resetSettings: () => void;

  toasts: ToastMessage[];
  notify: (type: ToastMessage['type'], message: string) => void;
  dismissToast: (id: string) => void;
}

const SimulationContext = createContext<SimulationContextValue | null>(null);

function loadStoredSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export const SimulationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<AppSettings>(loadStoredSettings);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('Disconnected');
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [connectionConfig, setConnectionConfig] = useState<ConnectionConfig>(DEFAULT_CONNECTION_CONFIG);
  const [streamPaused, setStreamPaused] = useState(false);
  const [streamSpeed, setStreamSpeed] = useState<StreamSpeed>(settings.defaultStreamSpeed);

  const [packets, setPackets] = useState<PacketRecord[]>(createInitialPackets);
  const [selectedPacketId, setSelectedPacketId] = useState<string>('PKT-1042');

  const [rxCount, setRxCount] = useState(12842);
  const [txCount, setTxCount] = useState(3491);
  const [rxRateKbps, setRxRateKbps] = useState(1.24);
  const [txRateBps, setTxRateBps] = useState(864);
  const [channels, setChannels] = useState<ChannelInfo[]>(INITIAL_CHANNELS);
  const [telemetry, setTelemetry] = useState<TelemetryPoint[]>(createInitialTelemetry);

  const [events, setEvents] = useState<EventLogEntry[]>(() => {
    const now = Date.now();
    return [
      { id: 'ev-1', timestamp: now - 45000, type: 'connection', message: 'Workstation initialized in Simulation Mode' },
      { id: 'ev-2', timestamp: now - 32000, type: 'decoder', message: 'Loaded Profile A — Sensor Telemetry' },
      { id: 'ev-3', timestamp: now - 18000, type: 'acquisition', message: 'Sample dataset buffer populated (15 frames)' },
      { id: 'ev-4', timestamp: now - 6000, type: 'transmission', message: 'Last simulated TX frame verified on CH-02' },
    ];
  });

  const [decoderProfileId, setDecoderProfileId] = useState<string>(DECODER_PROFILES[0].id);
  const [decoderFields, setDecoderFields] = useState<DecoderField[]>(DECODER_PROFILES[0].fields);
  const [presets, setPresets] = useState<GeneratorPreset[]>(GENERATOR_PRESETS);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const seqRef = useRef(1043);
  const telemetrySeqRef = useRef(30);

  const notify = useCallback(
    (type: ToastMessage['type'], message: string) => {
      if (type === 'success' && !settings.notifySuccess) return;
      if (type === 'error' && !settings.notifyError) return;
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, type, message }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3200);
    },
    [settings.notifyError, settings.notifySuccess]
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const logEvent = useCallback((type: EventLogEntry['type'], message: string, detail?: string) => {
    setEvents((prev) => [
      {
        id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: Date.now(),
        type,
        message,
        detail,
      },
      ...prev.slice(0, 199),
    ]);
  }, []);

  const updateSettings = useCallback((partial: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...partial };
      try {
        localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(DEFAULT_SETTINGS));
    } catch {
      // ignore
    }
    notify('info', 'Settings restored to defaults.');
  }, [notify]);

  const validateConnectionConfig = useCallback((cfg: ConnectionConfig): string | null => {
    if (cfg.interfaceType === 'TCP/IP' || cfg.interfaceType === 'UDP') {
      if (!cfg.network.host.trim()) return 'Host address is required.';
      if (cfg.network.port < 1 || cfg.network.port > 65535) return 'Port must be between 1 and 65535.';
    }
    if (cfg.interfaceType === 'Serial' && !cfg.serial.portName.trim()) {
      return 'Serial port name is required.';
    }
    if (cfg.interfaceType === 'CAN (Simulated)' && !cfg.can.sampleId.trim()) {
      return 'CAN identifier is required.';
    }
    return null;
  }, []);

  const connect = useCallback(() => {
    const err = validateConnectionConfig(connectionConfig);
    if (err) {
      setConnectionStatus('Error');
      setConnectionError(err);
      if (settings.notifyConnection) notify('error', err);
      logEvent('connection', 'Simulated connection failed', err);
      return;
    }

    setConnectionError(null);
    setConnectionStatus('Connecting');
    setTimeout(() => {
      setConnectionStatus('Connected');
      setStreamPaused(false);
      if (settings.notifyConnection) {
        notify('success', `Simulated ${connectionConfig.interfaceType} stream connected.`);
      }
      logEvent('connection', `Connected simulated ${connectionConfig.interfaceType} interface`);
    }, 550);
  }, [connectionConfig, logEvent, notify, settings.notifyConnection, validateConnectionConfig]);

  const disconnect = useCallback(() => {
    setConnectionStatus('Disconnected');
    setConnectionError(null);
    if (settings.notifyConnection) {
      notify('info', 'Simulated interface disconnected.');
    }
    logEvent('connection', 'Disconnected simulated interface');
  }, [logEvent, notify, settings.notifyConnection]);

  const resetConnectionConfig = useCallback(() => {
    setConnectionConfig(DEFAULT_CONNECTION_CONFIG);
    setConnectionError(null);
    if (connectionStatus === 'Error') setConnectionStatus('Disconnected');
    notify('info', 'Connection configuration reset.');
  }, [connectionStatus, notify]);

  // Continuous simulated acquisition stream when Connected & not paused
  useEffect(() => {
    if (connectionStatus !== 'Connected' || streamPaused) return;

    const intervalMs = streamSpeed === 'Fast' ? 350 : streamSpeed === 'Normal' ? 950 : 1900;
    const timer = setInterval(() => {
      const seq = seqRef.current++;
      const tStep = telemetrySeqRef.current++;
      const tempRaw = Math.round((23.0 + Math.sin(tStep * 0.25) * 1.4 + (Math.random() - 0.5) * 0.3) * 100);
      const pressRaw = Math.round(1013 + Math.cos(tStep * 0.18) * 2.2 + (Math.random() - 0.5) * 1);
      const flags = Math.random() > 0.92 ? 0x03 : 0x01;

      const bytes = [
        0xA3,
        (tempRaw >> 8) & 0xff,
        tempRaw & 0xff,
        (pressRaw >> 8) & 0xff,
        pressRaw & 0xff,
        flags,
        (seq >> 8) & 0xff,
        seq & 0xff,
      ];

      const newPacket: PacketRecord = {
        id: `PKT-${seq.toString().padStart(4, '0')}`,
        timestamp: Date.now(),
        direction: 'RX',
        channel: 'CH-01',
        bytes,
        length: bytes.length,
        format: 'hex',
        status: flags === 0x03 ? 'Warning' : 'Valid',
        profileId: 'sensor-telemetry',
      };

      setPackets((prev) => [newPacket, ...prev.slice(0, settings.maxDisplayedPackets - 1)]);
      setRxCount((c) => c + 1);
      const rateJitter = streamSpeed === 'Fast' ? 2.4 : streamSpeed === 'Normal' ? 1.24 : 0.62;
      setRxRateKbps(Number((rateJitter + (Math.random() - 0.5) * 0.22).toFixed(2)));

      setTelemetry((prev) => [
        ...prev.slice(-59),
        {
          timestamp: Date.now(),
          temperature: tempRaw / 100,
          pressure: pressRaw,
          voltage: Number((3.31 + Math.sin(tStep * 0.4) * 0.04).toFixed(2)),
          frequency: Number((50.0 + Math.cos(tStep * 0.3) * 0.06).toFixed(2)),
          rxRate: Number((rateJitter + (Math.random() - 0.5) * 0.2).toFixed(2)),
          txRate: Number((0.75 + Math.cos(tStep * 0.25) * 0.15).toFixed(2)),
        },
      ]);
    }, intervalMs);

    return () => clearInterval(timer);
  }, [connectionStatus, settings.maxDisplayedPackets, streamPaused, streamSpeed]);

  const selectPacket = useCallback((id: string) => {
    setSelectedPacketId(id);
  }, []);

  const clearPackets = useCallback(() => {
    setPackets([]);
    logEvent('acquisition', 'Cleared packet buffer');
  }, [logEvent]);

  const clearEvents = useCallback(() => {
    setEvents([]);
  }, []);

  const updateChannelStatus = useCallback(
    (id: string, status: ChannelInfo['status']) => {
      setChannels((prev) => prev.map((ch) => (ch.id === id ? { ...ch, status } : ch)));
      logEvent('connection', `Channel ${id} set to ${status}`);
    },
    [logEvent]
  );

  const selectDecoderProfile = useCallback(
    (profileId: string) => {
      const profile = DECODER_PROFILES.find((p) => p.id === profileId);
      if (!profile) return;
      setDecoderProfileId(profileId);
      setDecoderFields(profile.fields);
      logEvent('decoder', `Switched decoder profile to ${profile.name}`);
    },
    [logEvent]
  );

  const savePreset = useCallback(
    (preset: Omit<GeneratorPreset, 'id'>) => {
      const newPreset: GeneratorPreset = {
        ...preset,
        id: `preset-${Date.now()}`,
      };
      setPresets((prev) => [newPreset, ...prev]);
      notify('success', `Saved preset "${preset.name}".`);
      logEvent('generator', `Saved generator preset: ${preset.name}`);
    },
    [logEvent, notify]
  );

  const deletePreset = useCallback((id: string) => {
    setPresets((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const recordGeneratedPacket = useCallback(
    (bytes: number[], format: DataFormat, channel = 'CH-01'): PacketRecord => {
      const seq = seqRef.current++;
      const pkt: PacketRecord = {
        id: `PKT-${seq.toString().padStart(4, '0')}`,
        timestamp: Date.now(),
        direction: 'TX',
        channel,
        bytes,
        length: bytes.length,
        format,
        status: 'Sent',
      };
      setPackets((prev) => [pkt, ...prev.slice(0, settings.maxDisplayedPackets - 1)]);
      return pkt;
    },
    [settings.maxDisplayedPackets]
  );

  const transmitPacket = useCallback(
    (bytes: number[], format: DataFormat, channel: string): boolean => {
      if (connectionStatus !== 'Connected') {
        notify('error', 'No active simulated connection. Connect in Data Acquisition first.');
        return false;
      }
      const seq = seqRef.current++;
      const pkt: PacketRecord = {
        id: `PKT-${seq.toString().padStart(4, '0')}`,
        timestamp: Date.now(),
        direction: 'TX',
        channel,
        bytes,
        length: bytes.length,
        format,
        status: 'Sent',
      };
      setPackets((prev) => [pkt, ...prev.slice(0, settings.maxDisplayedPackets - 1)]);
      setTxCount((c) => c + 1);
      setTxRateBps(Math.round(800 + bytes.length * 18 + Math.random() * 120));
      logEvent('transmission', `Transmitted ${bytes.length} bytes on ${channel}`, pkt.id);
      return true;
    },
    [connectionStatus, logEvent, notify, settings.maxDisplayedPackets]
  );

  const selectedPacket = useMemo(
    () => packets.find((p) => p.id === selectedPacketId) ?? packets[0] ?? null,
    [packets, selectedPacketId]
  );

  const value: SimulationContextValue = {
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
    selectedPacketId,
    selectedPacket,
    selectPacket,
    clearPackets,
    rxCount,
    txCount,
    rxRateKbps,
    txRateBps,
    channels,
    updateChannelStatus,
    events,
    clearEvents,
    logEvent,
    telemetry,
    decoderProfileId,
    decoderFields,
    selectDecoderProfile,
    setDecoderFields,
    presets,
    savePreset,
    deletePreset,
    recordGeneratedPacket,
    transmitPacket,
    settings,
    updateSettings,
    resetSettings,
    toasts,
    notify,
    dismissToast,
  };

  return <SimulationContext.Provider value={value}>{children}</SimulationContext.Provider>;
};

export function useSimulation(): SimulationContextValue {
  const ctx = useContext(SimulationContext);
  if (!ctx) throw new Error('useSimulation must be used inside SimulationProvider');
  return ctx;
}
