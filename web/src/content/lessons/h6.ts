import { CRD_SHIFT_DATA, RCBD_DATA, THREE_MACHINES_DATA } from '../../lib/data';
import { oneWayAnova, rcbdAnova } from '../../lib/stats';
import type { QuizQuestion } from '../../lib/quiz';

export interface H6ScreenBlock {
  key: 's1' | 's2' | 's3' | 's4' | 's5';
  title: string;
  paragraphs: string[];
  bullets?: string[];
  formulas?: string[];
  enReference: string;
}

export interface H6LessonContent {
  id: 'h6-1' | 'h6-2' | 'h6-3' | 'h6-4';
  code: string;
  title: string;
  simId: 'S13' | 'S14' | 'S15' | 'S16';
  screens: [H6ScreenBlock, H6ScreenBlock, H6ScreenBlock, H6ScreenBlock, H6ScreenBlock];
  exercise: {
    guided: string;
    independent: string;
  };
  quiz: QuizQuestion[];
  summaryKeywords: string[];
}

const anova61 = oneWayAnova([THREE_MACHINES_DATA.a, THREE_MACHINES_DATA.b, THREE_MACHINES_DATA.c]);
const crdA = CRD_SHIFT_DATA.rows.filter((r) => r.method === 'A').map((r) => r.value);
const crdB = CRD_SHIFT_DATA.rows.filter((r) => r.method === 'B').map((r) => r.value);
const anova62 = oneWayAnova([crdA, crdB]);
const anova63 = rcbdAnova(
  RCBD_DATA.rows.map((r) => ({ block: r.block, treatment: r.method, value: r.value })),
);

const f4 = (n: number) => n.toFixed(4);
const f3 = (n: number) => n.toFixed(3);
const f2 = (n: number) => n.toFixed(2);

