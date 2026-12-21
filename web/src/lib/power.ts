import { tQuantile } from './stats';

/** รูปแบบการทดลองสำหรับคำนวณ power และขนาดตัวอย่าง */
export type PowerDesign = 'two-sample' | 'paired';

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

/** คำนวณ P(T' ≤ t) ของการแจกแจง noncentral t ด้วย Simpson's rule 4000 ช่วง */
export function nctCdf(t: number, df: number, nc: number): number {
  if (df <= 0 || !Number.isFinite(df)) {
    throw new Error('df must be a positive finite number');
  }
  if (!Number.isFinite(t)) {
    return t < 0 ? 0 : 1;
  }

  const N = 4000;
  const smax = 1 + 14 / Math.sqrt(df) + 2;
  const h = smax / N;

  const halfDf = df / 2;
  const logConst = Math.LN2 + halfDf * Math.log(halfDf) - logGamma(halfDf);

  const integrand = (s: number): number => {
    if (s <= 0) {
      if (df === 1) {
        return normalCdf(-nc) * Math.sqrt(2 / Math.PI);
      }
      return 0;
    }
    const logFs = logConst + (df - 1) * Math.log(s) - halfDf * s * s;
    if (logFs < -745) return 0;
    return normalCdf(t * s - nc) * Math.exp(logFs);
  };

  let sum = integrand(0) + integrand(smax);
  for (let i = 1; i < N; i++) {
    const s = i * h;
    sum += (i % 2 === 0 ? 2 : 4) * integrand(s);
  }
  const result = (h / 3) * sum;
  return Math.max(0, Math.min(1, result));
}

/** คำนวณอำนาจการทดสอบ (power) สองด้าน สำหรับขนาดตัวอย่าง n ต่อกลุ่ม (หรือ n คู่) และขนาดผล d = δ/SD */
export function power(
  nPerGroup: number,
  d: number,
  design: PowerDesign,
  alpha = 0.05,
): number {
  if (!Number.isInteger(nPerGroup) || nPerGroup < 2) {
    throw new Error('nPerGroup must be an integer >= 2');
  }
  if (!(d > 0) || !Number.isFinite(d)) {
    throw new Error('d must be > 0');
  }
  if (!(alpha > 0 && alpha < 1)) {
    throw new Error('alpha must be in (0, 1)');
  }

  const df = design === 'two-sample' ? 2 * nPerGroup - 2 : nPerGroup - 1;
  const nc = design === 'two-sample' ? d * Math.sqrt(nPerGroup / 2) : d * Math.sqrt(nPerGroup);
  const tc = tQuantile(1 - alpha / 2, df);

  return 1 - nctCdf(tc, df, nc) + nctCdf(-tc, df, nc);
}

/** หาขนาดตัวอย่าง n เล็กสุด (เริ่มที่ 2 สูงสุด 5000) ที่ให้ power ≥ targetPower */
export function requiredN(
  d: number,
  targetPower: number,
  design: PowerDesign,
  alpha = 0.05,
): number {
  if (!(targetPower > 0 && targetPower < 1)) {
    throw new Error('targetPower must be in (0, 1)');
  }
  for (let n = 2; n <= 5000; n++) {
    if (power(n, d, design, alpha) >= targetPower) {
      return n;
    }
  }
  throw new Error('Required sample size exceeds 5000');
}

/** คำนวณครึ่งความกว้างของช่วงความเชื่อมั่น (CI half-width) ของผลต่างค่าเฉลี่ย */
export function ciHalfWidth(
  sd: number,
  n: number,
  design: PowerDesign,
  confidence = 0.95,
): number {
  if (!Number.isInteger(n) || n < 2) {
    throw new Error('n must be an integer >= 2');
  }
  if (!(sd > 0) || !Number.isFinite(sd)) {
    throw new Error('sd must be > 0');
  }
  if (!(confidence > 0 && confidence < 1)) {
    throw new Error('confidence must be in (0, 1)');
  }

  const alpha = 1 - confidence;
  if (design === 'two-sample') {
    const df = 2 * n - 2;
    return tQuantile(1 - alpha / 2, df) * sd * Math.sqrt(2 / n);
  }
  const df = n - 1;
  return (tQuantile(1 - alpha / 2, df) * sd) / Math.sqrt(n);
}

/** สร้างชุดข้อมูลกราฟ power ตามขนาดตัวอย่าง n = 3..nMax */
export function powerCurve(
  d: number,
  design: PowerDesign,
  nMax = 100,
  alpha = 0.05,
): { n: number; power: number }[] {
  const curve: { n: number; power: number }[] = [];
  for (let n = 3; n <= nMax; n++) {
    curve.push({ n, power: power(n, d, design, alpha) });
  }
  return curve;
}
