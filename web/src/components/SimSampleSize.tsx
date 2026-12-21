import { useMemo, useState } from 'react';
import SimFrame from './SimFrame';
import { ciHalfWidth, power, powerCurve, requiredN, type PowerDesign } from '../lib/power';

const FALLBACK_NS = [5, 10, 20, 40, 64, 100];

function safeRequiredN(d: number, target: number, design: PowerDesign): string {
  try {
    return String(requiredN(d, target, design, 0.05));
  } catch {
    return '> 5000';
  }
}

export default function SimSampleSize() {
  const [design, setDesign] = useState<PowerDesign>('two-sample');
  const [n, setN] = useState<number>(6);
  const [delta, setDelta] = useState<number>(0.2);
  const [sd, setSd] = useState<number>(0.2);

  const d = delta / sd;

  const { currentPower, ciHalf, n80, n90, curve, fallbackRows } = useMemo(() => {
    const pwr = power(n, d, design, 0.05);
    const ci = ciHalfWidth(sd, n, design, 0.95);
    const req80 = safeRequiredN(d, 0.8, design);
    const req90 = safeRequiredN(d, 0.9, design);
    const pts = powerCurve(d, design, 100, 0.05);
    const rows = FALLBACK_NS.map((nv) => ({
      n: nv,
      powerPct: (power(nv, d, design, 0.05) * 100).toFixed(1),
    }));
    return {
      currentPower: pwr,
      ciHalf: ci,
      n80: req80,
      n90: req90,
      curve: pts,
      fallbackRows: rows,
    };
  }, [n, d, sd, design]);

  const powerPct = (currentPower * 100).toFixed(1);
  const isAdequate = currentPower >= 0.8;

  const resetDefaults = () => {
    setDesign('two-sample');
    setN(6);
    setDelta(0.2);
    setSd(0.2);
  };

  // SVG chart geometry (viewBox 0 0 600 260)
  const padL = 54;
  const padR = 20;
  const padT = 20;
  const padB = 42;
  const plotW = 600 - padL - padR;
  const plotH = 260 - padT - padB;
  const xOf = (nv: number) => padL + ((nv - 3) / (100 - 3)) * plotW;
  const yOf = (p: number) => padT + (1 - p) * plotH;

  const pathD = curve
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${xOf(pt.n).toFixed(1)} ${yOf(pt.power).toFixed(1)}`)
    .join(' ');
  const y80 = yOf(0.8);
  const curX = xOf(n);
  const curY = yOf(currentPower);

  const fallbackTable = (
    <table className="w-full text-left text-xs">
      <thead>
        <tr className="border-b border-slate-200 text-slate-600">
          <th className="py-1.5 pr-4">{design === 'two-sample' ? 'n ต่อกลุ่ม' : 'n (จำนวนคู่)'}</th>
          <th className="py-1.5">Power (%, d = {d.toFixed(2)}, α = 0.05)</th>
        </tr>
      </thead>
      <tbody>
        {fallbackRows.map((r) => (
          <tr key={r.n} className="border-b border-slate-100">
            <td className="py-1 pr-4 font-mono">{r.n}</td>
            <td className="py-1 font-mono">{r.powerPct}%</td>
          </tr>
        ))}
      </tbody>
    </table>
  );

  return (
    <SimFrame
      id="sim-s17"
      title="S17 · Sample-size & Power"
      instruction="ปรับรูปแบบการทดลอง ขนาดตัวอย่าง n ผลต่างขั้นต่ำที่สนใจ δ และส่วนเบี่ยงเบนมาตรฐาน SD เพื่อดูอำนาจการทดสอบ (power) และจำนวนตัวอย่างที่ต้องใช้"
      description={`กราฟแสดงความสัมพันธ์ระหว่างขนาดตัวอย่าง n (3 ถึง 100) กับ power (0% ถึง 100%) ปัจจุบันรูปแบบ ${design === 'two-sample' ? '2 กลุ่มอิสระ' : 'จับคู่'} n = ${n}, δ = ${delta.toFixed(2)} mm, SD = ${sd.toFixed(2)} mm (d = ${d.toFixed(2)}) ได้ power ${powerPct}%`}
      fallbackTable={fallbackTable}
    >
      <div data-sim="S17" className="rounded-xl border border-sky-200 bg-sky-50/60 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2" role="group" aria-label="รูปแบบการทดลอง">
            <button
              type="button"
              onClick={() => setDesign('two-sample')}
              aria-pressed={design === 'two-sample'}
              className={`min-h-11 rounded-lg px-3.5 text-xs font-semibold transition ${
                design === 'two-sample'
                  ? 'bg-sky-600 text-white shadow-sm'
                  : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              2 กลุ่มอิสระ
            </button>
            <button
              type="button"
              onClick={() => setDesign('paired')}
              aria-pressed={design === 'paired'}
              className={`min-h-11 rounded-lg px-3.5 text-xs font-semibold transition ${
                design === 'paired'
                  ? 'bg-sky-600 text-white shadow-sm'
                  : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              จับคู่
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={resetDefaults}
              className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              ตัวอย่างหน้าแรก (n = 6, δ = SD)
            </button>
            <button
              type="button"
              onClick={resetDefaults}
              className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              รีเซ็ต
            </button>
          </div>
        </div>

        <p className="mt-2 text-xs text-slate-600">
          {design === 'paired'
            ? 'โหมดจับคู่: SD คือส่วนเบี่ยงเบนมาตรฐานของผลต่างรายคู่ และ n คือจำนวนคู่'
            : 'โหมด 2 กลุ่มอิสระ: SD คือส่วนเบี่ยงเบนมาตรฐานภายในกลุ่ม และ n คือจำนวนชิ้นต่อกลุ่ม'}
          {' · '}
          <span className="font-semibold text-slate-700">α = 0.05 (สองด้าน, คงที่)</span>
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-slate-200 bg-white p-3">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
              <label htmlFor="s17-n">{design === 'paired' ? 'n (จำนวนคู่)' : 'n (ต่อกลุ่ม)'}</label>
              <span className="font-mono text-sky-700">{n}</span>
            </div>
            <input
              id="s17-n"
              type="range"
              min={3}
              max={100}
              step={1}
              value={n}
              onChange={(e) => setN(Number(e.target.value))}
              className="mt-2 min-h-11 w-full accent-sky-600"
            />
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-3">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
              <label htmlFor="s17-delta">δ (mm)</label>
              <span className="font-mono text-sky-700">{delta.toFixed(2)}</span>
            </div>
            <input
              id="s17-delta"
              type="range"
              min={0.05}
              max={0.6}
              step={0.01}
              value={delta}
              onChange={(e) => setDelta(Number(e.target.value))}
              className="mt-2 min-h-11 w-full accent-sky-600"
            />
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-3">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
              <label htmlFor="s17-sd">SD (mm)</label>
              <span className="font-mono text-sky-700">{sd.toFixed(2)}</span>
            </div>
            <input
              id="s17-sd"
              type="range"
              min={0.1}
              max={0.4}
              step={0.01}
              value={sd}
              onChange={(e) => setSd(Number(e.target.value))}
              className="mt-2 min-h-11 w-full accent-sky-600"
            />
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-4">
          <div className="rounded-lg border border-slate-200 bg-white p-3">
            <p className="text-xs text-slate-500">ขนาดผล d = δ/SD</p>
            <p className="mt-1 font-mono text-lg font-bold text-slate-900">{d.toFixed(2)}</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-3">
            <p className="text-xs text-slate-500">Power ที่ n = {n}</p>
            <p className={`mt-1 font-mono text-lg font-bold ${isAdequate ? 'text-emerald-700' : 'text-amber-700'}`}>
              {powerPct}%
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-3">
            <p className="text-xs text-slate-500">ครึ่งความกว้าง 95% CI</p>
            <p className="mt-1 font-mono text-lg font-bold text-slate-900">±{ciHalf.toFixed(4)} mm</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-3">
            <p className="text-xs text-slate-500">n ที่ต้องใช้ (80% / 90%)</p>
            <p className="mt-1 font-mono text-lg font-bold text-slate-900">
              {n80} / {n90}
            </p>
          </div>
        </div>

        <div
          className={`mt-3 rounded-lg border px-3 py-2 text-xs font-semibold ${
            isAdequate
              ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
              : 'border-amber-300 bg-amber-50 text-amber-800'
          }`}
        >
          {isAdequate
            ? `power ≥ 80% (${powerPct}%) — ขนาดตัวอย่างเพียงพอสำหรับตรวจจับผลต่างระดับนี้`
            : `power ต่ำกว่า 80% (${powerPct}%) — เสี่ยงพลาดไม่เจอผลต่างจริง ควรเพิ่ม n เป็นอย่างน้อย ${n80}`}
        </div>

        <div className="mt-4 rounded-lg border border-slate-200 bg-white p-3">
          <svg
            viewBox="0 0 600 260"
            className="h-auto w-full"
            role="img"
            aria-label={`กราฟ power เทียบขนาดตัวอย่าง n สำหรับ d = ${d.toFixed(2)} ที่ n = ${n} ได้ power ${powerPct}%`}
          >
            {/* Grid & 80% reference */}
            {[0, 0.25, 0.5, 0.75, 1].map((p) => (
              <g key={p}>
                <line x1={padL} y1={yOf(p)} x2={600 - padR} y2={yOf(p)} stroke="#e2e8f0" strokeWidth="1" />
                <text x={padL - 8} y={yOf(p) + 4} textAnchor="end" fontSize="12" fill="#475569">
                  {Math.round(p * 100)}%
                </text>
              </g>
            ))}
            <line
              x1={padL}
              y1={y80}
              x2={600 - padR}
              y2={y80}
              stroke="#0284c7"
              strokeWidth="1.5"
              strokeDasharray="6 4"
            />
            <text x={600 - padR - 4} y={y80 - 6} textAnchor="end" fontSize="12" fontWeight="700" fill="#0369a1">
              เป้า 80%
            </text>

            {/* X-axis ticks */}
            {[3, 20, 40, 60, 80, 100].map((nv) => (
              <g key={nv}>
                <line x1={xOf(nv)} y1={padT} x2={xOf(nv)} y2={260 - padB} stroke="#f1f5f9" strokeWidth="1" />
                <text x={xOf(nv)} y={260 - padB + 18} textAnchor="middle" fontSize="12" fill="#475569">
                  {nv}
                </text>
              </g>
            ))}
            <text x={padL + plotW / 2} y={254} textAnchor="middle" fontSize="12" fontWeight="600" fill="#334155">
              ขนาดตัวอย่าง n ({design === 'paired' ? 'จำนวนคู่' : 'ชิ้นต่อกลุ่ม'})
            </text>

            {/* Power curve */}
            <path d={pathD} fill="none" stroke="#0284c7" strokeWidth="2.5" />

            {/* Current point */}
            <line x1={curX} y1={curY} x2={curX} y2={260 - padB} stroke="#94a3b8" strokeWidth="1" strokeDasharray="3 3" />
            <circle cx={curX} cy={curY} r="5.5" fill={isAdequate ? '#059669' : '#d97706'} stroke="#ffffff" strokeWidth="2" />
          </svg>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-slate-600">
          ตัวเลขเป็นค่าประมาณ SD ต้องมาจากข้อมูลเดิมหรือการทดลองนำร่อง และห้ามใช้ power ย้อนหลังจากผลที่สังเกตเพื่ออธิบาย p
        </p>
      </div>
    </SimFrame>
  );
}
