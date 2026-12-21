import type { ModuleProgress } from './progress';

/** เกณฑ์คะแนน quiz เฉลี่ยขั้นต่ำสำหรับออกใบประกาศ (%) */
export const CERT_PASS_PERCENT = 70;

export interface CertificateStatus {
  total: number;            // จำนวนบทที่นับ
  done: number;             // จำนวนบทที่เรียนจบ
  remainingIds: string[];   // id บทที่ยังไม่จบ (ตามลำดับ lessonIds)
  quizCorrect: number;
  quizTotal: number;
  quizPercent: number;      // quizPercent ปัดเป็นจำนวนเต็ม, ไม่มีผลควิซ = 0
  allDone: boolean;
  passed: boolean;
  hasName: boolean;
  eligible: boolean;
}

/** คำนวณสถานะสิทธิ์รับใบประกาศจากความคืบหน้า, รายการบทที่นับ, และชื่อผู้เรียน */
export function certificateStatus(
  progress: ModuleProgress,
  lessonIds: readonly string[],
  name: string,
): CertificateStatus {
  const total = lessonIds.length;
  const doneSet = new Set(progress.lessons);
  const remainingIds: string[] = [];

  let done = 0;
  let quizCorrect = 0;
  let quizTotal = 0;

  for (const id of lessonIds) {
    const quiz = progress.quiz[id];
    const hasQuiz = Boolean(quiz && quiz.total > 0);
    if (doneSet.has(id) || hasQuiz) {
      done += 1;
    } else {
      remainingIds.push(id);
    }

    if (hasQuiz) {
      quizCorrect += quiz.correct;
      quizTotal += quiz.total;
    }
  }

  const quizPercent = quizTotal > 0 ? Math.round((quizCorrect / quizTotal) * 100) : 0;
  const allDone = total > 0 && done === total;
  const passed = quizTotal > 0 && quizPercent >= CERT_PASS_PERCENT;
  const hasName = name.trim().length >= 2;
  const eligible = allDone && passed && hasName;

  return {
    total,
    done,
    remainingIds,
    quizCorrect,
    quizTotal,
    quizPercent,
    allDone,
    passed,
    hasName,
    eligible,
  };
}
