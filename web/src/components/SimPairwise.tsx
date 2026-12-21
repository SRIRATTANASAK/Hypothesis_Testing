import { useMemo, useState } from 'react';
import SimFrame from './SimFrame';
import { THREE_MACHINES_DATA } from '../lib/data';
import { mean } from '../lib/stats';
import { studentizedRangeQuantile, tukeyPairwise } from '../lib/tukey';

const PAIR_LABELS = ['A − B', 'A − C', 'B − C'] as const;
const K_RANGE = [2, 3, 4, 5, 6] as const;

function formatSigned4(n: number): string {
  const prefix = n > 0 ? '+' : '';
  return `${prefix}${n.toFixed(4)}`;
}

function formatP(p: number): string {
  if (p < 0.001) {
    return '< 0.001';
  }
  return p.toFixed(4);
}

interface QRow {
  k: number;
  q: number;
}

export default function SimPairwise() {
  const [shiftA, setShiftA] = useState(0);
  const [shiftB, setShiftB] = useState(0);
  const [shiftC, setShiftC] = useState(0);
  const [qTable, setQTable] = useState<QRow[] | null>(null);
  const [isComputingQ, setIsComputingQ] = useState(false);

  const resetAll = () => {
    setShiftA(0);
    setShiftB(0);
    setShiftC(0);
  };

  const { meanA, meanB, meanC, tukey } = useMemo(() => {
    const a = THREE_MACHINES_DATA.a.map((v) => v + shiftA);
    const b = THREE_MACHINES_DATA.b.map((v) => v + shiftB);
    const c = THREE_MACHINES_DATA.c.map((v) => v + shiftC);
    return {
      meanA: mean(a),
      meanB: mean(b),
      meanC: mean(c),
      tukey: tukeyPairwise([a, b, c]),
    };
  }, [shiftA, shiftB, shiftC]);

  const handleComputeQ = () => {
    if (isComputingQ) return;
    setIsComputingQ(true);
    setQTable([]);
    const results: QRow[] = [];

    const step = (idx: number) => {
      if (idx >= K_RANGE.length) {
        setIsComputingQ(false);
        return;
      }
      const k = K_RANGE[idx];
      const q = studentizedRangeQuantile(0.95, k, 15);
      results.push({ k, q });
      setQTable([...results]);
      setTimeout(() => step(idx + 1), 0);
    };

    setTimeout(() => step(0), 0);
  };

  const fallbackTable = (
    <table className="w-full text-left text-xs">
      <thead>
        <tr className="border-b border-slate-200 text-slate-600">
          <th className="py-1.5 pr-4">คู่</th>
          <th className="py-1.5 pr-4">ผลต่าง (mm)</th>
          <th className="py-1.5 pr-4">95% CI [ต่ำ, สูง]</th>
          <th className="py-1.5">p ปรับแล้ว</th>
        </tr>
      </thead>
      <tbody>
        {tukey.pairs.map((pair, idx) => (
          <tr key={PAIR_LABELS[idx]} className="border-b border-slate-100 font-mono">
            <td className="py-1 pr-4 font-sans font-semibold">{PAIR_LABELS[idx]}</td>
            <td className="py-1 pr-4">{formatSigned4(pair.diff)}</td>
            <td className="py-1 pr-4">
              [{formatSigned4(pair.ci[0])}, {formatSigned4(pair.ci[1])}]
            </td>
            <td className="py-1">{formatP(pair.p)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );

  // Forest plot geometry (viewBox 0 0 600 200)
  const plotPadL = 88;
  const plotPadR = 24;
  const plotW = 600 - plotPadL - plotPadR;
  const axisMin = -1.4;
  const axisMax = 1.4;
  const toX = (v: number) => plotPadL + ((v - axisMin) / (axisMax - axisMin)) * plotW;
  const zeroX = toX(0);
  const rowYs = [46, 92, 138];
  const ticks = [-1.4, -0.7, 0, 0.7, 1.4];

  const forestAriaLabel = `กราฟ forest plot แสดงผลต่างค่าเฉลี่ยและช่วงความเชื่อมั่น 95% ของ 3 คู่: ${tukey.pairs
    .map(
      (p, i) =>
        `${PAIR_LABELS[i]} เท่ากับ ${formatSigned4(p.diff)} ช่วง [${formatSigned4(p.ci[0])}, ${formatSigned4(p.ci[1])}]`,
    )
    .join(', ')}`;

  return (
    <SimFrame
      id="sim-s13-pairwise"
      title="S13 · โหมดรายคู่ (Tukey)"
      instruction="เลื่อนสไลเดอร์เพื่อปรับค่าเฉลี่ยของเครื่อง A, B, C แล้วสังเกตค่า HSD และช่วงความเชื่อมั่น 95% ของแต่ละคู่เทียบกับเส้น 0"
      description="กราฟ forest plot แสดงผลต่างค่าเฉลี่ยและ 95% CI ของคู่ A−B, A−C และ B−C พร้อมตัวคูณ q วิกฤตและค่า HSD"
      fallbackTable={fallbackTable}
    >
      <div className="space-y-4" data-sim="S13" data-mode="pairwise">
        {/* Controls */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-700">
              ปรับค่าเฉลี่ยของแต่ละเครื่อง (ข้อมูลตั้งต้นจาก CSV, n = 6 ชิ้น/เครื่อง)
            </p>
            <button
              type="button"
              onClick={resetAll}
              className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              ค่าตั้งต้นจาก CSV
            </button>
          </div>

          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {[
              { label: 'เครื่อง A', shift: shiftA, setShift: setShiftA, avg: meanA },
              { label: 'เครื่อง B', shift: shiftB, setShift: setShiftB, avg: meanB },
              { label: 'เครื่อง C', shift: shiftC, setShift: setShiftC, avg: meanC },
            ].map((item) => (
              <label key={item.label} className="block rounded-lg border border-slate-200 bg-white p-3">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                  <span>{item.label}</span>
                  <span className="font-mono text-sky-700">
                    เฉลี่ย {item.avg.toFixed(3)} mm ({item.shift >= 0 ? '+' : ''}
                    {item.shift.toFixed(2)})
                  </span>
                </div>
                <input
                  type="range"
                  min={-0.6}
                  max={0.6}
                  step={0.05}
                  value={item.shift}
                  onChange={(e) => item.setShift(Number(e.target.value))}
                  className="mt-2 w-full accent-sky-600"
                />
              </label>
            ))}
          </div>
        </div>

        {/* Summary metrics */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <p className="text-xs font-medium text-slate-600">MSW</p>
            <p className="mt-0.5 font-mono text-sm font-bold text-slate-900">
              {tukey.msw.toFixed(6)}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <p className="text-xs font-medium text-slate-600">df ภายในกลุ่ม</p>
            <p className="mt-0.5 font-mono text-sm font-bold text-slate-900">{tukey.dfWithin}</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <p className="text-xs font-medium text-slate-600">ตัวคูณ q วิกฤต (k = 3)</p>
            <p className="mt-0.5 font-mono text-sm font-bold text-slate-900">
              {tukey.qCrit.toFixed(4)}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <p className="text-xs font-medium text-slate-600">HSD (mm)</p>
            <p className="mt-0.5 font-mono text-sm font-bold text-sky-700">
              {tukey.hsd !== null ? tukey.hsd.toFixed(4) : '—'}
            </p>
          </div>
        </div>

        {/* Pairwise table */}
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white p-3">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-bold text-slate-700">
                <th className="py-2 pr-4">คู่เปรียบเทียบ</th>
                <th className="py-2 pr-4">ผลต่าง (mm)</th>
                <th className="py-2 pr-4">95% CI [ต่ำ, สูง]</th>
                <th className="py-2">p ปรับแล้ว</th>
              </tr>
            </thead>
            <tbody>
              {tukey.pairs.map((pair, idx) => (
                <tr key={PAIR_LABELS[idx]} className="border-b border-slate-100 font-mono text-slate-800">
                  <td className="py-2 pr-4 font-sans font-semibold">{PAIR_LABELS[idx]}</td>
                  <td className="py-2 pr-4">{formatSigned4(pair.diff)}</td>
                  <td className="py-2 pr-4">
                    [{formatSigned4(pair.ci[0])}, {formatSigned4(pair.ci[1])}]
                  </td>
                  <td className="py-2">{formatP(pair.p)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Forest plot */}
        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <svg
            viewBox="0 0 600 200"
            className="w-full"
            role="img"
            aria-label={forestAriaLabel}
          >
            {/* Axis line */}
            <line x1={plotPadL} y1={164} x2={600 - plotPadR} y2={164} stroke="#94a3b8" strokeWidth={1.5} />

            {/* Zero reference line */}
            <line
              x1={zeroX}
              y1={18}
              x2={zeroX}
              y2={164}
              stroke="#dc2626"
              strokeWidth={1.5}
              strokeDasharray="4 4"
            />

            {/* Ticks */}
            {ticks.map((t) => {
              const x = toX(t);
              return (
                <g key={t}>
                  <line x1={x} y1={164} x2={x} y2={170} stroke="#64748b" strokeWidth={1.2} />
                  <text
                    x={x}
                    y={184}
                    textAnchor="middle"
                    fontSize={12}
                    fill="#334155"
                    fontFamily="ui-monospace, monospace"
                  >
                    {t === 0 ? '0' : t.toFixed(1)}
                  </text>
                </g>
              );
            })}

            <text
              x={plotPadL + plotW / 2}
              y={197}
              textAnchor="middle"
              fontSize={12}
              fill="#475569"
              fontWeight={600}
            >
              ผลต่างค่าเฉลี่ย (mm)
            </text>

            {/* Rows */}
            {tukey.pairs.map((pair, idx) => {
              const y = rowYs[idx];
              const xLo = toX(Math.max(axisMin, Math.min(axisMax, pair.ci[0])));
              const xHi = toX(Math.max(axisMin, Math.min(axisMax, pair.ci[1])));
              const xDiff = toX(Math.max(axisMin, Math.min(axisMax, pair.diff)));
              return (
                <g key={PAIR_LABELS[idx]}>
                  <text
                    x={plotPadL - 12}
                    y={y + 4}
                    textAnchor="end"
                    fontSize={13}
                    fontWeight={700}
                    fill="#0f172a"
                  >
                    {PAIR_LABELS[idx]}
                  </text>
                  <line x1={xLo} y1={y} x2={xHi} y2={y} stroke="#0284c7" strokeWidth={3} strokeLinecap="round" />
                  <line x1={xLo} y1={y - 6} x2={xLo} y2={y + 6} stroke="#0284c7" strokeWidth={2} />
                  <line x1={xHi} y1={y - 6} x2={xHi} y2={y + 6} stroke="#0284c7" strokeWidth={2} />
                  <circle cx={xDiff} cy={y} r={5} fill="#0369a1" stroke="#ffffff" strokeWidth={1.5} />
                </g>
              );
            })}
          </svg>
        </div>

        {/* q by k section */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm font-bold text-slate-900">ตัวคูณ q เปลี่ยนตามจำนวนกลุ่ม</h4>
            <button
              type="button"
              onClick={handleComputeQ}
              disabled={isComputingQ}
              className="min-h-11 rounded-lg border border-sky-600 bg-sky-600 px-3 text-xs font-semibold text-white hover:bg-sky-700 disabled:opacity-60"
            >
              {isComputingQ ? 'กำลังคำนวณ…' : 'คำนวณ q สำหรับ k = 2 ถึง 6 (df = 15)'}
            </button>
          </div>
          <p className="mt-1.5 text-xs text-slate-600">
            จำนวนกลุ่มมากขึ้น ตัวคูณใหญ่ขึ้น CI รายคู่จึงกว้างขึ้นเพื่อคุมความเสี่ยงรวม
          </p>

          {qTable && qTable.length > 0 && (
            <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200 bg-white p-2">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-600">
                    <th className="py-1.5 pr-4">จำนวนกลุ่ม (k)</th>
                    <th className="py-1.5">ตัวคูณ q (df = 15, α = 0.05)</th>
                  </tr>
                </thead>
                <tbody>
                  {qTable.map((row) => (
                    <tr key={row.k} className="border-b border-slate-100 font-mono text-slate-800">
                      <td className="py-1 pr-4">{row.k}</td>
                      <td className="py-1">{row.q.toFixed(4)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Permanent warning */}
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
          ใช้ Tukey หลัง ANOVA มีนัยสำคัญ ข้อมูลใกล้ปกติ และความแปรปรวนใกล้เคียงกัน ถ้าความแปรปรวนต่างกันมากให้ดู Games-Howell
        </div>
      </div>
    </SimFrame>
  );
}
