import type { QuizQuestion } from '../../components/Quiz';
import { ciHalfWidth, power, requiredN } from '../../lib/power';

export interface H7ScreenBlock {
  key: 's1' | 's2' | 's3' | 's4' | 's5';
  title: string;
  paragraphs: string[];
  bullets?: string[];
  formulas?: string[];
  enReference: string;
}

export interface H7LessonContent {
  id: 'h7-1' | 'h7-2' | 'h7-3';
  code: string;
  title: string;
  simId: 'S17' | 'S18' | 'S13';
  screens: [H7ScreenBlock, H7ScreenBlock, H7ScreenBlock, H7ScreenBlock, H7ScreenBlock];
  exercise: {
    guided: string;
    independent: string;
  };
  answerKey: {
    guided: string;
    independent: string;
  };
  quiz: QuizQuestion[];
  summaryKeywords: string[];
}

export const H7_SAMPLE_SIZE_TABLE: {
  dOverSd: number;
  twoSample80: number;
  twoSample90: number;
  paired80: number;
  paired90: number;
}[] = [
  { dOverSd: 0.5, twoSample80: 64, twoSample90: 86, paired80: 34, paired90: 44 },
  { dOverSd: 0.75, twoSample80: 29, twoSample90: 39, paired80: 16, paired90: 21 },
  { dOverSd: 1.0, twoSample80: 17, twoSample90: 23, paired80: 10, paired90: 13 },
  { dOverSd: 1.5, twoSample80: 9, twoSample90: 11, paired80: 6, paired90: 7 },
  { dOverSd: 2.0, twoSample80: 6, twoSample90: 7, paired80: 5, paired90: 5 },
  { dOverSd: 3.0, twoSample80: 4, twoSample90: 4, paired80: 4, paired90: 4 },
];

const p6 = power(6, 1.0, 'two-sample').toFixed(3);
const n05_80 = requiredN(1.0, 0.8, 'two-sample', 0.05);
const n01_80 = requiredN(1.0, 0.8, 'two-sample', 0.01);
const ci6 = ciHalfWidth(0.2, 6, 'two-sample').toFixed(4);
const ci10 = ciHalfWidth(0.2, 10, 'two-sample').toFixed(4);
const ci20 = ciHalfWidth(0.2, 20, 'two-sample').toFixed(4);
const ci40 = ciHalfWidth(0.2, 40, 'two-sample').toFixed(4);
const ci64 = ciHalfWidth(0.2, 64, 'two-sample').toFixed(4);

