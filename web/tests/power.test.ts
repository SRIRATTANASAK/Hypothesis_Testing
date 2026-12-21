import { describe, expect, it } from 'vitest';
import { ciHalfWidth, power, powerCurve, requiredN } from '../src/lib/power';
import { H7_SAMPLE_SIZE_TABLE } from '../src/content/lessons/h7';

const expectNear = (actual: number, expected: number, tol = 5e-4) => {
  expect(Math.abs(actual - expected)).toBeLessThan(tol);
};

describe('power calculations (scipy 1.16.2 reference)', () => {
  it('computes two-sample power for d = 1.0 (alpha = 0.05)', () => {
    const cases: [number, number][] = [
      [3, 0.1588],
      [5, 0.2863],
      [6, 0.3474],
      [8, 0.461],
      [10, 0.562],
      [17, 0.807],
      [23, 0.912],
    ];
    for (const [n, expected] of cases) {
      expectNear(power(n, 1.0, 'two-sample'), expected);
    }
  });

  it('computes two-sample power for d = 0.5 (alpha = 0.05)', () => {
    const cases: [number, number][] = [
      [6, 0.1231],
      [10, 0.185],
      [20, 0.338],
      [30, 0.4779],
      [64, 0.801],
      [86, 0.903],
      [100, 0.9404],
    ];
    for (const [n, expected] of cases) {
      expectNear(power(n, 0.5, 'two-sample'), expected);
    }
  });

  it('computes two-sample power for extreme d values', () => {
    expectNear(power(100, 0.2, 'two-sample'), 0.2906);
    expectNear(power(5, 2.0, 'two-sample'), 0.7905);
  });

  it('computes two-sample power at alpha = 0.01, d = 1.0', () => {
    expectNear(power(17, 1.0, 'two-sample', 0.01), 0.5747);
    expectNear(power(25, 1.0, 'two-sample', 0.01), 0.7986);
    expectNear(power(26, 1.0, 'two-sample', 0.01), 0.8184);
  });

  it('computes paired power', () => {
    expectNear(power(6, 1.0, 'paired'), 0.5068);
    expectNear(power(10, 1.0, 'paired'), 0.8031);
    expectNear(power(13, 1.0, 'paired'), 0.9107);
    expectNear(power(3, 0.5, 'paired'), 0.0841);
  });

  it('computes requiredN matching reference table (alpha = 0.05)', () => {
    const table: [number, number, number, number, number][] = [
      [0.5, 64, 86, 34, 44],
      [0.75, 29, 39, 16, 21],
      [1.0, 17, 23, 10, 13],
      [1.5, 9, 11, 6, 7],
      [2.0, 6, 7, 5, 5],
      [3.0, 4, 4, 4, 4],
    ];
    for (const [d, ts80, ts90, p80, p90] of table) {
      expect(requiredN(d, 0.8, 'two-sample')).toBe(ts80);
      expect(requiredN(d, 0.9, 'two-sample')).toBe(ts90);
      expect(requiredN(d, 0.8, 'paired')).toBe(p80);
      expect(requiredN(d, 0.9, 'paired')).toBe(p90);
    }
  });

  it('computes requiredN at alpha = 0.01 and small d = 0.25', () => {
    expect(requiredN(0.5, 0.8, 'two-sample', 0.01)).toBe(96);
    expect(requiredN(1.0, 0.8, 'two-sample', 0.01)).toBe(26);
    expect(requiredN(2.0, 0.8, 'two-sample', 0.01)).toBe(8);
    expect(requiredN(0.25, 0.8, 'two-sample')).toBe(253);
    expect(requiredN(0.25, 0.9, 'paired')).toBe(171);
  });

  it('computes ciHalfWidth accurately', () => {
    const cases: [number, number][] = [
      [6, 0.2573],
      [10, 0.1879],
      [20, 0.1280],
      [40, 0.0890],
      [64, 0.0700],
    ];
    for (const [n, expected] of cases) {
      expectNear(ciHalfWidth(0.2, n, 'two-sample'), expected);
    }
    expectNear(ciHalfWidth(1, 3, 'two-sample'), 2.2670);
    expectNear(ciHalfWidth(1, 100, 'two-sample'), 0.2789);
    expectNear(ciHalfWidth(1, 3, 'paired'), 2.4841);
    expectNear(ciHalfWidth(1, 100, 'paired'), 0.1984);
  });

  it('handles edge cases and monotonicity', () => {
    expect(() => power(1, 1.0, 'two-sample')).toThrow();
    expect(() => power(2.5, 1.0, 'two-sample')).toThrow();
    expect(() => ciHalfWidth(0.2, 1, 'paired')).toThrow();
    expect(() => ciHalfWidth(0.2, 3.5, 'paired')).toThrow();

    const curve = powerCurve(0.5, 'two-sample');
    expect(curve[0].n).toBe(3);
    expect(curve[curve.length - 1].n).toBe(100);
    for (let i = 1; i < curve.length; i++) {
      expect(curve[i].power).toBeGreaterThan(curve[i - 1].power);
    }

    const tinyD = power(10, 0.01, 'two-sample');
    expect(tinyD).toBeGreaterThanOrEqual(0.05);
    expect(tinyD).toBeLessThan(0.06);
  });

  it('matches H7_SAMPLE_SIZE_TABLE in h7.ts', () => {
    expect(H7_SAMPLE_SIZE_TABLE).toHaveLength(6);
    for (const row of H7_SAMPLE_SIZE_TABLE) {
      expect(row.twoSample80).toBe(requiredN(row.dOverSd, 0.8, 'two-sample'));
      expect(row.twoSample90).toBe(requiredN(row.dOverSd, 0.9, 'two-sample'));
      expect(row.paired80).toBe(requiredN(row.dOverSd, 0.8, 'paired'));
      expect(row.paired90).toBe(requiredN(row.dOverSd, 0.9, 'paired'));
    }
  });
});
