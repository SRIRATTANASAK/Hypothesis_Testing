import { describe, expect, it } from 'vitest';
import {
  ALL_LESSONS,
  LESSON_HOURS,
  MODULES,
  OUTCOMES,
  QUIZ_TOTAL,
  TOTAL_HOURS,
  TOTAL_LESSONS,
  TOTAL_MINUTES,
  TOTAL_SIMS,
} from '../src/lib/course';

describe('Hypothesis Testing course catalog', () => {
  it('has 6 modules (H1-H6) and 19 lessons', () => {
    expect(MODULES).toHaveLength(6);
    expect(MODULES.map((m) => m.code)).toEqual(['H1', 'H2', 'H3', 'H4', 'H5', 'H6']);
    expect(TOTAL_LESSONS).toBe(19);
    expect(ALL_LESSONS).toHaveLength(19);
  });

  it('matches blueprint totals (440 lesson min, 10.5 total hours, 104 quiz, 16 sims, 5 outcomes)', () => {
    expect(TOTAL_MINUTES).toBe(440);
    expect(LESSON_HOURS).toBe(7.3);
    expect(TOTAL_HOURS).toBe(10.5);
    expect(QUIZ_TOTAL).toBe(104);
    expect(TOTAL_SIMS).toBe(16);
    expect(OUTCOMES).toHaveLength(5);
  });

  it('uses valid simulation IDs S01-S16', () => {
    const simIds = ALL_LESSONS.flatMap((l) => l.sims);
    expect(simIds.length).toBeGreaterThan(0);
    for (const id of simIds) {
      expect(id).toMatch(/^S(0[1-9]|1[0-6])$/);
    }
  });
});
