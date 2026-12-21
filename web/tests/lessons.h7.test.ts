import { describe, expect, it } from 'vitest';
import { H7_LESSON_MAP, H7_LESSONS } from '../src/content/lessons/h7';

describe('lessons/h7.ts — H7.1, H7.2 & H7.3 content, quiz & guards', () => {
  it('exports 3 lessons (h7-1, h7-2, h7-3) with 5 non-empty screens s1–s5 and enReference', () => {
    expect(H7_LESSONS).toHaveLength(3);
    const expectedIds = ['h7-1', 'h7-2', 'h7-3'];
    const expectedKeys = ['s1', 's2', 's3', 's4', 's5'];

    H7_LESSONS.forEach((lesson, li) => {
      expect(lesson.id).toBe(expectedIds[li]);
      expect(lesson.screens).toHaveLength(5);

      lesson.screens.forEach((scr, idx) => {
        expect(scr.key).toBe(expectedKeys[idx]);
        expect(scr.title.trim().length).toBeGreaterThan(0);
        expect(scr.paragraphs.length).toBeGreaterThan(0);
        expect(scr.enReference.trim().length).toBeGreaterThan(0);
      });
    });
  });

  it('has 6 quiz questions per lesson with 4 choices, expected answer positions, and non-empty why', () => {
    const expectedAnswersByLesson: Record<string, number[]> = {
      'h7-1': [1, 3, 0, 2, 1, 3],
      'h7-2': [2, 0, 3, 1, 2, 0],
      'h7-3': [1, 2, 0, 3, 1, 2],
    };

    H7_LESSONS.forEach((lesson) => {
      expect(lesson.quiz).toHaveLength(6);
      const expectedAnswers = expectedAnswersByLesson[lesson.id];
      lesson.quiz.forEach((q, idx) => {
        expect(q.choices).toHaveLength(4);
        expect(q.answer).toBe(expectedAnswers[idx]);
        expect(q.why.trim().length).toBeGreaterThan(0);
      });
    });
  });

  it('has non-empty exercise and answerKey, and exercise does not leak answers', () => {
    const h71 = H7_LESSONS[0];
    expect(h71.exercise.guided.trim().length).toBeGreaterThan(0);
    expect(h71.exercise.independent.trim().length).toBeGreaterThan(0);
    expect(h71.answerKey.guided.trim().length).toBeGreaterThan(0);
    expect(h71.answerKey.independent.trim().length).toBeGreaterThan(0);

    const h71Text = `${h71.exercise.guided} ${h71.exercise.independent}`;
    expect(h71Text).not.toContain('17 ชิ้น');
    expect(h71Text).not.toContain('1.32');

    const h72 = H7_LESSONS[1];
    expect(h72.exercise.guided.trim().length).toBeGreaterThan(0);
    expect(h72.exercise.independent.trim().length).toBeGreaterThan(0);
    expect(h72.answerKey.guided.trim().length).toBeGreaterThan(0);
    expect(h72.answerKey.independent.trim().length).toBeGreaterThan(0);

    const h72Text = `${h72.exercise.guided} ${h72.exercise.independent}`;
    expect(h72Text).not.toContain('0.000114');
    expect(h72Text).not.toContain('0.000511');

    const h73 = H7_LESSONS[2];
    expect(h73.exercise.guided.trim().length).toBeGreaterThan(0);
    expect(h73.exercise.independent.trim().length).toBeGreaterThan(0);
    expect(h73.answerKey.guided.trim().length).toBeGreaterThan(0);
    expect(h73.answerKey.independent.trim().length).toBeGreaterThan(0);

    const h73Text = `${h73.exercise.guided} ${h73.exercise.independent}`;
    expect(h73Text).not.toContain('0.0800');
    expect(h73Text).not.toContain('คร่อม 0 ส่วน');
  });

  it('exposes H7_LESSON_MAP.get("h7-1") and H7_LESSON_MAP.get("h7-2")', () => {
    const found1 = H7_LESSON_MAP.get('h7-1');
    expect(found1).toBeDefined();
    expect(found1?.id).toBe('h7-1');

    const found2 = H7_LESSON_MAP.get('h7-2');
    expect(found2).toBeDefined();
    expect(found2?.id).toBe('h7-2');
  });
});
