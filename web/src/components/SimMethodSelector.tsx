import { useState } from 'react';

type GroupsChoice = '2' | '3+';
type PairedChoice = 'no' | 'yes';
type BlockChoice = 'no' | 'yes';

export default function SimMethodSelector() {
  const [groups, setGroups] = useState<GroupsChoice>('3+');
  const [paired, setPaired] = useState<PairedChoice>('no');
  const [block, setBlock] = useState<BlockChoice>('yes');

  const recommendation = (() => {
    if (groups === '2' && paired === 'yes') {
      return {
        method: 'Paired t-test',
        reason: 'วัดซ้ำบนหน่วยทดลองเดิม 2 ครั้ง (ก่อน–หลัง) การจับคู่ตัดความผันผวนระหว่างชิ้นงานออกจาก SE โดยตรง',
        example: 'วัดความยาวชิ้นงาน 10 ชิ้นเดิมก่อนและหลังอบชุบ หรือให้ 2 เครื่องวัดชิ้นงานชุดเดียวกัน',
      };
    }
    if (groups === '2' && paired === 'no' && block === 'no') {
      return {
        method: '2-Sample Welch t-test',
        reason: 'เปรียบเทียบ 2 กลุ่มอิสระโดยไม่ต้องสมมติความแปรปรวนเท่ากัน เป็นค่าเริ่มต้นที่ปลอดภัยกว่า pooled t-test',
        example: 'เปรียบเทียบความยาวชิ้นงานจากเครื่อง A กับเครื่อง B ที่สุ่มแยกกัน',
      };
    }
    if (groups === '3+' && paired === 'yes') {
      return {
        method: 'RCBD — วัดซ้ำโดยถือหน่วยเป็นบล็อก',
        reason:
          'วัดซ้ำบนชิ้นงานหรือคนเดิม 3 ครั้งขึ้นไป ค่าที่มาจากหน่วยเดียวกันไม่เป็นอิสระต่อกัน หน่วยทดลองจึงต้องเป็นบล็อก (repeated measures) ถ้าปล่อยเป็น CRD ธรรมดาจะได้ df ผิดและ p หลอก',
        example: 'วัดความแข็งชิ้นงานเดิม 4 ชิ้นที่ 3 อุณหภูมิ หรือวัดคนเดิม 4 คน กับ 3 สูตร',
      };
    }
    if (block === 'yes') {
      return {
        method: 'RCBD (Randomized Complete Block Design)',
        reason: 'มีตัวกวนที่รู้ล่วงหน้า (เช่น กะ พนักงาน ล็อต) การแบ่งบล็อกดึง SS_block ออกจาก SSE เพื่อเพิ่มกำลังทดสอบ',
        example: 'เทียบสูตรอบชุบ A กับ B (หรือ 3+ สูตร) โดยจัดบล็อกตามกะเช้าและกะเย็น',
      };
    }
    return {
      method: 'One-Way ANOVA (CRD)',
      reason: 'เปรียบเทียบตั้งแต่ 3 กลุ่มขึ้นไปพร้อมกัน คุม Type I error รวมไว้ที่ α = 0.05 ครั้งเดียว ไม่ให้บวมเหมือนทำ t-test ซ้ำ',
      example: 'เปรียบเทียบความยาวชิ้นงานจาก 3 เครื่องจักร (A, B, C) จากล็อตวัตถุดิบเดียวกัน',
    };
  })();

  return (
    <div className="mt-4 rounded-xl border border-sky-200 bg-sky-50/60 p-4" data-sim="S16">
      <p className="text-xs font-bold uppercase tracking-wider text-sky-700">ตัวจำลอง S16 · Method Selector</p>
      <p className="text-sm text-slate-700">ตอบ 3 คำถามก่อนแตะตัวเลข เพื่อเลือกวิธีทดสอบให้ตรงกับโจทย์โรงงาน</p>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-white p-3">
          <p className="text-xs font-bold text-slate-800">1. มีกี่กลุ่มที่ต้องเทียบ?</p>
          <div className="mt-2 flex gap-2">
            {(['2', '3+'] as const).map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setGroups(val)}
                className={`min-h-11 flex-1 rounded-lg border px-2 text-xs font-semibold ${
                  groups === val ? 'border-sky-600 bg-sky-600 text-white' : 'border-slate-300 bg-slate-50 text-slate-700'
                }`}
              >
                {val === '2' ? '2 กลุ่ม' : '3 กลุ่มขึ้นไป'}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-3">
          <p className="text-xs font-bold text-slate-800">2. ข้อมูลจับคู่ชิ้นเดิมไหม?</p>
          <div className="mt-2 flex gap-2">
            {(['no', 'yes'] as const).map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setPaired(val)}
                className={`min-h-11 flex-1 rounded-lg border px-2 text-xs font-semibold ${
                  paired === val ? 'border-sky-600 bg-sky-600 text-white' : 'border-slate-300 bg-slate-50 text-slate-700'
                }`}
              >
                {val === 'no' ? 'ไม่จับคู่' : 'จับคู่'}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-3">
          <p className="text-xs font-bold text-slate-800">3. มีตัวกวนที่จัดบล็อกได้ไหม?</p>
          <div className="mt-2 flex gap-2">
            {(['no', 'yes'] as const).map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setBlock(val)}
                className={`min-h-11 flex-1 rounded-lg border px-2 text-xs font-semibold ${
                  block === val ? 'border-sky-600 bg-sky-600 text-white' : 'border-slate-300 bg-slate-50 text-slate-700'
                }`}
              >
                {val === 'no' ? 'ไม่มี' : 'มีบล็อก'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-emerald-300 bg-emerald-50 p-4">
        <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">วิธีที่แนะนำ</p>
        <p className="mt-1 text-lg font-extrabold text-slate-900">{recommendation.method}</p>
        <p className="mt-1 text-sm text-slate-800">
          <strong>เหตุผล:</strong> {recommendation.reason}
        </p>
        <p className="mt-1 text-sm text-slate-700">
          <strong>ตัวอย่างโรงงาน:</strong> {recommendation.example}
        </p>
        <p className="mt-2 text-xs text-slate-600">
          หมายเหตุ: หากมี 2 ปัจจัยหลักขึ้นไปพร้อมกันและต้องการดู Interaction ให้ใช้ Factorial Design ในหลักสูตร DOE
        </p>
      </div>
    </div>
  );
}
