export type DataFormat = 'hex' | 'binary' | 'decimal' | 'ascii';
export type Endianness = 'big' | 'little';
export type FieldDataType =
  | 'uint8'
  | 'int8'
  | 'uint16'
  | 'int16'
  | 'uint32'
  | 'int32'
  | 'float32'
  | 'ascii'
  | 'bitfield';

export function byteToHex(byte: number): string {
  return (byte & 0xff).toString(16).toUpperCase().padStart(2, '0');
}

export function byteToBinary(byte: number): string {
  return (byte & 0xff).toString(2).padStart(8, '0');
}

export function byteToDecimal(byte: number): string {
  return (byte & 0xff).toString(10);
}

export function byteToAscii(byte: number): string {
  const b = byte & 0xff;
  return b >= 32 && b <= 126 ? String.fromCharCode(b) : '.';
}

export function bytesToHex(bytes: number[]): string {
  return bytes.map(byteToHex).join(' ');
}

export function bytesToBinary(bytes: number[]): string {
  return bytes.map(byteToBinary).join(' ');
}

export function bytesToDecimal(bytes: number[]): string {
  return bytes.map(byteToDecimal).join(' ');
}

export function bytesToAscii(bytes: number[]): string {
  return bytes.map(byteToAscii).join('');
}

export function formatBytes(bytes: number[], format: DataFormat): string {
  switch (format) {
    case 'hex':
      return bytesToHex(bytes);
    case 'binary':
      return bytesToBinary(bytes);
    case 'decimal':
      return bytesToDecimal(bytes);
    case 'ascii':
      return bytesToAscii(bytes);
  }
}

export function parsePayloadInput(
  input: string,
  format: DataFormat
): { bytes: number[]; error?: string } {
  const trimmed = input.trim();
  if (!trimmed) {
    return { bytes: [], error: 'Payload cannot be empty.' };
  }

  if (format === 'ascii') {
    const bytes: number[] = [];
    for (let i = 0; i < input.length; i++) {
      bytes.push(input.charCodeAt(i) & 0xff);
    }
    return { bytes };
  }

  const tokens = trimmed.split(/[\s,;]+/).filter(Boolean);
  const bytes: number[] = [];

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (format === 'hex') {
      const clean = token.replace(/^0x/i, '');
      if (!/^[0-9a-fA-F]{1,2}$/.test(clean)) {
        return {
          bytes: [],
          error: `Invalid hexadecimal byte "${token}" at position ${i + 1}. Expected 00-FF.`,
        };
      }
      bytes.push(parseInt(clean, 16));
    } else if (format === 'binary') {
      if (!/^[01]{1,8}$/.test(token)) {
        return {
          bytes: [],
          error: `Invalid binary byte "${token}" at position ${i + 1}. Expected 8 bits (e.g. 10100011).`,
        };
      }
      bytes.push(parseInt(token, 2));
    } else if (format === 'decimal') {
      if (!/^\d+$/.test(token)) {
        return {
          bytes: [],
          error: `Invalid decimal byte "${token}" at position ${i + 1}. Expected 0-255.`,
        };
      }
      const val = parseInt(token, 10);
      if (val < 0 || val > 255) {
        return {
          bytes: [],
          error: `Decimal value ${val} out of byte range (0-255) at position ${i + 1}.`,
        };
      }
      bytes.push(val);
    }
  }

  return { bytes };
}

export interface DecodedFieldResult {
  rawHex: string;
  interpretedValue: string;
  numericValue?: number;
  status: 'Valid' | 'Out of Bounds' | 'Invalid Length';
  error?: string;
}

export function decodeFieldFromBytes(
  bytes: number[],
  offset: number,
  length: number,
  dataType: FieldDataType,
  endianness: Endianness,
  scaleFactor = 1
): DecodedFieldResult {
  if (offset < 0 || length <= 0) {
    return {
      rawHex: '—',
      interpretedValue: '—',
      status: 'Invalid Length',
      error: 'Offset must be ≥ 0 and length ≥ 1.',
    };
  }

  if (offset + length > bytes.length) {
    return {
      rawHex: '—',
      interpretedValue: '—',
      status: 'Out of Bounds',
      error: `Requires bytes [${offset}..${offset + length - 1}], payload has ${bytes.length} bytes.`,
    };
  }

  const slice = bytes.slice(offset, offset + length);
  const rawHex = bytesToHex(slice);

  if (dataType === 'ascii') {
    return {
      rawHex,
      interpretedValue: bytesToAscii(slice),
      status: 'Valid',
    };
  }

  if (dataType === 'bitfield') {
    const bits = slice.map(byteToBinary).join(' ');
    return {
      rawHex,
      interpretedValue: bits,
      numericValue: slice[0],
      status: 'Valid',
    };
  }

  const buffer = new ArrayBuffer(4);
  const view = new DataView(buffer);
  const little = endianness === 'little';

  try {
    let rawNum = 0;
    if (dataType === 'uint8') {
      rawNum = slice[0];
    } else if (dataType === 'int8') {
      view.setUint8(0, slice[0]);
      rawNum = view.getInt8(0);
    } else if (dataType === 'uint16') {
      if (length < 2) return { rawHex, interpretedValue: '—', status: 'Invalid Length', error: 'UINT16 requires 2 bytes.' };
      view.setUint8(0, slice[0]);
      view.setUint8(1, slice[1]);
      rawNum = view.getUint16(0, little);
    } else if (dataType === 'int16') {
      if (length < 2) return { rawHex, interpretedValue: '—', status: 'Invalid Length', error: 'INT16 requires 2 bytes.' };
      view.setUint8(0, slice[0]);
      view.setUint8(1, slice[1]);
      rawNum = view.getInt16(0, little);
    } else if (dataType === 'uint32') {
      if (length < 4) return { rawHex, interpretedValue: '—', status: 'Invalid Length', error: 'UINT32 requires 4 bytes.' };
      for (let i = 0; i < 4; i++) view.setUint8(i, slice[i]);
      rawNum = view.getUint32(0, little);
    } else if (dataType === 'int32') {
      if (length < 4) return { rawHex, interpretedValue: '—', status: 'Invalid Length', error: 'INT32 requires 4 bytes.' };
      for (let i = 0; i < 4; i++) view.setUint8(i, slice[i]);
      rawNum = view.getInt32(0, little);
    } else if (dataType === 'float32') {
      if (length < 4) return { rawHex, interpretedValue: '—', status: 'Invalid Length', error: 'FLOAT32 requires 4 bytes.' };
      for (let i = 0; i < 4; i++) view.setUint8(i, slice[i]);
      rawNum = view.getFloat32(0, little);
    }

    const scaled = rawNum * (scaleFactor || 1);
    const formatted =
      Number.isInteger(scaled) && scaleFactor === 1
        ? scaled.toString()
        : scaled.toFixed(2);

    return {
      rawHex,
      interpretedValue: formatted,
      numericValue: scaled,
      status: 'Valid',
    };
  } catch {
    return {
      rawHex,
      interpretedValue: '—',
      status: 'Invalid Length',
      error: 'Decoding error.',
    };
  }
}

export function formatTimestamp(ts: number, showMs = true): string {
  const d = new Date(ts);
  const hh = d.getHours().toString().padStart(2, '0');
  const mm = d.getMinutes().toString().padStart(2, '0');
  const ss = d.getSeconds().toString().padStart(2, '0');
  if (!showMs) return `${hh}:${mm}:${ss}`;
  const ms = d.getMilliseconds().toString().padStart(3, '0');
  return `${hh}:${mm}:${ss}.${ms}`;
}
