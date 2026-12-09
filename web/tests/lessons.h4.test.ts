import { describe, expect, it } from 'vitest';
import { H4_LESSONS } from '../src/content/lessons/h4';
import { MACHINE_AB_DATA } from '../src/lib/data';
import { mean, pooledT, sdSample, twoSidedP, welchT } from '../src/lib/stats';

describe('lessons/h4.ts — Round 2 content & computed numbers', () => {
  const lessons = [H4_LESSONS['h4-1'], H4_LESSONS['h4-2'], H4_LESSONS['h4-3']];

  it('exports 3 lessons with 8 non-empty blocks and 3 objectives each', () => {
    expect(lessons).toHaveLength(3);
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
      expect(l.sim.note.trim().length).toBeGreaterThan(0);
      expect(l.exercise.guided.trim().length).toBeGreaterThan(0);
      expect(l.exercise.independent.trim().length).toBeGreaterThan(0);
      expect(Array.isArray(l.quiz)).toBe(true);
      expect(l.summary.bullets.length).toBeGreaterThan(0);
      expect(l.summary.keywords.length).toBeGreaterThan(0);
    }
  });

  it('assigns sim ids: h4-1 none, h4-2 S10, h4-3 S11', () => {
    expect(H4_LESSONS['h4-1'].sim.id).toBe('');
    expect(H4_LESSONS['h4-2'].sim.id).toBe('S10');
    expect(H4_LESSONS['h4-3'].sim.id).toBe('S11');
  });

  it('quotes computed values from stats.ts in example blocks', () => {
    const a = MACHINE_AB_DATA.a;
    const b = MACHINE_AB_DATA.b;
    const mA = mean(a).toFixed(4);
    const sA = sdSample(a).toFixed(4);
    const mB = mean(b).toFixed(4);
    const sB = sdSample(b).toFixed(4);
    const w = welchT(a, b);
    const p = pooledT(a, b);
    const roundedP = twoSidedP(w.t, Math.floor(w.df)).toFixed(6);

    const ex1 = H4_LESSONS['h4-1'].example.steps.join(' ');
    expect(ex1).toContain(mA);
    expect(ex1).toContain(sA);
    expect(ex1).toContain(mB);
    expect(ex1).toContain(sB);
    expect(ex1).toContain(w.diff.toFixed(4));
    expect(ex1).toContain(w.ci[0].toFixed(4));
    expect(ex1).toContain(w.ci[1].toFixed(4));

    const ex2 = H4_LESSONS['h4-2'].example.steps.join(' ');
    expect(ex2).toContain(w.t.toFixed(4));
    expect(ex2).toContain(w.df.toFixed(4));
    expect(ex2).toContain(w.p.toFixed(6));

    const ex3 = H4_LESSONS['h4-3'].example.steps.join(' ');
    expect(ex3).toContain(p.t.toFixed(4));
    expect(ex3).toContain(String(p.df));
    expect(ex3).toContain(p.p.toFixed(6));
    expect(ex3).toContain(roundedP);
  });

  it('has quiz counts 5/6/5 with valid single-answer items', () => {
    expect(H4_LESSONS['h4-1'].quiz).toHaveLength(5);
    expect(H4_LESSONS['h4-2'].quiz).toHaveLength(6);
    expect(H4_LESSONS['h4-3'].quiz).toHaveLength(5);

    for (const l of lessons) {
      for (const q of l.quiz) {
        expect(q.choices.length).toBeGreaterThanOrEqual(4);
        expect(Number.isInteger(q.answer)).toBe(true);
        expect(q.answer).toBeGreaterThanOrEqual(0);
        expect(q.answer).toBeLessThan(q.choices.length);
        expect(q.why.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('never contains "accept H0", "accept H1", or alpha (α)', () => {
    const allText = JSON.stringify(H4_LESSONS).toLowerCase();
    expect(allText).not.toContain('accept h0');
    expect(allText).not.toContain('accept h1');
    expect(allText).not.toContain('α');
  });

  it('has no uncomputed 4-to-6-decimal literals in any text block', () => {
    const a = MACHINE_AB_DATA.a;
    const b = MACHINE_AB_DATA.b;
    const w = welchT(a, b);
    const p = pooledT(a, b);
    const allowed = new Set([
      mean(a).toFixed(4),
      sdSample(a).toFixed(4),
      mean(b).toFixed(4),
      sdSample(b).toFixed(4),
      w.diff.toFixed(4),
      Math.abs(w.diff).toFixed(4),
      w.t.toFixed(4),
      w.df.toFixed(4),
      w.p.toFixed(6),
      w.ci[0].toFixed(4),
      w.ci[1].toFixed(4),
      p.t.toFixed(4),
      p.p.toFixed(6),
      p.ci[0].toFixed(4),
      p.ci[1].toFixed(4),
      twoSidedP(w.t, Math.floor(w.df)).toFixed(6),
      '95',
      '2.0',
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
