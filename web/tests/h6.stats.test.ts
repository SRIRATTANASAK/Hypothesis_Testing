import { describe, expect, it } from 'vitest';
import { CRD_SHIFT_DATA, RCBD_DATA, THREE_MACHINES_DATA } from '../src/lib/data';
import { oneWayAnova, rcbdAnova } from '../src/lib/stats';

describe('H6 CSV datasets & ANOVA / CRD / RCBD stats', () => {
  it('6.1 One-Way ANOVA on ht_three_machines.csv matches spec within 1e-3', () => {
    const res = oneWayAnova([THREE_MACHINES_DATA.a, THREE_MACHINES_DATA.b, THREE_MACHINES_DATA.c]);
    expect(res.groupMeans[0]).toBeCloseTo(12.1833, 3);
    expect(res.groupMeans[1]).toBeCloseTo(12.7000, 3);
    expect(res.groupMeans[2]).toBeCloseTo(12.4033, 3);
    expect(res.ssb).toBeCloseTo(0.8067, 3);
    expect(res.ssw).toBeCloseTo(0.1659, 3);
    expect(res.sst).toBeCloseTo(0.9726, 3);
    expect(res.ssb + res.ssw).toBeCloseTo(res.sst, 6);
    expect(res.dfBetween).toBe(2);
    expect(res.dfWithin).toBe(15);
    expect(res.msb).toBeCloseTo(0.4034, 3);
    expect(res.msw).toBeCloseTo(0.0111, 3);
    expect(res.f).toBeCloseTo(36.48, 1);
    expect(res.p).toBeLessThan(0.001);
    expect(res.pooledSd).toBeCloseTo(0.105, 2);
  });

  it('6.2 CRD on ht_crd_shift.csv matches spec within 1e-3', () => {
    const a = CRD_SHIFT_DATA.rows.filter((r) => r.method === 'A').map((r) => r.value);
    const b = CRD_SHIFT_DATA.rows.filter((r) => r.method === 'B').map((r) => r.value);
    const res = oneWayAnova([a, b]);
    expect(res.groupMeans[0]).toBeCloseTo(49.025, 3);
    expect(res.groupMeans[1]).toBeCloseTo(49.875, 3);
    expect(res.groupMeans[1] - res.groupMeans[0]).toBeCloseTo(0.85, 3);
    expect(res.ssb).toBeCloseTo(1.445, 3);
    expect(res.ssw).toBeCloseTo(10.255, 3);
    expect(res.msb).toBeCloseTo(1.445, 3);
    expect(res.msw).toBeCloseTo(1.709, 3);
    expect(res.dfBetween).toBe(1);
    expect(res.dfWithin).toBe(6);
    expect(res.f).toBeCloseTo(0.845, 2);
    expect(res.p).toBeCloseTo(0.393, 3);
  });

  it('6.3 RCBD on ht_rcbd.csv matches spec within 1e-3', () => {
    const res = rcbdAnova(
      RCBD_DATA.rows.map((r) => ({ block: r.block, treatment: r.method, value: r.value })),
    );
    expect(res.ssTreat).toBeCloseTo(1.445, 3);
    expect(res.ssBlock).toBeCloseTo(10.125, 3);
    expect(res.sse).toBeCloseTo(0.130, 3);
    expect(res.mse).toBeCloseTo(0.026, 3);
    expect(res.dfTreat).toBe(1);
    expect(res.dfBlock).toBe(1);
    expect(res.dfError).toBe(5);
    expect(res.fTreat).toBeCloseTo(55.58, 1);
    expect(res.pTreat).toBeCloseTo(0.0007, 4);
  });
});
