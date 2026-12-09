import rawMachineAbCsv from '../../../data/ht_machine_ab.csv?raw';
import rawBeforeAfterCsv from '../../../data/ht_before_after.csv?raw';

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