export const H6_LESSONS: H6LessonContent[] = [
  {
    id: 'h6-1',
    code: '6.1',
    title: 'One-Way ANOVA และการแตก variance',
    simId: 'S13',
    screens: [
      {
        key: 's1',
        title: 'เริ่มบทเรียน โมดูล H6',
        paragraphs: [
          'ยินดีต้อนรับเข้าสู่โมดูล H6 เรื่อง อะโนวา ซีอาร์ดี และอาร์ซีบีดี การเปรียบเทียบมากกว่าสองกลุ่ม ในสี่บทนี้คุณจะได้เรียนวิธีทดสอบว่าสามกลุ่มขึ้นไปต่างกันจริงหรือไม่ ทำไมการออกแบบการทดลองจึงสำคัญกว่าการคำนวณ และวิธีกำจัดนอยซ์ที่ซ่อนอยู่ด้วยการแบ่งบล็อก',
        ],
        bullets: [
          'เปรียบเทียบค่าเฉลี่ยตั้งแต่ 3 กลุ่มขึ้นไปโดยคุมความเสี่ยงฟ้องผิดรวมไว้ที่ 5%',
          'แตกความผันผวนทั้งหมดออกเป็น SSB (ระหว่างกลุ่ม) และ SSW (ภายในกลุ่ม)',
          'ตีความค่า F และ p-value จากข้อมูลจริง 3 เครื่องจักร (18 ชิ้น)',
        ],
        enReference:
          'Welcome to Module H6: ANOVA, CRD and RCBD, where we compare more than two groups. Across four lessons you will learn how to test whether three or more groups really differ, why design matters more than arithmetic, and how blocking removes hidden noise.',
      },
      {
        key: 's2',
        title: 'ทำไมไม่ทดสอบ ทีเทสต์ ซ้ำ ๆ',
        paragraphs: [
          'ถ้ามีสามเครื่อง แล้วอยากรู้ว่าต่างกันไหม หลายคนจะทดสอบทีเทสต์ทีละคู่ สามคู่ แต่ละครั้งยอมให้ฟ้องผิดได้ห้าเปอร์เซ็นต์ พอทดสอบสามครั้ง ความเสี่ยงฟ้องผิดรวมจะไม่ใช่ห้าเปอร์เซ็นต์อีกต่อไป แต่สูงขึ้นได้ถึงประมาณสิบสี่เปอร์เซ็นต์ อะโนวาจึงตอบคำถามเดียวคือ อย่างน้อยหนึ่งกลุ่มต่างจากกลุ่มอื่นหรือไม่ โดยคุมความเสี่ยงไว้ที่ห้าเปอร์เซ็นต์ครั้งเดียว',
        ],
        formulas: ['FWER = 1 − (1 − α)^m = 1 − 0.95³ ≈ 0.1426 ≈ 14% (สมมติให้การทดสอบแต่ละคู่อิสระกัน)'],
        enReference:
          'With three machines, many people test every pair separately: three t-tests. Each test allows a five percent false alarm, but three tests do not keep that risk at five percent; it climbs to about fourteen percent. ANOVA answers one question, whether at least one group differs, while holding the risk at five percent once.',
      },
      {
        key: 's3',
        title: 'แนวคิด: แตกความผันผวนเป็นสองกอง',
        paragraphs: [
          'อะโนวาไม่ได้เปรียบเทียบค่าเฉลี่ยทีละคู่ แต่แตกความผันผวนทั้งหมดออกเป็นสองกอง กองแรกคือความต่างระหว่างกลุ่ม เรียกเอสเอสบี อีกกองคือความต่างภายในกลุ่ม เรียกเอสเอสดับบลิว ทั้งสองกองรวมกันเท่ากับความผันผวนทั้งหมด เอสเอสที จากนั้นสร้างค่าเอฟ ซึ่งเท่ากับเอ็มเอสบีหารเอ็มเอสดับบลิว ถ้าทุกกลุ่มมาจากประชากรเดียวกัน เอฟจะใกล้หนึ่ง ถ้ากลุ่มต่างกันจริง เอฟจะโตขึ้น',
        ],
        formulas: ['SST = SSB + SSW', 'F = MSB / MSW = (SSB / df_between) / (SSW / df_within)'],
        enReference:
          'ANOVA does not compare pairs. It splits total variation into two piles: between groups, called SSB, and within groups, called SSW. The two add up to the total, SST. The F statistic is MSB divided by MSW. If all groups come from the same population F sits near one; if groups really differ, F grows.',
      },
      {
        key: 's4',
        title: 'ตัวอย่างจริง: สามเครื่อง 18 ชิ้น',
        paragraphs: [
          `ข้อมูลจริงของเรา เครื่องเอ เฉลี่ย ${f3(anova61.groupMeans[0])} มิลลิเมตร เครื่องบี เฉลี่ย ${f3(anova61.groupMeans[1])} มิลลิเมตร และเครื่องซี เฉลี่ย ${f3(anova61.groupMeans[2])} มิลลิเมตร เอสเอสบีเท่ากับ ${f4(anova61.ssb)} เอสเอสดับบลิวเท่ากับ ${f4(anova61.ssw)} รวมเป็นเอสเอสที ${f4(anova61.sst)} ค่าเอ็มเอสบีเท่ากับ ${f4(anova61.msb)} เอ็มเอสดับบลิวเท่ากับ ${f4(anova61.msw)} ค่าเอฟเท่ากับ ${f2(anova61.f)} ดีเอฟ (${anova61.dfBetween}, ${anova61.dfWithin}) ส่วนเบี่ยงเบนมาตรฐานรวมเท่ากับ ${f3(anova61.pooledSd)} มิลลิเมตร และพีแวลูน้อยกว่า 0.001 แปลว่าอย่างน้อยหนึ่งเครื่องต่างจากเครื่องอื่นอย่างชัดเจน`,
        ],
        enReference:
          'In our data machine A averages 12.183 mm, machine B 12.700 mm and machine C 12.403 mm. SSB is 0.8067, SSW is 0.1659, and SST is 0.9726. F equals 36.48 with a p-value below 0.001, so at least one machine clearly differs.',
      },
      {
        key: 's5',
        title: 'สรุปบทที่ 6.1 และแบบฝึกหัด',
        paragraphs: [
          'จับใจความสามข้อ หนึ่ง อะโนวาตอบว่ามีกลุ่มใดกลุ่มหนึ่งต่างไหม ไม่ได้บอกว่าคู่ไหนต่าง สอง มีนัยสำคัญแล้วต้องไปดูต่อด้วยว่าคู่ไหนต่าง ด้วยการทดสอบหลังการวิเคราะห์หรือดูช่วงความเชื่อมั่น สาม เอฟโตเพราะความต่างระหว่างกลุ่มมาก หรือเพราะนอยซ์ภายในกลุ่มน้อย จากนั้นลงมือกับตัวจำลองเอสสิบสาม ตัวแยกความผันผวน แล้วลองเลื่อนค่าเฉลี่ยของแต่ละเครื่องดูว่าเอฟเปลี่ยนอย่างไร',
        ],
        enReference:
          'Three take-aways. First, ANOVA says whether some group differs, not which pair. Second, once it is significant you still need a follow-up test or confidence intervals to find the pair. Third, F grows when between-group differences are large or within-group noise is small. Then open simulator S13 and move the machine means to watch F change.',
      },
    ],
    exercise: {
      guided: `จากข้อมูล 3 เครื่องจักร (SSB = ${f4(anova61.ssb)}, SSW = ${f4(anova61.ssw)}) ให้ตรวจว่า SSB + SSW = SST (${f4(anova61.sst)}) และอธิบายว่าทำไมค่า F = ${f2(anova61.f)} จึงใหญ่กว่า 1 มาก`,
      independent: 'ในตัวจำลอง S13 ลองเลื่อนเครื่อง A ขึ้น 0.20 มม. และเครื่อง B ลง 0.30 มม. (เลื่อนเครื่องเดียวไม่พอ เพราะค่า p สูงสุดที่ทำได้คือ 0.0089) แล้วดูว่าค่า p พุ่งขึ้นเป็นประมาณ 0.94 และสัดส่วน SSB ต่อ SST ลดลงอย่างไร',
    },
    quiz: [
      {
        id: 'h6-1-q1',
        question: 'เหตุใดเราจึงไม่ใช้ 2-Sample t-test ทดสอบซ้ำทีละคู่เมื่อมี 3 เครื่องจักร?',
        choices: ['เพราะ t-test คำนวณช้ากว่า', 'เพราะความเสี่ยงฟ้องผิดรวม (FWER) บวมจาก 5% เป็นประมาณ 14% (สูงสุดเมื่อการทดสอบแต่ละคู่อิสระกัน)', 'เพราะ t-test ใช้ได้เฉพาะข้อมูลนับ', 'เพราะไม่สามารถหาค่าเฉลี่ยได้'],
        correctIndex: 1,
        explanation: 'ทำ 3 คู่ที่ α = 0.05 ต่อคู่ ค่า 1 − 0.95³ ≈ 14.3% คือกรณีทดสอบทั้งสามอิสระกัน ในทางปฏิบัติคู่ที่ใช้ข้อมูลชุดเดียวกันไม่อิสระ จึงกล่าวว่า "สูงสุดประมาณ 14%"',
      },
      {
        id: 'h6-1-q2',
        question: 'สมการการแตกความผันผวนของ One-Way ANOVA ข้อใดถูกต้อง?',
        choices: ['SST = SSB × SSW', 'SST = SSB − SSW', 'SST = SSB + SSW', 'F = SSB / SSW'],
        correctIndex: 2,
        explanation: 'ความผันผวนรวม (SST) เท่ากับผลบวกของความต่างระหว่างกลุ่ม (SSB) กับความต่างภายในกลุ่ม (SSW)',
      },
      {
        id: 'h6-1-q3',
        question: 'ข้อมูล 3 เครื่องจักร เครื่องละ 6 ชิ้น (รวม 18 ชิ้น) มีค่า df ระหว่างกลุ่มและภายในกลุ่มเท่าใด?',
        choices: ['df = (3, 18)', 'df = (2, 15)', 'df = (2, 17)', 'df = (3, 15)'],
        correctIndex: 1,
        explanation: 'df_between = k − 1 = 3 − 1 = 2 และ df_within = N − k = 18 − 3 = 15',
      },
      {
        id: 'h6-1-q4',
        question: 'หากทุกกลุ่มมาจากประชากรเดียวกัน (H0 เป็นจริง) ค่า F ควรอยู่ใกล้ค่าใด?',
        choices: ['ใกล้ 0 เสมอ', 'ใกล้ 1', 'ใกล้ 10', 'ติดลบ'],
        correctIndex: 1,
        explanation: 'เมื่อ H0 เป็นจริง MSB และ MSW ต่างประมาณค่า σ² เดียวกัน อัตราส่วน F = MSB / MSW จึงอยู่ใกล้ 1',
      },
      {
        id: 'h6-1-q5',
        question: 'เมื่อ One-Way ANOVA ได้ p < 0.001 ข้อสรุปที่ถูกต้องที่สุดคือข้อใด?',
        choices: ['ทุกคู่ต่างกันทั้งหมด', 'อย่างน้อยหนึ่งกลุ่มมีค่าเฉลี่ยต่างจากกลุ่มอื่น ต้องตรวจต่อว่าคู่ไหนต่าง', 'เครื่อง B ดีที่สุดแน่นอนโดยไม่ต้องดูสเปก', 'ข้อมูลแจกแจงปกติแน่นอน'],
        correctIndex: 1,
        explanation: 'ANOVA เป็น omnibus test บอกว่ามีอย่างน้อย 1 กลุ่มต่าง ต้องดู post-hoc หรือ CI ต่อเพื่อระบุคู่',
      },
      {
        id: 'h6-1-q6',
        question: 'จากข้อมูล 3 เครื่องจักรในบทนี้ (MSW = 0.0111) ค่า Pooled SD เท่ากับประมาณเท่าใด?',
        choices: ['0.011 mm', '0.105 mm', '0.403 mm', '0.973 mm'],
        correctIndex: 1,
        explanation: 'Pooled SD = √MSW = √0.0111 ≈ 0.105 mm',
      },
    ],
    summaryKeywords: ['One-Way ANOVA', 'SSB', 'SSW', 'SST', 'F-statistic', 'FWER'],
  },
  {
    id: 'h6-2',
    code: '6.2',
    title: 'CRD และ noise ที่ซ่อนอยู่',
    simId: 'S14',
    screens: [
      {
        key: 's1',
        title: 'เริ่มบทที่ 6.2 ซีอาร์ดี',
        paragraphs: [
          'บทที่แล้วเรารู้ว่า อะโนวาแตกความผันผวนอย่างไร บทนี้ถามต่อว่า เราควรเก็บข้อมูลอย่างไร ซีอาร์ดี หรือ completely randomized design คือการสุ่มลำดับการรันทั้งหมดแบบไม่แบ่งกลุ่ม ทุกรันมีสิทธิ์ถูกสุ่มเท่ากัน เหมาะเมื่อหน่วยทดลองคล้ายกัน และเราไม่รู้ว่ามีอะไรที่ทำให้ผลเปลี่ยนตามเวลา',
        ],
        bullets: [
          'เข้าใจโครงสร้าง Completely Randomized Design (CRD)',
          'เห็นผลของนอยซ์จากกะเช้า–กะเย็นที่ซ่อนอยู่ในข้อมูล 8 รัน',
          'อธิบายได้ว่าทำไม SSW ที่บวมจึงทำให้ CRD พลาดความต่างจริง',
        ],
        enReference:
          'The last lesson showed how ANOVA splits variation. This lesson asks how we should collect the data. A completely randomised design, CRD, randomises the whole run order with no grouping. Every run has an equal chance, which suits experimental units that are alike and when nothing known changes with time.',
      },
      {
        key: 's2',
        title: 'ซีอาร์ดี เหมาะเมื่อไร',
        paragraphs: [
          'ซีอาร์ดีใช้เมื่อสามเงื่อนไขนี้จริง หนึ่ง หน่วยทดลองมีความสม่ำเสมอดี เช่น ชิ้นงานจากล็อตเดียวกัน สอง ไม่มีตัวแปรที่รู้ตัวว่าทำให้ผลต่าง เช่น กะ พนักงาน หรืออุณหภูมิห้องที่เปลี่ยนตามเวลา สาม รันแต่ละครั้งเป็นอิสระต่อกัน ไม่มีตัวแปรที่ผูกค่าของรันไว้ด้วยกัน ข้อดีคือได้องศาอิสระของความคลาดเคลื่อนมากที่สุด ข้อเสียคือถ้ามีตัวกวนที่รู้ตัว นอยซ์นั้นจะไหลเข้าไปอยู่ในเอสเอสดับบลิวทั้งหมด',
        ],
        formulas: ['df_within (CRD) = N − k (มากที่สุดเมื่อไม่มีตัวกวน)'],
        enReference:
          'CRD applies when three conditions hold: the units are uniform, such as parts from one lot; no known factor, such as shift, operator or room temperature, changes the results; and the runs are independent of each other. Its strength is the most error degrees of freedom; its weakness is that any known nuisance factor pours straight into SSW.',
      },
      {
        key: 's3',
        title: 'นอยซ์ที่ซ่อนอยู่: กะเช้ากับกะเย็น',
        paragraphs: [
          'ดูข้อมูลการอบชุบแปดรันของเรา จริง ๆ แล้วมีสองกะ กะเช้าวัดได้เฉลี่ยประมาณห้าสิบจุดหก มิลลิเมตร กะเย็นวัดได้ประมาณสี่สิบแปดจุดสาม มิลลิเมตร ต่างกันเกินสองมิลลิเมตร ทั้งที่ทั้งสองกะอบทั้งสูตร A และสูตร B มาอย่างละเท่า ๆ กัน ถ้าเราเก็บข้อมูลโดยไม่สนใจกะ ความต่างของกะนี้จะกลายเป็นนอยซ์มหาศาลที่กลบความต่างของสูตรซึ่งมีอยู่จริงเพียงศูนย์จุดแปดห้ามิลลิเมตร',
        ],
        enReference:
          'Our eight cure runs actually came from two shifts. Morning runs read about 50.6 mm and evening runs about 48.3 mm, a gap above two millimetres, even though both shifts ran both recipes A and B in equal numbers. If we ignore the shift, that gap becomes enormous noise that buries the real recipe difference of 0.85 mm.',
      },
      {
        key: 's4',
        title: 'ผลจริงเมื่อใช้ซีอาร์ดี',
        paragraphs: [
          `เมื่อวิเคราะห์แปดรันนี้แบบซีอาร์ดี กลุ่มเอ เฉลี่ย ${f3(anova62.groupMeans[0])} มิลลิเมตร กลุ่มบี เฉลี่ย ${f3(anova62.groupMeans[1])} มิลลิเมตร ต่างกัน ${f2(anova62.groupMeans[1] - anova62.groupMeans[0])} มิลลิเมตร แต่เอสเอสดับบลิวบวมเป็น ${f3(anova62.ssw)} หารด้วยดีเอฟ ${anova62.dfWithin} ได้เอ็มเอสดับบลิว ${f3(anova62.msw)} ค่าเอฟจึงเหลือเพียง ${f2(anova62.f)} และพีแวลูเท่ากับ ${f3(anova62.p)} สรุปว่าซีอาร์ดีไม่พบความต่าง ทั้งที่ของจริงต่างกัน`,
        ],
        formulas: [`SSB = ${f3(anova62.ssb)} · SSW = ${f3(anova62.ssw)} · F = ${f2(anova62.f)} · p = ${f3(anova62.p)}`],
        enReference:
          'Analysed as a CRD, group A averages 49.025 mm and group B 49.875 mm, a real difference of 0.85 mm. But SSW balloons to 10.25, giving MSW of 1.71. F falls to only 0.85 with p equal to 0.393, so the CRD finds no difference even though a real one exists.',
      },
      {
        key: 's5',
        title: 'สรุปบทที่ 6.2 และแบบฝึกหัด',
        paragraphs: [
          'บทนี้สอนสองเรื่อง หนึ่ง การออกแบบผิดไม่ได้ทำให้คำตอบผิดนิดหน่อย แต่ทำให้มองไม่เห็นของจริง สอง ถ้าเรารู้ว่ามีตัวกวนอยู่ การไม่จัดการมันคือการทิ้งข้อมูลที่ดีไปเปล่า ๆ ลงมือกับตัวจำลองเอสสิบสี่ ตัวเปิดเผยกะที่ซ่อนอยู่ ลองสลับเปิดปิดดูว่าพีแวลูเปลี่ยนจากเท่าไรเป็นเท่าไร แล้วจดตัวเลขที่เห็นไว้ใช้ต่อในบทถัดไป',
        ],
        enReference:
          'Two lessons here. First, a wrong design does not make the answer slightly wrong; it hides the truth. Second, when you know a nuisance factor exists, ignoring it throws good data away. Open simulator S14, the hidden-noise reveal, toggle the shift and note how the p-value moves, then keep those numbers for the next lesson.',
      },
    ],
    exercise: {
      guided: `จากผล CRD (F = ${f2(anova62.f)}, p = ${f3(anova62.p)}) เหตุใดผลต่างจริง 0.85 mm จึงไม่ถูกตรวจพบ?`,
      independent: 'เปิดตัวจำลอง S14 สลับแยกกะออกแล้วจดค่า SSW, F และ p-value ใหม่ เพื่อเปรียบเทียบกับบท 6.3',
    },
    quiz: [
      {
        id: 'h6-2-q1',
        question: 'ข้อใดคือลักษณะสำคัญของ Completely Randomized Design (CRD)?',
        choices: ['แบ่งบล็อกตามกะเสมอ', 'สุ่มลำดับทุกรันโดยไม่จัดกลุ่มบล็อก', 'วัดชิ้นเดิมซ้ำสองครั้ง', 'ไม่ต้องสุ่มลำดับ'],
        correctIndex: 1,
        explanation: 'CRD สุ่มทุกรันให้มีสิทธิ์เท่ากันโดยไม่แบ่งบล็อก เหมาะเมื่อหน่วยทดลองสม่ำเสมอและไม่มีตัวกวนที่รู้ล่วงหน้า',
      },
      {
        id: 'h6-2-q2',
        question: 'ข้อดีหลักของ CRD เมื่อไม่มีตัวกวนที่รู้ล่วงหน้าคืออะไร?',
        choices: ['ได้องศาอิสระของความคลาดเคลื่อน (df_within) มากที่สุด', 'ไม่ต้องคำนวณ SSW', 'ค่า p เล็กกว่า RCBD เสมอ', 'ไม่ต้องสุ่มตัวอย่าง'],
        correctIndex: 0,
        explanation: 'CRD ไม่เสีย df ให้กับบล็อก จึงเหลือ df_within = N − k มากที่สุด',
      },
      {
        id: 'h6-2-q3',
        question: 'ในข้อมูลอบชุบ 8 รันเมื่อวิเคราะห์แบบ CRD ความต่างระหว่างกะเช้ากับกะเย็นไหลไปอยู่ที่ใด?',
        choices: ['ไหลเข้า SSB', 'ไหลเข้า SSW ทำให้ MSW บวม', 'หายไปจากการคำนวณ', 'กลายเป็น df'],
        correctIndex: 1,
        explanation: 'เมื่อไม่จัดบล็อก ความต่างของกะถูกนับรวมเป็นความคลาดเคลื่อนภายในกลุ่ม (SSW = 10.255)',
      },
      {
        id: 'h6-2-q4',
        question: 'ผล CRD ได้ F = 0.85, p = 0.393 ข้อสรุปใดถูกต้อง?',
        choices: ['พิสูจน์แล้วว่าสูตร A กับ B เหมือนกัน 100%', 'ข้อมูลแบบ CRD ยังไม่พอจะปฏิเสธ H0 เพราะนอยซ์ของกะกลบผลต่างจริง', 'ต้องตัดข้อมูลกะเย็นทิ้งทั้งหมด', 'ค่า p เกิน 0.05 แปลว่าคำนวณผิด'],
        correctIndex: 1,
        explanation: 'p = 0.393 ไม่ได้แปลว่าไม่มีความต่าง แต่เกิดจากกำลังทดสอบต่ำเพราะ SSW บวมจากนอยซ์ของกะ',
      },
      {
        id: 'h6-2-q5',
        question: 'หากทราบตั้งแต่ก่อนทดลองว่าอุณหภูมิห้องต่างกันชัดระหว่างช่วงเช้ากับบ่าย ควรทำอย่างไร?',
        choices: ['ใช้ CRD ต่อไปโดยไม่บันทึกเวลา', 'ออกแบบการทดลองโดยจัดบล็อกตามช่วงเวลาแทน CRD', 'เพิ่มระดับนัยสำคัญเป็น α = 0.50', 'ใช้ค่าเฉลี่ยรวมแทนการทดสอบ'],
        correctIndex: 1,
        explanation: 'เมื่อรู้ว่ามีตัวกวนที่ควบคุมไม่ได้แต่จัดกลุ่มได้ ควรวางแผนแบบ RCBD ตั้งแต่ก่อนเก็บข้อมูล',
      },
    ],
    summaryKeywords: ['CRD', 'Randomization', 'Hidden Noise', 'SSW', 'Power'],
  },
  {
    id: 'h6-3',
    code: '6.3',
    title: 'RCBD และการลด experimental error',
    simId: 'S15',
    screens: [
      {
        key: 's1',
        title: 'เริ่มบทที่ 6.3 อาร์ซีบีดี',
        paragraphs: [
          'บทที่แล้วเรารู้ว่ากะกลบผลการทดลอง บทนี้คือทางแก้ อาร์ซีบีดี หรือ randomized complete block design คือการแบ่งรันเป็นบล็อก โดยให้แต่ละบล็อกมีทุกทรีตเมนต์อย่างละเท่า ๆ กัน แล้วสุ่มลำดับภายในบล็อก บล็อกคือสิ่งที่ทำให้ผลต่าง เช่น กะเช้าและกะเย็น',
        ],
        bullets: [
          'จัดบล็อกให้หน่วยภายในบล็อกเดียวกันมีความสม่ำเสมอ',
          'แยก SS_block ออกจาก SSE เพื่อให้ MSE เล็กลงมาก',
          'เข้าใจข้อจำกัด 4 ข้อของ RCBD และต้นทุนด้าน df',
        ],
        enReference:
          'Last lesson the shift buried the result. This lesson is the fix: a randomised complete block design. Split the runs into blocks, give every treatment the same number of runs inside each block, and randomise the order within the block. A block is whatever creates the shift, such as a morning or evening shift.',
      },
      {
        key: 's2',
        title: 'กลไก: แยกความต่างของบล็อกออก',
        paragraphs: [
          'อาร์ซีบีดีแตกความผันผวนเป็นสามกอง ไม่ใช่สองกอง คือความต่างของทรีตเมนต์ ความต่างของบล็อก และความคลาดเคลื่อนที่เหลือ เอสเอสอี ความต่างของกะจึงถูกดึงออกจากกองความคลาดเคลื่อนไปเข้ากองของตัวเอง ทำให้เอ็มเอสอีเล็กลงมาก แลกกับการเสียองศาอิสระไปจำนวนหนึ่งเท่ากับจำนวนบล็อกลบหนึ่ง',
        ],
        formulas: ['SST = SS_treat + SS_block + SSE', 'df_error = N − 1 − (t − 1) − (b − 1)'],
        enReference:
          'RCBD splits variation into three piles instead of two: treatment, block, and the remaining error, SSE. The shift difference moves out of the error pile into its own, so MSE becomes much smaller. The price is degrees of freedom: you give up one for each extra block.',
      },
      {
        key: 's3',
        title: 'ผลจริงเมื่อใช้บล็อก',
        paragraphs: [
          `ข้อมูลชุดเดิมแปดรัน เมื่อวิเคราะห์เป็นอาร์ซีบีดี ความต่างของทรีตเมนต์ยังเท่าเดิม เอสเอสทรีตเมนต์เท่ากับ ${f3(anova63.ssTreat)} แต่คราวนี้แยกความต่างของบล็อกออกไป ${f3(anova63.ssBlock)} เหลือเอสเอสอีเพียง ${f3(anova63.sse)} เอ็มเอสอีเหลือ ${f3(anova63.mse)} ดีเอฟเท่ากับ (${anova63.dfTreat}, ${anova63.dfBlock}, ${anova63.dfError}) ค่าเอฟจึงกระโดดเป็น ${f2(anova63.fTreat)} และพีแวลูเท่ากับ ${f4(anova63.pTreat)} สรุปว่าพบความต่างจริง`,
        ],
        formulas: [`SS_block = ${f3(anova63.ssBlock)} · SSE = ${f3(anova63.sse)} · F = ${f2(anova63.fTreat)} · p = ${f4(anova63.pTreat)}`],
        enReference:
          'The same eight runs, analysed as an RCBD, keep the treatment sum of squares at 1.445, but the block term now takes 10.125, leaving SSE at only 0.13. MSE drops to 0.026, so F jumps to 55.58 with p equal to 0.0007. Now the difference is found.',
      },
      {
        key: 's4',
        title: 'ข้อจำกัดของบล็อก',
        paragraphs: [
          'อาร์ซีบีดีไม่ใช่ยาวิเศษ มีสี่ข้อควรระวัง หนึ่ง ต้องรู้จักบล็อกก่อนเก็บข้อมูล ไม่ใช่รู้ทีหลัง สอง ทุกบล็อกต้องมีทุกทรีตเมนต์ ถ้าขาดจะวิเคราะห์แบบสมบูรณ์ไม่ได้ สาม สมมติฐานสำคัญคือไม่มีอินเทอร์แอกชันระหว่างทรีตเมนต์กับบล็อก ถ้ามีจริงผลจะหลอก สี่ ถ้าจำนวนบล็อกมาก จะเสียดีเอฟของความคลาดเคลื่อนค่อนข้างเยอะ',
        ],
        enReference:
          'RCBD is not magic. Four cautions. First, you must know the block before collecting, not after. Second, every block must contain every treatment or the analysis breaks. Third, the key assumption is no treatment by block interaction; if it is real the result misleads. Fourth, many blocks cost you a lot of error degrees of freedom.',
      },
      {
        key: 's5',
        title: 'สรุปบทที่ 6.3 และแบบฝึกหัด',
        paragraphs: [
          'จำสามประโยคนี้ การบล็อกคือการย้ายนอยซ์ที่รู้ตัวออกจากกองความคลาดเคลื่อน ไม่ใช่การลบข้อมูลทิ้ง เราไม่ได้ทำให้ข้อมูลดีขึ้น แต่ทำให้เรามองเห็นสิ่งที่อยู่ในข้อมูลอยู่แล้ว และบล็อกต้องมาก่อนการเก็บข้อมูลเสมอ ลงมือกับตัวจำลองเอสสิบห้า เกมบล็อก ลองปรับจำนวนบล็อกและขนาดนอยซ์ระหว่างบล็อก แล้วดูว่าเอฟและพีแวลูขยับอย่างไร',
        ],
        enReference:
          'Remember three sentences: blocking moves known noise out of the error pile instead of deleting it, it does not create better data but reveals what is already there, and a block must be decided before data collection. Open simulator S15, the blocking game, and change the block count and between-block noise to watch F and p move.',
      },
    ],
    exercise: {
      guided: `เปรียบเทียบ CRD (SSW = ${f3(anova62.ssw)}, F = ${f2(anova62.f)}) กับ RCBD (SSE = ${f3(anova63.sse)}, F = ${f2(anova63.fTreat)}) ว่า SS_block = ${f3(anova63.ssBlock)} หายไปไหน`,
      independent: 'ในตัวจำลอง S15 ลองลดนอยซ์ระหว่างบล็อกลงเหลือ 0 mm แล้วดูว่า RCBD ยังได้เปรียบ CRD หรือไม่ เพราะเหตุใด',
    },
    quiz: [
      {
        id: 'h6-3-q1',
        question: 'RCBD แตกความผันผวนรวม (SST) ออกเป็นกี่กอง?',
        choices: ['2 กอง (SSB + SSW)', '3 กอง (SS_treat + SS_block + SSE)', '4 กอง', '1 กองเท่านั้น'],
        correctIndex: 1,
        explanation: 'RCBD แยก SS_block ออกจากความคลาดเคลื่อน เหลือเป็น 3 กองคือ SS_treat, SS_block และ SSE',
      },
      {
        id: 'h6-3-q2',
        question: 'ในข้อมูล 8 รันเดิม เมื่อใช้ RCBD ค่า SSE ลดลงจาก 10.255 เหลือเท่าใด?',
        choices: ['1.445', '10.125', '0.130', '0.026'],
        correctIndex: 2,
        explanation: 'SS_block = 10.125 ถูกดึงออกจาก SSW = 10.255 ทำให้เหลือ SSE = 0.130',
      },
      {
        id: 'h6-3-q3',
        question: 'ต้นทุนของการเพิ่มบล็อกใน RCBD คืออะไร?',
        choices: ['เสียองศาอิสระของความคลาดเคลื่อน (df_error) เท่ากับจำนวนบล็อกลบหนึ่ง', 'ทำให้ค่าเฉลี่ยทรีตเมนต์เปลี่ยน', 'ต้องทิ้งข้อมูลครึ่งหนึ่ง', 'ไม่สามารถคำนวณ p-value ได้'],
        correctIndex: 0,
        explanation: 'ทุกบล็อกที่เพิ่มขึ้นจะใช้ df ไป 1 ทำให้ df_error ลดลงเท่ากับ b − 1',
      },
      {
        id: 'h6-3-q4',
        question: 'ข้อใดคือข้อควรระวังสำคัญของ RCBD?',
        choices: ['สามารถเลือกบล็อกย้อนหลังหลังเห็นข้อมูลได้', 'ต้องไม่มี interaction ระหว่างทรีตเมนต์กับบล็อก และทุกบล็อกต้องมีครบทุกทรีตเมนต์', 'ใช้ได้เฉพาะเมื่อมี 2 กลุ่มเท่านั้น', 'ไม่ต้องสุ่มลำดับภายในบล็อก'],
        correctIndex: 1,
        explanation: 'RCBD ต้องกำหนดบล็อกก่อนเก็บข้อมูล ครบทุกทรีตเมนต์ในแต่ละบล็อก และสมมติว่าไม่มี block × treatment interaction',
      },
      {
        id: 'h6-3-q5',
        question: 'หากในความเป็นจริงนอยซ์ระหว่างบล็อกแทบเป็นศูนย์ การแบ่งบล็อกจะมีผลอย่างไร?',
        choices: ['เพิ่มกำลังทดสอบมหาศาล', 'เสีย df_error ไปโดยไม่ได้ลด SSE มากนัก', 'ทำให้ F พุ่งเป็นอนันต์', 'ทำให้ SS_treat เพิ่มขึ้น'],
        correctIndex: 1,
        explanation: 'ถ้าไม่มีความต่างระหว่างบล็อกจริง SS_block จะเล็กมาก แต่ยังเสีย df_error ไป b − 1',
      },
    ],
    summaryKeywords: ['RCBD', 'Blocking', 'SS_block', 'SSE', 'MSE'],
  },
  {
    id: 'h6-4',
    code: '6.4',
    title: 'เลือกวิธีไหนดี (decision guide)',
    simId: 'S16',
    screens: [
      {
        key: 's1',
        title: 'เริ่มบทที่ 6.4 เลือกวิธีไหนดี',
        paragraphs: [
          'สามบทที่ผ่านมาเราเรียนเครื่องมือสามชิ้น ทีเทสต์สำหรับสองกลุ่ม อะโนวาสำหรับสามกลุ่มขึ้นไป และบล็อกสำหรับกำจัดนอยซ์ที่รู้ตัว บทสุดท้ายนี้คือตารางตัดสินใจ ว่าเจอโจทย์จริงในโรงงานแล้วควรหยิบเครื่องมือไหนมาใช้ และอะไรคือกับดักที่ทำให้คนเลือกผิดบ่อยที่สุด',
        ],
        bullets: [
          'ตั้ง 3 คำถามก่อนเลือกวิธีทดสอบเสมอ',
          'เลือกใช้ Welch t, Paired t, One-Way ANOVA หรือ RCBD ได้ตรงโจทย์',
          'หลีกเลี่ยง 4 กับดักที่พบบ่อยในโรงงาน',
        ],
        enReference:
          'The last three lessons gave you three tools: the t-test for two groups, ANOVA for three or more, and blocking to remove known noise. This final lesson is the decision table: which tool to pick for a real shop-floor question, and the traps that make people choose wrong.',
      },
      {
        key: 's2',
        title: 'ถามสามคำถามก่อนเลือกวิธี',
        paragraphs: [
          'ก่อนคำนวณอะไร ถามตัวเองสามคำถาม หนึ่ง มีกี่กลุ่มที่ต้องเทียบ สองกลุ่มหรือมากกว่า สอง ข้อมูลจับคู่กันหรือไม่ คือวัดชิ้นเดิมซ้ำ หรือวัดคนเดิมก่อนและหลัง สาม มีนอยซ์ที่รู้ตัวและจัดบล็อกได้ไหม เช่น กะ เครื่อง พนักงาน หรือล็อตวัตถุดิบ คำตอบสามข้อนี้ชี้วิธีที่ถูกเกือบทุกครั้ง ก่อนที่เราจะแตะตัวเลข',
        ],
        enReference:
          'Before any calculation, ask three questions. How many groups are you comparing: two, or more than two? Are the data paired, meaning the same part or person measured twice? And is there a known nuisance factor you could block on, such as shift, machine, operator or material lot? Those three answers pick the method almost every time.',
      },
      {
        key: 's3',
        title: 'ตารางเลือกวิธี',
        paragraphs: [
          'สองกลุ่มและไม่จับคู่ ใช้ Welch ทีเทสต์ เป็นค่าเริ่มต้น เพราะไม่ต้องสมมติความแปรปรวนเท่ากัน สองกลุ่มและจับคู่ ใช้ Paired ทีเทสต์ สามกลุ่มขึ้นไปและไม่จับคู่ ใช้ One-Way อะโนวา ถ้ามีบล็อกให้ใช้ อาร์ซีบีดี ถ้าสองปัจจัยพร้อมกัน ให้ไปใช้ดีไซน์แฟกทอเรียลซึ่งอยู่ในหลักสูตร ดีโออี ทุกกรณีควรดูช่วงความเชื่อมั่นประกอบ ไม่ใช่ดูพีแวลูอย่างเดียว',
        ],
        bullets: [
          '2 กลุ่มอิสระ ไม่มีบล็อก → Welch 2-Sample t-test',
          '2 กลุ่มจับคู่ชิ้นเดิม → Paired t-test',
          '3 กลุ่มขึ้นไป ไม่มีบล็อก → One-Way ANOVA (CRD)',
          'มีตัวกวนที่จัดบล็อกได้ → RCBD',
          '2 ปัจจัยหลักพร้อมกัน → Factorial Design (หลักสูตร DOE)',
        ],
        enReference:
          'Two groups unpaired: Welch t-test, the modern default because it does not assume equal variances. Two groups paired: the paired t-test. Three or more groups: one-way ANOVA, or RCBD when a block exists. Two factors at once: a factorial design, which belongs to the DOE course. In every case read the confidence interval, not only the p-value.',
      },
      {
        key: 's4',
        title: 'กับดักที่พบบ่อย',
        paragraphs: [
          'กับดักที่หนึ่ง ทดสอบทีเทสต์ซ้ำ ๆ กับสามกลุ่ม ทำให้ความเสี่ยงฟ้องผิดบวม กับดักที่สอง เห็นพีแวลูมากกว่าศูนย์จุดศูนย์ห้าแล้วสรุปว่า ไม่มีอะไรเกิดขึ้น ทั้งที่บางทีข้อมูลน้อยเกินจะเห็น กับดักที่สาม ลืมบล็อกทั้งที่รู้ว่ามีกะ แล้วสรุปว่าปัจจัยไม่มีผล กับดักที่สี่ ใช้เอสดีผิดตัว เช่นใช้ค่าเบี่ยงเบนมาตรฐานของแต่ละกลุ่มแทนค่าที่รวมกันเมื่อสมมติฐานกำหนด',
        ],
        enReference:
          'Four common traps. Running repeated t-tests on three groups, which inflates the false-alarm rate. Reading a p-value above 0.05 as proof that nothing happens, when the study may simply be too small. Forgetting a known block and concluding the factor has no effect. And using the wrong standard deviation, such as per-group SD where the method requires a pooled one.',
      },
      {
        key: 's5',
        title: 'สรุปหลักสูตรและก้าวต่อไป',
        paragraphs: [
          'จบหลักสูตร Hypothesis Testing แล้ว คุณมีเครื่องมือครบสำหรับคำถามที่พบบ่อยในโรงงาน ทั้งการเทียบสองกลุ่ม การเทียบหลายกลุ่ม และการจัดการนอยซ์ด้วยบล็อก ขั้นต่อไปคือลงมือกับข้อมูลของตัวเอง เลือกปัญหาหนึ่งข้อในไลน์ เก็บข้อมูลให้พอ แล้วเลือกวิธีตามสามคำถามที่เรียนวันนี้ ปิดท้ายด้วยตัวจำลองเอสสิบหก ตัวเลือกวิธี ซึ่งจะถามคุณสามข้อแล้วแนะนำวิธีพร้อมเหตุผล',
        ],
        enReference:
          'That completes the Hypothesis Testing course. You now have the tools for the common shop-floor questions: comparing two groups, comparing several, and handling noise with blocks. Next, take a real problem from your line, collect enough data, and choose the method with the three questions from today. Finish with simulator S16, the method selector.',
      },
    ],
    exercise: {
      guided: 'ใช้ตัวจำลอง S16 ตอบ 3 คำถามสำหรับโจทย์: "เทียบ 4 สูตรน้ำยาล้างผิว โดยมีพนักงาน 3 คนที่ฝีมือต่างกัน" แล้วตรวจวิธีที่ระบบแนะนำ',
      independent: 'ยกโจทย์จริงจากสายการผลิตของคุณ 1 ข้อ ตอบ 3 คำถาม ระบุวิธีทดสอบที่เลือก พร้อมเหตุผลและตัวแปรที่ต้องบล็อก (ถ้ามี)',
    },
    quiz: [
      {
        id: 'h6-4-q1',
        question: 'เปรียบเทียบค่าเฉลี่ยของ 2 เครื่องจักรที่สุ่มชิ้นงานแยกกัน (ไม่จับคู่ ไม่มีบล็อก) ควรเริ่มด้วยวิธีใด?',
        choices: ['Paired t-test', 'Welch 2-Sample t-test', 'One-Way ANOVA', 'RCBD'],
        correctIndex: 1,
        explanation: 'Welch 2-Sample t-test เป็นค่าเริ่มต้นสำหรับ 2 กลุ่มอิสระ เพราะไม่ต้องสมมติว่าความแปรปรวนเท่ากัน',
      },
      {
        id: 'h6-4-q2',
        question: 'วัดความแข็งชิ้นงาน 12 ชิ้นเดิมก่อนและหลังชุบแข็ง ควรเลือกวิธีใด?',
        choices: ['Paired t-test', 'Welch 2-Sample t-test', 'One-Way ANOVA', 'CRD'],
        correctIndex: 0,
        explanation: 'วัดหน่วยทดลองเดิมซ้ำ 2 ครั้ง ต้องใช้ Paired t-test เพื่อตัดความผันผวนระหว่างชิ้นออก',
      },
      {
        id: 'h6-4-q3',
        question: 'เปรียบเทียบ 4 หัวฉีดจากล็อตวัตถุดิบเดียวกัน ไม่มีตัวกวนที่รู้ล่วงหน้า ควรเลือกวิธีใด?',
        choices: ['ทำ t-test 6 คู่', 'One-Way ANOVA (CRD)', 'Paired t-test', 'ไม่จำเป็นต้องทดสอบ'],
        correctIndex: 1,
        explanation: 'มี 4 กลุ่มอิสระและไม่มีตัวกวนที่รู้ล่วงหน้า ใช้ One-Way ANOVA เพื่อคุม FWER ไว้ที่ 5%',
      },
      {
        id: 'h6-4-q4',
        question: 'เปรียบเทียบ 3 สูตรอบชุบโดยต้องทำข้าม 3 ล็อตวัตถุดิบที่รู้ว่าต่างกัน ควรเลือกวิธีใด?',
        choices: ['CRD', 'RCBD โดยจัดบล็อกตามล็อตวัตถุดิบ', 'Welch t-test', 'Paired t-test'],
        correctIndex: 1,
        explanation: 'ล็อตวัตถุดิบเป็นตัวกวนที่รู้ล่วงหน้า จึงควรจัดบล็อกด้วย RCBD เพื่อดึง SS_block ออกจาก SSE',
      },
      {
        id: 'h6-4-q5',
        question: 'ถ้าต้องการศึกษา 2 ปัจจัยหลัก (เช่น อุณหภูมิ × เวลา) พร้อมดู Interaction ควรไปใช้เครื่องมือใด?',
        choices: ['Paired t-test', 'One-Way ANOVA', 'Factorial Design (หลักสูตร DOE)', 'Run Chart'],
        correctIndex: 2,
        explanation: 'การศึกษาหลายปัจจัยพร้อมกันและดู Interaction เป็นขอบเขตของ Factorial Design ในหลักสูตร DOE',
      },
      {
        id: 'h6-4-q6',
        question: 'ข้อใดคือกับดักที่พบบ่อยเมื่ออ่านค่า p-value > 0.05?',
        choices: ['สรุปว่าข้อมูลยังไม่พอจะปฏิเสธ H0', 'สรุปทันทีว่าปัจจัยไม่มีผลจริง 100% โดยไม่ดู Power หรือช่วงความเชื่อมั่น', 'ตรวจสอบขนาดตัวอย่างและ CI 95%', 'ทบทวนว่าลืมจัดบล็อกตัวกวนหรือไม่'],
        correctIndex: 1,
        explanation: 'p > 0.05 แปลว่าหลักฐานยังไม่พอ ไม่ได้พิสูจน์ว่าไม่มีความต่าง อาจเกิดจาก n น้อยหรือนอยซ์สูง',
      },
    ],
    summaryKeywords: ['Decision Guide', 'Welch t', 'Paired t', 'ANOVA', 'RCBD', 'DOE'],
  },
];

export const H6_LESSON_MAP = new Map<string, H6LessonContent>(H6_LESSONS.map((l) => [l.id, l]));
