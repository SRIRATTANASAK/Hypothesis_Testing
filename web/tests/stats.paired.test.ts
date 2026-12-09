import { describe, expect, it } from 'vitest';
import { BEFORE_AFTER_DATA, parseBeforeAfterCsv } from '../src/lib/data';
import { pairedFromSummary, pairedT } from '../src/lib/stats';

function relErr(actual: number, expected: number): number {
  return Math.abs(actual - expected) / Math.abs(expected);
}

describe('data.ts — ht_before_after.csv', () => {
  it('parses 10 paired rows in mm', () => {
    expect(BEFORE_AFTER_DATA.unit).toBe('mm');
    expect(BEFORE_AFTER_DATA.before).toHaveLength(10);
    expect(BEFORE_AFTER_DATA.after).toHaveLength(10);
  });

  it('throws when row count is not 10 or malformed', () => {
    const badCsv = 'part,before_mm,after_mm\n1,12.10,12.02\n';
    expect(() => parseBeforeAfterCsv(badCsv)).toThrow();
    const badRow = 'part,before_mm,after_mm\n1,12.10\n';
    expect(() => parseBeforeAfterCsv(badRow)).toThrow();
  });
});

describe('stats.ts — pairedT & pairedFromSummary (section 3.3)', () => {
  const { before, after } = BEFORE_AFTER_DATA;

  it('matches section 3.3 SciPy reference values', () => {
    const res = pairedT(before, after);
    expect(res.n).toBe(10);
    expect(res.df).toBe(9);
    expect(res.meanDiff).toBeCloseTo(-0.088, 4);
    expect(res.sdDiff).toBeCloseTo(0.011353, 4);
    expect(res.se).toBeCloseTo(0.00359, 4);
    expect(res.t).toBeCloseTo(-24.511785, 4);
    expect(relErr(res.p, 1.49995374e-9)).toBeLessThanOrEqual(1e-6);
    expect(res.ci[0]).toBeCloseTo(-0.096121, 4);
    expect(res.ci[1]).toBeCloseTo(-0.079879, 4);
  });

  it('pairedFromSummary matches pairedT on the same summary', () => {
    const raw = pairedT(before, after);
    const sum = pairedFromSummary(raw.meanDiff, raw.sdDiff, raw.n);
    expect(sum.t).toBeCloseTo(raw.t, 10);
    expect(sum.p).toBeCloseTo(raw.p, 15);
    expect(sum.ci[0]).toBeCloseTo(raw.ci[0], 10);
    expect(sum.ci[1]).toBeCloseTo(raw.ci[1], 10);
  });

  it('guards n=1, sdDiff=0, and unequal array lengths', () => {
    expect(() => pairedT([12.1], [12.0])).toThrow();
    expect(() => pairedT([12.1, 12.2], [12.1, 12.2])).toThrow();
    expect(() => pairedT([12.1, 12.2], [12.0])).toThrow();
    expect(() => pairedFromSummary(-0.088, 0.011353, 1)).toThrow();
    expect(() => pairedFromSummary(-0.088, 0, 10)).toThrow();
  });
});
