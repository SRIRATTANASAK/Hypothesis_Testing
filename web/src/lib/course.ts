/** แคตตาล็อกหลักสูตร Hypothesis Testing (H1–H7) — ที่เดียวที่หน้าเว็บอ่านโครงสร้าง */

export interface Lesson {
  id: string;
  number: string;
  title: string;
  minutes: number;
  /** ตัวจำลองที่ใช้ในบท (id ใน design/03_interaction_specs.md) */
  sims: string[];
  data: string | null;
  quizCount: number;
}

export interface Module {
  id: string;
  slug: string;
  code: string;
  title: string;
  goal: string;
  minutes: number;
  lessons: Lesson[];
  recap?: {
    minutes: number;
    bullets: string[];
    spcRefs: { label: string; url: string }[];
  };
}

export const MODULES: Module[] = [
  {
    id: 'h1',
    slug: 'h1',
    code: 'H1',
    title: 'Variation & Cost — ความผันผวนและต้นทุนคุณภาพ',
    goal: 'แยก common cause กับ special cause ด้วย run chart และประเมินต้นทุนความผันผวน (COPQ) ได้',
    minutes: 10,
    lessons: [],
    recap: {
      minutes: 10,
      bullets: [
        'variation แบ่งเป็น common cause และ special cause',
        'การปรับเครื่องตามความผันผวนแบบ common cause ทีละค่า (tampering) ทำให้ผลแย่ลง ส่วนการแก้ที่ต้นเหตุเชิงระบบเป็นสิ่งที่ควรทำ',
        'COPQ คือต้นทุนที่เกิดจากความผันผวน',
        'แยกสองชนิดนี้ได้ก่อนจึงจะเลือกเครื่องมือทางสถิติถูก',
      ],
      spcRefs: [
        {
          label: 'Common vs Special cause (SPC M2L1-S02)',
          url: 'https://srirattanasak.github.io/SPC_Training/module-02/M2L1-S02/',
        },
        {
          label: 'Cost of Poor Quality — COPQ (SPC M1L1-S03)',
          url: 'https://srirattanasak.github.io/SPC_Training/module-01/M1L1-S03/',
        },
      ],
    },
  },
  {
    id: 'h2',
    slug: 'h2',
    code: 'H2',
    title: 'Probability — ความน่าจะเป็นและการแจกแจง',
    goal: 'อธิบายความน่าจะเป็นและการแจกแจงที่ใช้ในโรงงาน (Normal, Binomial, Poisson) และหลักการสุ่มตัวอย่าง',
    minutes: 10,
    lessons: [],
    recap: {
      minutes: 10,
      bullets: [
        'ความน่าจะเป็นพื้นฐานและ First Pass Yield',
        'population กับ sample และเหตุผลที่ต้องสุ่มตัวอย่าง',
        'Normal / Binomial / Poisson เลือกตามชนิดข้อมูล',
        'CLT ทำให้การกระจายของค่าเฉลี่ยตัวอย่างใกล้ปกติ เมื่อขนาดตัวอย่างมากพอ',
      ],
      spcRefs: [
        {
          label: 'Probability พื้นฐาน & sampling (SPC M2L2-S01)',
          url: 'https://srirattanasak.github.io/SPC_Training/module-02/M2L2-S01/',
        },
        {
          label: 'Population vs Sample (SPC M2L2-S04)',
          url: 'https://srirattanasak.github.io/SPC_Training/module-02/M2L2-S04/',
        },
        {
          label: 'Normal distribution (SPC M2L3-S02)',
          url: 'https://srirattanasak.github.io/SPC_Training/module-02/M2L3-S02/',
        },
        {
          label: 'Binomial (SPC M2L3-S05)',
          url: 'https://srirattanasak.github.io/SPC_Training/module-02/M2L3-S05/',
        },
        {
          label: 'Poisson (SPC M2L3-S06)',
          url: 'https://srirattanasak.github.io/SPC_Training/module-02/M2L3-S06/',
        },
        {
          label: 'Central Limit Theorem (SPC M2L4-S02)',
          url: 'https://srirattanasak.github.io/SPC_Training/module-02/M2L4-S02/',
        },
      ],
    },
  },
  {
    id: 'h3',
    slug: 'h3',
    code: 'H3',
    title: 'Hypothesis & p-value — สมมติฐานและการตีความ',
    goal: 'ตั้ง H0/H1 อ่าน p-value อย่างถูกต้อง และแยกนัยสำคัญทางสถิติกับทางธุรกิจ รวมถึงเข้าใจ Power',
    minutes: 10,
    lessons: [],
    recap: {
      minutes: 10,
      bullets: [
        'H0 และ H1 คืออะไร',
        'Type I error (α) กับ Type II error (β)',
        'p-value บอกอะไร และไม่ได้บอกขนาดของผล',
        'นัยสำคัญทางสถิติไม่เท่ากับนัยสำคัญทางธุรกิจ · power คือโอกาสจับผลต่างได้จริงเมื่อมีอยู่',
        'ทิศทางของ Ha กำหนดวิธีนับ p-value: ทางเดียว (ซ้ายหรือขวา) หรือสองทาง — ต้องเลือกก่อนเก็บข้อมูล ไม่ใช่หลังเห็นผล',
      ],
      spcRefs: [
        {
          label: 'H0 / H1 (SPC M3L3-S01)',
          url: 'https://srirattanasak.github.io/SPC_Training/module-03/M3L3-S01/',
        },
        {
          label: 'Alpha — Type I error (SPC M3L3-S02)',
          url: 'https://srirattanasak.github.io/SPC_Training/module-03/M3L3-S02/',
        },
        {
          label: 'Beta & Power (SPC M3L3-S03)',
          url: 'https://srirattanasak.github.io/SPC_Training/module-03/M3L3-S03/',
        },
        {
          label: 'p-value (SPC M3L3-S04)',
          url: 'https://srirattanasak.github.io/SPC_Training/module-03/M3L3-S04/',
        },
        {
          label: 'Statistical vs Practical significance (SPC M3L3-S05)',
          url: 'https://srirattanasak.github.io/SPC_Training/module-03/M3L3-S05/',
        },
      ],
    },
  },
  {
    id: 'h4',
    slug: 'h4',
    code: 'H4',
    title: '2-Sample t — เปรียบเทียบสองกลุ่มอิสระ',
    goal: 'เลือกและตีความ 2-sample t-test (Welch vs pooled) และอ่าน Confidence Interval (CI) ได้ถูกต้อง',
    minutes: 75,
    lessons: [
      {
        id: 'h4-1',
        number: '4.1',
        title: 'แนวคิด ข้อสมมติ และ CI',
        minutes: 25,
        sims: [],
        data: 'ht_machine_ab.csv',
        quizCount: 5,
      },
      {
        id: 'h4-2',
        number: '4.2',
        title: 'Virtual Production Line (A vs B)',
        minutes: 25,
        sims: ['S10'],
        data: 'ht_machine_ab.csv',
        quizCount: 6,
      },
      {
        id: 'h4-3',
        number: '4.3',
        title: 'Welch vs pooled + อ่านผลให้เป็น',
        minutes: 25,
        sims: ['S11'],
        data: 'ht_machine_ab.csv',
        quizCount: 5,
      },
    ],
  },
  {
    id: 'h5',
    slug: 'h5',
    code: 'H5',
    title: 'Paired t — เปรียบเทียบแบบจับคู่',
    goal: 'เข้าใจเหตุผลของการจับคู่ก่อน-หลัง และผลเสียของการไม่จับคู่เมื่อข้อมูลมีความสัมพันธ์กัน',
    minutes: 50,
    lessons: [
      {
        id: 'h5-1',
        number: '5.1',
        title: 'ทำไมต้องจับคู่',
        minutes: 25,
        sims: ['S12'],
        data: 'ht_before_after.csv',
        quizCount: 5,
      },
      {
        id: 'h5-2',
        number: '5.2',
        title: 'เคสจริง 3 แบบ + โทษของการไม่จับคู่',
        minutes: 25,
        sims: ['S12'],
        data: 'ht_before_after.csv',
        quizCount: 5,
      },
    ],
  },
  {
    id: 'h6',
    slug: 'h6',
    code: 'H6',
    title: 'ANOVA · CRD · RCBD — เปรียบเทียบหลายกลุ่ม',
    goal: 'เปรียบเทียบหลายกลุ่มด้วย One-Way ANOVA, CRD, RCBD และเลือกวิธีทดสอบให้เหมาะกับปัญหาโรงงาน',
    minutes: 100,
    lessons: [
      {
        id: 'h6-1',
        number: '6.1',
        title: 'One-Way ANOVA และการแตก variance',
        minutes: 25,
        sims: ['S13'],
        data: 'ht_three_machines.csv',
        quizCount: 6,
      },
      {
        id: 'h6-2',
        number: '6.2',
        title: 'CRD และ noise ที่ซ่อนอยู่',
        minutes: 25,
        sims: ['S14'],
        data: 'ht_crd_shift.csv',
        quizCount: 5,
      },
      {
        id: 'h6-3',
        number: '6.3',
        title: 'RCBD และการลด experimental error',
        minutes: 25,
        sims: ['S15'],
        data: 'ht_rcbd.csv',
        quizCount: 5,
      },
      {
        id: 'h6-4',
        number: '6.4',
        title: 'เลือกวิธีไหนดี (decision guide)',
        minutes: 25,
        sims: ['S16'],
        data: null,
        quizCount: 6,
      },
    ],
  },
  {
    id: 'h7',
    slug: 'h7',
    code: 'H7',
    title: 'บทเสริม: วางแผนและตรวจสอบ',
    goal: 'วางแผนขนาดตัวอย่างและ power ตรวจข้อสมมติ และเปรียบเทียบรายคู่หลัง ANOVA ก่อนและหลังการทดลองจริง',
    minutes: 75,
    lessons: [
      {
        id: 'h7-1',
        number: '7.1',
        title: 'ขนาดตัวอย่างและ power',
        minutes: 25,
        sims: ['S17'],
        data: 'ht_sample_size.csv',
        quizCount: 6,
      },
      {
        id: 'h7-2',
        number: '7.2',
        title: 'ตรวจข้อสมมติและข้อมูลไม่ปกติ',
        minutes: 25,
        sims: ['S18'],
        data: 'ht_skewed.csv',
        quizCount: 6,
      },
      {
        id: 'h7-3',
        number: '7.3',
        title: 'เปรียบเทียบรายคู่หลัง ANOVA (Tukey)',
        minutes: 25,
        sims: ['S13'],
        data: 'ht_three_machines.csv',
        quizCount: 6,
      },
    ],
  },
];

