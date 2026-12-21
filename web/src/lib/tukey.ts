import { oneWayAnova } from './stats';

/** ผลลัพธ์การเปรียบเทียบรายคู่ของ Tukey */
export interface TukeyPair {
  i: number;
  j: number;
  diff: number;
  se: number;
  ci: [number, number];
  qStat: number;
  p: number;
  significant: boolean;
}

/** ผลลัพธ์รวมของการทดสอบ Tukey HSD / Tukey–Kramer */
export interface TukeyResult {
  k: number;
  dfWithin: number;
  msw: number;
  qCrit: number;
  hsd: number | null;
  pairs: TukeyPair[];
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

/** คำนวณ ln(Gamma(z)) ด้วยวิธี Lanczos approximation (สำหรับ z > 0) */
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

/** ฟังก์ชันความน่าจะเป็นสะสมของการแจกแจงปกติมาตรฐาน Φ(z) */
function normalCdf(z: number): number {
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

/** ฟังก์ชันความหนาแน่นของการแจกแจงปกติมาตรฐาน φ(z) */
function normalPdf(z: number): number {
  return Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
}

const QUANTILE_CACHE = new Map<string, number>();

/** คำนวณ P(Q ≤ q) ของการแจกแจง studentized range ด้วย Simpson's rule */
export function studentizedRangeCdf(q: number, k: number, df: number): number {
  if (!Number.isFinite(k) || k < 2) {
    throw new Error(`studentizedRangeCdf: k must be >= 2, got ${k}`);
  }
  if (!Number.isFinite(df) || df < 2) {
    throw new Error(`studentizedRangeCdf: df must be >= 2, got ${df}`);
  }
  if (q <= 0) {
    return 0;
  }
  if (!Number.isFinite(q)) {
    return 1;
  }

  const NZ = 600;
  const zMin = -8;
  const zMax = 8;
  const hz = (zMax - zMin) / NZ;

  const zGrid = new Float64Array(NZ + 1);
  const phiGrid = new Float64Array(NZ + 1);
  const cdfGrid = new Float64Array(NZ + 1);
  const simpsonZ = new Float64Array(NZ + 1);

  for (let j = 0; j <= NZ; j++) {
    const z = zMin + j * hz;
    zGrid[j] = z;
    phiGrid[j] = normalPdf(z);
    cdfGrid[j] = normalCdf(z);
    simpsonZ[j] = j === 0 || j === NZ ? 1 : j % 2 === 0 ? 2 : 4;
  }

  const innerW = (w: number): number => {
    if (w <= 0) return 0;
    let sumZ = 0;
    for (let j = 0; j <= NZ; j++) {
      const diffCdf = cdfGrid[j] - normalCdf(zGrid[j] - w);
      if (diffCdf > 0) {
        sumZ += simpsonZ[j] * phiGrid[j] * Math.pow(diffCdf, k - 1);
      }
    }
    return k * (hz / 3) * sumZ;
  };

  const NS = 600;
  const sMax = 3 + 14 / Math.sqrt(df);
  const hs = sMax / NS;
  const halfDf = df / 2;
  const logConst = Math.LN2 + halfDf * Math.log(halfDf) - logGamma(halfDf);

  let sumS = 0;
  for (let i = 1; i <= NS; i++) {
    const s = i * hs;
    const logFs = logConst + (df - 1) * Math.log(s) - halfDf * s * s;
    if (logFs < -745) continue;
    const weight = i === NS ? 1 : i % 2 === 0 ? 2 : 4;
    sumS += weight * Math.exp(logFs) * innerW(q * s);
  }

  const result = (hs / 3) * sumS;
  return Math.max(0, Math.min(1, result));
}

/** คำนวณค่า p-value ด้านขวา P(Q ≥ q) ของการแจกแจง studentized range */
export function studentizedRangeSf(q: number, k: number, df: number): number {
  return Math.max(0, 1 - studentizedRangeCdf(q, k, df));
}

/** หาค่าวิกฤต q ของการแจกแจง studentized range ที่ความน่าจะเป็นสะสม p ด้วย bisection (มี cache) */
export function studentizedRangeQuantile(p: number, k: number, df: number): number {
  if (!Number.isFinite(p) || p <= 0 || p >= 1) {
    throw new Error(`studentizedRangeQuantile: p must be in (0, 1), got ${p}`);
  }
  if (!Number.isFinite(k) || k < 2) {
    throw new Error(`studentizedRangeQuantile: k must be >= 2, got ${k}`);
  }
  if (!Number.isFinite(df) || df < 2) {
    throw new Error(`studentizedRangeQuantile: df must be >= 2, got ${df}`);
  }

  const key = `${p}|${k}|${df}`;
  const cached = QUANTILE_CACHE.get(key);
  if (cached !== undefined) {
    return cached;
  }

  let lo = 0;
  let hi = 50;
  for (let iter = 0; iter < 40; iter++) {
    const mid = 0.5 * (lo + hi);
    if (studentizedRangeCdf(mid, k, df) < p) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  const q = 0.5 * (lo + hi);
  QUANTILE_CACHE.set(key, q);
  return q;
}

/** เปรียบเทียบรายคู่หลัง ANOVA ด้วยวิธี Tukey HSD / Tukey–Kramer */
export function tukeyPairwise(
  groups: readonly (readonly number[])[],
  alpha = 0.05,
): TukeyResult {
  if (!Number.isFinite(alpha) || alpha <= 0 || alpha >= 1) {
    throw new Error(`tukeyPairwise: alpha must be in (0, 1), got ${alpha}`);
  }

  const anova = oneWayAnova(groups);
  const { k, dfWithin, msw, groupMeans } = anova;
  const qCrit = studentizedRangeQuantile(1 - alpha, k, dfWithin);

  const firstLen = groups[0].length;
  const equalSize = groups.every((g) => g.length === firstLen);
  const hsd = equalSize ? qCrit * Math.sqrt(msw / firstLen) : null;

  const pairs: TukeyPair[] = [];
  for (let i = 0; i < k; i++) {
    for (let j = i + 1; j < k; j++) {
      const diff = groupMeans[i] - groupMeans[j];
      const se = Math.sqrt((msw / 2) * (1 / groups[i].length + 1 / groups[j].length));
      const margin = qCrit * se;
      const ci: [number, number] = [diff - margin, diff + margin];
      const qStat = Math.abs(diff) / se;
      const p = studentizedRangeSf(qStat, k, dfWithin);
      const significant = ci[0] > 0 || ci[1] < 0;
      pairs.push({ i, j, diff, se, ci, qStat, p, significant });
    }
  }

  return { k, dfWithin, msw, qCrit, hsd, pairs };
}
