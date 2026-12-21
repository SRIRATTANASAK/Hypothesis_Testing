import { welchT, type TwoSampleResult } from './stats';

/** ค่าคงที่ Shapiro-Wilk p-value ที่คำนวณล่วงหน้าจาก scipy.stats.shapiro 1.16.2 สำหรับข้อมูลชุด ht_skewed เท่านั้น */
export const SKEWED_SHAPIRO_P = {
  raw: { a: 0.1952, b: 3.486e-6 },
  trim: { a: 0.1952, b: 0.4241 },
  log: { a: 0.5918, b: 3.259e-5 },
  trimlog: { a: 0.5918, b: 0.3884 },
} as const;

/** คำนวณควอนไทล์แบบ linear interpolation (เหมือน numpy.percentile ค่าตั้งต้น) */
export function quantile(x: readonly number[], p: number): number {
  if (x.length === 0) {
    throw new Error('Cannot compute quantile of an empty array');
  }
  if (!Number.isFinite(p) || p < 0 || p > 1) {
    throw new Error(`Invalid quantile probability p=${p}`);
  }
  const sorted = [...x].sort((a, b) => a - b);
  const pos = p * (sorted.length - 1);
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  if (lo === hi) return sorted[lo];
  const frac = pos - lo;
  return sorted[lo] * (1 - frac) + sorted[hi] * frac;
}

export interface BoxplotStats {
  min: number;
  q1: number;
  median: number;
  q3: number;
  max: number;
  iqr: number;
  lowerFence: number;
  upperFence: number;
  outliers: number[];
  whiskerLow: number;
  whiskerHigh: number;
}

/** คำนวณสถิติสำหรับ boxplot พร้อมรั้ว 1.5×IQR, หนวด (whiskers) และค่าสุดโต่ง (outliers) */
export function boxplotStats(x: readonly number[]): BoxplotStats {
  if (x.length === 0) {
    throw new Error('Cannot compute boxplotStats of an empty array');
  }
  const sorted = [...x].sort((a, b) => a - b);
  const min = sorted[0];
  const max = sorted[sorted.length - 1];
  const q1 = quantile(sorted, 0.25);
  const median = quantile(sorted, 0.5);
  const q3 = quantile(sorted, 0.75);
  const iqr = q3 - q1;
  const lowerFence = q1 - 1.5 * iqr;
  const upperFence = q3 + 1.5 * iqr;

  const outliers: number[] = [];
  const inside: number[] = [];
  for (const val of sorted) {
    if (val < lowerFence || val > upperFence) {
      outliers.push(val);
    } else {
      inside.push(val);
    }
  }

  const whiskerLow = inside.length > 0 ? inside[0] : min;
  const whiskerHigh = inside.length > 0 ? inside[inside.length - 1] : max;

  return {
    min,
    q1,
    median,
    q3,
    max,
    iqr,
    lowerFence,
    upperFence,
    outliers,
    whiskerLow,
    whiskerHigh,
  };
}

/** คำนวณความเบ้ (skewness) แบบปรับแล้ว (adjusted Fisher-Pearson, เหมือน scipy.stats.skew(bias=False) และ SKEW ของ Excel) */
export function skewness(x: readonly number[]): number {
  const n = x.length;
  if (n < 3) {
    throw new Error('Skewness requires at least 3 data points');
  }
  const mean = x.reduce((s, v) => s + v, 0) / n;
  let m2 = 0;
  let m3 = 0;
  for (const v of x) {
    const d = v - mean;
    m2 += d * d;
    m3 += d * d * d;
  }
  m2 /= n;
  m3 /= n;
  if (m2 === 0) return 0;
  const g1 = m3 / Math.pow(m2, 1.5);
  return (Math.sqrt(n * (n - 1)) / (n - 2)) * g1;
}

/** ฟังก์ชันความน่าจะเป็นสะสมของการแจกแจงปกติมาตรฐาน Φ(z) */
export function normalCdf(z: number): number {
  const sign = z < 0 ? -1 : 1;
  const ax = Math.abs(z) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * ax);
  const y =
    1 -
    (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t +
      0.254829592) *
      t) *
      Math.exp(-ax * ax);
  return 0.5 * (1 + sign * y);
}

