import rawMachineAbCsv from '../../../data/ht_machine_ab.csv?raw';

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
