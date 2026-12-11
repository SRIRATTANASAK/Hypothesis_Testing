import { useMemo, useState } from 'react';
import { CRD_SHIFT_DATA } from '../lib/data';
import { mean, oneWayAnova } from '../lib/stats';

export default function SimHiddenNoise() {
  const [includeShiftNoise, setIncludeShiftNoise] = useState(true);

  const { withNoise, withoutNoise } = useMemo(() => {
    const aRaw = CRD_SHIFT_DATA.rows.filter((r) => r.method === 'A').map((r) => r.value);
    const bRaw = CRD_SHIFT_DATA.rows.filter((r) => r.method === 'B').map((r) => r.value);
    const resRaw = oneWayAnova([aRaw, bRaw]);

    const grand = mean(CRD_SHIFT_DATA.rows.map((r) => r.value));
    const mMorning = mean(CRD_SHIFT_DATA.rows.filter((r) => r.shift === 'morning').map((r) => r.value));
    const mEvening = mean(CRD_SHIFT_DATA.rows.filter((r) => r.shift === 'evening').map((r) => r.value));

    const adjusted = CRD_SHIFT_DATA.rows.map((r) => ({
      ...r,
      value: r.value - ((r.shift === 'morning' ? mMorning : mEvening) - grand),
    }));
    const aAdj = adjusted.filter((r) => r.method === 'A').map((r) => r.value);
    const bAdj = adjusted.filter((r) => r.method === 'B').map((r) => r.value);
    const resAdj = oneWayAnova([aAdj, bAdj]);

    return { withNoise: resRaw, withoutNoise: resAdj };
  }, []);

  const active = includeShiftNoise ? withNoise : withoutNoise;

  return (
    <div className="mt-4 rounded-xl border border-sky-200 bg-sky-50/60 p-4" data-sim="S14">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-sky-700">ตัวจำลอง S14 · Hidden Noise Reveal</p>
          <p className="text-sm text-slate-700">
            สลับเปิด/ปิดนอยซ์จาก "กะเช้า–กะเย็น" บนข้อมูลอบชุบ 8 รัน เพื่อดูว่า SSW บวมและค่า p เปลี่ยนอย่างไร
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIncludeShiftNoise((v) => !v)}
          className={`min-h-11 rounded-lg px-4 text-xs font-bold transition ${
            includeShiftNoise
              ? 'bg-amber-600 text-white hover:bg-amber-500'
              : 'bg-emerald-600 text-white hover:bg-emerald-500'
          }`}
        >
          {includeShiftNoise ? 'กะซ่อนอยู่ใน SSW (คลิกเพื่อแยกกะออก)' : 'แยกกะออกแล้ว (คลิกเพื่อใส่กะกลับ)'}
        </button>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-white p-3">
          <div className="text-xs text-slate-500">ผลต่าง B − A</div>
          <div className="mt-1 font-mono text-lg font-bold text-slate-900">
            {(active.groupMeans[1] - active.groupMeans[0]).toFixed(3)} mm
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-3">
          <div className="text-xs text-slate-500">SSW (ความคลาดเคลื่อน)</div>
          <div className="mt-1 font-mono text-lg font-bold text-slate-900">{active.ssw.toFixed(3)}</div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-3">
          <div className="text-xs text-slate-500">ค่า F (df = 1, 6)</div>
          <div className="mt-1 font-mono text-lg font-bold text-sky-700">{active.f.toFixed(2)}</div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-3">
          <div className="text-xs text-slate-500">p-value</div>
          <div className={`mt-1 font-mono text-lg font-bold ${active.p < 0.05 ? 'text-emerald-700' : 'text-rose-700'}`}>
            {active.p < 0.0001 ? '< 0.0001' : active.p.toFixed(4)}
          </div>
        </div>
      </div>

      <p className="mt-3 rounded-lg bg-white p-3 text-xs leading-relaxed text-slate-700">
        {includeShiftNoise
          ? `โหมด CRD ปกติ (ไม่แยกกะ): ความต่างระหว่างกะไหลเข้า SSW = ${withNoise.ssw.toFixed(3)} ทำให้ F เหลือ ${withNoise.f.toFixed(2)} และ p = ${withNoise.p.toFixed(3)} (พลาดความต่างจริง 0.85 mm)`
          : `เมื่อแยกนอยซ์ของกะออก: SSW ลดลงจาก ${withNoise.ssw.toFixed(3)} เหลือ ${withoutNoise.ssw.toFixed(3)} ทำให้ F พุ่งเป็น ${withoutNoise.f.toFixed(2)} และ p = ${withoutNoise.p < 0.0001 ? '< 0.0001' : withoutNoise.p.toFixed(4)}`}
      </p>
    </div>
  );
}
