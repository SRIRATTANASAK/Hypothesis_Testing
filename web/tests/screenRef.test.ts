import { describe, expect, it } from 'vitest';
import {
  buildHtScreenRefs,
  formatHtHeaderCode,
  formatHtModuleCode,
  formatHtScreenCode,
} from '../src/lib/screenRef';

describe('Hypothesis Testing screen reference code', () => {
  it('formats module codes for H1-H6', () => {
    expect(formatHtModuleCode('h4')).toBe('H4');
    expect(formatHtModuleCode('H1')).toBe('H1');
    expect(formatHtModuleCode('โมดูล H6: ANOVA')).toBe('H6');
  });

  it('formats full screen codes with 2-digit zero-padded slide number', () => {
    expect(formatHtScreenCode('h4', 5)).toBe('H4-S05');
    expect(formatHtScreenCode('H1', 1)).toBe('H1-S01');
    expect(formatHtScreenCode('h6', 14)).toBe('H6-S14');
  });

  it('formats header badge text', () => {
    expect(formatHtHeaderCode('h4', 5)).toBe('H4 / H4-S05');
    expect(formatHtHeaderCode('h1', 1)).toBe('H1 / H1-S01');
  });

  it('resets S number to 01 for each lesson (rule 2)', () => {
    const refs = buildHtScreenRefs('h4', ['h4-1', 'h4-1', 'h4-2', 'h4-2']);
    expect(refs.map((r) => r.screenCode)).toEqual([
      'H4L1-S01',
      'H4L1-S02',
      'H4L2-S01',
      'H4L2-S02',
    ]);
    expect(refs.map((r) => r.headerCode)).toEqual([
      'H4L1 / H4L1-S01',
      'H4L1 / H4L1-S02',
      'H4L2 / H4L2-S01',
      'H4L2 / H4L2-S02',
    ]);
  });

  it('counts screens before the first article as L1 S01 and continues in L1 (rule 3)', () => {
    const refs = buildHtScreenRefs('h4', [null, 'h4-1', 'h4-1', 'h4-2']);
    expect(refs.map((r) => r.screenCode)).toEqual([
      'H4L1-S01',
      'H4L1-S02',
      'H4L1-S03',
      'H4L2-S01',
    ]);
  });

  it('continues screens outside an article after the first lesson in the previous lesson (rule 4)', () => {
    const refs = buildHtScreenRefs('h4', ['h4-1', 'h4-2', null, null]);
    expect(refs.map((r) => r.screenCode)).toEqual([
      'H4L1-S01',
      'H4L2-S01',
      'H4L2-S02',
      'H4L2-S03',
    ]);
  });

  it('uses L1 for the whole module when there are no lesson articles (rule 5)', () => {
    const refs = buildHtScreenRefs('h1', [null, null, null]);
    expect(refs.map((r) => r.screenCode)).toEqual([
      'H1L1-S01',
      'H1L1-S02',
      'H1L1-S03',
    ]);
  });

  it('never produces duplicate screen codes within a module (rule 6)', () => {
    const refs = buildHtScreenRefs('h5', [null, 'h5-1', 'h5-2', null, 'h5-1', 'h5-3', null]);
    const codes = refs.map((r) => r.screenCode);
    expect(new Set(codes).size).toBe(codes.length);
  });
});