export const H7_LESSONS: H7LessonContent[] = [
  {
    id: 'h7-1',
    code: '7.1',
    title: 'ขนาดตัวอย่างและ power',
    simId: 'S17',
    screens: [
      {
        key: 's1',
        title: 'p > 0.05 แล้ว... จบ?',
        paragraphs: [
          `ลองนึกภาพหน้างานจริง ทีมทดลองปรับค่าตั้งเครื่องจักร เปรียบเทียบ 2 กลุ่ม กลุ่มละ 6 ชิ้น ได้ค่า p > 0.05 แล้วหัวหน้าสรุปทันทีว่า "ไม่ต่าง" แต่ถ้าผลต่างจริงเท่ากับ 1 เท่าของ SD การทดสอบด้วย 6 ชิ้นต่อกลุ่มมีโอกาสเจอผลต่างนั้นเพียงประมาณ 35% (power = ${p6}) เท่านั้น`,
        ],
        bullets: [
          'บอกได้ว่า p > 0.05 อาจแปลว่าตัวอย่างน้อยเกินไป ไม่ใช่ "ไม่ต่าง"',
          'ใช้ δ/SD และตารางขนาดตัวอย่างหา n เบื้องต้นได้',
          'อ่านความสัมพันธ์ระหว่าง n, ความกว้างของ CI และ power ได้',
        ],
        enReference:
          `Consider a shop-floor trial comparing two machine settings with 6 parts per group. The test gives p > 0.05 and the supervisor concludes there is no difference. Yet if the true difference equals 1 SD, testing 6 parts per group detects it only about 35% of the time (power = ${p6}). After this lesson you can tell when p > 0.05 means too few samples rather than no difference, use δ/SD and the sample size table to pick an initial n, and read the link between n, CI width, and power.`,
      },
      {
        key: 's2',
        title: 'α β และ power ภาษาโรงงาน',
        paragraphs: [
          'ตารางตัดสินใจ 2×2 แบ่งโลกความจริงเป็น 2 แบบ (ไม่ต่างจริง กับ ต่างจริง) คูณกับผลทดสอบ 2 แบบ (ไม่พบ กับ พบ) ถ้าความจริงไม่ต่างแต่ผลทดสอบบอกว่าพบ เรียกว่าฟ้องผิด (α = 0.05) ถ้าความจริงต่างแต่ผลทดสอบไม่พบ เรียกว่าพลาดไม่เจอ (β)',
          'ส่วน power = 1 − β คือโอกาสที่จะตรวจเจอผลต่างเมื่อความจริงต่างอยู่จริง ในโรงงานนิยมตั้ง power เป้าหมายไว้ที่ 80% หรือ 90% ก่อนเริ่มเก็บข้อมูล',
        ],
        formulas: ['power = 1 − β'],
        enReference:
          'A 2×2 decision table crosses reality (no true difference vs. true difference) with the test outcome (not detected vs. detected). Detecting a difference when none exists is a false alarm (α = 0.05); missing a real difference is a miss (β). Power = 1 − β is the chance of detecting a true difference, and teams commonly target 80% or 90% power.',
      },
      {
        key: 's3',
        title: 'ปัจจัยที่กำหนด n',
        paragraphs: [
          'ขนาดตัวอย่าง n ขึ้นอยู่กับ 4 ปัจจัยหลัก: หนึ่ง δ (ผลต่างที่อยากเห็น) เพิ่มขึ้น → n ลดลง สอง SD เพิ่มขึ้น → n เพิ่มขึ้น สาม power ที่ต้องการเพิ่มขึ้น → n เพิ่มขึ้น และสี่ α ลดลง (เข้มงวดขึ้น) → n เพิ่มขึ้น',
          `แนวคิดสำคัญคืออัตราส่วน d = δ/SD เช่น เมื่อลด α จาก 0.05 เป็น 0.01 ที่ d = 1.0 และ power 80% จำนวนชิ้นต่อกลุ่มต้องเพิ่มจาก ${n05_80} เป็น ${n01_80} ชิ้น`,
        ],
        formulas: ['d = δ / SD'],
        enReference:
          `Sample size n depends on four factors: larger target difference δ lowers n; larger SD raises n; higher desired power raises n; and smaller α raises n. The key ratio is d = δ/SD. For example, tightening α from 0.05 to 0.01 at d = 1.0 and 80% power increases required samples from ${n05_80} to ${n01_80} per group.`,
      },
      {
        key: 's4',
        title: 'ตัวเลขที่ควรจำ',
        paragraphs: [
          'ตารางขนาดตัวอย่างสำหรับเปรียบเทียบ 2 กลุ่มและแบบจับคู่ที่ power 80% และ 90% ช่วยกะขนาดตัวอย่างได้เร็ว ตัวอย่างเช่น เมื่อ SD = 0.20 mm ถ้าอยากเห็นผลต่าง 0.10 mm (d = 0.5) ต้องใช้ 64 ชิ้นต่อกลุ่มที่ power 80% (86 ชิ้นที่ 90%) แต่ถ้าอยากเห็นผลต่าง 0.20 mm (d = 1.0) ใช้เพียง 17 ชิ้นต่อกลุ่ม (23 ชิ้นที่ 90%)',
          `เมื่อดูครึ่งความกว้างของ CI 95% ของผลต่างเมื่อ SD = 0.20 mm: n = 6 → ±${ci6}, n = 10 → ±${ci10}, n = 20 → ±${ci20}, n = 40 → ±${ci40}, และ n = 64 → ±${ci64} mm เทียบกับกรณีตรงข้ามจากข้อมูลบท H4 (กลุ่ม A 6 ชิ้น กลุ่ม B 7 ชิ้น) ที่ pooled SD = 0.2034 และผลต่าง 0.55 mm ทำให้ d = 2.70 จึงตรวจพบได้ง่าย`,
          'ข้อควรระวังสำคัญ: ตัวเลขในตารางเป็นค่าประมาณเท่านั้น ค่า SD ต้องมาจากข้อมูลเดิมหรือการทดลองนำร่อง และห้ามนำ power มาคำนวณย้อนหลังจากผลที่สังเกตเพื่ออธิบายค่า p (post-hoc power)',
        ],
        enReference:
          `The sample size table for two-sample and paired designs at 80% and 90% power gives quick planning numbers. With SD = 0.20 mm, detecting 0.10 mm (d = 0.5) takes 64 per group at 80% power (86 at 90%), while detecting 0.20 mm (d = 1.0) takes 17 per group (23 at 90%). The 95% CI half-width for SD = 0.20 mm shrinks from ±${ci6} mm at n = 6 to ±${ci10} at n = 10, ±${ci20} at n = 20, ±${ci40} at n = 40, and ±${ci64} mm at n = 64. By contrast, in Module H4 (6 vs 7 parts), pooled SD was 0.2034 and the 0.55 mm difference gave d = 2.70, which is easy to detect. Caution: table values are approximations, SD must come from historical or pilot data, and never compute post-hoc power from observed results to explain p.`,
      },
      {
        key: 's5',
        title: 'ตัวจำลอง S17 + แบบฝึกหัด + สรุป',
        paragraphs: [
          'ลองใช้ตัวจำลอง S17 ปรับค่า n, δ, SD และสลับระหว่างแบบ 2 กลุ่มกับแบบจับคู่ เพื่อดูค่า power, ครึ่งความกว้าง CI, จำนวน n ที่ต้องใช้ที่ power 80% และ 90% รวมถึงกราฟ power-vs-n แบบเรียลไทม์',
        ],
        enReference:
          'Use simulator S17 to adjust n, δ, and SD, switch between two-sample and paired designs, and observe power, CI half-width, required n at 80% and 90% power, and the live power-vs-n curve.',
      },
    ],
    exercise: {
      guided: 'ใช้ตารางหาจำนวนชิ้นต่อกลุ่มเมื่อ SD = 0.20 mm และอยากเห็นผลต่าง 0.20 mm ที่ power 80% แล้วตรวจซ้ำด้วยตัวจำลอง S17',
      independent: 'งบวัดได้เพียง 10 ชิ้นต่อกลุ่ม (2 กลุ่ม) ผลต่างขนาดกี่เท่าของ SD อย่างน้อยจึงจะมี power ≥ 80% ลองหาด้วยตัวจำลอง S17 แล้วบอกว่าทีมควรทำอย่างไรถ้าผลต่างที่สนใจเล็กกว่านั้น',
    },
    answerKey: {
      guided: '17 ชิ้นต่อกลุ่ม (d = 1.0, power 80%)',
      independent: 'ประมาณ 1.32 เท่าของ SD (ที่ d = 1.4 power = 0.841) ถ้าสนใจผลต่างที่เล็กกว่า ต้องเพิ่มจำนวนชิ้น ลด SD ของการวัด หรือยอมรับ power ที่ต่ำลงและรายงานให้ชัด',
    },
    quiz: [
      {
        id: 'h7-1-q1',
        question: 'ทดลอง 2 กลุ่ม กลุ่มละ 5 ชิ้น ได้ p = 0.30 ควรสรุปอย่างไร?',
        choices: [
          'สรุปได้ทันทีว่าทั้งสองกลุ่มไม่มีความแตกต่างกันเลย',
          'ยังสรุปว่าไม่ต่างไม่ได้ ต้องดู CI และ power ว่าตัวอย่างน้อยเกินไปหรือไม่',
          'เปลี่ยน α เป็น 0.35 เพื่อให้มีนัยสำคัญทางสถิติ',
          'คำนวณ post-hoc power เพื่อยืนยันว่าผลไม่ต่างจริง',
        ],
        answer: 1,
        why: 'p = 0.30 กับ n = 5 ต่อกลุ่มอาจเกิดจากตัวอย่างน้อยเกินไป จึงต้องดูช่วงความเชื่อมั่น (CI) และพิจารณา power ก่อนสรุป',
      },
      {
        id: 'h7-1-q2',
        question: 'power 80% หมายถึงอะไร?',
        choices: [
          'มีโอกาส 80% ที่สมมติฐานว่าง (H0) จะเป็นจริง',
          'มีโอกาส 80% ที่จะฟ้องผิดเมื่อความจริงไม่ต่าง',
          'มีโอกาส 20% ที่ผลต่างจะเท่ากับ 0.80 เท่าของ SD',
          'ถ้าต่างจริงตามขนาดที่กำหนด มีโอกาส 80% ที่การทดสอบจะตรวจพบ',
        ],
        answer: 3,
        why: 'power = 1 − β คือความน่าจะเป็นที่การทดสอบจะตรวจพบความแตกต่าง เมื่อมีความแตกต่างจริงตามขนาด δ/SD ที่กำหนด',
      },
      {
        id: 'h7-1-q3',
        question: 'ข้อใดทำให้ต้องใช้ขนาดตัวอย่าง (n) มากขึ้น เมื่อข้ออื่นคงเดิม?',
        choices: [
          'SD ของข้อมูลเพิ่มขึ้น',
          'ผลต่างที่อยากเห็น (δ) ใหญ่ขึ้น',
          'power ที่ต้องการลดลง',
          'α เพิ่มขึ้นจาก 0.01 เป็น 0.05',
        ],
        answer: 0,
        why: 'เมื่อ SD เพิ่มขึ้น อัตราส่วน d = δ/SD จะเล็กลง ทำให้ต้องใช้ n มากขึ้น ส่วนการเพิ่ม δ ลด power หรือเพิ่ม α ล้วนทำให้ n ลดลง',
      },
      {
        id: 'h7-1-q4',
        question: 'ใช้ตารางขนาดตัวอย่าง: ถ้า d = 1.0, power 90%, แบบ 2 กลุ่มอิสระ ต้องใช้กี่ชิ้นต่อกลุ่ม?',
        choices: [
          '17 ต่อกลุ่ม',
          '13 ต่อกลุ่ม',
          '23 ต่อกลุ่ม',
          '10 ต่อกลุ่ม',
        ],
        answer: 2,
        why: 'จากตารางที่ d = 1.0 แบบ 2 กลุ่มอิสระที่ power 90% ต้องใช้ 23 ชิ้นต่อกลุ่ม (ส่วน 17 คือ power 80%, 13 คือจับคู่ 90%, 10 คือจับคู่ 80%)',
      },
      {
        id: 'h7-1-q5',
        question: 'ช่วงความเชื่อมั่น (CI) ของผลต่างกว้างมาก บอกอะไรเรา?',
        choices: [
          'การทดสอบมี power สูงมากแล้ว',
          'ข้อมูลยังไม่พอแยกผลต่างขนาดที่สนใจ',
          'ค่าเฉลี่ยทั้งสองกลุ่มเท่ากันพอดี',
          'ต้องลดระดับความเชื่อมั่นลงเหลือ 50%',
        ],
        answer: 1,
        why: 'CI ที่กว้างมากสะท้อนความไม่แน่นอนสูงและขนาดตัวอย่างที่ยังไม่พอจะแยกแยะผลต่างขนาดที่สนใจได้ชัดเจน',
      },
      {
        id: 'h7-1-q6',
        question: 'ถ้าลด α จาก 0.05 เป็น 0.01 โดยข้ออื่นคงเดิม ขนาดตัวอย่าง n ต้องเปลี่ยนอย่างไร?',
        choices: [
          'ลดลงครึ่งหนึ่ง',
          'คงเดิมไม่เปลี่ยนแปลง',
          'ลดลงเล็กน้อยตามค่า t',
          'เพิ่มขึ้น (ตัวอย่าง d = 1.0, power 80%: 17 → 26 ต่อกลุ่ม)',
        ],
        answer: 3,
        why: 'การลด α ทำให้เกณฑ์ปฏิเสธ H0 เข้มงวดขึ้น จึงต้องใช้ n มากขึ้นเพื่อคง power เดิม (จาก 17 เป็น 26 ชิ้นต่อกลุ่มที่ d = 1.0, power 80%)',
      },
    ],
    summaryKeywords: ['power', 'β (Type II error)', 'δ/SD', 'sample size', 'noncentral t', 'CI half-width'],
  },
];

export const H7_LESSON_MAP: Record<string, H7LessonContent> = Object.fromEntries(
  H7_LESSONS.map((lesson) => [lesson.id, lesson]),
);
