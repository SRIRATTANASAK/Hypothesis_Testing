import { describe, expect, it } from 'vitest';
import {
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
});
