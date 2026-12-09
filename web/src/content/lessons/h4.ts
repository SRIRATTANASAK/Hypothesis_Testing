import { MACHINE_AB_DATA } from '../../lib/data';
import { mean, pooledT, sdSample, twoSidedP, welchT } from '../../lib/stats';

export interface LessonContent {
  id: 'h4-1' | 'h4-2' | 'h4-3';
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
    id: '' | 'S10' | 'S11';
    note: string;
  };
  exercise: {
    guided: string;
    independent: string;
  };
  quiz: readonly unknown[];
  summary: {
    bullets: string[];
    keywords: string[];
  };
}

const a = MACHINE_AB_DATA.a;
const b = MACHINE_AB_DATA.b;
const meanA = mean(a);
const sdA = sdSample(a);
const meanB = mean(b);
const sdB = sdSample(b);
const welch = welchT(a, b);
const pooled = pooledT(a, b);
const welchRoundedDf = Math.floor(welch.df);
const welchRoundedP = twoSidedP(welch.t, welchRoundedDf);

export const H4_COMPUTED = {
  nA: a.length,
  nB: b.length,
  meanA,
  sdA,
  meanB,
  sdB,
  welch,
  pooled,
  welchRoundedDf,
  welchRoundedP,
} as const;

const f4 = (x: number) => x.toFixed(4);
const f6 = (x: number) => x.toFixed(6);

