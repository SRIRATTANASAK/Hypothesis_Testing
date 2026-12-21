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
  {
    id: 'h7-2',
    code: '7.2',
    title: 'ตรวจข้อสมมติและข้อมูลไม่ปกติ',
    simId: 'S18',
    screens: [
      {
        key: 's1',
        title: 'เวลาซ่อมกะ B ช้ากว่าจริงหรือ?',
        paragraphs: [
          'ลองดูข้อมูลเวลาซ่อมต่อเคส (นาที) ของ 2 กะ คือ กะ A และกะ B กะละ 15 เคส (ชุดข้อมูล ht_skewed ในภาพและตัวจำลอง) กะ B มีค่าหนึ่งสูงโดดเด่นคือ 57.8 นาที ขณะที่ค่าที่เหลือของกะ B อยู่ราว 22.7 ถึง 28.7 นาที ค่านี้อาจทำให้ค่าเฉลี่ยและผลทดสอบเปลี่ยนไปได้',
        ],
        bullets: [
          'ดู histogram, boxplot และ normal Q-Q แล้วตัดสินได้ว่าเหมาะกับ t หรือ ANOVA หรือไม่',
          'จัดการค่าสุดโต่งอย่างมีวินัย หาสาเหตุก่อน ไม่ลบเงียบ ๆ',
          'รู้ว่าเมื่อไรใช้ Welch ต่อได้ และเมื่อไรควรพิจารณา Mann-Whitney, Kruskal-Wallis หรือการแปลงข้อมูล',
        ],
        enReference:
          'Consider repair time per case (minutes) for two shifts, A and B, with 15 cases each (the ht_skewed dataset shown in the visuals and simulator). Shift B has one extreme value at 57.8 minutes while the remaining values lie around 22.7 to 28.7 minutes. After this lesson you can inspect histograms, boxplots, and normal Q-Q plots to judge suitability for t/ANOVA, handle outliers with discipline by investigating causes rather than silently deleting them, and know when to keep Welch or switch to Mann-Whitney, Kruskal-Wallis, or a data transformation.',
      },
      {
        key: 's2',
        title: 'ข้อสมมติของ t และ ANOVA ในภาษาง่าย',
        paragraphs: [
          'การทดสอบ t และ ANOVA อาศัยข้อสมมติหลัก 3 ข้อก่อนเชื่อผล p-value และช่วงความเชื่อมั่น',
        ],
        bullets: [
          '1) ข้อมูลแต่ละค่าเป็นอิสระต่อกัน (ไม่มีการจับคู่หรือวัดซ้ำโดยไม่จัดบล็อก)',
          '2) ข้อมูลใกล้เคียงการแจกแจงปกติ ซึ่งสำคัญมากเมื่อขนาดตัวอย่าง n น้อย',
          '3) ความแปรปรวนของแต่ละกลุ่มไม่ต่างกันมาก เมื่อใช้ pooled t-test หรือ ANOVA',
          'หมายเหตุสำคัญ: Welch t-test ผ่อนปรนเฉพาะข้อ (3) เรื่องความแปรปรวนไม่เท่ากันเท่านั้น ไม่ได้ผ่อนปรนข้อ (1) และข้อ (2)',
        ],
        enReference:
          'The t-test and ANOVA rely on three core assumptions: (1) observations are independent, (2) data are approximately normal, which matters most when n is small, and (3) group variances are similar when using pooled t or ANOVA. Note that Welch t-test relaxes only assumption (3), not independence or normality.',
      },
      {
        key: 's3',
        title: 'อ่านภาพก่อนทดสอบ',
        paragraphs: [
          'ก่อนกดทดสอบสมมติฐาน ให้ดูภาพ 3 แบบ: histogram เพื่อดูรูปร่างและความเบ้, boxplot เพื่อดูค่ากลาง การกระจาย และค่าสุดโต่ง, และ normal Q-Q plot เพื่อดูว่าจุดเรียงตามเส้นตรงปกติหรือไม่',
          'สำหรับข้อมูลชุดนี้ ค่าบรรยายของกะ A (n = 15): ค่าเฉลี่ย 17.30, มัธยฐาน 15.3, SD 5.40, skewness 0.90 ส่วนกะ B (n = 15): ค่าเฉลี่ย 27.78, มัธยฐาน 25.8, SD 8.53, skewness 3.53 ใน boxplot ของกะ B ได้ Q1 = 24.1, Q3 = 27.5, IQR = 3.4 รั้วบนอยู่ที่ 32.6 ดังนั้นค่า 57.8 นาทีจึงอยู่นอกรั้วชัดเจน',
          'ค่า Shapiro–Wilk p-value ของกะ A = 0.195 และกะ B = 3.5e-6 ใช้เป็น "ข้อมูลประกอบ" เท่านั้น ไม่ใช่ตัวตัดสินเพียงอย่างเดียว ต้องดูภาพประกอบและขนาดตัวอย่างร่วมด้วยเสมอ',
        ],
        formulas: ['รั้วบน = Q3 + 1.5 × IQR = 27.5 + 1.5 × 3.4 = 32.6'],
        enReference:
          'Before running a test, inspect three plots: histogram for shape and skewness, boxplot for spread and outliers, and normal Q-Q plot for alignment with normality. For ht_skewed, Shift A has mean 17.30, median 15.3, SD 5.40, skewness 0.90; Shift B has mean 27.78, median 25.8, SD 8.53, skewness 3.53. Shift B boxplot gives Q1 = 24.1, Q3 = 27.5, IQR = 3.4, and upper fence 32.6, placing 57.8 outside the fence. Shapiro–Wilk p-values (A = 0.195, B = 3.5e-6) serve only as supporting information alongside plots and sample size.',
      },
      {
        key: 's4',
        title: 'ค่าสุดโต่งและทางเลือก',
        paragraphs: [
          'แนวทางจัดการค่าสุดโต่งอย่างมีวินัย: หาสาเหตุก่อนเสมอ → ถ้ามีเหตุผลทางกายภาพชัดเจน (เช่น เครื่องหยุดหรือบันทึกผิด) ให้บันทึกเหตุผลและวิเคราะห์เปรียบเทียบทั้งแบบมีและไม่มีค่านั้น → ทางเลือกอื่นคือแปลงข้อมูลด้วย ln หรือใช้วิธีอิงอันดับ (Mann-Whitney สำหรับ 2 กลุ่ม, Kruskal-Wallis สำหรับตั้งแต่ 3 กลุ่มขึ้นไป)',
        ],
        bullets: [
          'ข้อมูลดิบ (A − B): Welch t = −4.02, p = 0.000511, CI [−15.864, −5.096] นาที',
          'ตัด 57.8 ออก: กะ B ค่าเฉลี่ย 25.64, SD 2.02, Shapiro p = 0.424, Welch t = −5.58, p = 2.7e-5, CI [−11.476, −5.196] นาที',
          'แปลง ln ทุกค่า: Welch t = −5.05, p = 3.0e-5 (Shapiro ของ ln(B) p = 3.3e-5 ยังไม่ปกติเพราะค่าสุดโต่งยังอยู่)',
          'Mann-Whitney (2 กลุ่มอิงอันดับ): U = 19, p = 0.000114 (ขีดจำกัด: ไม่ได้ตอบเรื่องผลต่างค่าเฉลี่ยโดยตรง แต่เปรียบเทียบอันดับ/การเลื่อนของการกระจาย)',
          'บทเรียนสำคัญ: ข้อสรุปว่า "กะ B ช้ากว่ากะ A" ทนต่อทุกวิธี แต่ขนาดผลต่างและความกว้าง CI ขึ้นกับการจัดการค่าสุดโต่ง จึงต้องรายงานทั้งสองแบบ',
          'ตัวอย่าง Kruskal-Wallis (3 กลุ่มขึ้นไป) จากข้อมูล 3 เครื่องในบท 6.1: H = 14.327, p = 0.000774 สอดคล้องกับผล ANOVA F = 36.48',
        ],
        enReference:
          'To handle outliers with discipline: investigate the cause first; if a physical cause exists (such as machine stoppage), document it and analyze both with and without the point; alternatives include a log (ln) transform or rank-based tests (Mann-Whitney for 2 groups, Kruskal-Wallis for 3 or more). Across methods, Shift B is consistently slower than Shift A (raw Welch t = −4.02, p = 0.000511, CI [−15.864, −5.096]; trimmed Welch t = −5.58, p = 2.7e-5, CI [−11.476, −5.196]; ln Welch t = −5.05, p = 3.0e-5; Mann-Whitney U = 19, p = 0.000114). Note that Mann-Whitney compares ranks/distribution shift rather than mean difference directly, and both effect size and CI width depend on outlier handling. For 3+ groups on the H6 3-machine dataset, Kruskal-Wallis gives H = 14.327, p = 0.000774, consistent with ANOVA F = 36.48.',
      },
      {
        key: 's5',
        title: 'ตัวจำลอง S18 + แบบฝึกหัด + สรุป',
        paragraphs: [
          'ลองใช้ตัวจำลอง S18 โหลดชุดข้อมูล ht_skewed เพื่อดู histogram, boxplot และ normal Q-Q ของกะ A และ B ใช้ปุ่มตัดค่าสุดโต่ง 57.8 และปุ่มแปลง ln เพื่อเปรียบเทียบผล Welch กับ Mann-Whitney พร้อมดูค่า Shapiro–Wilk เป็นข้อมูลประกอบ และจำไว้ว่าหากตัวอย่างน้อยต้องดูภาพประกอบเสมอ',
        ],
        enReference:
          'Use simulator S18 with ht_skewed to inspect histograms, boxplots, and normal Q-Q plots for shifts A and B. Toggle outlier trimming (57.8) and log transformation, compare Welch against Mann-Whitney, treat Shapiro–Wilk as supporting context, and always inspect plots when sample size is small.',
      },
    ],
    exercise: {
      guided: 'ในตัวจำลอง S18 ใช้ข้อมูลดิบ อ่านผล Welch เทียบกับ Mann-Whitney แล้วบอกว่าข้อสรุปว่ากะ B ต่างจากกะ A ตรงกันหรือไม่',
      independent: 'เขียน 3 บรรทัดว่าจะรายงานค่า 57.8 ของกะ B ในรายงานอย่างไร',
    },
    answerKey: {
      guided: 'ตรงกัน: Welch p = 0.000511 และ Mann-Whitney p = 0.000114 ต่ำกว่า 0.05 ทั้งคู่ สรุปว่ากะ B ใช้เวลาซ่อมนานกว่ากะ A',
      independent: 'ตัวอย่างคำตอบ: (1) บอกว่ามีค่า 57.8 นาที และตรวจสอบสาเหตุแล้ว (เช่น เครื่องหยุด) (2) รายงานผลทั้งแบบมีและไม่มีค่านี้ (CI ของ A − B ดิบ [−15.864, −5.096] และเมื่อตัดออก [−11.476, −5.196] นาที) (3) สรุปว่าข้อสรุปเดิมไม่เปลี่ยนแต่ขนาดผลต่างและความกว้าง CI ขึ้นกับค่านี้ · ไม่ลบค่าเงียบ ๆ',
    },
    quiz: [
      {
        id: 'h7-2-q1',
        question: 'พบค่า 57.8 นาทีโดดเด่นในข้อมูลกะ B ควรทำอะไรก่อน?',
        choices: [
          'ลบค่า 57.8 ออกทันทีเพื่อไม่ให้รบกวนค่าเฉลี่ย',
          'เปลี่ยนไปใช้ pooled t-test แทน Welch',
          'สอบสวนหาสาเหตุ (เช่น เครื่องหยุด หรือบันทึกผิด) ก่อนตัดสินใจจัดการค่านั้น',
          'เพิ่มขนาดตัวอย่างกะ A ให้เท่ากับ 57.8 ชิ้น',
        ],
        answer: 2,
        why: 'ต้องสอบสวนหาสาเหตุทางกายภาพหรือการบันทึกก่อนเสมอ เพื่อตัดสินใจอย่างมีหลักฐานและรายงานได้โปร่งใส',
      },
      {
        id: 'h7-2-q2',
        question: 'Shapiro–Wilk p เล็กมาก เช่น 3.5e-6 บอกอะไร?',
        choices: [
          'ข้อมูลเบี่ยงจากการแจกแจงปกติ ต้องดูภาพประกอบและขนาดตัวอย่างด้วย ไม่ใช่ตัวตัดสินเพียงอย่างเดียว',
          'ค่าเฉลี่ยของทั้งสองกลุ่มเท่ากันพอดี',
          'ความแปรปรวนของทั้งสองกลุ่มเท่ากันทุกประการ',
          'ห้ามใช้สถิติใด ๆ กับข้อมูลชุดนี้โดยเด็ดขาด',
        ],
        answer: 0,
        why: 'ค่า p ที่เล็กมากใน Shapiro–Wilk ชี้ว่าข้อมูลเบี่ยงเบนจากความปกติ แต่ควรใช้เป็นข้อมูลประกอบร่วมกับ histogram, Q-Q plot และขนาดตัวอย่าง',
      },
      {
        id: 'h7-2-q3',
        question: 'เมื่อใช้ Mann-Whitney แทน t-test เป็นการเปรียบเทียบอะไรเป็นหลัก?',
        choices: [
          'เปรียบเทียบผลต่างของค่าเฉลี่ยเลขคณิตโดยตรง',
          'เปรียบเทียบความแปรปรวนของประชากรทั้งสองกลุ่ม',
          'เปรียบเทียบสัดส่วนของข้อมูลที่เกินค่าเป้าหมาย',
          'เปรียบเทียบอันดับ (การเลื่อนของการกระจาย) ไม่ใช่ผลต่างค่าเฉลี่ยโดยตรง',
        ],
        answer: 3,
        why: 'Mann-Whitney เป็นการทดสอบแบบอิงอันดับ (non-parametric) จึงเปรียบเทียบตำแหน่ง/การเลื่อนของการกระจายผ่านอันดับ ไม่ใช่ผลต่างค่าเฉลี่ยโดยตรง',
      },
      {
        id: 'h7-2-q4',
        question: 'ใน boxplot รั้วบนคำนวณจาก Q3 + 1.5×IQR เมื่อ Q3 = 27.5 และ IQR = 3.4 รั้วบนมีค่าเท่าใด?',
        choices: [
          '30.9',
          '32.6',
          '29.0',
          '37.7',
        ],
        answer: 1,
        why: 'รั้วบน = 27.5 + 1.5 × 3.4 = 27.5 + 5.1 = 32.6 (ส่วน 30.9 เกิดจากการลืมคูณ 1.5)',
      },
      {
        id: 'h7-2-q5',
        question: 'ทำไมไม่ควรลบค่าสุดโต่งออกเงียบ ๆ?',
        choices: [
          'เพราะโปรแกรมสถิติจะคำนวณค่าเฉลี่ยไม่ได้',
          'เพราะจะทำให้ค่า p เพิ่มขึ้นเป็น 1.0 เสมอ',
          'ค่านั้นอาจบอกปัญหาจริงของกระบวนการ และการลบเงียบ ๆ ทำให้ SD/CI ดูแคบเกินจริงและตรวจย้อนไม่ได้ ต้องบันทึกเหตุผลและรายงานให้ชัด',
          'เพราะจะทำให้จำนวนกลุ่มลดลงเหลือ 1 กลุ่ม',
        ],
        answer: 2,
        why: 'ค่าสุดโต่งอาจสะท้อนปัญหาจริงของกระบวนการ การลบเงียบ ๆ บิดเบือนความแปรปรวนและช่วงความเชื่อมั่น รวมถึงขาดความโปร่งใสในการตรวจสอบย้อนหลัง',
      },
      {
        id: 'h7-2-q6',
        question: 'เมื่อเปรียบเทียบ 3 กลุ่มขึ้นไปและข้อมูลเบ้มาก ทางเลือกแบบอิงอันดับแทน One-Way ANOVA คืออะไร?',
        choices: [
          'Kruskal-Wallis',
          'Welch t-test',
          'Mann-Whitney สำหรับ 2 กลุ่ม',
          'Shapiro–Wilk',
        ],
        answer: 0,
        why: 'Kruskal-Wallis เป็นการทดสอบแบบอิงอันดับสำหรับเปรียบเทียบตั้งแต่ 3 กลุ่มขึ้นไป แทน One-Way ANOVA เมื่อข้อมูลไม่ปกติหรือเบ้มาก',
      },
    ],
    summaryKeywords: [
      'assumptions',
      'boxplot (1.5×IQR)',
      'normal Q-Q',
      'Shapiro–Wilk',
      'outlier',
      'Mann-Whitney',
      'Kruskal-Wallis',
      'log transform',
    ],
  },
];

export const H7_LESSON_MAP = new Map<string, H7LessonContent>(
  H7_LESSONS.map((l) => [l.id, l]),
);
