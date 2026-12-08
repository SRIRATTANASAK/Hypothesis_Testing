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

const EXPECTED_CATALOG = [
  {
    code: 'H1',
    lessons: [
      { number: '1.1', title: 'Voice of Process vs Voice of Opinion', minutes: 20, sims: [], data: 'ht_dice_runs.csv', quizCount: 5 },
      { number: '1.2', title: 'Common vs Special cause', minutes: 20, sims: ['S01'], data: 'ht_dice_runs.csv', quizCount: 5 },
      { number: '1.3', title: 'Cost of Poor Quality (COPQ)', minutes: 20, sims: ['S02'], data: 'ht_copq.csv', quizCount: 5 },
    ],
  },
  {
    code: 'H2',
    lessons: [
      { number: '2.1', title: 'Probability พื้นฐาน', minutes: 20, sims: ['S03'], data: null, quizCount: 5 },
      { number: '2.2', title: 'Normal / Binomial / Poisson', minutes: 20, sims: ['S04'], data: 'ht_defect_counts.csv', quizCount: 6 },
      { number: '2.3', title: 'Red Bead (sampling)', minutes: 20, sims: ['S05'], data: null, quizCount: 5 },
      { number: '2.4', title: 'Law of Large Numbers', minutes: 20, sims: ['S06'], data: null, quizCount: 5 },
    ],
  },
  {
    code: 'H3',
    lessons: [
      { number: '3.1', title: 'H0/H1 และ Type I–II', minutes: 25, sims: ['S07'], data: null, quizCount: 6 },
      { number: '3.2', title: 'p-value ที่ถูกและที่ถูกพูดผิด', minutes: 25, sims: ['S08'], data: null, quizCount: 8 },
      { number: '3.3', title: 'Statistical vs Practical + Power', minutes: 25, sims: ['S09'], data: 'ht_fill_volume.csv', quizCount: 6 },
    ],
  },
  {
    code: 'H4',
    lessons: [
      { number: '4.1', title: 'แนวคิด ข้อสมมติ และ CI', minutes: 25, sims: [], data: 'ht_machine_ab.csv', quizCount: 5 },
      { number: '4.2', title: 'Virtual Production Line (A vs B)', minutes: 25, sims: ['S10'], data: 'ht_machine_ab.csv', quizCount: 6 },
      { number: '4.3', title: 'Welch vs pooled + อ่านผลให้เป็น', minutes: 25, sims: ['S11'], data: 'ht_machine_ab.csv', quizCount: 5 },
    ],
  },
  {
    code: 'H5',
    lessons: [
      { number: '5.1', title: 'ทำไมต้องจับคู่', minutes: 25, sims: ['S12'], data: 'ht_before_after.csv', quizCount: 5 },
      { number: '5.2', title: 'เคสจริง 3 แบบ + โทษของการไม่จับคู่', minutes: 25, sims: ['S12'], data: 'ht_before_after.csv', quizCount: 5 },
    ],
  },
  {
    code: 'H6',
    lessons: [
      { number: '6.1', title: 'One-Way ANOVA และการแตก variance', minutes: 25, sims: ['S13'], data: 'ht_three_machines.csv', quizCount: 6 },
      { number: '6.2', title: 'CRD และ noise ที่ซ่อนอยู่', minutes: 25, sims: ['S14'], data: 'ht_crd_shift.csv', quizCount: 5 },
      { number: '6.3', title: 'RCBD และการลด experimental error', minutes: 25, sims: ['S15'], data: 'ht_rcbd.csv', quizCount: 5 },
      { number: '6.4', title: 'เลือกวิธีไหนดี (decision guide)', minutes: 25, sims: ['S16'], data: null, quizCount: 6 },
    ],
  },
];

describe('Hypothesis Testing course catalog', () => {
  it('matches every module and lesson in design/02_module_blueprints.md in order', () => {
    expect(MODULES).toHaveLength(EXPECTED_CATALOG.length);
    MODULES.forEach((mod, mi) => {
      const expMod = EXPECTED_CATALOG[mi];
      expect(mod.code).toBe(expMod.code);
      expect(mod.lessons).toHaveLength(expMod.lessons.length);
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
    });
  });

  it('matches blueprint totals (19 lessons, 440 min, 7.3/10.5 h, 104 quiz, 16 sims, 5 outcomes)', () => {
    expect(TOTAL_LESSONS).toBe(19);
    expect(ALL_LESSONS).toHaveLength(19);
    expect(TOTAL_MINUTES).toBe(440);
    expect(LESSON_HOURS).toBe(7.3);
    expect(TOTAL_HOURS).toBe(10.5);
    expect(QUIZ_TOTAL).toBe(104);
    expect(TOTAL_SIMS).toBe(16);
    expect(OUTCOMES).toHaveLength(5);
  });
});
