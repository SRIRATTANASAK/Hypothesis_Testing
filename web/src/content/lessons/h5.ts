import type { QuizQuestion } from '../../components/Quiz';
import { BEFORE_AFTER_DATA } from '../../lib/data';
import { pairedT, welchT } from '../../lib/stats';

export interface H5LessonContent {
  id: 'h5-1' | 'h5-2';
  code: string;
  title: string;
  hook: string;
  objectives: [string, string, string];
  concept: {
    paragraphs: string[];
    formulas: string[];
  };
  example: {
    title: string;
    steps: string[];
  };
  sim: {
    id: '';
    note: string;
  };
  exercise: {
    guided: string;
    independent: string;
  };
  quiz: QuizQuestion[];
  summary: {
    bullets: string[];
    keywords: string[];
  };
}

const { before, after } = BEFORE_AFTER_DATA;
const paired = pairedT(before, after);
const unpairedWelch = welchT(after, before);

export const H5_COMPUTED = {
  paired,
  unpairedWelch,
} as const;

const f4 = (x: number) => x.toFixed(4);

export const H5_LESSONS: Record<'h5-1' | 'h5-2', H5LessonContent> = {
  'h5-1': {
    id: 'h5-1',
    code: '5.1',
    title: 'ทำไมต้องจับคู่ — Paired t-test กับความผันผวนระหว่างชิ้น',
    hook: 'วัดชิ้นงานเดิมก่อนและหลังอบชุบ ช่วยลดความผันผวนระหว่างชิ้นได้อย่างไร?',
    objectives: [
      'อธิบายหลักการของ Paired t-test ที่วิเคราะห์ผลต่างรายคู่ได้',
      'ระบุได้ว่า df = n − 1 โดย n คือจำนวนคู่ ไม่ใช่จำนวนครั้งที่วัดทั้งหมด',
      'ตีความผลต่างเฉลี่ยและช่วงความเชื่อมั่น 95% ของข้อมูลจับคู่ในหน่วย mm ได้',
    ],
    concept: {
      paragraphs: [
        'การจับคู่คือการวัดหน่วยทดลองเดิม 2 ครั้งแล้ววิเคราะห์ผลต่างรายคู่ (after − before) ทำให้ความผันผวนระหว่างชิ้นงานหายออกจากความคลาดเคลื่อนมาตรฐาน',
        'ข้อสมมติความใกล้เคียงปกติอยู่ที่ผลต่างรายคู่ ไม่ได้อยู่ที่แต่ละกลุ่มแยกกัน และคู่แต่ละคู่ต้องเป็นอิสระต่อกัน',
      ],
      formulas: [
        'd̄ ± t_crit · (s_d / √n)',
        'df = n − 1',
      ],
    },
    example: {
      title: 'ตัวอย่างข้อมูลสาธิตเพื่อการสอน: ก่อนและหลังอบชุบ 10 ชิ้น (mm)',
      steps: [
        `คำนวณผลต่างรายคู่ (after − before) จาก ${paired.n} คู่ ได้ค่าเฉลี่ย d̄ = ${f4(paired.meanDiff)} mm และ SD ของผลต่าง = ${f4(paired.sdDiff)} mm`,
        `ได้ค่าสถิติ t = ${f4(paired.t)}, df = ${paired.df}, p น้อยกว่า 0.000001 (≈ 1.5e−9) และ CI95 = [${f4(paired.ci[0])}, ${f4(paired.ci[1])}] mm`,
      ],
    },
    sim: {
      id: '',
      note: 'บทนี้ไม่มีตัวจำลองโต้ตอบ — คำนวณจากตารางข้อมูลจริงด้านบน',
    },
    exercise: {
      guided: `จากผลลัพธ์ d̄ = ${f4(paired.meanDiff)} mm เครื่องหมายลบหมายความว่าอย่างไร? (แนวคำตอบ: หลังอบชุบชิ้นงานสั้นลง)`,
      independent: 'เหตุใดเราจึงต้องกำหนดเหตุผลเชิงกายภาพของการจับคู่ก่อนเก็บข้อมูล?',
    },
    quiz: [],
    summary: {
      bullets: [
        `Paired t-test วิเคราะห์ผลต่างรายคู่ (d̄ = ${f4(paired.meanDiff)} mm, df = ${paired.df})`,
        'ข้อสมมติความใกล้เคียงปกติอยู่ที่ผลต่างรายคู่ และ n คือจำนวนคู่',
      ],
      keywords: ['Paired t-test', 'Paired differences', 'Degrees of freedom'],
    },
  },

  'h5-2': {
    id: 'h5-2',
    code: '5.2',
    title: 'เคสจริง 3 แบบ และโทษของการไม่จับคู่',
    hook: 'ถ้าเผลอนำข้อมูลจับคู่ไปวิเคราะห์แบบ 2 กลุ่มอิสระ ผลลัพธ์จะเปลี่ยนไปมากแค่ไหน?',
    objectives: [
      'ยกตัวอย่างเคสโรงงานที่ใช้การออกแบบแบบจับคู่ได้ถูกต้อง 3 รูปแบบ',
      'อธิบายได้ว่าเหตุใดการไม่จับคู่จึงทำให้กำลังทดสอบลดลงในข้อมูลที่มีความสัมพันธ์สูง',
      'ระบุข้อควรระวังเมื่อจับคู่ผิดคู่หรือมีผลกระทบจากลำดับการวัด',
    ],
    concept: {
      paragraphs: [
        'ตัวอย่างเคสจับคู่ในโรงงาน ได้แก่ ชิ้นงานเดิมก่อน/หลังอบชุบ, เครื่องวัด 2 ตัววัดชิ้นงานชุดเดียวกัน และพนักงาน 2 คนวัดชิ้นงานชิ้นเดียวกันชุดเดียวกันโดยสุ่มลำดับการวัด',
        `หากนำข้อมูลชุดเดียวกันไปวิเคราะห์แบบ 2 กลุ่มอิสระ (Welch) จะได้ t = ${f4(unpairedWelch.t)}, df = ${f4(unpairedWelch.df)}, p = ${f4(unpairedWelch.p)} ซึ่งพลาดความต่างที่มีจริงเพราะกำลังทดสอบลดลง`,
      ],
      formulas: [
        'SE_paired = s_d / √n',
      ],
    },
    example: {
      title: 'เปรียบเทียบผล Paired vs ไม่จับคู่ (Welch) บนข้อมูลสาธิต 10 คู่',
      steps: [
        `วิธี Paired: t = ${f4(paired.t)}, df = ${paired.df}, CI95 = [${f4(paired.ci[0])}, ${f4(paired.ci[1])}] mm`,
        `วิธีไม่จับคู่ (Welch): t = ${f4(unpairedWelch.t)}, df = ${f4(unpairedWelch.df)}, p = ${f4(unpairedWelch.p)}`,
      ],
    },
    sim: {
      id: '',
      note: 'บทนี้ไม่มีตัวจำลองโต้ตอบ — เปรียบเทียบผลลัพธ์จากตารางด้านบน',
    },
    exercise: {
      guided: 'เหตุใดการไม่จับคู่ในชุดข้อมูลนี้จึงทำให้ไม่พบหลักฐานความต่าง?',
      independent: 'อธิบายข้อเสียของการจับคู่ผิดคู่ในแง่ขององศาอิสระ (df)',
    },
    quiz: [],
    summary: {
      bullets: [
        'เคสจับคู่ต้องมีเหตุผลเชิงกายภาพ เช่น วัดชิ้นเดิมซ้ำ หรือวัดชุดเดียวกันด้วย 2 เครื่องมือ',
        'การวิเคราะห์ข้อมูลจับคู่แบบอิสระทำให้กำลังทดสอบลดลงและไม่สอดคล้องกับโครงสร้างข้อมูล',
      ],
      keywords: ['Paired design', 'Statistical power', 'Randomize order'],
    },
  },
};
