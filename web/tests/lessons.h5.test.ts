import { describe, expect, it } from 'vitest';
import { H5_LESSONS } from '../src/content/lessons/h5';

describe('lessons/h5.ts — Round 1 structure', () => {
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

  it('never contains S12, accept H0/H1, or alpha (α)', () => {
    const allText = JSON.stringify(H5_LESSONS).toLowerCase();
    expect(allText).not.toContain('s12');
    expect(allText).not.toContain('accept h0');
    expect(allText).not.toContain('accept h1');
    expect(allText).not.toContain('α');
  });
});
