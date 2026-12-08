/** แคตตาล็อกหลักสูตร Hypothesis Testing (H1–H6, 19 บท) — ที่เดียวที่หน้าเว็บอ่านโครงสร้าง */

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
}

export const MODULES: Module[] = [
  {
    id: 'h1',
    slug: 'h1',
    code: 'H1',
    title: 'Variation & Cost — ความผันผวนและต้นทุนคุณภาพ',
    goal: 'แยก common cause กับ special cause ด้วย run chart และประเมินต้นทุนความผันผวน (COPQ) ได้',
    minutes: 60,
    lessons: [
      {
        id: 'h1-1',
        number: '1.1',
        title: 'Voice of Process vs Voice of Opinion',
        minutes: 20,
        sims: [],
        data: 'ht_dice_runs.csv',
        quizCount: 5,
      },
      {
        id: 'h1-2',
        number: '1.2',
        title: 'Common vs Special cause',
        minutes: 20,
        sims: ['S01'],
        data: 'ht_dice_runs.csv',
        quizCount: 5,
      },
      {
        id: 'h1-3',
        number: '1.3',
        title: 'Cost of Poor Quality (COPQ)',
        minutes: 20,
        sims: ['S02'],
        data: 'ht_copq.csv',
        quizCount: 5,
      },
    ],
  },
  {
    id: 'h2',
    slug: 'h2',
    code: 'H2',
    title: 'Probability — ความน่าจะเป็นและการแจกแจง',
    goal: 'อธิบายความน่าจะเป็นและการแจกแจงที่ใช้ในโรงงาน (Normal, Binomial, Poisson) และหลักการสุ่มตัวอย่าง',
    minutes: 80,
    lessons: [
      {
        id: 'h2-1',
        number: '2.1',
        title: 'Probability พื้นฐาน',
        minutes: 20,
        sims: ['S03'],
        data: null,
        quizCount: 5,
      },
      {
        id: 'h2-2',
        number: '2.2',
        title: 'Normal / Binomial / Poisson',
        minutes: 20,
        sims: ['S04'],
        data: 'ht_defect_counts.csv',
        quizCount: 6,
      },
      {
        id: 'h2-3',
        number: '2.3',
        title: 'Red Bead (sampling)',
        minutes: 20,
        sims: ['S05'],
        data: null,
        quizCount: 5,
      },
      {
        id: 'h2-4',
        number: '2.4',
        title: 'Law of Large Numbers',
        minutes: 20,
        sims: ['S06'],
        data: null,
        quizCount: 5,
      },
    ],
  },
  {
    id: 'h3',
    slug: 'h3',
    code: 'H3',
    title: 'Hypothesis & p-value — สมมติฐานและการตีความ',
    goal: 'ตั้ง H0/H1 อ่าน p-value อย่างถูกต้อง และแยกนัยสำคัญทางสถิติกับทางธุรกิจ รวมถึงเข้าใจ Power',
    minutes: 75,
    lessons: [
      {
        id: 'h3-1',
        number: '3.1',
        title: 'H0/H1 และ Type I–II',
        minutes: 25,
        sims: ['S07'],
        data: null,
        quizCount: 6,
      },
      {
        id: 'h3-2',
        number: '3.2',
        title: 'p-value ที่ถูกและที่ถูกพูดผิด',
        minutes: 25,
        sims: ['S08'],
        data: null,
        quizCount: 8,
      },
      {
        id: 'h3-3',
        number: '3.3',
        title: 'Statistical vs Practical + Power',
        minutes: 25,
        sims: ['S09'],
        data: 'ht_fill_volume.csv',
        quizCount: 6,
      },
    ],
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
];

export const ALL_LESSONS: Lesson[] = MODULES.flatMap((m) => m.lessons);
export const TOTAL_LESSONS = ALL_LESSONS.length;
export const TOTAL_MINUTES = MODULES.reduce((sum, m) => sum + m.minutes, 0);
export const TOTAL_SIMS = 16; // ตาม design/02_module_blueprints.md (ออกแบบ 16 ตัว, เฟสแรกสร้าง 9 ตัวหลัก S01–S09)
/** เวลาแบบฝึกหัดเสริมที่ไม่นับในเวลาแต่ละบท (ปรับให้รวมเป็น 630 นาที = 10.5 ชม.) */
export const PRACTICE_MINUTES = 190;
/** เวลาเรียนรวมทั้งหลักสูตร ≈ 10.5 ชม. */
export const TOTAL_HOURS = Math.round(((TOTAL_MINUTES + PRACTICE_MINUTES) / 60) * 10) / 10;
/** เวลาเฉพาะบทเรียน (ไม่รวมแบบฝึกหัด) ≈ 7.3 ชม. */
export const LESSON_HOURS = Math.round((TOTAL_MINUTES / 60) * 10) / 10;
export const QUIZ_TOTAL = ALL_LESSONS.reduce((sum, l) => sum + l.quizCount, 0);

export const OUTCOMES = [
  {
    code: 'L1',
    text: 'แยก common cause กับ special cause และประเมินต้นทุนความผันผวนได้',
    where: 'H1 quiz + run chart sim + COPQ calculator',
  },
  {
    code: 'L2',
    text: 'อธิบายความน่าจะเป็นและการแจกแจงที่ใช้ในโรงงาน (normal/binomial/Poisson)',
    where: 'H2 quiz + distribution explorer',
  },
  {
    code: 'L3',
    text: 'อ่าน p-value อย่างถูกต้อง และแยกนัยสำคัญทางสถิติกับทางธุรกิจ',
    where: 'H3 quiz ชุด "ตีความผิด 8 แบบ"',
  },
  {
    code: 'L4',
    text: 'เลือกและตีความ 2-sample t / paired t ได้ถูก รวมถึงอ่าน CI',
    where: 'H4–H5 แบบฝึกหัด + interpretation quiz',
  },
  {
    code: 'L5',
    text: 'เปรียบเทียบหลายกลุ่มด้วย ANOVA, CRD, RCBD และเลือกวิธีถูก',
    where: 'H6 ANOVA sims + method selector',
  },
] as const;

export function moduleById(id: string): Module | undefined {
  return MODULES.find((m) => m.id === id);
}
