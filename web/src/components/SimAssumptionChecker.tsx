import { useMemo, useState } from 'react';
import SimFrame from './SimFrame';
import { SKEWED_DATA } from '../lib/data';
import {
  SKEWED_SHAPIRO_P,
  boxplotStats,
  histogramCounts,
  mannWhitney,
  normalQqPoints,
  quantile,
  skewness,
} from '../lib/assumptions';
import { mean, sdSample, welchT } from '../lib/stats';

function formatShapiroP(p: number): string {
  if (p < 0.001) {
    return p.toExponential(1);
  }
  return p.toFixed(3);
}

function formatTestP(p: number): string {
  if (p < 0.0001) {
    return '< 0.0001';
  }
  return p.toFixed(6);
}

interface GroupSummary {
  n: number;
  mean: number;
  median: number;
  sd: number;
  skew: number;
  shapiroP: number;
}

function summarizeGroup(vals: readonly number[], shapiroP: number): GroupSummary {
  return {
    n: vals.length,
    mean: mean(vals),
    median: quantile(vals, 0.5),
    sd: sdSample(vals),
    skew: skewness(vals),
    shapiroP,
  };
}

export default function SimAssumptionChecker() {
  const [trimOutlier, setTrimOutlier] = useState(false);
  const [useLog, setUseLog] = useState(false);

  const resetAll = () => {
    setTrimOutlier(false);
    setUseLog(false);
  };

  const {
    aVals,
    bVals,
    summaryA,
    summaryB,
    histA,
    histB,
    histStart,
    histWidth,
    histBins,
    boxA,
    boxB,
    qqA,
    qqB,
    welch,
    mw,
  } = useMemo(() => {
    const rawA = SKEWED_DATA.a;
    const rawB = trimOutlier ? SKEWED_DATA.b.filter((v) => v < 50) : SKEWED_DATA.b;
    const a = useLog ? rawA.map((v) => Math.log(v)) : rawA;
    const b = useLog ? rawB.map((v) => Math.log(v)) : rawB;

    const shapiroKey =
      trimOutlier && useLog
        ? 'trimlog'
        : trimOutlier
          ? 'trim'
          : useLog
            ? 'log'
            : 'raw';
    const shapiro = SKEWED_SHAPIRO_P[shapiroKey];

    const hStart = useLog ? 2.4 : 10;
    const hWidth = useLog ? 0.2 : 5;
    const hBins = useLog ? 9 : 10;

    return {
      aVals: a,
      bVals: b,
      summaryA: summarizeGroup(a, shapiro.a),
      summaryB: summarizeGroup(b, shapiro.b),
      histA: histogramCounts(a, hStart, hWidth, hBins),
      histB: histogramCounts(b, hStart, hWidth, hBins),
      histStart: hStart,
      histWidth: hWidth,
      histBins: hBins,
      boxA: boxplotStats(a),
      boxB: boxplotStats(b),
      qqA: normalQqPoints(a),
      qqB: normalQqPoints(b),
      welch: welchT(a, b),
      mw: mannWhitney(a, b),
    };
  }, [trimOutlier, useLog]);

  const unitLabel = useLog ? 'ln(นาที)' : 'นาที';
  const modeLabel = `${trimOutlier ? 'ตัด 57.8' : 'รวมทุกค่า'} · ${useLog ? 'แปลง ln' : 'หน่วยนาที'}`;

  const fallbackTable = (
    <table className="w-full text-left text-xs">
      <thead>
        <tr className="border-b border-slate-200 text-slate-600">
          <th className="py-1.5 pr-4">กลุ่ม ({modeLabel})</th>
          <th className="py-1.5 pr-3">n</th>
          <th className="py-1.5 pr-3">ค่าเฉลี่ย</th>
          <th className="py-1.5 pr-3">มัธยฐาน</th>
          <th className="py-1.5 pr-3">SD</th>
          <th className="py-1.5 pr-3">Skewness</th>
          <th className="py-1.5">Shapiro–Wilk p</th>
        </tr>
      </thead>
      <tbody>
        {[
          { label: 'กะ A', s: summaryA },
          { label: 'กะ B', s: summaryB },
        ].map((row) => (
          <tr key={row.label} className="border-b border-slate-100 font-mono">
            <td className="py-1 pr-4 font-sans font-semibold">{row.label}</td>
            <td className="py-1 pr-3">{row.s.n}</td>
            <td className="py-1 pr-3">{row.s.mean.toFixed(3)}</td>
            <td className="py-1 pr-3">{row.s.median.toFixed(3)}</td>
            <td className="py-1 pr-3">{row.s.sd.toFixed(3)}</td>
            <td className="py-1 pr-3">{row.s.skew.toFixed(3)}</td>
            <td className="py-1">{formatShapiroP(row.s.shapiroP)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );

  // 1) Histogram geometry (viewBox 0 0 600 210)
  const histPadL = 44;
  const histPadR = 16;
  const histPadT = 22;
  const histPadB = 36;
  const histW = 600 - histPadL - histPadR;
  const histH = 210 - histPadT - histPadB;
  const maxCount = Math.max(4, ...histA, ...histB);
  const binW = histW / histBins;

  // 2) Boxplot geometry (viewBox 0 0 600 170)
  const boxPadL = 70;
  const boxPadR = 24;
  const boxW = 600 - boxPadL - boxPadR;
  const boxMin = useLog ? 2.4 : 10;
  const boxMax = useLog ? 4.2 : 60;
  const boxX = (v: number) => boxPadL + ((v - boxMin) / (boxMax - boxMin)) * boxW;
  const boxTicks = useLog ? [2.4, 2.8, 3.2, 3.6, 4.0] : [10, 20, 30, 40, 50, 60];

  // 3) Normal Q-Q geometry (viewBox 0 0 600 230)
  const qqPadL = 54;
  const qqPadR = 24;
  const qqPadT = 20;
  const qqPadB = 38;
  const qqW = 600 - qqPadL - qqPadR;
  const qqH = 230 - qqPadT - qqPadB;
  const qqAllSamples = [...aVals, ...bVals];
  const qqMinY = Math.min(...qqAllSamples);
  const qqMaxY = Math.max(...qqAllSamples);
  const qqSpanY = Math.max(0.1, qqMaxY - qqMinY);
  const qqLoY = qqMinY - qqSpanY * 0.08;
  const qqHiY = qqMaxY + qqSpanY * 0.08;
  const qqX = (z: number) => qqPadL + ((z + 2.2) / 4.4) * qqW;
  const qqY = (v: number) => qqPadT + (1 - (v - qqLoY) / (qqHiY - qqLoY)) * qqH;

  const qqRefLine = (pts: { theoretical: number; sample: number }[]) => {
    const tVals = pts.map((p) => p.theoretical);
    const sVals = pts.map((p) => p.sample);
    const t1 = quantile(tVals, 0.25);
    const t3 = quantile(tVals, 0.75);
    const s1 = quantile(sVals, 0.25);
    const s3 = quantile(sVals, 0.75);
    const slope = t3 !== t1 ? (s3 - s1) / (t3 - t1) : 0;
    const intercept = s1 - slope * t1;
    const zStart = -2.0;
    const zEnd = 2.0;
    return {
      x1: qqX(zStart),
      y1: qqY(slope * zStart + intercept),
      x2: qqX(zEnd),
      y2: qqY(slope * zEnd + intercept),
    };
  };

  const qqLineA = qqRefLine(qqA);
  const qqLineB = qqRefLine(qqB);

  return (
    <SimFrame
      id="sim-s18"
      title="S18 · Assumption Checker"
      instruction="สลับปุ่มตัดค่าสุดโต่ง 57.8 ออกจากกะ B และปุ่มแปลง ln เพื่อสังเกตการเปลี่ยนแปลงของกราฟ ค่าสถิติบรรยาย และผลทดสอบ Welch กับ Mann-Whitney"
      description={`ตัวจำลองตรวจข้อสมมติฐานของข้อมูลเวลาซ่อมต่อเคส กะ A (n=${summaryA.n}) และกะ B (n=${summaryB.n}) ปัจจุบัน: ${modeLabel}`}
      fallbackTable={fallbackTable}
    >
      <div data-sim="S18" className="space-y-4 rounded-xl border border-sky-200 bg-sky-50/60 p-4">
        {/* Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2" role="group" aria-label="ตัวเลือกการจัดการข้อมูล">
            <button
              type="button"
              onClick={() => setTrimOutlier((prev) => !prev)}
              aria-pressed={trimOutlier}
              className={`min-h-11 rounded-lg px-3.5 text-xs font-semibold transition ${
                trimOutlier
                  ? 'bg-sky-600 text-white shadow-sm'
                  : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              ตัดค่าสุดโต่ง 57.8 ออกจากกะ B
            </button>
            <button
              type="button"
              onClick={() => setUseLog((prev) => !prev)}
              aria-pressed={useLog}
              className={`min-h-11 rounded-lg px-3.5 text-xs font-semibold transition ${
                useLog
                  ? 'bg-sky-600 text-white shadow-sm'
                  : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              แปลง ln
            </button>
          </div>
          <button
            type="button"
            onClick={resetAll}
            className="min-h-11 rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            รีเซ็ต
          </button>
        </div>

        {/* Descriptive stats A vs B */}
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            { label: 'กะ A', badgeClass: 'text-sky-700', s: summaryA },
            { label: 'กะ B', badgeClass: 'text-amber-700', s: summaryB },
          ].map((grp) => (
            <div key={grp.label} className="rounded-lg border border-slate-200 bg-white p-3 text-xs">
              <p className={`font-bold ${grp.badgeClass}`}>
                {grp.label} (n = {grp.s.n}) · หน่วย {unitLabel}
              </p>
              <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5 text-slate-700">
                <div>
                  <dt className="text-slate-500">ค่าเฉลี่ย</dt>
                  <dd className="font-mono font-semibold text-slate-900">{grp.s.mean.toFixed(3)}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">มัธยฐาน</dt>
                  <dd className="font-mono font-semibold text-slate-900">{grp.s.median.toFixed(3)}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">SD</dt>
                  <dd className="font-mono font-semibold text-slate-900">{grp.s.sd.toFixed(3)}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Skewness</dt>
                  <dd className="font-mono font-semibold text-slate-900">{grp.s.skew.toFixed(3)}</dd>
                </div>
                <div className="col-span-2 border-t border-slate-100 pt-1.5">
                  <dt className="text-slate-500">Shapiro–Wilk p (ข้อมูลประกอบ (คำนวณจาก scipy ล่วงหน้า))</dt>
                  <dd className="font-mono font-semibold text-slate-900">
                    {formatShapiroP(grp.s.shapiroP)}
                  </dd>
                </div>
              </dl>
            </div>
          ))}
        </div>

        {/* 1) Histogram */}
        <div className="rounded-lg border border-slate-200 bg-white p-3">
          <p className="mb-1 text-xs font-semibold text-slate-700">
            1) Histogram เปรียบเทียบกะ A และกะ B ({unitLabel})
          </p>
          <svg
            viewBox="0 0 600 210"
            className="h-auto w-full"
            role="img"
            aria-label={`Histogram ของกะ A และกะ B ในโหมด ${modeLabel}`}
          >
            <line x1={histPadL} y1={histPadT} x2={histPadL} y2={histPadT + histH} stroke="#cbd5e1" strokeWidth="1" />
            <line x1={histPadL} y1={histPadT + histH} x2={histPadL + histW} y2={histPadT + histH} stroke="#cbd5e1" strokeWidth="1" />

            {Array.from({ length: histBins }).map((_, idx) => {
              const x0 = histPadL + idx * binW;
              const hA = (histA[idx] / maxCount) * histH;
              const hB = (histB[idx] / maxCount) * histH;
              const barW = Math.max(4, binW * 0.38);
              const binStart = histStart + idx * histWidth;
              return (
                <g key={idx}>
                  <rect
                    x={x0 + 2}
                    y={histPadT + histH - hA}
                    width={barW}
                    height={hA}
                    fill="#0284c7"
                    opacity="0.85"
                    rx="2"
                  />
                  <rect
                    x={x0 + 4 + barW}
                    y={histPadT + histH - hB}
                    width={barW}
                    height={hB}
                    fill="#d97706"
                    opacity="0.85"
                    rx="2"
                  />
                  <text
                    x={x0 + binW / 2}
                    y={histPadT + histH + 16}
                    fontSize="12"
                    fill="#475569"
                    textAnchor="middle"
                  >
                    {useLog ? binStart.toFixed(1) : binStart}
                  </text>
                </g>
              );
            })}

            <text x={histPadL + 10} y={16} fontSize="12" fontWeight="600" fill="#0284c7">
              ■ กะ A
            </text>
            <text x={histPadL + 70} y={16} fontSize="12" fontWeight="600" fill="#d97706">
              ■ กะ B
            </text>
          </svg>
        </div>

        {/* 2) Boxplot */}
        <div className="rounded-lg border border-slate-200 bg-white p-3">
          <p className="mb-1 text-xs font-semibold text-slate-700">
            2) Boxplot บนแกนเดียวกัน ({unitLabel}) พร้อมรั้ว 1.5×IQR และจุดสุดโต่ง
          </p>
          <svg
            viewBox="0 0 600 170"
            className="h-auto w-full"
            role="img"
            aria-label={`Boxplot ของกะ A และกะ B ในโหมด ${modeLabel}`}
          >
            <line x1={boxPadL} y1={134} x2={boxPadL + boxW} y2={134} stroke="#cbd5e1" strokeWidth="1.5" />
            {boxTicks.map((t) => (
              <g key={t}>
                <line x1={boxX(t)} y1={134} x2={boxX(t)} y2={140} stroke="#94a3b8" strokeWidth="1" />
                <text x={boxX(t)} y={156} fontSize="12" fill="#475569" textAnchor="middle">
                  {useLog ? t.toFixed(1) : t}
                </text>
              </g>
            ))}

            {[
              { label: 'กะ A', y: 46, stats: boxA, stroke: '#0284c7', fill: '#e0f2fe' },
              { label: 'กะ B', y: 98, stats: boxB, stroke: '#d97706', fill: '#fef3c7' },
            ].map((row) => {
              const xLow = boxX(row.stats.whiskerLow);
              const xQ1 = boxX(row.stats.q1);
              const xMed = boxX(row.stats.median);
              const xQ3 = boxX(row.stats.q3);
              const xHigh = boxX(row.stats.whiskerHigh);
              const xLF = Math.max(boxPadL, boxX(row.stats.lowerFence));
              const xUF = Math.min(boxPadL + boxW, boxX(row.stats.upperFence));
              return (
                <g key={row.label}>
                  <text x={16} y={row.y + 4} fontSize="13" fontWeight="700" fill="#0f172a">
                    {row.label}
                  </text>
                  <line x1={xLF} y1={row.y - 18} x2={xLF} y2={row.y + 18} stroke="#94a3b8" strokeDasharray="3 3" strokeWidth="1" />
                  <line x1={xUF} y1={row.y - 18} x2={xUF} y2={row.y + 18} stroke="#94a3b8" strokeDasharray="3 3" strokeWidth="1" />
                  <line x1={xLow} y1={row.y} x2={xQ1} y2={row.y} stroke={row.stroke} strokeWidth="2" />
                  <line x1={xQ3} y1={row.y} x2={xHigh} y2={row.y} stroke={row.stroke} strokeWidth="2" />
                  <line x1={xLow} y1={row.y - 8} x2={xLow} y2={row.y + 8} stroke={row.stroke} strokeWidth="2" />
                  <line x1={xHigh} y1={row.y - 8} x2={xHigh} y2={row.y + 8} stroke={row.stroke} strokeWidth="2" />
                  <rect
                    x={xQ1}
                    y={row.y - 13}
                    width={Math.max(2, xQ3 - xQ1)}
                    height={26}
                    fill={row.fill}
                    stroke={row.stroke}
                    strokeWidth="2"
                    rx="3"
                  />
                  <line x1={xMed} y1={row.y - 13} x2={xMed} y2={row.y + 13} stroke={row.stroke} strokeWidth="3" />
                  {row.stats.outliers.map((o, i) => (
                    <circle
                      key={i}
                      cx={boxX(o)}
                      cy={row.y}
                      r="4.5"
                      fill="#dc2626"
                      stroke="#ffffff"
                      strokeWidth="1"
                    />
                  ))}
                </g>
              );
            })}
          </svg>
        </div>

        {/* 3) Normal Q-Q Plot */}
        <div className="rounded-lg border border-slate-200 bg-white p-3">
          <p className="mb-1 text-xs font-semibold text-slate-700">
            3) Normal Q-Q Plot (แกน x = theoretical quantile, แกน y = ค่าจริงในหน่วย {unitLabel})
          </p>
          <svg
            viewBox="0 0 600 230"
            className="h-auto w-full"
            role="img"
            aria-label={`Normal Q-Q Plot ของกะ A และกะ B ในโหมด ${modeLabel}`}
          >
            <line x1={qqPadL} y1={qqPadT} x2={qqPadL} y2={qqPadT + qqH} stroke="#cbd5e1" strokeWidth="1" />
            <line x1={qqPadL} y1={qqPadT + qqH} x2={qqPadL + qqW} y2={qqPadT + qqH} stroke="#cbd5e1" strokeWidth="1" />

            {[-2, -1, 0, 1, 2].map((z) => (
              <g key={z}>
                <line x1={qqX(z)} y1={qqPadT + qqH} x2={qqX(z)} y2={qqPadT + qqH + 4} stroke="#94a3b8" strokeWidth="1" />
                <text x={qqX(z)} y={qqPadT + qqH + 18} fontSize="12" fill="#475569" textAnchor="middle">
                  {z}
                </text>
              </g>
            ))}

            <line
              x1={qqLineA.x1}
              y1={qqLineA.y1}
              x2={qqLineA.x2}
              y2={qqLineA.y2}
              stroke="#0284c7"
              strokeDasharray="4 3"
              strokeWidth="1.5"
            />
            <line
              x1={qqLineB.x1}
              y1={qqLineB.y1}
              x2={qqLineB.x2}
              y2={qqLineB.y2}
              stroke="#d97706"
              strokeDasharray="4 3"
              strokeWidth="1.5"
            />

            {qqA.map((pt, idx) => (
              <circle key={`a-${idx}`} cx={qqX(pt.theoretical)} cy={qqY(pt.sample)} r="3.8" fill="#0284c7" />
            ))}
            {qqB.map((pt, idx) => (
              <circle key={`b-${idx}`} cx={qqX(pt.theoretical)} cy={qqY(pt.sample)} r="3.8" fill="#d97706" />
            ))}

            <text x={qqPadL + 10} y={16} fontSize="12" fontWeight="600" fill="#0284c7">
              ● กะ A
            </text>
            <text x={qqPadL + 70} y={16} fontSize="12" fontWeight="600" fill="#d97706">
              ● กะ B
            </text>
          </svg>
        </div>

        {/* Test results (numbers only, no decision) */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-slate-200 bg-white p-3 text-xs">
            <p className="font-bold text-slate-900">Welch&apos;s t-test (A เทียบ B)</p>
            <dl className="mt-2 space-y-1 text-slate-700">
              <div className="flex justify-between">
                <dt>t</dt>
                <dd className="font-mono font-semibold text-slate-900">{welch.t.toFixed(4)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>df</dt>
                <dd className="font-mono font-semibold text-slate-900">{welch.df.toFixed(3)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>p-value</dt>
                <dd className="font-mono font-semibold text-slate-900">{formatTestP(welch.p)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>ผลต่าง A − B ({unitLabel})</dt>
                <dd className="font-mono font-semibold text-slate-900">{welch.diff.toFixed(3)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>95% CI ({unitLabel})</dt>
                <dd className="font-mono font-semibold text-slate-900">
                  [{welch.ci[0].toFixed(3)}, {welch.ci[1].toFixed(3)}]
                </dd>
              </div>
              {useLog && (
                <div className="flex justify-between border-t border-slate-100 pt-1">
                  <dt>อัตราส่วนค่าเฉลี่ยเรขาคณิต A/B</dt>
                  <dd className="font-mono font-semibold text-slate-900">
                    {Math.exp(welch.diff).toFixed(3)} [{Math.exp(welch.ci[0]).toFixed(3)}, {Math.exp(welch.ci[1]).toFixed(3)}]
                  </dd>
                </div>
              )}
            </dl>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-3 text-xs">
            <p className="font-bold text-slate-900">Mann-Whitney U test (A เทียบ B)</p>
            <dl className="mt-2 space-y-1 text-slate-700">
              <div className="flex justify-between">
                <dt>U (u1)</dt>
                <dd className="font-mono font-semibold text-slate-900">{mw.u1}</dd>
              </div>
              <div className="flex justify-between">
                <dt>p-value</dt>
                <dd className="font-mono font-semibold text-slate-900">{formatTestP(mw.p)}</dd>
              </div>
            </dl>
            <p className="mt-2 text-slate-600">
              Mann-Whitney ใช้อันดับ จึงไม่เปลี่ยนเมื่อแปลง ln และไม่ได้ตอบเรื่องผลต่างค่าเฉลี่ยโดยตรง
            </p>
          </div>
        </div>

        {/* Permanent warnings */}
        <div className="space-y-1.5 rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
          <p className="font-semibold">
            ตัวอย่างมีเพียง 15 ค่าต่อกลุ่ม ให้ดูภาพประกอบเสมอ Shapiro–Wilk เป็นข้อมูลประกอบ ไม่ใช่ตัวตัดสิน
          </p>
          <p className="font-semibold">
            ห้ามลบค่าสุดโต่งโดยไม่หาสาเหตุและไม่บันทึกเหตุผล
          </p>
        </div>
      </div>
    </SimFrame>
  );
}
