import rawMachineAbCsv from '../../../data/ht_machine_ab.csv?raw';
import rawBeforeAfterCsv from '../../../data/ht_before_after.csv?raw';
import rawThreeMachinesCsv from '../../../data/ht_three_machines.csv?raw';
import rawCrdShiftCsv from '../../../data/ht_crd_shift.csv?raw';
import rawRcbdCsv from '../../../data/ht_rcbd.csv?raw';
import rawSkewedCsv from '../../../data/ht_skewed.csv?raw';

export interface MachineAbData {
  unit: 'mm';
  a: number[];
  b: number[];
}

export function parseMachineAbCsv(csvText: string): MachineAbData {
  const lines = csvText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith('#'));

  if (lines.length === 0) {
    throw new Error('ht_machine_ab.csv is empty');
  }

  const header = lines[0].toLowerCase();
  if (header !== 'group,value_mm') {
    throw new Error(`Unexpected CSV header: ${lines[0]}`);
  }

  const a: number[] = [];
  const b: number[] = [];

  for (let i = 1; i < lines.length; i++) {
    const parts = lines[i].split(',').map((s) => s.trim());
    if (parts.length !== 2) {
      throw new Error(`Invalid CSV row at line ${i + 1}: ${lines[i]}`);
    }
    const [group, rawVal] = parts;
    const val = Number(rawVal);
    if (!Number.isFinite(val)) {
      throw new Error(`Invalid numeric value at line ${i + 1}: ${rawVal}`);
    }
    if (group === 'A') {
      a.push(val);
    } else if (group === 'B') {
      b.push(val);
    } else {
      throw new Error(`Unknown group "${group}" at line ${i + 1}`);
    }
  }

  if (a.length !== 6 || b.length !== 7) {
    throw new Error(
      `Expected 6 rows for A and 7 rows for B, got A=${a.length}, B=${b.length}`,
    );
  }

  return { unit: 'mm', a, b };
}

export const MACHINE_AB_DATA: MachineAbData = parseMachineAbCsv(rawMachineAbCsv);

export interface BeforeAfterData {
  unit: 'mm';
  before: number[];
  after: number[];
}

export function parseBeforeAfterCsv(csvText: string): BeforeAfterData {
  const lines = csvText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith('#'));

  if (lines.length === 0) {
    throw new Error('ht_before_after.csv is empty');
  }

  const header = lines[0].toLowerCase();
  if (header !== 'part,before_mm,after_mm') {
    throw new Error(`Unexpected CSV header: ${lines[0]}`);
  }

  const before: number[] = [];
  const after: number[] = [];

  for (let i = 1; i < lines.length; i++) {
    const parts = lines[i].split(',').map((s) => s.trim());
    if (parts.length !== 3) {
      throw new Error(`Invalid CSV row at line ${i + 1}: ${lines[i]}`);
    }
    const bVal = Number(parts[1]);
    const aVal = Number(parts[2]);
    if (!Number.isFinite(bVal) || !Number.isFinite(aVal)) {
      throw new Error(`Invalid numeric value at line ${i + 1}: ${lines[i]}`);
    }
    before.push(bVal);
    after.push(aVal);
  }

  if (before.length !== 10 || after.length !== 10) {
    throw new Error(
      `Expected 10 paired rows, got before=${before.length}, after=${after.length}`,
    );
  }

  return { unit: 'mm', before, after };
}

export const BEFORE_AFTER_DATA: BeforeAfterData = parseBeforeAfterCsv(rawBeforeAfterCsv);

export interface ThreeMachinesData {
  unit: 'mm';
  a: number[];
  b: number[];
  c: number[];
}

export function parseThreeMachinesCsv(csvText: string): ThreeMachinesData {
  const lines = csvText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith('#'));

  if (lines.length === 0) {
    throw new Error('ht_three_machines.csv is empty');
  }

  const header = lines[0].toLowerCase();
  if (header !== 'machine,value_mm') {
    throw new Error(`Unexpected CSV header: ${lines[0]}`);
  }

  const a: number[] = [];
  const b: number[] = [];
  const c: number[] = [];

  for (let i = 1; i < lines.length; i++) {
    const parts = lines[i].split(',').map((s) => s.trim());
    if (parts.length !== 2) {
      throw new Error(`Invalid CSV row at line ${i + 1}: ${lines[i]}`);
    }
    const [machine, rawVal] = parts;
    const val = Number(rawVal);
    if (!Number.isFinite(val)) {
      throw new Error(`Invalid numeric value at line ${i + 1}: ${rawVal}`);
    }
    if (machine === 'A') a.push(val);
    else if (machine === 'B') b.push(val);
    else if (machine === 'C') c.push(val);
    else throw new Error(`Unknown machine "${machine}" at line ${i + 1}`);
  }

  if (a.length !== 6 || b.length !== 6 || c.length !== 6) {
    throw new Error(`Expected 6 rows per machine, got A=${a.length}, B=${b.length}, C=${c.length}`);
  }

  return { unit: 'mm', a, b, c };
}

