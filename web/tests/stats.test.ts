import { describe, expect, it } from 'vitest';
import { MACHINE_AB_DATA, parseMachineAbCsv } from '../src/lib/data';
import {
  mean,
  pooledFromSummary,
  pooledT,
  sdSample,
  tCdf,
  tQuantile,
  twoSidedP,
  welchFromSummary,
  welchT,
} from '../src/lib/stats';

function relErr(actual: number, expected: number): number {
  return Math.abs(actual - expected) / Math.abs(expected);
}

describe('data.ts — ht_machine_ab.csv', () => {
  it('parses 6 values for A and 7 values for B in mm', () => {
    expect(MACHINE_AB_DATA.unit).toBe('mm');
    expect(MACHINE_AB_DATA.a).toEqual([12.1, 12.4, 11.9, 12.3, 12.0, 12.2]);
    expect(MACHINE_AB_DATA.b).toEqual([12.6, 12.9, 12.4, 12.8, 13.0, 12.7, 12.5]);
  });

  it('throws when row counts are not 6 and 7', () => {
    const badCsv = 'group,value_mm\nA,12.1\nB,12.6\n';
    expect(() => parseMachineAbCsv(badCsv)).toThrow();
  });
});

describe('stats.ts — SciPy 1.16.2 reference targets (section 0)', () => {
  const { a, b } = MACHINE_AB_DATA;

  it('computes mean and sample SD for A and B', () => {
    expect(mean(a)).toBeCloseTo(12.15, 4);
    expect(sdSample(a)).toBeCloseTo(0.1871, 4);
    expect(mean(b)).toBeCloseTo(12.7, 4);
    expect(sdSample(b)).toBeCloseTo(0.216, 4);
  });

  it('computes Welch t, df, p, diff, and CI95 within tolerances', () => {
    const res = welchT(a, b);
    expect(res.diff).toBeCloseTo(-0.55, 4);
    expect(res.t).toBeCloseTo(-4.9193, 4);
    expect(res.df).toBeCloseTo(10.9935, 4);
    expect(relErr(res.p, 0.000458131)).toBeLessThanOrEqual(1e-6);
    expect(res.ci[0]).toBeCloseTo(-0.7961, 4);
    expect(res.ci[1]).toBeCloseTo(-0.3039, 4);
    expect(res.df).not.toBe(11);
    expect(Math.abs(twoSidedP(res.t, 10) - 0.000605443)).toBeLessThanOrEqual(1e-9);
  });

  it('computes Pooled t, df, p, diff, and CI95 within tolerances', () => {
    const res = pooledT(a, b);
    expect(res.diff).toBeCloseTo(-0.55, 4);
    expect(res.t).toBeCloseTo(-4.8608, 4);
    expect(res.df).toBe(11);
    expect(relErr(res.p, 0.000502039)).toBeLessThanOrEqual(1e-6);
    expect(res.ci[0]).toBeCloseTo(-0.799, 4);
    expect(res.ci[1]).toBeCloseTo(-0.301, 4);
  });

  it('intentional-failure check: wrong df=11 for Welch is rejected by df tolerance', () => {
    const res = welchT(a, b);
    const wrongDf = 11;
    expect(Math.abs(wrongDf - 10.9935)).toBeGreaterThan(1e-4);
    expect(Math.abs(res.df - 10.9935)).toBeLessThanOrEqual(1e-4);
  });

  it('matches t-CDF spot values at df = 1, 2, 5 within 1e-9', () => {
    expect(Math.abs(tCdf(1.5, 1) - 0.812832958)).toBeLessThanOrEqual(1e-9);
    expect(Math.abs(tCdf(1.5, 2) - 0.863803438)).toBeLessThanOrEqual(1e-9);
    expect(Math.abs(tCdf(1.5, 5) - 0.90304816)).toBeLessThanOrEqual(1e-9);
  });

  it('matches t-quantile 0.975 at df = 5, 10 within 1e-9', () => {
    expect(Math.abs(tQuantile(0.975, 5) - 2.570581836)).toBeLessThanOrEqual(1e-9);
    expect(Math.abs(tQuantile(0.975, 10) - 2.228138852)).toBeLessThanOrEqual(1e-9);
  });

  it('computes S11 preset "สลับผล" (flipping conclusion)', () => {
    const g1 = { n: 5, mean: 12.1, sd: 0.45 };
    const g2 = { n: 20, mean: 12.42, sd: 0.1 };

    const w = welchFromSummary(g1, g2);
    expect(w.t).toBeCloseTo(-1.5804, 4);
    expect(w.df).toBeCloseTo(4.0992, 4);
    expect(Math.abs(w.p - 0.187464)).toBeLessThanOrEqual(1e-6);
    expect(w.ci[0]).toBeCloseTo(-0.8769, 4);
    expect(w.ci[1]).toBeCloseTo(0.2369, 4);

    const p = pooledFromSummary(g1, g2);
    expect(p.t).toBeCloseTo(-3.0693, 4);
    expect(p.df).toBe(23);
    expect(Math.abs(p.p - 0.005428)).toBeLessThanOrEqual(1e-6);
    expect(p.ci[0]).toBeCloseTo(-0.5357, 4);
    expect(p.ci[1]).toBeCloseTo(-0.1043, 4);

    expect(w.df).not.toBe(p.df);
    expect(w.ci[0]).not.toBeCloseTo(p.ci[0], 3);
  });

  it('p decreases as mean difference grows', () => {
    const smallDiff = welchFromSummary({ n: 10, mean: 12.0, sd: 0.3 }, { n: 10, mean: 12.1, sd: 0.3 });
    const largeDiff = welchFromSummary({ n: 10, mean: 12.0, sd: 0.3 }, { n: 10, mean: 12.5, sd: 0.3 });
    expect(largeDiff.p).toBeLessThan(smallDiff.p);
  });

  it('guards n < 2, sd = 0, and df > 1e7', () => {
    expect(() => sdSample([1])).toThrow();
    expect(() => welchFromSummary({ n: 1, mean: 10, sd: 1 }, { n: 5, mean: 10, sd: 1 })).toThrow();
    expect(() => welchFromSummary({ n: 5, mean: 10, sd: 0 }, { n: 5, mean: 10, sd: 1 })).toThrow();
    expect(tCdf(1.96, 1e8)).toBeCloseTo(0.975002, 5);
    expect(tQuantile(0.975, 1e8)).toBeCloseTo(1.959964, 5);
  });
});
