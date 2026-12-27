import { useMemo, useState } from 'react';
import { THREE_MACHINES_DATA } from '../lib/data';
import { oneWayAnova } from '../lib/stats';

function f4(n: number): string {
  return n.toFixed(4);
}

function f3(n: number): string {
  return n.toFixed(3);
}

function formatP(p: number): string {
  if (p < 0.0001) return '< 0.0001';
  return p.toFixed(4);
}

export default function SimVarianceDecomposer() {
  const [shiftA, setShiftA] = useState(0);
  const [shiftB, setShiftB] = useState(0);
  const [shiftC, setShiftC] = useState(0);

  const res = useMemo(() => {
    const a = THREE_MACHINES_DATA.a.map((v) => v + shiftA);
    const b = THREE_MACHINES_DATA.b.map((v) => v + shiftB);
    const c = THREE_MACHINES_DATA.c.map((v) => v + shiftC);
    return oneWayAnova([a, b, c]);
  }, [shiftA, shiftB, shiftC]);

  const ssbPct = res.sst > 0 ? (res.ssb / res.sst) * 100 : 0;
  const sswPct = res.sst > 0 ? (res.ssw / res.sst) * 100 : 0;
  const sumMatches = Math.abs(res.ssb + res.ssw - res.sst) < 1e-6;

  return (
    <div className="mt-4 rounded-xl border border-sky-200 bg-sky-50/60 p-4" data-sim="S13">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-sky-700">ตัวจำลอง S13 · Variance Decomposer</p>
          <p className="text-sm text-slate-700">
            เลื่อนค่าเฉลี่ยของเครื่อง A, B, C จากข้อมูลสาธิต (n = 6 ชิ้น/เครื่อง) แล้วดูสัดส่วน SSB / SSW และค่า F
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setShiftA(0);
            setShiftB(0);
            setShiftC(0);
          }}
          className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100"
        >
          ค่าตั้งต้นจาก CSV
        </button>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {[
          { label: 'เครื่อง A', val: shiftA, set: setShiftA, mean: res.groupMeans[0] },
          { label: 'เครื่อง B', val: shiftB, set: setShiftB, mean: res.groupMeans[1] },
          { label: 'เครื่อง C', val: shiftC, set: setShiftC, mean: res.groupMeans[2] },
        ].map((item) => (
          <label key={item.label} className="block rounded-lg border border-slate-200 bg-white p-3 text-xs">
            <div className="flex justify-between font-semibold text-slate-800">
              <span>{item.label}</span>
              <span className="font-mono text-sky-700">{f3(item.mean)} mm</span>
            </div>
            <input
              type="range"
              min={-0.6}
              max={0.6}
              step={0.05}
              value={item.val}
              onChange={(e) => item.set(Number(e.target.value))}
              className="mt-2 w-full accent-sky-600"
            />
            <div className="mt-1 text-[11px] text-slate-500">
              เลื่อน: {item.val >= 0 ? `+${item.val.toFixed(2)}` : item.val.toFixed(2)} mm
            </div>
          </label>
        ))}
      </div>

      <div className="mt-4 rounded-lg border border-slate-200 bg-white p-3">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
          <span>สัดส่วนความผันผวน: SSB ({ssbPct.toFixed(1)}%) vs SSW ({sswPct.toFixed(1)}%)</span>
          <span className="font-mono text-emerald-700">
            SSB + SSW = {f4(res.ssb + res.ssw)} {sumMatches ? '= SST ✓' : '≠ SST'}
          </span>
        </div>
        <div className="mt-2 flex h-5 w-full overflow-hidden rounded-full bg-slate-200">
          <div style={{ width: `${ssbPct}%` }} className="bg-sky-600 transition-all" />
          <div style={{ width: `${sswPct}%` }} className="bg-slate-400 transition-all" />
        </div>
      </div>

      <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-100 text-slate-700">
            <tr>
              <th className="px-3 py-2">แหล่งความผันผวน</th>
              <th className="px-3 py-2 font-mono">SS</th>
              <th className="px-3 py-2 font-mono">df</th>
              <th className="px-3 py-2 font-mono">MS</th>
              <th className="px-3 py-2 font-mono">F</th>
              <th className="px-3 py-2 font-mono">p-value</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 font-mono text-slate-800">
            <tr>
              <td className="px-3 py-2 font-sans font-semibold">ระหว่างกลุ่ม (Between)</td>
              <td className="px-3 py-2">{f4(res.ssb)}</td>
              <td className="px-3 py-2">{res.dfBetween}</td>
              <td className="px-3 py-2">{f4(res.msb)}</td>
              <td className="px-3 py-2 font-bold text-sky-700">{res.f.toFixed(2)}</td>
              <td className="px-3 py-2 font-bold text-sky-700">{formatP(res.p)}</td>
            </tr>
            <tr>
              <td className="px-3 py-2 font-sans font-semibold">ภายในกลุ่ม (Within)</td>
              <td className="px-3 py-2">{f4(res.ssw)}</td>
              <td className="px-3 py-2">{res.dfWithin}</td>
              <td className="px-3 py-2">{f4(res.msw)}</td>
              <td className="px-3 py-2">—</td>
              <td className="px-3 py-2">—</td>
            </tr>
            <tr className="bg-slate-50 font-semibold">
              <td className="px-3 py-2 font-sans">รวม (Total)</td>
              <td className="px-3 py-2">{f4(res.sst)}</td>
              <td className="px-3 py-2">{res.dfTotal}</td>
              <td className="px-3 py-2">—</td>
              <td className="px-3 py-2">—</td>
              <td className="px-3 py-2 font-sans text-xs">
                {res.p < 0.05 ? 'ปฏิเสธ H0 (มีหลักฐานว่าต่างกัน)' : 'ไม่พอปฏิเสธ H0'}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
