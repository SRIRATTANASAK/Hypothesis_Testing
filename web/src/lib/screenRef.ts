/**
 * Screen reference code helpers for Hypothesis Testing lesson player.
 * Format: H<module>-S<2-digit-screen>, e.g. H4-S05.
 */

export function formatHtModuleCode(moduleIdOrCode: string): string {
  const raw = moduleIdOrCode.trim().toUpperCase();
  const match = raw.match(/\bH(\d+)\b/);
  if (match) {
    return `H${match[1]}`;
  }
  return raw;
}

export function formatHtScreenCode(moduleIdOrCode: string, slideNumber: number): string {
  const moduleCode = formatHtModuleCode(moduleIdOrCode);
  const num = Math.max(1, Math.floor(slideNumber));
  const padded = String(num).padStart(2, '0');
  return moduleCode ? `${moduleCode}-S${padded}` : `S${padded}`;
}

export function formatHtHeaderCode(moduleIdOrCode: string, slideNumber: number): string {
  const moduleCode = formatHtModuleCode(moduleIdOrCode);
  const screenCode = formatHtScreenCode(moduleIdOrCode, slideNumber);
  return moduleCode ? `${moduleCode} / ${screenCode}` : screenCode;
}
