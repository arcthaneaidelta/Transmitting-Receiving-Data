import type {
  AppSettings,
  ChannelInfo,
  ConnectionConfig,
  DecoderProfile,
  GeneratorPreset,
  PacketRecord,
  TelemetryPoint,
} from './types';

export const DEFAULT_CONNECTION_CONFIG: ConnectionConfig = {
  interfaceType: 'Serial',
  serial: {
    portName: 'COM3',
    baudRate: 115200,
    dataBits: 8,
    parity: 'None',
    stopBits: 1,
    flowControl: 'None',
  },
  network: {
    host: '192.168.1.42',
    port: 5020,
    mode: 'Client',
  },
  can: {
    busChannel: 'can0',
    bitrate: '500 kbps',
    sampleId: '0x18F',
  },
};

export const DEFAULT_SETTINGS: AppSettings = {
  defaultFormat: 'hex',
  defaultInterface: 'Serial',
  showMilliseconds: true,
  defaultStreamSpeed: 'Normal',
  maxDisplayedPackets: 150,
  autoScroll: true,
  defaultChartRange: '1m',
  defaultChartType: 'line',
  notifySuccess: true,
  notifyError: true,
  notifyConnection: true,
};

export const INITIAL_CHANNELS: ChannelInfo[] = [
  { id: 'CH-01', name: 'Channel 01', interfaceType: 'Serial', status: 'Active', rxCount: 8420, txCount: 2110 },
  { id: 'CH-02', name: 'Channel 02', interfaceType: 'TCP/IP', status: 'Active', rxCount: 4422, txCount: 1381 },
  { id: 'CH-03', name: 'Channel 03', interfaceType: 'CAN (Simulated)', status: 'Standby', rxCount: 0, txCount: 0 },
  { id: 'CH-04', name: 'Channel 04', interfaceType: 'UDP', status: 'Disconnected', rxCount: 0, txCount: 0 },
];

export const DECODER_PROFILES: DecoderProfile[] = [
  {
    id: 'sensor-telemetry',
    name: 'Profile A — Sensor Telemetry',
    description: '8-byte environmental & bus telemetry frame (Device ID, Temp, Pressure, Flags, Seq).',
    sampleBytes: [0xA3, 0x09, 0x1E, 0x03, 0xF5, 0x01, 0x00, 0x2A],
    fields: [
      { id: 'f1', name: 'Device ID', offset: 0, length: 1, dataType: 'uint8', endianness: 'big', scaleFactor: 1, unit: 'ID' },
      { id: 'f2', name: 'Temperature', offset: 1, length: 2, dataType: 'int16', endianness: 'big', scaleFactor: 0.01, unit: '°C' },
      { id: 'f3', name: 'Pressure', offset: 3, length: 2, dataType: 'uint16', endianness: 'big', scaleFactor: 1, unit: 'hPa' },
      { id: 'f4', name: 'Status Flags', offset: 5, length: 1, dataType: 'bitfield', endianness: 'big', scaleFactor: 1, unit: 'bits' },
      { id: 'f5', name: 'Sequence Number', offset: 6, length: 2, dataType: 'uint16', endianness: 'big', scaleFactor: 1, unit: 'seq' },
    ],
  },
  {
    id: 'device-status',
    name: 'Profile B — Device Status',
    description: '6-byte hardware health & power rail status frame.',
    sampleBytes: [0x12, 0x01, 0x4B, 0x0C, 0x88, 0x00],
    fields: [
      { id: 'd1', name: 'Node Address', offset: 0, length: 1, dataType: 'uint8', endianness: 'big', scaleFactor: 1, unit: 'addr' },
      { id: 'd2', name: 'Power State', offset: 1, length: 1, dataType: 'bitfield', endianness: 'big', scaleFactor: 1, unit: 'bits' },
      { id: 'd3', name: 'Rail Voltage', offset: 2, length: 2, dataType: 'uint16', endianness: 'little', scaleFactor: 0.001, unit: 'V' },
      { id: 'd4', name: 'Error Code', offset: 4, length: 2, dataType: 'uint16', endianness: 'big', scaleFactor: 1, unit: 'code' },
    ],
  },
  {
    id: 'measurement-frame',
    name: 'Profile C — Measurement Frame',
    description: '8-byte high-precision AC signal & frequency measurement.',
    sampleBytes: [0x44, 0x13, 0x8A, 0x00, 0xDC, 0x42, 0x4F, 0x4B],
    fields: [
      { id: 'm1', name: 'Channel Tag', offset: 0, length: 1, dataType: 'ascii', endianness: 'big', scaleFactor: 1, unit: 'char' },
      { id: 'm2', name: 'Frequency', offset: 1, length: 2, dataType: 'uint16', endianness: 'big', scaleFactor: 0.01, unit: 'Hz' },
      { id: 'm3', name: 'Amplitude', offset: 3, length: 2, dataType: 'int16', endianness: 'big', scaleFactor: 0.1, unit: 'mV' },
      { id: 'm4', name: 'Quality Tag', offset: 5, length: 3, dataType: 'ascii', endianness: 'big', scaleFactor: 1, unit: 'text' },
    ],
  },
  {
    id: 'custom-frame',
    name: 'Profile D — Custom Frame',
    description: 'User-configurable decoding rules for arbitrary payloads.',
    sampleBytes: [0xA3, 0x1F, 0x08, 0x7C, 0x2B, 0x90, 0x44, 0x01],
    fields: [
      { id: 'c1', name: 'Header', offset: 0, length: 1, dataType: 'uint8', endianness: 'big', scaleFactor: 1, unit: 'raw' },
      { id: 'c2', name: 'Payload Word', offset: 1, length: 2, dataType: 'uint16', endianness: 'little', scaleFactor: 1, unit: 'val' },
    ],
  },
];

