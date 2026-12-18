import { useMemo, useState } from 'react';
import { MACHINE_AB_DATA } from '../lib/data';
import { mean, sdSample, welchFromSummary } from '../lib/stats';

const DEFAULT_A = {
  n: MACHINE_AB_DATA.a.length,
  mean: mean(MACHINE_AB_DATA.a),
  sd: sdSample(MACHINE_AB_DATA.a),
};

const DEFAULT_B = {
  n: MACHINE_AB_DATA.b.length,
  mean: mean(MACHINE_AB_DATA.b),
  sd: sdSample(MACHINE_AB_DATA.b),
};

function illustrativeDots(m: number, s: number, n: number): number[] {
  const count = Math.min(n, 15);
  const pts: number[] = [];
  for (let i = 0; i < count; i++) {
    const u = count === 1 ? 0 : (i / (count - 1)) * 2 - 1; // deterministic [-1, 1]
    pts.push(m + u * s * 1.35);
  }
  return pts;
}

export default function SimTwoSampleLine() {
  const [meanA, setMeanA] = useState(DEFAULT_A.mean);
  const [sdA, setSdA] = useState(DEFAULT_A.sd);
  const [nA, setNA] = useState(DEFAULT_A.n);

  const [meanB, setMeanB] = useState(DEFAULT_B.mean);
  const [sdB, setSdB] = useState(DEFAULT_B.sd);
  const [nB, setNB] = useState(DEFAULT_B.n);

  function resetToReal() {
    setMeanA(DEFAULT_A.mean);
    setSdA(DEFAULT_A.sd);
    setNA(DEFAULT_A.n);
    setMeanB(DEFAULT_B.mean);
    setSdB(DEFAULT_B.sd);
    setNB(DEFAULT_B.n);
  }

  const res = useMemo(
    () =>
      welchFromSummary(
        { n: nA, mean: meanA, sd: sdA },
        { n: nB, mean: meanB, sd: sdB },
      ),
    [nA, meanA, sdA, nB, meanB, sdB],
  );

  const dotsA = useMemo(() => illustrativeDots(meanA, sdA, nA), [meanA, sdA, nA]);
  const dotsB = useMemo(() => illustrativeDots(meanB, sdB, nB), [meanB, sdB, nB]);

  const minX = 11.0;
  const maxX = 14.0;
  const toSvgX = (v: number) => {
    const clamped = Math.max(minX, Math.min(maxX, v));
    return 40 + ((clamped - minX) / (maxX - minX)) * 520;
  };

  return (
    <div data-sim="S10" className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-bold text-slate-900">
          S10: Virtual Production Line (Welch 2-Sample t)
        </p>
        <button
          type="button"
          onClick={resetToReal}
          className="min-h-11 rounded-lg bg-sky-600 px-3 py-2 text-xs font-semibold text-white hover:bg-sky-500"
        >
          ค่าตั้งต้น (ข้อมูลสาธิต)
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2 rounded-lg border border-slate-200 bg-white p-3">
          <p className="text-xs font-bold text-sky-700">เครื่อง A</p>
          <label className="block text-xs text-slate-700">
            Mean A: <span className="font-mono font-semibold">{meanA.toFixed(4)}</span> mm
            <input
              type="range"
              min={11.5}
              max={13.5}
              step={0.01}
              value={meanA}
              onChange={(e) => setMeanA(Number(e.target.value))}
              className="mt-1 w-full"
            />
          </label>
          <label className="block text-xs text-slate-700">
            SD A: <span className="font-mono font-semibold">{sdA.toFixed(4)}</span> mm
            <input
              type="range"
              min={0.05}
              max={0.8}
              step={0.01}
              value={sdA}
              onChange={(e) => setSdA(Number(e.target.value))}
              className="mt-1 w-full"
            />
          </label>
          <label className="block text-xs text-slate-700">
            n A: <span className="font-mono font-semibold">{nA}</span>
            <input
              type="range"
              min={2}
              max={30}
              step={1}
              value={nA}
              onChange={(e) => setNA(Number(e.target.value))}
              className="mt-1 w-full"
            />
          </label>
        </div>

        <div className="space-y-2 rounded-lg border border-slate-200 bg-white p-3">
          <p className="text-xs font-bold text-amber-700">เครื่อง B</p>
          <label className="block text-xs text-slate-700">
            Mean B: <span className="font-mono font-semibold">{meanB.toFixed(4)}</span> mm
            <input
              type="range"
              min={11.5}
              max={13.5}
              step={0.01}
              value={meanB}
              onChange={(e) => setMeanB(Number(e.target.value))}
              className="mt-1 w-full"
            />
          </label>
          <label className="block text-xs text-slate-700">
            SD B: <span className="font-mono font-semibold">{sdB.toFixed(4)}</span> mm
            <input
              type="range"
              min={0.05}
              max={0.8}
              step={0.01}
              value={sdB}
              onChange={(e) => setSdB(Number(e.target.value))}
              className="mt-1 w-full"
            />
          </label>
          <label className="block text-xs text-slate-700">
            n B: <span className="font-mono font-semibold">{nB}</span>
            <input
              type="range"
              min={2}
              max={30}
              step={1}
              value={nB}
              onChange={(e) => setNB(Number(e.target.value))}
              className="mt-1 w-full"
            />
          </label>
        </div>
      </div>

      {/* Results */}
      <div
        aria-live="polite"
        className="grid grid-cols-2 gap-2 rounded-lg border border-slate-200 bg-white p-3 text-xs sm:grid-cols-5"
      >
        <div>
          <span className="text-slate-500">diff (A−B)</span>
          <p className="font-mono font-bold text-slate-900">{res.diff.toFixed(4)} mm</p>
        </div>
        <div>
          <span className="text-slate-500">Welch t</span>
          <p className="font-mono font-bold text-slate-900">{res.t.toFixed(4)}</p>
        </div>
        <div>
          <span className="text-slate-500">df</span>
          <p className="font-mono font-bold text-slate-900">{res.df.toFixed(4)}</p>
        </div>
        <div>
          <span className="text-slate-500">p-value</span>
          <p className="font-mono font-bold text-slate-900">{(res.p < 0.000001 ? '< 0.000001' : res.p.toFixed(6))}</p>
        </div>
        <div className="col-span-2 sm:col-span-1">
          <span className="text-slate-500">CI95</span>
          <p className="font-mono font-bold text-slate-900">
            [{res.ci[0].toFixed(4)}, {res.ci[1].toFixed(4)}]
          </p>
        </div>
      </div>

      {/* Deterministic illustrative dot plot */}
      <div className="rounded-lg border border-slate-200 bg-white p-3">
        <svg viewBox="0 0 600 120" className="h-28 w-full" role="img" aria-label="Dot plot ภาพประกอบเครื่อง A และ B">
          <line x1="40" y1="95" x2="560" y2="95" stroke="#94a3b8" strokeWidth="1" />
          {[11.5, 12.0, 12.5, 13.0, 13.5].map((tick) => (
            <g key={tick}>
              <line x1={toSvgX(tick)} y1="92" x2={toSvgX(tick)} y2="98" stroke="#64748b" strokeWidth="1" />
              <text x={toSvgX(tick)} y="112" textAnchor="middle" fontSize="10" fill="#475569">
                {tick.toFixed(1)}
              </text>
            </g>
          ))}
          <text x="10" y="38" fontSize="11" fontWeight="bold" fill="#0369a1">A</text>
          {dotsA.map((v, i) => (
            <circle key={`a-${i}`} cx={toSvgX(v)} cy={35} r="4" fill="#0284c7" opacity="0.85" />
          ))}
          <text x="10" y="72" fontSize="11" fontWeight="bold" fill="#b45309">B</text>
          {dotsB.map((v, i) => (
            <circle key={`b-${i}`} cx={toSvgX(v)} cy={68} r="4" fill="#d97706" opacity="0.85" />
          ))}
        </svg>
        <p className="mt-1 text-xs text-slate-500">
          * จุดบนกราฟเป็นภาพประกอบแบบคงที่ (Deterministic illustrative points) เพื่อช่วยเห็นตำแหน่งคร่าวๆ ไม่ได้ใช้คำนวณค่า t/p
        </p>
      </div>

      {/* Visually hidden accessible table */}
      <div className="sr-only">
        <table>
          <caption>ผลลัพธ์ 2-Sample Welch t-test ปัจจุบัน</caption>
          <thead>
            <tr>
              <th>diff</th>
              <th>t</th>
              <th>df</th>
              <th>p</th>
              <th>CI95</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{res.diff.toFixed(4)}</td>
              <td>{res.t.toFixed(4)}</td>
              <td>{res.df.toFixed(4)}</td>
              <td>{(res.p < 0.000001 ? '< 0.000001' : res.p.toFixed(6))}</td>
              <td>[{res.ci[0].toFixed(4)}, {res.ci[1].toFixed(4)}]</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