export const ALL_LESSONS: Lesson[] = MODULES.flatMap((m) => m.lessons);
export const TOTAL_LESSONS = ALL_LESSONS.length;
export const TOTAL_MINUTES = MODULES.reduce((sum, m) => sum + m.minutes, 0);
export const TOTAL_SIMS = 9; // ในแคตตาล็อกเหลือ S10–S18 (S01–S09 ถูกตัดออกเพราะ H1–H3 เป็นบททบทวน)
/** เวลาแบบฝึกหัดเสริม (H1–H3 เป็นบททบทวน 30 นาที, H4–H6 225 นาที = 255 นาที) */
export const PRACTICE_MINUTES = 0;
/** เวลาเรียนรวมทั้งหลักสูตร ≈ 4.25 ชม. */
export const TOTAL_HOURS = Math.round((TOTAL_MINUTES / 60) * 100) / 100;
/** เวลาเฉพาะบทเรียน ≈ 4.25 ชม. */
export const LESSON_HOURS = Math.round((TOTAL_MINUTES / 60) * 100) / 100;
export const QUIZ_TOTAL = ALL_LESSONS.reduce((sum, l) => sum + l.quizCount, 0);

export const OUTCOMES = [
  {
    code: 'L1',
    text: 'แยก common cause กับ special cause และประเมินต้นทุนความผันผวนได้',
    textEn: 'Tell common cause from special cause, and estimate the cost of variation',
    where: 'ทบทวนที่ H1 (recap) · วัดผลจริงในหลักสูตร SPC_Training M2L1 + M1L1-S03',
    whereEn: 'Reviewed in H1 (recap) · measured in practice in SPC_Training M2L1 + M1L1-S03',
  },
  {
    code: 'L2',
    text: 'อธิบายความน่าจะเป็นและการแจกแจงที่ใช้ในโรงงาน (normal/binomial/Poisson)',
    textEn: 'Explain probability and the distributions used in a factory (normal/binomial/Poisson)',
    where: 'ทบทวนที่ H2 (recap) · วัดผลจริงในหลักสูตร SPC_Training M2L2–M2L4',
    whereEn: 'Reviewed in H2 (recap) · measured in practice in SPC_Training M2L2–M2L4',
  },
  {
    code: 'L3',
    text: 'อ่าน p-value อย่างถูกต้อง และแยกนัยสำคัญทางสถิติกับทางธุรกิจ',
    textEn: 'Read a p-value correctly, and separate statistical significance from business significance',
    where: 'ทบทวนที่ H3 (recap) · วัดผลจริงในหลักสูตร SPC_Training M3L3',
    whereEn: 'Reviewed in H3 (recap) · measured in practice in SPC_Training M3L3',
  },
  {
    code: 'L4',
    text: 'เลือกและตีความ 2-sample t / paired t ได้ถูก รวมถึงอ่าน CI',
    textEn: 'Choose and interpret 2-sample t and paired t correctly, including reading a CI',
    where: 'H4–H5 แบบฝึกหัด + interpretation quiz',
    whereEn: 'H4–H5 exercises + interpretation quiz',
  },
  {
    code: 'L5',
    text: 'เปรียบเทียบหลายกลุ่มด้วย ANOVA, CRD, RCBD และเลือกวิธีถูก',
    textEn: 'Compare several groups with ANOVA, CRD and RCBD, and choose the right method',
    where: 'H6 ANOVA sims + method selector',
    whereEn: 'H6 ANOVA sims + method selector',
  },
] as const;

export function moduleById(id: string): Module | undefined {
  return MODULES.find((m) => m.id === id);
}
