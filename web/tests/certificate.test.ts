import { describe, expect, it } from 'vitest';
import { certificateStatus } from '../src/lib/certificate';
import { ALL_LESSONS } from '../src/lib/course';
import { EMPTY_PROGRESS, type ModuleProgress } from '../src/lib/progress';

const LESSON_IDS = ALL_LESSONS.map((l) => l.id);

function makeAllQuizProgress(correctPerLesson: number, totalPerLesson: number): ModuleProgress {
  const quiz: ModuleProgress['quiz'] = {};
  for (const id of LESSON_IDS) {
    quiz[id] = { correct: correctPerLesson, total: totalPerLesson, at: '2026-12-21T00:00:00.000Z' };
  }
  return { lessons: [], quiz, updatedAt: '2026-12-21T00:00:00.000Z' };
}

describe('certificateStatus', () => {
  it('uses ALL_LESSONS with 12 lessons including h7-3', () => {
    expect(ALL_LESSONS.length).toBe(12);
    expect(LESSON_IDS).toContain('h7-3');
  });

  it('returns 0 done, 0% quiz, not eligible, and all remainingIds on EMPTY_PROGRESS', () => {
    const status = certificateStatus(EMPTY_PROGRESS, LESSON_IDS, 'สมชาย ใจดี');
    expect(status.done).toBe(0);
    expect(status.total).toBe(12);
    expect(status.quizPercent).toBe(0);
    expect(status.allDone).toBe(false);
    expect(status.eligible).toBe(false);
    expect(status.remainingIds).toEqual(LESSON_IDS);
  });

  it('is eligible with 100% when all lessons have full-score quizzes and valid name', () => {
    const progress = makeAllQuizProgress(5, 5);
    const status = certificateStatus(progress, LESSON_IDS, 'สมชาย ใจดี');
    expect(status.done).toBe(12);
    expect(status.quizPercent).toBe(100);
    expect(status.allDone).toBe(true);
    expect(status.passed).toBe(true);
    expect(status.hasName).toBe(true);
    expect(status.eligible).toBe(true);
  });

  it('fails at 69% average and passes at exactly 70% average', () => {
    // รวม 100 ข้อ: 11 บทแรก บทละ 8 ข้อ (88 ข้อ), บทสุดท้าย 12 ข้อ
    const buildWithTotal69 = (totalCorrect: number): ModuleProgress => {
      const quiz: ModuleProgress['quiz'] = {};
      let rem = totalCorrect;
      LESSON_IDS.forEach((id, idx) => {
        const total = idx < 11 ? 8 : 12;
        const correct = Math.min(total, rem);
        rem -= correct;
        quiz[id] = { correct, total, at: '2026-12-21T00:00:00.000Z' };
      });
      return { lessons: [], quiz, updatedAt: '2026-12-21T00:00:00.000Z' };
    };

    const failStatus = certificateStatus(buildWithTotal69(69), LESSON_IDS, 'สมชาย ใจดี');
    expect(failStatus.quizPercent).toBe(69);
    expect(failStatus.passed).toBe(false);
    expect(failStatus.eligible).toBe(false);

    const passStatus = certificateStatus(buildWithTotal69(70), LESSON_IDS, 'สมชาย ใจดี');
    expect(passStatus.quizPercent).toBe(70);
    expect(passStatus.passed).toBe(true);
    expect(passStatus.eligible).toBe(true);
  });

  it('marks allDone false and lists 1 remaining lesson when 11 of 12 are done', () => {
    const progress = makeAllQuizProgress(4, 5);
    const missingId = LESSON_IDS[LESSON_IDS.length - 1];
    delete progress.quiz[missingId];

    const status = certificateStatus(progress, LESSON_IDS, 'สมชาย ใจดี');
    expect(status.done).toBe(11);
    expect(status.allDone).toBe(false);
    expect(status.remainingIds).toEqual([missingId]);
    expect(status.eligible).toBe(false);
  });

  it('counts lesson in progress.lessons without quiz as done without affecting quiz average', () => {
    const progress: ModuleProgress = {
      lessons: [LESSON_IDS[0]],
      quiz: {
        [LESSON_IDS[1]]: { correct: 8, total: 10, at: '2026-12-21T00:00:00.000Z' },
      },
      updatedAt: '2026-12-21T00:00:00.000Z',
    };

    const status = certificateStatus(progress, LESSON_IDS, 'สมชาย ใจดี');
    expect(status.done).toBe(2);
    expect(status.quizCorrect).toBe(8);
    expect(status.quizTotal).toBe(10);
    expect(status.quizPercent).toBe(80);
  });

  it('ignores quiz results for lessons not in lessonIds', () => {
    const progress: ModuleProgress = {
      lessons: [],
      quiz: {
        'h1-recap': { correct: 10, total: 10, at: '2026-12-21T00:00:00.000Z' },
        [LESSON_IDS[0]]: { correct: 6, total: 10, at: '2026-12-21T00:00:00.000Z' },
      },
      updatedAt: '2026-12-21T00:00:00.000Z',
    };

    const status = certificateStatus(progress, LESSON_IDS, 'สมชาย ใจดี');
    expect(status.done).toBe(1);
    expect(status.quizCorrect).toBe(6);
    expect(status.quizTotal).toBe(10);
    expect(status.quizPercent).toBe(60);
  });

  it('requires name length >= 2 after trim', () => {
    const progress = makeAllQuizProgress(5, 5);
    for (const badName of ['', '   ', 'ก', ' ก ']) {
      const status = certificateStatus(progress, LESSON_IDS, badName);
      expect(status.hasName).toBe(false);
      expect(status.eligible).toBe(false);
    }
  });
});
