import { describe, expect, it } from 'vitest';
import { H7_LESSON_MAP, H7_LESSONS } from '../src/content/lessons/h7';

describe('lessons/h7.ts — H7.1 content, quiz & guards', () => {
  it('exports 1 lesson (h7-1) with 5 non-empty screens s1–s5 and enReference', () => {
    expect(H7_LESSONS).toHaveLength(1);
    const lesson = H7_LESSONS[0];
    expect(lesson.id).toBe('h7-1');
    expect(lesson.screens).toHaveLength(5);

    const expectedKeys = ['s1', 's2', 's3', 's4', 's5'];
    lesson.screens.forEach((scr, idx) => {
      expect(scr.key).toBe(expectedKeys[idx]);
      expect(scr.title.trim().length).toBeGreaterThan(0);
      expect(scr.paragraphs.length).toBeGreaterThan(0);
      expect(scr.enReference.trim().length).toBeGreaterThan(0);
    });
  });

  it('has 6 quiz questions with 4 choices, answer positions [1,3,0,2,1,3], and non-empty why', () => {
    const lesson = H7_LESSONS[0];
    expect(lesson.quiz).toHaveLength(6);

    const expectedAnswers = [1, 3, 0, 2, 1, 3];
    lesson.quiz.forEach((q, idx) => {
      expect(q.choices).toHaveLength(4);
      expect(q.answer).toBe(expectedAnswers[idx]);
      expect(q.why.trim().length).toBeGreaterThan(0);
    });
  });

  it('has non-empty exercise and answerKey, and exercise does not leak answers', () => {
    const lesson = H7_LESSONS[0];
    expect(lesson.exercise.guided.trim().length).toBeGreaterThan(0);
    expect(lesson.exercise.independent.trim().length).toBeGreaterThan(0);
    expect(lesson.answerKey.guided.trim().length).toBeGreaterThan(0);
    expect(lesson.answerKey.independent.trim().length).toBeGreaterThan(0);

    const exerciseText = `${lesson.exercise.guided} ${lesson.exercise.independent}`;
    expect(exerciseText).not.toContain('17 ชิ้น');
    expect(exerciseText).not.toContain('1.32');
  });

  it('exposes H7_LESSON_MAP.get("h7-1")', () => {
    const found = H7_LESSON_MAP.get('h7-1');
    expect(found).toBeDefined();
    expect(found?.id).toBe('h7-1');
  });
});