/** ส่วนกลับของฟังก์ชันการแจกแจงปกติมาตรฐาน Φ⁻¹(p) ด้วยอัลกอริทึม Acklam */
export function normalQuantile(p: number): number {
  if (!Number.isFinite(p) || p <= 0 || p >= 1) {
    throw new Error(`Invalid probability p=${p}; must be in (0, 1)`);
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
  return (
    -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
    ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
  );
}

/** สร้างจุดสำหรับกราฟ Normal Q-Q โดยเรียงข้อมูลและจับคู่กับควอนไทล์ปกติมาตรฐาน */
export function normalQqPoints(
  x: readonly number[],
): { theoretical: number; sample: number }[] {
  const sorted = [...x].sort((a, b) => a - b);
  const n = sorted.length;
  return sorted.map((sample, idx) => ({
    theoretical: normalQuantile((idx + 0.5) / n),
    sample,
  }));
}

/** นับความถี่ลงในแต่ละช่วงของฮิสโทแกรมแบบปิดซ้ายเปิดขวา [start+k*width, start+(k+1)*width) */
export function histogramCounts(
  x: readonly number[],
  start: number,
  width: number,
  bins: number,
): number[] {
  const counts = new Array<number>(bins).fill(0);
  const end = start + bins * width;
  for (const val of x) {
    if (val >= start && val < end) {
      const idx = Math.floor((val - start) / width);
      if (idx >= 0 && idx < bins) {
        counts[idx]++;
      }
    }
  }
  return counts;
}

/** จัดอันดับข้อมูลรวม (1..N) โดยใช้ค่าเฉลี่ยเมื่อมีค่าซ้ำ และคืนค่าผลรวม (t³ - t) สำหรับแก้ ties */
function rankWithTies(values: readonly number[]): {
  ranks: number[];
  tieSum: number;
} {
  const indexed = values.map((v, i) => ({ v, i })).sort((a, b) => a.v - b.v);
  const ranks = new Array<number>(values.length);
  let tieSum = 0;
  let i = 0;
  while (i < indexed.length) {
    let j = i + 1;
    while (j < indexed.length && indexed[j].v === indexed[i].v) {
      j++;
    }
    const t = j - i;
    const avgRank = (i + 1 + j) / 2;
    for (let k = i; k < j; k++) {
      ranks[indexed[k].i] = avgRank;
    }
    if (t > 1) {
      tieSum += t * t * t - t;
    }
    i = j;
  }
  return { ranks, tieSum };
}

/** การทดสอบ Mann-Whitney U แบบสองด้าน (ประมาณด้วยปกติ พร้อมแก้ ties และ continuity correction) */
export function mannWhitney(
  a: readonly number[],
  b: readonly number[],
): { u1: number; u2: number; u: number; z: number; p: number } {
  const n1 = a.length;
  const n2 = b.length;
  const N = n1 + n2;
  if (n1 === 0 || n2 === 0) {
    throw new Error('mannWhitney requires non-empty groups');
  }

  const combined = [...a, ...b];
  const { ranks, tieSum } = rankWithTies(combined);

  let r1 = 0;
  for (let i = 0; i < n1; i++) {
    r1 += ranks[i];
  }
  const u1 = r1 - (n1 * (n1 + 1)) / 2;
  const u2 = n1 * n2 - u1;
  const u = Math.min(u1, u2);

  const mu = (n1 * n2) / 2;
  const sigma2 = ((n1 * n2) / 12) * (N + 1 - tieSum / (N * (N - 1)));
  if (sigma2 <= 0) {
    return { u1, u2, u, z: 0, p: 1 };
  }
  const sigma = Math.sqrt(sigma2);
  const z = Math.max(0, Math.abs(u1 - mu) - 0.5) / sigma;
  const p = Math.min(1, 2 * (1 - normalCdf(z)));
  return { u1, u2, u, z, p };
}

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

/** คำนวณ ln(Gamma(z)) ด้วย Lanczos approximation */
function logGamma(z: number): number {
  if (z < 0.5) {
    return Math.log(Math.PI / Math.sin(Math.PI * z)) - logGamma(1 - z);
  }
  const x = z - 1;
  let a = LANCZOS_COEFFS[0];
  const t = x + LANCZOS_G + 0.5;
  for (let i = 1; i < LANCZOS_COEFFS.length; i++) {
    a += LANCZOS_COEFFS[i] / (x + i);
  }
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
}

/** Regularized lower incomplete gamma P(a, x) ด้วยอนุกรม */
function gser(a: number, x: number): number {
  const ITMAX = 200;
  const EPS = 3e-14;
  const gln = logGamma(a);
  if (x <= 0) return 0;
  let ap = a;
  let del = 1 / a;
  let sum = del;
  for (let n = 1; n <= ITMAX; n++) {
    ap += 1;
    del *= x / ap;
    sum += del;
    if (Math.abs(del) < Math.abs(sum) * EPS) {
      return sum * Math.exp(-x + a * Math.log(x) - gln);
    }
  }
  return sum * Math.exp(-x + a * Math.log(x) - gln);
}

/** Regularized upper incomplete gamma Q(a, x) ด้วย continued fraction */
function gcf(a: number, x: number): number {
  const ITMAX = 200;
  const EPS = 3e-14;
  const FPMIN = 1e-300;
  const gln = logGamma(a);
  let b = x + 1 - a;
  let c = 1 / FPMIN;
  let d = 1 / b;
  let h = d;
  for (let i = 1; i <= ITMAX; i++) {
    const an = -i * (i - a);
    b += 2;
    d = an * d + b;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    c = b + an / c;
    if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < EPS) break;
  }
  return Math.exp(-x + a * Math.log(x) - gln) * h;
}

