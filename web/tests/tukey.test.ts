import { describe, expect, it } from 'vitest';
import { THREE_MACHINES_DATA } from '../src/lib/data';
import {
  studentizedRangeCdf,
  studentizedRangeQuantile,
  tukeyPairwise,
} from '../src/lib/tukey';

describe('studentizedRangeCdf', () => {
  it('ตรงกับค่าอ้างอิง scipy.stats.studentized_range.cdf ภายใน abs tol 2e-5', () => {
    const cases: [number, number, number, number][] = [
      [3.0, 3, 15, 0.881045],
      [4.0, 3, 15, 0.96787],
      [2.0, 4, 20, 0.49456],
      [5.0, 5, 30, 0.98911],
      [1.0, 3, 5, 0.229851],
      [8.0, 3, 15, 0.999873],
    ];
    for (const [q, k, df, expected] of cases) {
      expect(Math.abs(studentizedRangeCdf(q, k, df) - expected)).toBeLessThanOrEqual(2e-5);
    }
  });

  it('คืน 0 เมื่อ q <= 0 และเพิ่มขึ้นตาม q เสมอ', () => {
    expect(studentizedRangeCdf(0, 3, 15)).toBe(0);
    expect(studentizedRangeCdf(-1.5, 3, 15)).toBe(0);

    const qs = [0.5, 1.5, 2.5, 3.5, 4.5];
    const cdfs = qs.map((q) => studentizedRangeCdf(q, 3, 15));
    for (let i = 1; i < cdfs.length; i++) {
      expect(cdfs[i]).toBeGreaterThan(cdfs[i - 1]);
    }
  });
});

describe('studentizedRangeQuantile', () => {
  it('ตรงกับค่าอ้างอิง scipy.stats.studentized_range.ppf ที่ p = 0.95 (abs tol 5e-4)', () => {
    const cases: [number, number, number][] = [
      [2, 10, 3.15106],
      [3, 15, 3.67338],
      [4, 20, 3.95829],
      [5, 30, 4.10208],
      [3, 5, 4.60173],
      [6, 12, 4.75023],
    ];
    for (const [k, df, expected] of cases) {
      expect(Math.abs(studentizedRangeQuantile(0.95, k, df) - expected)).toBeLessThanOrEqual(
        5e-4,
      );
    }
  }, 30000);

  it('โยน Error เมื่อ k < 2, df < 2, หรือ p ไม่อยู่ใน (0, 1)', () => {
    expect(() => studentizedRangeCdf(2, 1, 10)).toThrow();
    expect(() => studentizedRangeCdf(2, 3, 1)).toThrow();
    expect(() => studentizedRangeQuantile(0, 3, 15)).toThrow();
    expect(() => studentizedRangeQuantile(1, 3, 15)).toThrow();
  });
});

describe('tukeyPairwise', () => {
  it('คำนวณผล Tukey HSD ของ THREE_MACHINES_DATA ตรงกับ scipy', () => {
    const { a, b, c } = THREE_MACHINES_DATA;
    const res = tukeyPairwise([a, b, c]);

    expect(Math.abs(res.msw - 0.011058)).toBeLessThanOrEqual(1e-5);
    expect(Math.abs(res.qCrit - 3.6734)).toBeLessThanOrEqual(5e-4);
    expect(res.hsd).not.toBeNull();
    expect(Math.abs((res.hsd ?? 0) - 0.1577)).toBeLessThanOrEqual(5e-4);

    expect(res.pairs).toHaveLength(3);

    const [ab, ac, bc] = res.pairs;
    // (A, B)
    expect(Math.abs(ab.diff - -0.5167)).toBeLessThanOrEqual(5e-4);
    expect(Math.abs(ab.ci[0] - -0.6744)).toBeLessThanOrEqual(5e-4);
    expect(Math.abs(ab.ci[1] - -0.359)).toBeLessThanOrEqual(5e-4);
    expect(Math.abs(ab.p - 1.1377e-6)).toBeLessThanOrEqual(2e-5);
    expect(ab.significant).toBe(true);

    // (A, C)
    expect(Math.abs(ac.diff - -0.22)).toBeLessThanOrEqual(5e-4);
    expect(Math.abs(ac.ci[0] - -0.3777)).toBeLessThanOrEqual(5e-4);
    expect(Math.abs(ac.ci[1] - -0.0623)).toBeLessThanOrEqual(5e-4);
    expect(Math.abs(ac.p - 0.006644) / 0.006644).toBeLessThanOrEqual(0.03);
    expect(ac.significant).toBe(true);

    // (B, C)
    expect(Math.abs(bc.diff - 0.2967)).toBeLessThanOrEqual(5e-4);
    expect(Math.abs(bc.ci[0] - 0.139)).toBeLessThanOrEqual(5e-4);
    expect(Math.abs(bc.ci[1] - 0.4544)).toBeLessThanOrEqual(5e-4);
    expect(Math.abs(bc.p - 0.000545)).toBeLessThanOrEqual(3e-5);
    expect(bc.significant).toBe(true);
  }, 30000);

  it('เมื่อเลื่อนเครื่อง C ลง 0.30 mm คู่ A-C เปลี่ยนเป็นไม่ต่าง', () => {
    const { a, b, c } = THREE_MACHINES_DATA;
    const cShifted = c.map((v) => v - 0.3);
    const res = tukeyPairwise([a, b, cShifted]);

    const [ab, ac, bc] = res.pairs;
    // (A, B) เหมือนเดิม
    expect(Math.abs(ab.diff - -0.5167)).toBeLessThanOrEqual(5e-4);
    expect(ab.significant).toBe(true);

    // (A, C)
    expect(Math.abs(ac.diff - 0.08)).toBeLessThanOrEqual(5e-4);
    expect(Math.abs(ac.ci[0] - -0.0777)).toBeLessThanOrEqual(5e-4);
    expect(Math.abs(ac.ci[1] - 0.2377)).toBeLessThanOrEqual(5e-4);
    expect(Math.abs(ac.p - 0.4074) / 0.4074).toBeLessThanOrEqual(0.03);
    expect(ac.significant).toBe(false);

    // (B, C)
    expect(Math.abs(bc.diff - 0.5967)).toBeLessThanOrEqual(5e-4);
    expect(Math.abs(bc.ci[0] - 0.439)).toBeLessThanOrEqual(5e-4);
    expect(Math.abs(bc.ci[1] - 0.7544)).toBeLessThanOrEqual(5e-4);
    expect(bc.significant).toBe(true);
  }, 30000);

  it('กลุ่มขนาดไม่เท่ากันคืน hsd เป็น null และใช้ Tukey-Kramer SE', () => {
    const { a, b, c } = THREE_MACHINES_DATA;
    const cShort = c.slice(0, 5);
    const res = tukeyPairwise([a, b, cShort]);

    expect(res.hsd).toBeNull();
    const ac = res.pairs[1];
    const expectedSe = Math.sqrt((res.msw / 2) * (1 / 6 + 1 / 5));
    expect(ac.se).toBeCloseTo(expectedSe, 10);
  }, 30000);
});
