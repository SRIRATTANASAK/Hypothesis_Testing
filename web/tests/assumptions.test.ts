import { describe, expect, it } from 'vitest';
import { SKEWED_DATA, THREE_MACHINES_DATA } from '../src/lib/data';
import { mean, sdSample, welchT } from '../src/lib/stats';
import {
  boxplotStats,
  chi2Sf,
  histogramCounts,
  kruskalWallis,
  mannWhitney,
  normalQqPoints,
  normalQuantile,
  quantile,
  skewness,
} from '../src/lib/assumptions';

function expectRelative(actual: number, expected: number, relTol: number) {
  const diff = Math.abs(actual - expected);
  expect(diff).toBeLessThanOrEqual(Math.abs(expected) * relTol);
}

describe('assumptions & non-parametric statistics', () => {
  it('loads SKEWED_DATA correctly', () => {
    expect(SKEWED_DATA.a).toHaveLength(15);
    expect(SKEWED_DATA.b).toHaveLength(15);
    expect(SKEWED_DATA.b.filter((v) => v === 57.8)).toHaveLength(1);
    expect(mean(SKEWED_DATA.a)).toBeCloseTo(17.30, 2);
    expect(mean(SKEWED_DATA.b)).toBeCloseTo(27.78, 2);
  });

  it('computes descriptive stats, median, and skewness matching scipy', () => {
    expect(sdSample(SKEWED_DATA.a)).toBeCloseTo(5.3996, 3);
    expect(sdSample(SKEWED_DATA.b)).toBeCloseTo(8.5299, 3);
    expect(quantile(SKEWED_DATA.a, 0.5)).toBeCloseTo(15.3, 3);
    expect(quantile(SKEWED_DATA.b, 0.5)).toBeCloseTo(25.8, 3);
    expect(skewness(SKEWED_DATA.a)).toBeCloseTo(0.901, 2);
    expect(skewness(SKEWED_DATA.b)).toBeCloseTo(3.528, 2);

    const lnA = SKEWED_DATA.a.map((v) => Math.log(v));
    const lnB = SKEWED_DATA.b.map((v) => Math.log(v));
    expect(skewness(lnA)).toBeCloseTo(0.333, 2);
    expect(skewness(lnB)).toBeCloseTo(3.114, 2);
  });

  it('computes boxplotStats and quantile', () => {
    const boxB = boxplotStats(SKEWED_DATA.b);
    expect(boxB.q1).toBeCloseTo(24.1, 3);
    expect(boxB.q3).toBeCloseTo(27.5, 3);
    expect(boxB.iqr).toBeCloseTo(3.4, 3);
    expect(boxB.upperFence).toBeCloseTo(32.6, 3);
    expect(boxB.lowerFence).toBeCloseTo(19.0, 3);
    expect(boxB.outliers).toEqual([57.8]);

    const boxA = boxplotStats(SKEWED_DATA.a);
    expect(boxA.q1).toBeCloseTo(13.25, 3);
    expect(boxA.q3).toBeCloseTo(20.15, 3);
    expect(boxA.upperFence).toBeCloseTo(30.5, 3);
    expect(boxA.outliers).toEqual([]);

    expect(quantile([1, 2, 3, 4, 10], 0.25)).toBeCloseTo(2, 6);
    expect(quantile([1, 2, 3, 4, 10], 0.75)).toBeCloseTo(4, 6);
  });

  it('computes normalQuantile and normalQqPoints', () => {
    expect(normalQuantile(0.001)).toBeCloseTo(-3.090232, 5);
    expect(normalQuantile(0.025)).toBeCloseTo(-1.959964, 5);
    expect(normalQuantile(0.3)).toBeCloseTo(-0.524401, 5);
    expect(normalQuantile(0.5)).toBeCloseTo(0, 5);
    expect(normalQuantile(0.9)).toBeCloseTo(1.281552, 5);

    const qq = normalQqPoints(SKEWED_DATA.a);
    expect(qq).toHaveLength(15);
    expect(qq[0].theoretical).toBeCloseTo(-1.8339, 3);
    expect(qq[7].theoretical).toBeCloseTo(0, 3);
    expect(qq[14].theoretical).toBeCloseTo(1.8339, 3);
  });

  it('computes histogramCounts', () => {
    expect(histogramCounts(SKEWED_DATA.a, 10, 5, 4)).toEqual([6, 4, 4, 1]);
    expect(histogramCounts(SKEWED_DATA.b, 20, 5, 8)).toEqual([5, 9, 0, 0, 0, 0, 0, 1]);
  });

  it('verifies welchT on raw, trimmed, log, and trimmed+log data', () => {
    const raw = welchT(SKEWED_DATA.a, SKEWED_DATA.b);
    expect(raw.t).toBeCloseTo(-4.0206, 3);
    expect(raw.df).toBeCloseTo(23.668, 2);
    expectRelative(raw.p, 0.000511, 0.02);
    expect(raw.ci[0]).toBeCloseTo(-15.864, 2);
    expect(raw.ci[1]).toBeCloseTo(-5.096, 2);

    const bTrim = SKEWED_DATA.b.filter((v) => v !== 57.8);
    const trim = welchT(SKEWED_DATA.a, bTrim);
    expect(trim.t).toBeCloseTo(-5.5755, 3);
    expect(trim.df).toBeCloseTo(18.076, 2);
    expectRelative(trim.p, 2.678e-5, 0.02);
    expect(trim.ci[0]).toBeCloseTo(-11.476, 2);
    expect(trim.ci[1]).toBeCloseTo(-5.196, 2);

    const lnA = SKEWED_DATA.a.map((v) => Math.log(v));
    const lnB = SKEWED_DATA.b.map((v) => Math.log(v));
    const logRes = welchT(lnA, lnB);
    expect(logRes.t).toBeCloseTo(-5.0506, 3);
    expect(logRes.df).toBeCloseTo(25.946, 2);
    expectRelative(logRes.p, 2.957e-5, 0.02);
    expect(logRes.ci[0]).toBeCloseTo(-0.686, 2);
    expect(logRes.ci[1]).toBeCloseTo(-0.289, 2);

    const lnBTrim = bTrim.map((v) => Math.log(v));
    const trimLog = welchT(lnA, lnBTrim);
    expect(trimLog.t).toBeCloseTo(-5.4063, 3);
    expect(trimLog.df).toBeCloseTo(16.087, 2);
    expectRelative(trimLog.p, 5.716e-5, 0.02);
    expect(trimLog.ci[0]).toBeCloseTo(-0.6029, 3);
    expect(trimLog.ci[1]).toBeCloseTo(-0.2633, 3);
  });

  it('computes mannWhitney matching scipy asymptotic with continuity correction', () => {
    const mwRaw = mannWhitney(SKEWED_DATA.a, SKEWED_DATA.b);
    expect(mwRaw.u1).toBe(19);
    expectRelative(mwRaw.p, 0.00011417, 0.02);

    const bTrim = SKEWED_DATA.b.filter((v) => v !== 57.8);
    const mwTrim = mannWhitney(SKEWED_DATA.a, bTrim);
    expect(mwTrim.u1).toBe(19);
    expectRelative(mwTrim.p, 0.00018963, 0.02);

    const lnA = SKEWED_DATA.a.map((v) => Math.log(v));
    const lnB = SKEWED_DATA.b.map((v) => Math.log(v));
    const mwLog = mannWhitney(lnA, lnB);
    expect(mwLog.u1).toBe(19);
    expectRelative(mwLog.p, 0.00011417, 0.02);

    const mwTies = mannWhitney([1, 2, 2, 3, 5], [2, 4, 6, 7, 8]);
    expect(mwTies.u1).toBe(4);
    expectRelative(mwTies.p, 0.090688, 0.02);
  });

  it('computes kruskalWallis and chi2Sf matching scipy', () => {
    const kw3 = kruskalWallis([
      THREE_MACHINES_DATA.a,
      THREE_MACHINES_DATA.b,
      THREE_MACHINES_DATA.c,
    ]);
    expect(kw3.h).toBeCloseTo(14.3275, 3);
    expect(kw3.df).toBe(2);
    expectRelative(kw3.p, 0.000774, 0.02);

    const kwTies = kruskalWallis([
      [1, 2, 2, 3],
      [2, 4, 6, 7],
      [5, 8, 9, 9],
    ]);
    expect(kwTies.h).toBeCloseTo(7.6726, 3);
    expectRelative(kwTies.p, 0.021573, 0.02);

    expectRelative(chi2Sf(14.327, 2), 0.0007743, 0.01);
    expectRelative(chi2Sf(5, 3), 0.1717971, 0.01);
    expectRelative(chi2Sf(1, 1), 0.3173105, 0.01);
    expectRelative(chi2Sf(20, 5), 0.0012497, 0.01);
  });

  it('throws on invalid inputs', () => {
    expect(() => normalQuantile(0)).toThrow();
    expect(() => normalQuantile(1)).toThrow();
    expect(() => quantile([], 0.5)).toThrow();
  });
});
