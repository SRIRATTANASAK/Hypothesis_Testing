import { useMemo, useState } from 'react';
import { CRD_SHIFT_DATA } from '../lib/data';
import { mean, oneWayAnova, rcbdAnova } from '../lib/stats';

export default function SimHiddenNoise() {
  const [includeShiftNoise, setIncludeShiftNoise] = useState(true);

  const { withNoise, withoutNoise } = useMemo(() => {
    const aRaw = CRD_SHIFT_DATA.rows.filter((r) => r.method === 'A').map((r) => r.value);
    const bRaw = CRD_SHIFT_DATA.rows.filter((r) => r.method === 'B').map((r) => r.value);
    const resRaw = oneWayAnova([aRaw, bRaw]);

    /* แยกกะออก = วิเคราะห์แบบ RCBD จริง (บล็อกกิน 1 df) ไม่ใช่แค่ลบค่าเฉลี่ยกะออกแล้ว
       วิเคราะห์ซ้ำเป็น CRD ซึ่งจะให้ df ผิด (1, 6) และค่า F สูงเกินจริง */
    const resBlocked = rcbdAnova(
      CRD_SHIFT_DATA.rows.map((r) => ({ treatment: r.method, block: r.shift, value: r.value })),
    );
    const mMorning = mean(CRD_SHIFT_DATA.rows.filter((r) => r.shift === 'morning').map((r) => r.value));
    const mEvening = mean(CRD_SHIFT_DATA.rows.filter((r) => r.shift === 'evening').map((r) => r.value));

    return {
      withNoise: {
        ssw: resRaw.ssw,
        sst: resRaw.sst,
        f: resRaw.f,
        p: resRaw.p,
        df: `${resRaw.dfBetween}, ${resRaw.dfWithin}`,
        diff: resRaw.groupMeans[1] - resRaw.groupMeans[0],
        extra: '',
      },
      withoutNoise: {
        ssw: resBlocked.sse,
        sst: resBlocked.sst,
        f: resBlocked.fTreat,
        p: resBlocked.pTreat,
        df: `${resBlocked.dfTreat}, ${resBlocked.dfError}`,
        diff: mean(bRaw) - mean(aRaw),
        extra: `SS_block ${resBlocked.ssBlock.toFixed(3)} · MSE ${resBlocked.mse.toFixed(3)} · กะเช้า ${mMorning.toFixed(1)} มม. กะเย็น ${mEvening.toFixed(1)} มม.`,
      },
    };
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
          <div className="mt-1 font-mono text-lg font-bold text-slate-900">{active.diff.toFixed(3)} mm</div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-3">
          <div className="text-xs text-slate-500">
            {includeShiftNoise ? 'SSW (ความคลาดเคลื่อน)' : 'SSE (ความคลาดเคลื่อน)'}
          </div>
          <div className="mt-1 font-mono text-lg font-bold text-slate-900">{active.ssw.toFixed(3)}</div>
          <div className="text-[11px] text-slate-500">SST = {active.sst.toFixed(3)}</div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-3">
          <div className="text-xs text-slate-500">ค่า F (df = {active.df})</div>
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
          : `โหมด RCBD (แยกกะเป็นบล็อก 1 df): SSW ${withNoise.ssw.toFixed(3)} แยกเป็น SS_block ${(withNoise.ssw - withoutNoise.ssw).toFixed(3)} กับ SSE ${withoutNoise.ssw.toFixed(3)} เหลือ df คลาดเคลื่อน 5 ทำให้ F = ${withoutNoise.f.toFixed(2)} และ ${withoutNoise.p < 0.0001 ? 'p < 0.0001' : `p = ${withoutNoise.p.toFixed(4)}`} — ตัวเลขชุดนี้คือชุดเดียวกับบท 6.3`}
      </p>
    </div>
  );
}
