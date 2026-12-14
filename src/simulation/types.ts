import type { DataFormat, Endianness, FieldDataType } from '../utils/dataConversion';

export type InterfaceType = 'Serial' | 'TCP/IP' | 'UDP' | 'CAN (Simulated)';
export type ConnectionStatus = 'Disconnected' | 'Connecting' | 'Connected' | 'Error';
export type StreamSpeed = 'Slow' | 'Normal' | 'Fast';
export type PacketDirection = 'RX' | 'TX';
export type PacketStatus = 'Valid' | 'Checksum OK' | 'Warning' | 'Sent' | 'Failed';

export interface PacketRecord {
  id: string;
  timestamp: number;
  direction: PacketDirection;
  channel: string;
  bytes: number[];
  length: number;
  format: DataFormat;
  status: PacketStatus;
  profileId?: string;
}

export interface ChannelInfo {
  id: string;
  name: string;
  interfaceType: InterfaceType;
  status: 'Active' | 'Standby' | 'Disconnected';
  rxCount: number;
  txCount: number;
}

export interface ConnectionConfig {
  interfaceType: InterfaceType;
  serial: {
    portName: string;
    baudRate: number;
    dataBits: number;
    parity: 'None' | 'Even' | 'Odd';
    stopBits: number;
    flowControl: 'None' | 'RTS/CTS' | 'XON/XOFF';
  };
  network: {
    host: string;
    port: number;
    mode: 'Client' | 'Server';
  };
  can: {
    busChannel: string;
    bitrate: string;
    sampleId: string;
  };
}

export interface DecoderField {
  id: string;
  name: string;
  offset: number;
  length: number;
  dataType: FieldDataType;
  endianness: Endianness;
  scaleFactor: number;
  unit: string;
  description?: string;
}

export interface DecoderProfile {
  id: string;
  name: string;
  description: string;
  sampleBytes: number[];
  fields: DecoderField[];
}

export interface EventLogEntry {
  id: string;
  timestamp: number;
  type: 'connection' | 'acquisition' | 'decoder' | 'generator' | 'transmission';
  message: string;
  detail?: string;
}

export interface GeneratorPreset {
  id: string;
  name: string;
  format: DataFormat;
  payload: string;
  description: string;
}

export interface AppSettings {
  defaultFormat: DataFormat;
  defaultInterface: InterfaceType;
  showMilliseconds: boolean;
  defaultStreamSpeed: StreamSpeed;
  maxDisplayedPackets: number;
  autoScroll: boolean;
  defaultChartRange: '30s' | '1m' | '5m';
  defaultChartType: 'line' | 'area' | 'waveform';
  notifySuccess: boolean;
  notifyError: boolean;
  notifyConnection: boolean;
}

export interface TelemetryPoint {
  timestamp: number;
  temperature: number;
  pressure: number;
  voltage: number;
  frequency: number;
  rxRate: number;
  txRate: number;
}
