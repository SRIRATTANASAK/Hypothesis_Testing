export interface GroupSummary {
  n: number;
  mean: number;
  sd: number;
}

export interface TwoSampleResult {
  t: number;
  df: number;
  p: number;
  diff: number;
  se: number;
  ci: [number, number];
}

const NORMAL_DF_THRESHOLD = 1e7;

// Lanczos approximation for ln(Gamma(z)), z > 0
const LANCZOS_G = 7;
const LANCZOS_COEFFS = [
  0.99999999999980993,
  676.5203681218851,
  -1259.1392167224028,
  771.32342877765313,
  -176.61502916214059,
  12.507343278686905,
  -0.13857109526572012,
  9.9843695780195716e-6,
  1.5056327351493116e-7,
];

function lgamma(z: number): number {
  if (z < 0.5) {
    return Math.log(Math.PI / Math.sin(Math.PI * z)) - lgamma(1 - z);
  }
  const x = z - 1;
  let a = LANCZOS_COEFFS[0];
  const t = x + LANCZOS_G + 0.5;
  for (let i = 1; i < LANCZOS_COEFFS.length; i++) {
    a += LANCZOS_COEFFS[i] / (x + i);
  }
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
}

// Continued fraction for regularized incomplete beta I_x(a, b) via modified Lentz's method
function betacf(a: number, b: number, x: number): number {
  const MAXIT = 200;
  const EPS = 3e-14;
  const FPMIN = 1e-300;

  const qab = a + b;
  const qap = a + 1;
  const qam = a - 1;

  let c = 1;
  let d = 1 - (qab * x) / qap;
  if (Math.abs(d) < FPMIN) d = FPMIN;
  d = 1 / d;
  let h = d;

  for (let m = 1; m <= MAXIT; m++) {
    const m2 = 2 * m;
    let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1 + aa / c;
    if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d;
    h *= d * c;

    aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1 + aa / c;
    if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d;
    const del = d * c;
    h *= del;

    if (Math.abs(del - 1) < EPS) {
      break;
    }
  }
  return h;
}

// Regularized incomplete beta function I_x(a, b)
function betainc(a: number, b: number, x: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;

  const bt = Math.exp(
    lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x),
  );

  if (x < (a + 1) / (a + b + 2)) {
    return (bt * betacf(a, b, x)) / a;
  }
  return 1 - (bt * betacf(b, a, 1 - x)) / b;
}

// Standard normal CDF via Abramowitz & Stegun / erf approximation (max error < 1.5e-7)
function erf(x: number): number {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const y =
    1 -
    (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t +
      0.254829592) *
      t) *
      Math.exp(-ax * ax);
  return sign * y;
}

function normalCdf(z: number): number {
  return 0.5 * (1 + erf(z / Math.SQRT2));
}