/** ฟังก์ชัน survival function ของการแจกแจงไคสแควร์ P(χ² ≥ x) */
export function chi2Sf(x: number, df: number): number {
  if (df <= 0 || !Number.isFinite(df)) {
    throw new Error(`Invalid df=${df}`);
  }
  if (x <= 0) return 1;
  const a = df / 2;
  const halfX = x / 2;
  if (halfX < a + 1) {
    return 1 - gser(a, halfX);
  }
  return gcf(a, halfX);
}

/** การทดสอบ Kruskal-Wallis สำหรับเปรียบเทียบตั้งแต่ 2 กลุ่มขึ้นไปแบบอิงอันดับ (แก้ ties) */
export function kruskalWallis(
  groups: readonly (readonly number[])[],
): { h: number; df: number; p: number } {
  const k = groups.length;
  if (k < 2) {
    throw new Error('kruskalWallis requires at least 2 groups');
  }
  const combined: number[] = [];
  for (const g of groups) {
    if (g.length === 0) {
      throw new Error('kruskalWallis groups must be non-empty');
    }
    combined.push(...g);
  }
  const N = combined.length;
  const { ranks, tieSum } = rankWithTies(combined);

  let sumR2OverN = 0;
  let offset = 0;
  for (const g of groups) {
    let rSum = 0;
    for (let i = 0; i < g.length; i++) {
      rSum += ranks[offset + i];
    }
    sumR2OverN += (rSum * rSum) / g.length;
    offset += g.length;
  }

  const hRaw = (12 / (N * (N + 1))) * sumR2OverN - 3 * (N + 1);
  const tieCorr = 1 - tieSum / (N * N * N - N);
  const h = tieCorr > 0 ? hRaw / tieCorr : 0;
  const df = k - 1;
  const p = chi2Sf(h, df);
  return { h, df, p };
}

/** สรุปผล Welch's t-test สำหรับ 2 กลุ่มอิสระ โดยเรียกใช้ welchT จาก stats.ts */
export function welchSummary(
  a: readonly number[],
  b: readonly number[],
): TwoSampleResult {
  return welchT(a, b);
}
