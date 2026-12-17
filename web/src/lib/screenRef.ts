/**
 * Screen reference code helpers for Hypothesis Testing lesson player.
 * Format: H<module>L<lesson>-S<2-digit-screen>, e.g. H4L1-S02.
 */

export interface HtScreenRef {
  lessonCode: string;
  screenCode: string;
  headerCode: string;
}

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

function parseLessonNumber(articleId: string | null | undefined): number | null {
  if (!articleId) return null;
  const match = articleId.trim().match(/-(\d+)$/);
  if (!match) return null;
  const num = Number(match[1]);
  return Number.isFinite(num) && num >= 1 ? num : null;
}

/**
 * Build screen reference codes for all screens in a module.
 * Rules:
 * - Lesson comes from the enclosing <article id="h4-2"> -> H4L2.
 * - S number resets to 01 for each lesson.
 * - Screens before the first lesson belong to L1 (starting at S01).
 * - Screens outside any article after the first lesson continue in the previous lesson.
 * - Modules without lessons (e.g. H1-H3) use L1 for the whole module.
 * - Codes are guaranteed unique within the module.
 */
export function buildHtScreenRefs(
  moduleIdOrCode: string,
  articleIds: Array<string | null | undefined>,
): HtScreenRef[] {
  const moduleCode = formatHtModuleCode(moduleIdOrCode);
  const lessonCounts = new Map<number, number>();
  let currentLesson = 1;

  return articleIds.map((articleId) => {
    const parsedLesson = parseLessonNumber(articleId);
    if (parsedLesson !== null) {
      currentLesson = parsedLesson;
    }

    const seq = (lessonCounts.get(currentLesson) ?? 0) + 1;
    lessonCounts.set(currentLesson, seq);

    const lessonCode = moduleCode ? `${moduleCode}L${currentLesson}` : `L${currentLesson}`;
    const padded = String(seq).padStart(2, '0');
    const screenCode = `${lessonCode}-S${padded}`;
    const headerCode = `${lessonCode} / ${screenCode}`;

    return { lessonCode, screenCode, headerCode };
  });
}
