import { describe, expect, it } from 'vitest';
import { H5_LESSONS } from '../src/content/lessons/h5';
import { BEFORE_AFTER_DATA } from '../src/lib/data';
import { pairedT, welchT } from '../src/lib/stats';

describe('lessons/h5.ts — Round 2 full content, quiz & guards', () => {
  const lessons = [H5_LESSONS['h5-1'], H5_LESSONS['h5-2']];

  it('exports 2 lessons with 8 non-empty blocks and 3 objectives each', () => {
    expect(lessons).toHaveLength(2);
    for (const l of lessons) {
      expect(l.hook.trim().length).toBeGreaterThan(0);
      expect(l.objectives).toHaveLength(3);
      for (const obj of l.objectives) {
        expect(obj.trim().length).toBeGreaterThan(0);
      }
      expect(l.concept.paragraphs.length).toBeGreaterThan(0);
      expect(l.concept.formulas.length).toBeGreaterThan(0);
      expect(l.example.title.trim().length).toBeGreaterThan(0);
      expect(l.example.steps.length).toBeGreaterThan(0);
      expect(l.sim.id).toBe('');
      expect(l.sim.note.trim().length).toBeGreaterThan(0);
      expect(l.exercise.guided.trim().length).toBeGreaterThan(0);
      expect(l.exercise.independent.trim().length).toBeGreaterThan(0);
      expect(Array.isArray(l.quiz)).toBe(true);
      expect(l.summary.bullets.length).toBeGreaterThan(0);
      expect(l.summary.keywords.length).toBeGreaterThan(0);
    }
  });

  it('has quiz counts 5/5 with valid single-answer items, spread positions, and non-empty explanations', () => {
    expect(H5_LESSONS['h5-1'].quiz).toHaveLength(5);
    expect(H5_LESSONS['h5-2'].quiz).toHaveLength(5);

    const answerPositions: number[] = [];
    for (const l of lessons) {
      for (const q of l.quiz) {
        expect(q.choices.length).toBeGreaterThanOrEqual(4);
        expect(Number.isInteger(q.answer)).toBe(true);
        expect(q.answer).toBeGreaterThanOrEqual(0);
        expect(q.answer).toBeLessThan(q.choices.length);
        expect(q.why.trim().length).toBeGreaterThan(0);
        answerPositions.push(q.answer);
      }
    }
    expect(new Set(answerPositions).size).toBeGreaterThanOrEqual(3);
  });

  it('never contains forbidden strings across any text block', () => {
    const forbidden = [
      'accept h0',
      'accept h1',
      'α',
      'wilcoxon',
      'sign test',
      'mann-whitney',
      'จับคู่ดีกว่าเสมอ',
      'ผิดเสมอ',
      's12',
    ];
    const allText = JSON.stringify(H5_LESSONS).toLowerCase();
    for (const term of forbidden) {
      expect(allText).not.toContain(term);
    }
  });

  it('has no uncomputed 4-to-6-decimal literals in any text block', () => {
    const { before, after } = BEFORE_AFTER_DATA;
    const p = pairedT(before, after);
    const w = welchT(after, before);
    const allowed = new Set([
      p.meanDiff.toFixed(4),
      p.sdDiff.toFixed(4),
      p.t.toFixed(4),
      p.ci[0].toFixed(4),
      p.ci[1].toFixed(4),
      w.t.toFixed(4),
      w.df.toFixed(4),
      w.p.toFixed(4),
      w.ci[0].toFixed(4),
      w.ci[1].toFixed(4),
      '0.000001', // descriptive "น้อยกว่า 0.000001"
      '0.000000', // prefix of p.p.toFixed(10) = "0.0000000015"
      '95',
      '0',
    ]);

    for (const l of lessons) {
      const texts = [
        l.hook,
        ...l.objectives,
        ...l.concept.paragraphs,
        ...l.concept.formulas,
        ...l.example.steps,
        l.exercise.guided,
        l.exercise.independent,
        ...l.summary.bullets,
      ];
      for (const t of texts) {
        const matches = t.match(/-?\d+\.\d{4,6}/g) ?? [];
        for (const m of matches) {
          expect(allowed.has(m)).toBe(true);
        }
      }
    }
  });
});
