import { describe, expect, it } from 'vitest';
import {
  ALL_LESSONS,
  LESSON_HOURS,
  MODULES,
  OUTCOMES,
  PRACTICE_MINUTES,
  QUIZ_TOTAL,
  TOTAL_HOURS,
  TOTAL_LESSONS,
  TOTAL_MINUTES,
  TOTAL_SIMS,
} from '../src/lib/course';

const EXPECTED_CATALOG = [
  { code: 'H1', recap: true, spcCount: 2, lessons: [] },
  { code: 'H2', recap: true, spcCount: 6, lessons: [] },
  { code: 'H3', recap: true, spcCount: 5, lessons: [] },
  {
    code: 'H4',
    recap: false,
    spcCount: 0,
    lessons: [
      { number: '4.1', title: 'แนวคิด ข้อสมมติ และ CI', minutes: 25, sims: [], data: 'ht_machine_ab.csv', quizCount: 5 },
      { number: '4.2', title: 'Virtual Production Line (A vs B)', minutes: 25, sims: ['S10'], data: 'ht_machine_ab.csv', quizCount: 6 },
      { number: '4.3', title: 'Welch vs pooled + อ่านผลให้เป็น', minutes: 25, sims: ['S11'], data: 'ht_machine_ab.csv', quizCount: 5 },
    ],
  },
  {
    code: 'H5',
    recap: false,
    spcCount: 0,
    lessons: [
      { number: '5.1', title: 'ทำไมต้องจับคู่', minutes: 25, sims: ['S12'], data: 'ht_before_after.csv', quizCount: 5 },
      { number: '5.2', title: 'เคสจริง 3 แบบ + โทษของการไม่จับคู่', minutes: 25, sims: ['S12'], data: 'ht_before_after.csv', quizCount: 5 },
    ],
  },
  {
    code: 'H6',
    recap: false,
    spcCount: 0,
    lessons: [
      { number: '6.1', title: 'One-Way ANOVA และการแตก variance', minutes: 25, sims: ['S13'], data: 'ht_three_machines.csv', quizCount: 6 },
      { number: '6.2', title: 'CRD และ noise ที่ซ่อนอยู่', minutes: 25, sims: ['S14'], data: 'ht_crd_shift.csv', quizCount: 5 },
      { number: '6.3', title: 'RCBD และการลด experimental error', minutes: 25, sims: ['S15'], data: 'ht_rcbd.csv', quizCount: 5 },
      { number: '6.4', title: 'เลือกวิธีไหนดี (decision guide)', minutes: 25, sims: ['S16'], data: null, quizCount: 6 },
    ],
  },
  {
    code: 'H7',
    recap: false,
    spcCount: 0,
    lessons: [
      { number: '7.1', title: 'ขนาดตัวอย่างและ power', minutes: 25, sims: ['S17'], data: 'ht_sample_size.csv', quizCount: 6 },
      { number: '7.2', title: 'ตรวจข้อสมมติและข้อมูลไม่ปกติ', minutes: 25, sims: ['S18'], data: 'ht_skewed.csv', quizCount: 6 },
      { number: '7.3', title: 'เปรียบเทียบรายคู่หลัง ANOVA (Tukey)', minutes: 25, sims: ['S13'], data: 'ht_three_machines.csv', quizCount: 6 },
    ],
  },
];

describe('Hypothesis Testing course catalog', () => {
  it('matches H1-H3 recap and H4-H7 lessons in order', () => {
    expect(MODULES).toHaveLength(EXPECTED_CATALOG.length);
    MODULES.forEach((mod, mi) => {
      const expMod = EXPECTED_CATALOG[mi];
      expect(mod.code).toBe(expMod.code);
      expect(mod.lessons).toHaveLength(expMod.lessons.length);

      if (expMod.recap) {
        expect(mod.recap).toBeDefined();
        expect(mod.minutes).toBe(10);
        expect(mod.recap?.minutes).toBe(10);
        expect(mod.recap?.bullets.length).toBeGreaterThanOrEqual(3);
        expect(mod.recap?.bullets.length).toBeLessThanOrEqual(5);
        expect(mod.recap?.spcRefs).toHaveLength(expMod.spcCount);
        for (const ref of mod.recap?.spcRefs ?? []) {
          expect(ref.url.startsWith('https://srirattanasak.github.io/SPC_Training/')).toBe(true);
        }
      } else {
        expect(mod.recap).toBeUndefined();
        const sumMinutes = mod.lessons.reduce((s, l) => s + l.minutes, 0);
        expect(mod.minutes).toBe(sumMinutes);
        mod.lessons.forEach((lesson, li) => {
          const exp = expMod.lessons[li];
          expect({
            number: lesson.number,
            title: lesson.title,
            minutes: lesson.minutes,
            sims: lesson.sims,
            data: lesson.data,
            quizCount: lesson.quizCount,
          }).toEqual(exp);
        });
      }
    });
  });

  it('matches updated totals (12 lessons, 330 min, 5.5 h, 66 quiz, 9 sims, 5 outcomes)', () => {
    expect(TOTAL_LESSONS).toBe(12);
    expect(ALL_LESSONS).toHaveLength(12);
    expect(TOTAL_MINUTES).toBe(330);
    expect(PRACTICE_MINUTES).toBe(0);
    expect(LESSON_HOURS).toBe(5.5);
    expect(TOTAL_HOURS).toBe(5.5);
    expect(QUIZ_TOTAL).toBe(66);
    expect(TOTAL_SIMS).toBe(9);
    expect(OUTCOMES).toHaveLength(5);
  });
});