export const H4_LESSONS: Record<'h4-1' | 'h4-2' | 'h4-3', LessonContent> = {
  'h4-1': {
    id: 'h4-1',
    code: '4.1',
    title: 'แนวคิด ข้อสมมติ และช่วงความเชื่อมั่นของ 2-Sample t',
    hook:
      'เครื่องจักร A กับเครื่องจักร B ผลิตชิ้นงานความยาวต่างกันจริง หรือเป็นแค่ความผันผวนตามธรรมชาติของการสุ่มตัวอย่าง?',
    objectives: [
      'อธิบายได้ว่าเมื่อไรต้องใช้ 2-Sample t-test และตั้งสมมติฐาน H0, Ha ของผลต่างค่าเฉลี่ยได้',
      'ระบุข้อสมมติของวิธี Welch และวิธี Pooled ได้ถูกต้อง รวมถึงข้อจำกัดเมื่อตัวอย่างมีขนาดเล็ก (n=6 และ n=7)',
      'ตีความช่วงความเชื่อมั่น 95% (CI95) ของผลต่าง A − B ในหน่วย mm ได้อย่างถูกต้อง',
    ],
    concept: {
      paragraphs: [
        'เมื่อเราต้องการเปรียบเทียบค่าเฉลี่ยของประชากร 2 กลุ่มที่เป็นอิสระต่อกัน (Independent samples) โดยไม่ทราบค่าเบี่ยงเบนมาตรฐานของประชากร (σ) เราจะใช้การทดสอบ 2-Sample t-test เพื่อดูว่าผลต่างของค่าเฉลี่ยตัวอย่าง (x̄A − x̄B) มีนัยสำคัญทางสถิติหรือไม่',
        'ข้อสมมติที่ใช้ร่วมกันทั้งวิธี Welch และวิธี Pooled คือ (1) ข้อมูลทั้งสองกลุ่มเป็นอิสระต่อกัน (Independence) และ (2) ข้อมูลแต่ละกลุ่มมีการแจกแจงใกล้เคียงปกติ (Approximate normality) ซึ่งตำราระบุว่าทนต่อการเบี่ยงเบนปานกลางได้ ส่วนข้อสมมติ "ความแปรปรวนเท่ากัน" (Equal variance) ใช้เฉพาะวิธี Pooled เท่านั้น',
        `สำหรับข้อมูลตัวอย่างขนาดเล็ก (nA=${H4_COMPUTED.nA} และ nB=${H4_COMPUTED.nB}) เราไม่สามารถตรวจความเป็นปกติได้อย่างจริงจัง จึงควรใช้ dot plot ดูแนวโน้มและค่าผิดปกติแทน และในทางปฏิบัติสมัยใหม่นิยมใช้ Welch เป็นค่าเริ่มต้น (Practice advice ไม่ใช่ลำดับในตำรา)`,
      ],
      formulas: [
        'H0: μA − μB = 0   vs   Ha: μA − μB ≠ 0',
        'CI95 = (x̄A − x̄B) ± t_crit · SE',
      ],
    },
    example: {
      title: 'ตัวอย่างโรงงาน: เปรียบเทียบความยาวชิ้นงานเครื่อง A กับเครื่อง B (หน่วย mm)',
      steps: [
        `เก็บข้อมูลเครื่อง A จำนวน ${H4_COMPUTED.nA} ชิ้น ได้ค่าเฉลี่ย ${f4(meanA)} mm (SD = ${f4(sdA)} mm) และเครื่อง B จำนวน ${H4_COMPUTED.nB} ชิ้น ได้ค่าเฉลี่ย ${f4(meanB)} mm (SD = ${f4(sdB)} mm)`,
        `คำนวณผลต่าง A − B ได้ ${f4(welch.diff)} mm เครื่องหมายลบแสดงว่าค่าเฉลี่ยของเครื่อง A ต่ำกว่าเครื่อง B อยู่ ${f4(Math.abs(welch.diff))} mm`,
        `ช่วงความเชื่อมั่น 95% แบบ Welch คือ [${f4(welch.ci[0])}, ${f4(welch.ci[1])}] mm ซึ่งไม่คร่อม 0 จึงมีหลักฐานว่าค่าเฉลี่ยทั้งสองเครื่องต่างกัน`,
      ],
    },
    sim: {
      id: '',
      note: 'บทนี้ไม่มีตัวจำลองโต้ตอบ — เน้นปูพื้นฐานข้อสมมติและการอ่านช่วงความเชื่อมั่นก่อนเข้าสู่ซิม S10 ในบท 4.2',
    },
    exercise: {
      guided:
        'ลองดูช่วงความเชื่อมั่น Welch CI95 ของตัวอย่างข้างต้น: หากค่า 0 ไม่อยู่ในช่วง [lo, hi] เราควรปฏิเสธ H0 หรือไม่? (คำตอบ: ปฏิเสธ H0 เพราะช่วงความเชื่อมั่น 95% ไม่รวมค่า 0)',
      independent:
        'หากทีมวิศวกรสุ่มชิ้นงานจากสายการผลิต C (n=6) และ D (n=7) แล้วได้ dot plot ที่ไม่มีค่าผิดปกติรุนแรง แต่ SD ของทั้งสองกลุ่มต่างกันมาก ควรเลือกวิธี Welch หรือ Pooled? อธิบายเหตุผลโดยอ้างอิงข้อสมมติ',
    },
    quiz: [],
    summary: {
      bullets: [
        '2-Sample t-test ใช้เทียบค่าเฉลี่ยของ 2 กลุ่มอิสระในหน่วยวัดต่อเนื่อง (เช่น mm)',
        'ข้อสมมติหลักคือความเป็นอิสระและความใกล้เคียงปกติ (n=6, 7 ตรวจ normality จริงไม่ได้ ต้องดู dot plot) ส่วนความแปรปรวนเท่ากันใช้เฉพาะ Pooled',
        `ผลต่าง A − B = ${f4(welch.diff)} mm (เครื่อง A ต่ำกว่า B) และ Welch CI95 = [${f4(welch.ci[0])}, ${f4(welch.ci[1])}] mm`,
      ],
      keywords: ['2-Sample t-test', 'Independence', 'Approximate normality', 'Equal variance', 'CI95'],
    },
  },

  'h4-2': {
    id: 'h4-2',
    code: '4.2',
    title: 'Virtual Production Line: เครื่อง A vs เครื่อง B (S10)',
    hook:
      'เมื่อได้ค่า t ติดลบชัดเจนและค่า p น้อยมากแล้ว เราควรสั่งปรับเครื่องจักรทันทีเลยหรือไม่?',
    objectives: [
      'คำนวณและอ่านค่า t, df, p-value และ CI95 จากชุดข้อมูลเครื่อง A และ B ด้วยวิธี Welch ได้',
      'แยกแยะความแตกต่างระหว่าง "มีนัยสำคัญทางสถิติ" กับ "สำคัญในทางปฏิบัติ" โดยเทียบกับสเปกกระบวนการ (Process spec)',
      'ทดลองปรับค่าเฉลี่ย, SD และขนาดตัวอย่างผ่านซิม S10 เพื่อเห็นผลต่อค่า p และช่วงความเชื่อมั่น',
    ],
    concept: {
      paragraphs: [
        'ในการทดสอบสมมติฐานด้วยข้อมูลจริงจากสายการผลิต เราคำนวณค่าสถิติ t จากอัตราส่วนระหว่างผลต่างของค่าเฉลี่ยกับความคลาดเคลื่อนมาตรฐาน (SE) ยิ่งผลต่างของค่าเฉลี่ยมากหรือ SE น้อย ค่า |t| จะยิ่งสูงและค่า p-value จะยิ่งลดลง',
        `อย่างไรก็ตาม "มีนัยสำคัญทางสถิติไม่ได้แปลว่าสำคัญในทางปฏิบัติ" (Significant is not the same as important) แม้ค่า p-value จะต่ำมากจนปฏิเสธ H0 ได้ แต่การตัดสินใจปรับเครื่องจักรต้องนำขนาดผลต่าง (เช่น ${f4(welch.diff)} mm) ไปเทียบกับขีดจำกัดสเปกของกระบวนการ (Process spec) และต้นทุนการปรับตั้งเสมอ ก่อนสรุปผล ต้องยืนยันว่าระบบวัด (Gauge) มีความสามารถพอ และวัดทั้งสองกลุ่มด้วยวิธีเดียวกัน — ความเพี้ยนของเครื่องวัดจะทำให้มองข้ามความต่าง ไม่ได้สร้างความต่างปลอม`,
        'หมายเหตุ: บทนี้มุ่งเน้นการแปลผลค่า t และ CI เทียบกับสเปกกระบวนการ ส่วนเกณฑ์การตัดสินใจกรณีค่าอยู่ที่ขอบจะกล่าวถึงในบท H6.4',
      ],
      formulas: [
        't = (x̄A − x̄B) / SE_Welch',
        'SE_Welch = √(sA²/nA + sB²/nB)',
      ],
    },
    example: {
      title: 'เดินทีละขั้น: ข้อมูลสายการผลิตเครื่อง A vs B',
      steps: [
        `จากข้อมูลจริง A (n=${H4_COMPUTED.nA}, mean=${f4(meanA)} mm, SD=${f4(sdA)} mm) และ B (n=${H4_COMPUTED.nB}, mean=${f4(meanB)} mm, SD=${f4(sdB)} mm)`,
        `คำนวณด้วยวิธี Welch ได้ t = ${f4(welch.t)}, df = ${f4(welch.df)}, p = ${f6(welch.p)}`,
        `ผลต่าง A − B = ${f4(welch.diff)} mm (ติดลบ แปลว่า A สั้นกว่า B) และ CI95 = [${f4(welch.ci[0])}, ${f4(welch.ci[1])}] mm — ต้องเทียบขนาด ${f4(Math.abs(welch.diff))} mm นี้กับ Process spec ก่อนตัดสินใจปรับเครื่อง`,
      ],
    },
    sim: {
      id: 'S10',
      note: 'ซิม S10 (SimTwoSampleLine) จะเปิดใช้งานในรอบที่ 3 เพื่อปรับสไลเดอร์ mean, SD และ n แบบเรียลไทม์',
    },
    exercise: {
      guided:
        `หากผลต่าง A − B เท่ากับ ${f4(welch.diff)} mm และ p = ${f6(welch.p)} แต่ Process spec ยอมรับความคลาดเคลื่อนได้ ±2.0 mm ฝ่ายผลิตควรหยุดไลน์เพื่อปรับเครื่องทันทีหรือไม่? (แนวคำตอบ: มีหลักฐานทางสถิติว่าต่างจริง แต่ขนาดผลต่างยังเล็กกว่า Process spec มาก ควรประเมินความคุ้มค่าก่อน)`,
      independent:
        'อธิบายเหตุผลว่าทำไมการเพิ่มขนาดตัวอย่าง n จาก 6 เป็น 100 จึงทำให้ p-value ลดลงได้ แม้ผลต่างค่าเฉลี่ย (diff) จะเท่าเดิม',
    },
    quiz: [],
    summary: {
      bullets: [
        `ชุดข้อมูลเครื่อง A vs B ให้ Welch t = ${f4(welch.t)}, df = ${f4(welch.df)}, p = ${f6(welch.p)}`,
        'มีนัยสำคัญทางสถิติไม่ได้แปลว่าสำคัญในทางปฏิบัติ ต้องเทียบขนาดผลต่าง (mm) กับ Process spec เสมอ',
        `เครื่องหมายของผลต่าง (A − B = ${f4(welch.diff)} mm) บอกทิศทางว่ากลุ่มใดมีค่าเฉลี่ยสูงกว่าหรือต่ำกว่า`,
      ],
      keywords: ['Welch t-test', 'p-value', 'Statistical vs Practical', 'Process spec', 'S10'],
    },
  },

  'h4-3': {
    id: 'h4-3',
    code: '4.3',
    title: 'Welch vs Pooled & ความต่างของ df (S11)',
    hook:
      'ทำไมค่า df ในซอฟต์แวร์ถึงเป็นทศนิยม 10.9935 แต่ในตำราเรียนกลับปัดลงเป็นจำนวนเต็ม 10?',
    objectives: [
      'เปรียบเทียบผลลัพธ์ของวิธี Welch และ Pooled บนชุดข้อมูลเครื่อง A vs B ทั้งค่า t, df, p และ CI95',
      'อธิบายความแตกต่างระหว่างการปัด df ลงเป็นจำนวนเต็มตามตำรา (df=10) กับค่าทศนิยมของซอฟต์แวร์ (df=10.9935)',
      'เข้าใจว่าเมื่อกลุ่มตัวอย่างเล็กมี SD ใหญ่ การใช้วิธี Pooled อาจทำให้มั่นใจเกินจริงจนสรุปผลกลับด้านได้',
    ],
    concept: {
      paragraphs: [
        'ในตำราเรียนมาตรฐาน (เช่น Montgomery / AS) มักสอนวิธี Pooled t-test (สมมติความแปรปรวนเท่ากัน, df = nA + nB − 2) เป็นกรณีแรก ก่อนแนะนำวิธี Welch (ไม่สมมติความแปรปรวนเท่ากัน) การเลือกใช้ Welch เป็นค่าเริ่มต้นจึงเป็นแนวปฏิบัติสมัยใหม่ (Practice advice) ไม่ใช่ลำดับในตำรา',
        `นอกจากนี้ ตำราเรียนแนะนำให้ปัดค่า df ของ Welch ลงเป็นจำนวนเต็มเพื่อให้เปิดตาราง t ได้ (เช่น ${f4(welch.df)} ปัดลงเป็น ${welchRoundedDf} ทำให้ p เปลี่ยนจาก ${f6(welch.p)} เป็น ${f6(welchRoundedP)}) ขณะที่ซอฟต์แวร์สถิติคงค่าทศนิยมไว้`,
        'สำหรับชุดข้อมูลเครื่อง A vs B ทั้งสองวิธีให้ผลใกล้เคียงกันมาก แต่ในสถานการณ์ที่กลุ่มตัวอย่างเล็กกว่ามี SD ใหญ่กว่ามาก วิธี Pooled จะประเมินความคลาดเคลื่อนต่ำเกินไปจนอาจทำให้สรุปผลกลับด้านได้',
      ],
      formulas: [
        'df_Pooled = nA + nB − 2',
        'df_Welch = (sA²/nA + sB²/nB)² / [ (sA²/nA)²/(nA−1) + (sB²/nB)²/(nB−1) ]',
      ],
    },
    example: {
      title: 'เทียบ Welch vs Pooled บนข้อมูลเครื่อง A vs B (หน่วย mm)',
      steps: [
        `วิธี Welch: t = ${f4(welch.t)}, df = ${f4(welch.df)}, p = ${f6(welch.p)}, CI95 = [${f4(welch.ci[0])}, ${f4(welch.ci[1])}] mm`,
        `วิธี Pooled: t = ${f4(pooled.t)}, df = ${pooled.df}, p = ${f6(pooled.p)}, CI95 = [${f4(pooled.ci[0])}, ${f4(pooled.ci[1])}] mm`,
        `หากคำนวณมือตามตำราโดยปัด df ของ Welch ลงเป็น ${welchRoundedDf} จะได้ p = ${f6(welchRoundedP)} ซึ่งต่างจากซอฟต์แวร์เล็กน้อยแต่ได้ข้อสรุปเดียวกัน`,
      ],
    },
    sim: {
      id: 'S11',
      note: 'ซิม S11 (SimWelchToggle) จะเปิดใช้งานในรอบที่ 3 เพื่อสลับระหว่าง Welch/Pooled และทดลอง preset "สลับผล"',
    },
    exercise: {
      guided:
        `จากตัวอย่างข้างต้น ค่า df ของ Welch (${f4(welch.df)}) กับ Pooled (${pooled.df}) ต่างกันเพราะเหตุใด? (แนวคำตอบ: Pooled ใช้ nA + nB − 2 โดยตรง ส่วน Welch ปรับลด df ตามความต่างของความแปรปรวนและขนาดตัวอย่าง)`,
      independent:
        'หากกลุ่ม A มี n=5, SD=0.45 mm และกลุ่ม B มี n=20, SD=0.10 mm เหตุใดการใช้ Pooled จึงเสี่ยงต่อการสรุปว่าต่างกันทั้งที่ Welch ยังไม่พบหลักฐานเพียงพอ?',
    },
    quiz: [],
    summary: {
      bullets: [
        `Welch (df=${f4(welch.df)}) และ Pooled (df=${pooled.df}) ให้ผลใกล้เคียงกันบนข้อมูลเครื่อง A vs B`,
        `ตำราปัด Welch df ลงเป็นจำนวนเต็ม (${welchRoundedDf} → p=${f6(welchRoundedP)}) ส่วนซอฟต์แวร์คงทศนิยม`,
        'การใช้ Welch เป็นค่าเริ่มต้นเป็นแนวปฏิบัติสมัยใหม่ เพื่อป้องกันความผิดพลาดเมื่อ n ไม่เท่ากันและ SD ต่างกัน',
      ],
      keywords: ['Welch', 'Pooled', 'Degrees of freedom', 'Rounding', 'S11'],
    },
  },
};