// Acklam's inverse normal CDF approximation
function normalQuantile(p: number): number {
  if (p <= 0 || p >= 1 || !Number.isFinite(p)) {
    throw new Error(`Invalid probability p=${p}`);
  }
  const a = [
    -3.969683028665376e1,
    2.209460984245205e2,
    -2.759285104469687e2,
    1.38357751867269e2,
    -3.066479806614716e1,
    2.506628277459239,
  ];
  const b = [
    -5.447609879822406e1,
    1.615858368580409e2,
    -1.556989798598866e2,
    6.680131188771972e1,
    -1.328068155288572e1,
  ];
  const c = [
    -7.784894002430293e-3,
    -3.223964580411365e-1,
    -2.400758277161838,
    -2.549732539343734,
    4.374664141464968,
    2.938163982698783,
  ];
  const d = [
    7.784695709041462e-3,
    3.224671290700398e-1,
    2.445134137142996,
    3.754408661907416,
  ];

  const pLow = 0.02425;
  const pHigh = 1 - pLow;

  if (p < pLow) {
    const q = Math.sqrt(-2 * Math.log(p));
    return (
      (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
      ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
    );
  }
  if (p <= pHigh) {
    const q = p - 0.5;
    const r = q * q;
    return (
      ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) /
      (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1)
    );
  }
  const q = Math.sqrt(-2 * Math.log(1 - p));
  return -(
    (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
    ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
  );
}

export function mean(x: readonly number[]): number {
  if (x.length === 0) {
    throw new Error('mean requires at least 1 value');
  }
  let sum = 0;
  for (let i = 0; i < x.length; i++) {
    sum += x[i];
  }
  return sum / x.length;
}

export function sdSample(x: readonly number[]): number {
  if (x.length < 2) {
    throw new Error(`sdSample requires n >= 2, got ${x.length}`);
  }
  const m = mean(x);
  let ss = 0;
  for (let i = 0; i < x.length; i++) {
    const d = x[i] - m;
    ss += d * d;
  }
  return Math.sqrt(ss / (x.length - 1));
}

/**
 * Two-sided p-value for Student's t distribution computed directly from
 * regularized incomplete beta with x = df / (df + t^2), never 1 - cdf.
 */
export function twoSidedP(t: number, df: number): number {
  if (!Number.isFinite(df) || df <= 0) {
    throw new Error(`df must be > 0, got ${df}`);
  }
  if (df > NORMAL_DF_THRESHOLD) {
    return 2 * (1 - normalCdf(Math.abs(t)));
  }
  if (t === 0) return 1;
  const x = df / (df + t * t);
  return betainc(df / 2, 0.5, x);
}

export function tCdf(t: number, df: number): number {
  if (!Number.isFinite(df) || df <= 0) {
    throw new Error(`df must be > 0, got ${df}`);
  }
  if (df > NORMAL_DF_THRESHOLD) {
    return normalCdf(t);
  }
  if (t === 0) return 0.5;
  const x = df / (df + t * t);
  const ib = betainc(df / 2, 0.5, x);
  return t > 0 ? 1 - 0.5 * ib : 0.5 * ib;
}

export function tQuantile(p: number, df: number): number {
  if (!Number.isFinite(p) || p <= 0 || p >= 1) {
    throw new Error(`p must be in (0, 1), got ${p}`);
  }
  if (!Number.isFinite(df) || df <= 0) {
    throw new Error(`df must be > 0, got ${df}`);
  }
  if (df > NORMAL_DF_THRESHOLD) {
    return normalQuantile(p);
  }
  if (p === 0.5) return 0;
  if (p < 0.5) return -tQuantile(1 - p, df);

  let lo = 0;
  let hi = 1;
  while (tCdf(hi, df) < p) {
    hi *= 2;
    if (hi > 1e12) break;
  }

  for (let i = 0; i < 80; i++) {
    const mid = 0.5 * (lo + hi);
    if (tCdf(mid, df) < p) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return 0.5 * (lo + hi);
}

function validateSummary(g: GroupSummary, label: string): void {
  if (!Number.isFinite(g.n) || g.n < 2) {
    throw new Error(`${label}: n must be >= 2, got ${g.n}`);
  }
  if (!Number.isFinite(g.sd) || g.sd <= 0) {
    throw new Error(`${label}: sd must be > 0, got ${g.sd}`);
  }
  if (!Number.isFinite(g.mean)) {
    throw new Error(`${label}: mean must be finite, got ${g.mean}`);
  }
}

export function welchFromSummary(g1: GroupSummary, g2: GroupSummary): TwoSampleResult {
  validateSummary(g1, 'Group 1');
  validateSummary(g2, 'Group 2');

  const v1 = (g1.sd * g1.sd) / g1.n;
  const v2 = (g2.sd * g2.sd) / g2.n;
  const se = Math.sqrt(v1 + v2);
  if (se === 0) {
    throw new Error('Standard error is 0');
  }

  const diff = g1.mean - g2.mean;
  const t = diff / se;
  const df =
    ((v1 + v2) * (v1 + v2)) /
    ((v1 * v1) / (g1.n - 1) + (v2 * v2) / (g2.n - 1));
  const p = twoSidedP(t, df);
  const tCrit = tQuantile(0.975, df);
  const ci: [number, number] = [diff - tCrit * se, diff + tCrit * se];

  return { t, df, p, diff, se, ci };
}

export function welchT(a: readonly number[], b: readonly number[]): TwoSampleResult {
  return welchFromSummary(
    { n: a.length, mean: mean(a), sd: sdSample(a) },
    { n: b.length, mean: mean(b), sd: sdSample(b) },
  );
}

export function pooledFromSummary(g1: GroupSummary, g2: GroupSummary): TwoSampleResult {
  validateSummary(g1, 'Group 1');
  validateSummary(g2, 'Group 2');

  const df = g1.n + g2.n - 2;
  const sp2 =
    ((g1.n - 1) * g1.sd * g1.sd + (g2.n - 1) * g2.sd * g2.sd) / df;
  const se = Math.sqrt(sp2 * (1 / g1.n + 1 / g2.n));
  if (se === 0) {
    throw new Error('Standard error is 0');
  }

  const diff = g1.mean - g2.mean;
  const t = diff / se;
  const p = twoSidedP(t, df);
  const tCrit = tQuantile(0.975, df);
  const ci: [number, number] = [diff - tCrit * se, diff + tCrit * se];

  return { t, df, p, diff, se, ci };
}

export function pooledT(a: readonly number[], b: readonly number[]): TwoSampleResult {
  return pooledFromSummary(
    { n: a.length, mean: mean(a), sd: sdSample(a) },
    { n: b.length, mean: mean(b), sd: sdSample(b) },
  );
}

export interface PairedResult {
  n: number;
  meanDiff: number;
  sdDiff: number;
  se: number;
  t: number;
  df: number;
  p: number;
  ci: [number, number];
}

export function pairedFromSummary(
  meanDiff: number,
  sdDiff: number,
  n: number,
): PairedResult {
  if (!Number.isFinite(n) || n < 2) {
    throw new Error(`pairedFromSummary: n must be >= 2, got ${n}`);
  }
  if (!Number.isFinite(sdDiff) || sdDiff <= 0) {
    throw new Error(`pairedFromSummary: sdDiff must be > 0, got ${sdDiff}`);
  }
  if (!Number.isFinite(meanDiff)) {
    throw new Error(`pairedFromSummary: meanDiff must be finite, got ${meanDiff}`);
  }

  const df = n - 1;
  const se = sdDiff / Math.sqrt(n);
  const t = meanDiff / se;
  const p = twoSidedP(t, df);
  const tCrit = tQuantile(0.975, df);
  const ci: [number, number] = [meanDiff - tCrit * se, meanDiff + tCrit * se];

  return { n, meanDiff, sdDiff, se, t, df, p, ci };
}

export function pairedT(
  before: readonly number[],
  after: readonly number[],
): PairedResult {
  if (before.length !== after.length) {
    throw new Error(
      `pairedT: arrays must have equal length, got ${before.length} and ${after.length}`,
    );
  }
  if (before.length < 2) {
    throw new Error(`pairedT: n must be >= 2, got ${before.length}`);
  }

  const diffs: number[] = [];
  for (let i = 0; i < before.length; i++) {
    diffs.push(after[i] - before[i]);
  }

  const mDiff = mean(diffs);
  const sDiff = sdSample(diffs);
  return pairedFromSummary(mDiff, sDiff, diffs.length);
}


export function fSurvival(f: number, df1: number, df2: number): number {
  if (!Number.isFinite(f) || df1 <= 0 || df2 <= 0) {
    throw new Error(`fSurvival: invalid arguments f=${f}, df1=${df1}, df2=${df2}`);
  }
  if (f <= 0) return 1;
  const x = df2 / (df2 + df1 * f);
  return betainc(df2 / 2, df1 / 2, x);
}

export interface OneWayAnovaResult {
  k: number;
  nTotal: number;
  grandMean: number;
  groupMeans: number[];
  groupSds: number[];
  ssb: number;
  ssw: number;
  sst: number;
  dfBetween: number;
  dfWithin: number;
  dfTotal: number;
  msb: number;
  msw: number;
  f: number;
  p: number;
  pooledSd: number;
}

export function oneWayAnova(groups: readonly (readonly number[])[]): OneWayAnovaResult {
  if (groups.length < 2) {
    throw new Error(`oneWayAnova: need >= 2 groups, got ${groups.length}`);
  }
  const all: number[] = [];
  for (const g of groups) {
    if (g.length < 2) {
      throw new Error(`oneWayAnova: each group must have >= 2 values`);
    }
    for (const v of g) all.push(v);
  }
  const k = groups.length;
  const nTotal = all.length;
  const grandMean = mean(all);
  const groupMeans = groups.map((g) => mean(g));
  const groupSds = groups.map((g) => sdSample(g));

  let ssb = 0;
  let ssw = 0;
  for (let i = 0; i < k; i++) {
    const gm = groupMeans[i];
    ssb += groups[i].length * (gm - grandMean) ** 2;
    for (const v of groups[i]) {
      ssw += (v - gm) ** 2;
    }
  }
  const sst = ssb + ssw;
  const dfBetween = k - 1;
  const dfWithin = nTotal - k;
  const dfTotal = nTotal - 1;
  const msb = ssb / dfBetween;
  const msw = ssw / dfWithin;
  const f = msw === 0 ? Infinity : msb / msw;
  const p = Number.isFinite(f) ? fSurvival(f, dfBetween, dfWithin) : 0;
  const pooledSd = Math.sqrt(msw);

  return {
    k,
    nTotal,
    grandMean,
    groupMeans,
    groupSds,
    ssb,
    ssw,
    sst,
    dfBetween,
    dfWithin,
    dfTotal,
    msb,
    msw,
    f,
    p,
    pooledSd,
  };
}

export interface RcbdObservation {
  block: string;
  treatment: string;
  value: number;
}

export interface RcbdAnovaResult {
  nTotal: number;
  nTreatments: number;
  nBlocks: number;
  grandMean: number;
  ssTreat: number;
  ssBlock: number;
  sse: number;
  sst: number;
  dfTreat: number;
  dfBlock: number;
  dfError: number;
  dfTotal: number;
  msTreat: number;
  msBlock: number;
  mse: number;
  fTreat: number;
  pTreat: number;
  fBlock: number;
  pBlock: number;
}

export function rcbdAnova(rows: readonly RcbdObservation[]): RcbdAnovaResult {
  const nTotal = rows.length;
  if (nTotal < 4) {
    throw new Error(`rcbdAnova: need >= 4 rows, got ${nTotal}`);
  }
  const grandMean = mean(rows.map((r) => r.value));

  const byTreat = new Map<string, number[]>();
  const byBlock = new Map<string, number[]>();
  for (const r of rows) {
    if (!byTreat.has(r.treatment)) byTreat.set(r.treatment, []);
    byTreat.get(r.treatment)!.push(r.value);
    if (!byBlock.has(r.block)) byBlock.set(r.block, []);
    byBlock.get(r.block)!.push(r.value);
  }

  let sst = 0;
  for (const r of rows) sst += (r.value - grandMean) ** 2;

  let ssTreat = 0;
  for (const vals of byTreat.values()) {
    const m = mean(vals);
    ssTreat += vals.length * (m - grandMean) ** 2;
  }

  let ssBlock = 0;
  for (const vals of byBlock.values()) {
    const m = mean(vals);
    ssBlock += vals.length * (m - grandMean) ** 2;
  }

  const sse = Math.max(0, sst - ssTreat - ssBlock);
  const nTreatments = byTreat.size;
  const nBlocks = byBlock.size;
  const dfTreat = nTreatments - 1;
  const dfBlock = nBlocks - 1;
  const dfError = nTotal - 1 - dfTreat - dfBlock;
  const dfTotal = nTotal - 1;

  if (dfTreat <= 0 || dfBlock <= 0 || dfError <= 0) {
    throw new Error(`rcbdAnova: non-positive df (${dfTreat}, ${dfBlock}, ${dfError})`);
  }

  const msTreat = ssTreat / dfTreat;
  const msBlock = ssBlock / dfBlock;
  const mse = sse / dfError;
  const fTreat = mse === 0 ? Infinity : msTreat / mse;
  const pTreat = Number.isFinite(fTreat) ? fSurvival(fTreat, dfTreat, dfError) : 0;
  const fBlock = mse === 0 ? Infinity : msBlock / mse;
  const pBlock = Number.isFinite(fBlock) ? fSurvival(fBlock, dfBlock, dfError) : 0;

  return {
    nTotal,
    nTreatments,
    nBlocks,
    grandMean,
    ssTreat,
    ssBlock,
    sse,
    sst,
    dfTreat,
    dfBlock,
    dfError,
    dfTotal,
    msTreat,
    msBlock,
    mse,
    fTreat,
    pTreat,
    fBlock,
    pBlock,
  };
}