export const GENERATOR_PRESETS: GeneratorPreset[] = [
  {
    id: 'tpl-sensor',
    name: 'Template 01 — Sensor Telemetry',
    format: 'hex',
    payload: 'A3 09 1E 03 F5 01 00 2A',
    description: 'Standard 8-byte sensor telemetry frame (23.34 °C, 1013 hPa).',
  },
  {
    id: 'tpl-status',
    name: 'Template 02 — Device Status',
    format: 'hex',
    payload: '12 01 4B 0C 88 00',
    description: '6-byte node health and voltage rail status.',
  },
  {
    id: 'tpl-measurement',
    name: 'Template 03 — Measurement Frame',
    format: 'hex',
    payload: '44 13 8A 00 DC 42 4F 4B',
    description: '8-byte frequency & amplitude frame with ASCII tag.',
  },
  {
    id: 'tpl-ascii',
    name: 'Template 04 — Custom Payload',
    format: 'ascii',
    payload: 'DATUM TEST',
    description: 'Plain ASCII diagnostic string.',
  },
];

export function createInitialPackets(): PacketRecord[] {
  const now = Date.now();
  const samples: Array<{ bytes: number[]; dir: 'RX' | 'TX'; ch: string; status: PacketRecord['status'] }> = [
    { bytes: [0xA3, 0x09, 0x1E, 0x03, 0xF5, 0x01, 0x00, 0x2A], dir: 'RX', ch: 'CH-01', status: 'Valid' },
    { bytes: [0xF2, 0x10, 0x0A, 0x6D, 0x33, 0x81, 0x20, 0x04], dir: 'RX', ch: 'CH-01', status: 'Checksum OK' },
    { bytes: [0xB1, 0x09, 0x5E, 0x22, 0x17, 0xA0, 0x63, 0x08], dir: 'TX', ch: 'CH-02', status: 'Sent' },
    { bytes: [0xA3, 0x09, 0x24, 0x03, 0xF6, 0x01, 0x00, 0x2B], dir: 'RX', ch: 'CH-01', status: 'Valid' },
    { bytes: [0x44, 0x13, 0x8A, 0x00, 0xDC, 0x42, 0x4F, 0x4B], dir: 'RX', ch: 'CH-02', status: 'Valid' },
    { bytes: [0x12, 0x01, 0x4B, 0x0C, 0x88, 0x00], dir: 'RX', ch: 'CH-01', status: 'Checksum OK' },
    { bytes: [0xA3, 0x09, 0x28, 0x03, 0xF4, 0x01, 0x00, 0x2C], dir: 'RX', ch: 'CH-01', status: 'Valid' },
    { bytes: [0x44, 0x41, 0x54, 0x55, 0x4D, 0x20, 0x4F, 0x4B], dir: 'TX', ch: 'CH-01', status: 'Sent' },
    { bytes: [0xA3, 0x09, 0x1A, 0x03, 0xF5, 0x03, 0x00, 0x2D], dir: 'RX', ch: 'CH-01', status: 'Warning' },
    { bytes: [0x7E, 0x04, 0x21, 0x99, 0x0A, 0x11, 0x5C, 0x02], dir: 'RX', ch: 'CH-02', status: 'Valid' },
    { bytes: [0xA3, 0x09, 0x20, 0x03, 0xF7, 0x01, 0x00, 0x2E], dir: 'RX', ch: 'CH-01', status: 'Valid' },
    { bytes: [0x12, 0x01, 0x4E, 0x0C, 0x00, 0x00], dir: 'TX', ch: 'CH-02', status: 'Sent' },
    { bytes: [0xA3, 0x09, 0x22, 0x03, 0xF5, 0x01, 0x00, 0x2F], dir: 'RX', ch: 'CH-01', status: 'Checksum OK' },
    { bytes: [0x9C, 0x33, 0x12, 0x08, 0x40, 0x7F, 0x19, 0xA1], dir: 'RX', ch: 'CH-02', status: 'Valid' },
    { bytes: [0xA3, 0x09, 0x25, 0x03, 0xF6, 0x01, 0x00, 0x30], dir: 'RX', ch: 'CH-01', status: 'Valid' },
  ];

  return samples.map((s, idx) => ({
    id: `PKT-${(1042 - idx).toString().padStart(4, '0')}`,
    timestamp: now - idx * 1400,
    direction: s.dir,
    channel: s.ch,
    bytes: s.bytes,
    length: s.bytes.length,
    format: 'hex',
    status: s.status,
    profileId: 'sensor-telemetry',
  }));
}

export function createInitialTelemetry(): TelemetryPoint[] {
  const now = Date.now();
  const points: TelemetryPoint[] = [];
  for (let i = 29; i >= 0; i--) {
    const t = now - i * 1000;
    points.push({
      timestamp: t,
      temperature: 23.2 + Math.sin(i * 0.25) * 0.6,
      pressure: 1013.0 + Math.cos(i * 0.18) * 1.4,
      voltage: 3.31 + Math.sin(i * 0.4) * 0.03,
      frequency: 50.0 + Math.cos(i * 0.3) * 0.05,
      rxRate: 1.15 + Math.sin(i * 0.35) * 0.25,
      txRate: 0.78 + Math.cos(i * 0.28) * 0.18,
    });
  }
  return points;
}