export const THREE_MACHINES_DATA: ThreeMachinesData = parseThreeMachinesCsv(rawThreeMachinesCsv);

export interface CrdShiftRow {
  method: 'A' | 'B';
  shift: 'morning' | 'evening';
  value: number;
}

export interface CrdShiftData {
  unit: 'mm';
  rows: CrdShiftRow[];
}

export function parseCrdShiftCsv(csvText: string): CrdShiftData {
  const lines = csvText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith('#'));

  if (lines.length === 0) {
    throw new Error('ht_crd_shift.csv is empty');
  }

  const header = lines[0].toLowerCase();
  if (header !== 'method,shift,value_mm') {
    throw new Error(`Unexpected CSV header: ${lines[0]}`);
  }

  const rows: CrdShiftRow[] = [];
  for (let i = 1; i < lines.length; i++) {
    const parts = lines[i].split(',').map((s) => s.trim());
    if (parts.length !== 3) {
      throw new Error(`Invalid CSV row at line ${i + 1}: ${lines[i]}`);
    }
    const [method, shift, rawVal] = parts;
    const value = Number(rawVal);
    if (!Number.isFinite(value)) {
      throw new Error(`Invalid numeric value at line ${i + 1}: ${rawVal}`);
    }
    if (method !== 'A' && method !== 'B') {
      throw new Error(`Unknown method "${method}" at line ${i + 1}`);
    }
    if (shift !== 'morning' && shift !== 'evening') {
      throw new Error(`Unknown shift "${shift}" at line ${i + 1}`);
    }
    rows.push({ method, shift, value });
  }

  if (rows.length !== 8) {
    throw new Error(`Expected 8 rows in ht_crd_shift.csv, got ${rows.length}`);
  }

  return { unit: 'mm', rows };
}

export const CRD_SHIFT_DATA: CrdShiftData = parseCrdShiftCsv(rawCrdShiftCsv);

export interface RcbdRow {
  block: 'morning' | 'evening';
  method: 'A' | 'B';
  value: number;
}

export interface RcbdData {
  unit: 'mm';
  rows: RcbdRow[];
}

export function parseRcbdCsv(csvText: string): RcbdData {
  const lines = csvText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith('#'));

  if (lines.length === 0) {
    throw new Error('ht_rcbd.csv is empty');
  }

  const header = lines[0].toLowerCase();
  if (header !== 'block,method,value_mm') {
    throw new Error(`Unexpected CSV header: ${lines[0]}`);
  }

  const rows: RcbdRow[] = [];
  for (let i = 1; i < lines.length; i++) {
    const parts = lines[i].split(',').map((s) => s.trim());
    if (parts.length !== 3) {
      throw new Error(`Invalid CSV row at line ${i + 1}: ${lines[i]}`);
    }
    const [block, method, rawVal] = parts;
    const value = Number(rawVal);
    if (!Number.isFinite(value)) {
      throw new Error(`Invalid numeric value at line ${i + 1}: ${rawVal}`);
    }
    if (block !== 'morning' && block !== 'evening') {
      throw new Error(`Unknown block "${block}" at line ${i + 1}`);
    }
    if (method !== 'A' && method !== 'B') {
      throw new Error(`Unknown method "${method}" at line ${i + 1}`);
    }
    rows.push({ block, method, value });
  }

  if (rows.length !== 8) {
    throw new Error(`Expected 8 rows in ht_rcbd.csv, got ${rows.length}`);
  }

  return { unit: 'mm', rows };
}

export const RCBD_DATA: RcbdData = parseRcbdCsv(rawRcbdCsv);

export interface SkewedData {
  unit: 'min';
  a: number[];
  b: number[];
}

export function parseSkewedCsv(csvText: string): SkewedData {
  const lines = csvText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith('#'));

  if (lines.length === 0) {
    throw new Error('ht_skewed.csv is empty');
  }

  const header = lines[0].toLowerCase();
  if (header !== 'group,value_min') {
    throw new Error(`Unexpected CSV header: ${lines[0]}`);
  }

  const a: number[] = [];
  const b: number[] = [];

  for (let i = 1; i < lines.length; i++) {
    const parts = lines[i].split(',').map((s) => s.trim());
    if (parts.length !== 2) {
      throw new Error(`Invalid CSV row at line ${i + 1}: ${lines[i]}`);
    }
    const [group, rawVal] = parts;
    const val = Number(rawVal);
    if (!Number.isFinite(val)) {
      throw new Error(`Invalid numeric value at line ${i + 1}: ${rawVal}`);
    }
    if (group === 'A') {
      a.push(val);
    } else if (group === 'B') {
      b.push(val);
    } else {
      throw new Error(`Unknown group "${group}" at line ${i + 1}`);
    }
  }

  if (a.length !== 15 || b.length !== 15) {
    throw new Error(
      `Expected 15 rows for A and 15 rows for B, got A=${a.length}, B=${b.length}`,
    );
  }

  return { unit: 'min', a, b };
}

export const SKEWED_DATA: SkewedData = parseSkewedCsv(rawSkewedCsv);
