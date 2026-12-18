import { useMemo, useState } from 'react';
import { MACHINE_AB_DATA } from '../lib/data';
import { mean, pooledFromSummary, sdSample, welchFromSummary } from '../lib/stats';

const REAL_A = {
  n: MACHINE_AB_DATA.a.length,
  mean: mean(MACHINE_AB_DATA.a),
  sd: sdSample(MACHINE_AB_DATA.a),
};

const REAL_B = {
  n: MACHINE_AB_DATA.b.length,
  mean: mean(MACHINE_AB_DATA.b),
  sd: sdSample(MACHINE_AB_DATA.b),
};

const FLIP_A = { n: 5, mean: 12.1, sd: 0.45 };
const FLIP_B = { n: 20, mean: 12.42, sd: 0.1 };

export default function SimWelchToggle() {
  const [preset, setPreset] = useState<'real' | 'flip'>('real');
  const [method, setMethod] = useState<'welch' | 'pooled'>('welch');

  const gA = preset === 'real' ? REAL_A : FLIP_A;
  const gB = preset === 'real' ? REAL_B : FLIP_B;

  const welch = useMemo(() => welchFromSummary(gA, gB), [gA, gB]);
  const pooled = useMemo(() => pooledFromSummary(gA, gB), [gA, gB]);

  const sdRatio = Math.max(gA.sd, gB.sd) / Math.min(gA.sd, gB.sd);
  const showWarning = sdRatio >= 2 && gA.n !== gB.n;

  return (
    <div data-sim="S11" className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-bold text-slate-900">
          S11: เปรียบเทียบ Welch vs Pooled
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setPreset('real')}
            className={`min-h-11 rounded-lg px-3 py-2 text-xs font-semibold ${
              preset === 'real'
                ? 'bg-sky-600 text-white'
                : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            ข้อมูลสาธิต (A/B)
          </button>
          <button
            type="button"
            onClick={() => setPreset('flip')}
            className={`min-h-11 rounded-lg px-3 py-2 text-xs font-semibold ${
              preset === 'flip'
                ? 'bg-sky-600 text-white'
                : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            สลับผล (กลุ่มเล็ก SD ใหญ่)
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="font-semibold text-slate-700">วิธีที่เลือกแสดงผลหลัก:</span>
        <button
          type="button"
          onClick={() => setMethod('welch')}
          className={`min-h-11 rounded-lg px-3 py-1.5 font-semibold ${
            method === 'welch'
              ? 'bg-slate-900 text-white'
              : 'border border-slate-300 bg-white text-slate-700'
          }`}
        >
          Welch (ค่าเริ่มต้น)
        </button>
        <button
          type="button"
          onClick={() => setMethod('pooled')}
          className={`min-h-11 rounded-lg px-3 py-1.5 font-semibold ${
            method === 'pooled'
              ? 'bg-slate-900 text-white'
              : 'border border-slate-300 bg-white text-slate-700'
          }`}
        >
          Pooled (สมมติ SD เท่ากัน)
        </button>
      </div>

      {showWarning && (
        <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
          คำเตือน: ขนาดตัวอย่างไม่เท่ากัน (n={gA.n} vs {gB.n}) และ SD ต่างกันมาก ({gA.sd.toFixed(2)} vs {gB.sd.toFixed(2)} mm) — วิธี Pooled อาจให้ p และช่วงความเชื่อมั่นต่างจาก Welch มาก
        </div>
      )}

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-100 text-slate-700">
            <tr>
              <th className="px-3 py-2">วิธี</th>
              <th className="px-3 py-2">t</th>
              <th className="px-3 py-2">df</th>
              <th className="px-3 py-2">p-value</th>
              <th className="px-3 py-2">CI95 (mm)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 font-mono">
            <tr className={method === 'welch' ? 'bg-sky-50 font-semibold' : ''}>
              <td className="px-3 py-2 font-sans">Welch</td>
              <td className="px-3 py-2">{welch.t.toFixed(4)}</td>
              <td className="px-3 py-2">{welch.df.toFixed(4)}</td>
              <td className="px-3 py-2">{(welch.p < 0.000001 ? '< 0.000001' : welch.p.toFixed(6))}</td>
              <td className="px-3 py-2">[{welch.ci[0].toFixed(4)}, {welch.ci[1].toFixed(4)}]</td>
            </tr>
            <tr className={method === 'pooled' ? 'bg-sky-50 font-semibold' : ''}>
              <td className="px-3 py-2 font-sans">Pooled</td>
              <td className="px-3 py-2">{pooled.t.toFixed(4)}</td>
              <td className="px-3 py-2">{pooled.df}</td>
              <td className="px-3 py-2">{(pooled.p < 0.000001 ? '< 0.000001' : pooled.p.toFixed(6))}</td>
              <td className="px-3 py-2">[{pooled.ci[0].toFixed(4)}, {pooled.ci[1].toFixed(4)}]</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
