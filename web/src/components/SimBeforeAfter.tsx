import { useMemo, useState } from 'react';
import { BEFORE_AFTER_DATA } from '../lib/data';
import { mean, pairedT, welchT } from '../lib/stats';

interface SimBeforeAfterProps {
  allowUnpair: boolean;
}

const Y_MIN = 11.8;
const Y_MAX = 12.7;
const PLOT_TOP = 44;
const PLOT_BOTTOM = 320;
const X_BEFORE = 170;
const X_AFTER = 470;
const Y_TICKS = [11.8, 12.0, 12.2, 12.4, 12.6];

function yToSvg(val: number): number {
  const ratio = (val - Y_MIN) / (Y_MAX - Y_MIN);
  return PLOT_BOTTOM - ratio * (PLOT_BOTTOM - PLOT_TOP);
}

function formatP(p: number): string {
  return p < 0.000001 ? '< 0.000001' : p.toFixed(4);
}

export default function SimBeforeAfter({ allowUnpair }: SimBeforeAfterProps) {
  const [paired, setPaired] = useState<boolean>(true);
  const isPaired = allowUnpair ? paired : true;

  const { before, after } = BEFORE_AFTER_DATA;

  const pairedResult = useMemo(() => pairedT(before, after), [before, after]);
  const welchResult = useMemo(() => welchT(after, before), [after, before]);
  const meanBefore = useMemo(() => mean(before), [before]);
  const meanAfter = useMemo(() => mean(after), [after]);

  const activeCi = isPaired ? pairedResult.ci : welchResult.ci;
  const ciExcludesZero = activeCi[0] > 0 || activeCi[1] < 0;

  return (
    <div data-sim="S12" className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-slate-900">S12: Before–After Connector</p>
          <p className="mt-0.5 text-xs text-slate-600">
            {isPaired
              ? 'เส้นแต่ละเส้นคือชิ้นงานชิ้นเดิม วัดก่อนและหลังอบชุบ ผลต่างรายคู่ (หลัง − ก่อน) คือข้อมูลที่ใช้คำนวณ'
              : 'ซ่อนเส้นเชื่อม เทียบค่าเฉลี่ยสองกลุ่มราวกับเป็นคนละชิ้นงาน (Welch) ความผันผวนระหว่างชิ้นงานจึงปนเข้ามา'}
          </p>
        </div>

        {allowUnpair && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={isPaired}
              onClick={() => setPaired(true)}
              className={`min-h-11 rounded-lg px-3 py-2 text-xs font-semibold ${
                isPaired
                  ? 'bg-sky-600 text-white'
                  : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              จับคู่ (Paired)
            </button>
            <button
              type="button"
              aria-pressed={!isPaired}
              onClick={() => setPaired(false)}
              className={`min-h-11 rounded-lg px-3 py-2 text-xs font-semibold ${
                !isPaired
                  ? 'bg-sky-600 text-white'
                  : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              ไม่จับคู่ (Welch)
            </button>
          </div>
        )}
      </div>

      <div className="grid gap-3 md:grid-cols-2 items-start">
        <div className="rounded-lg border border-slate-200 bg-white p-2">
          <svg
            viewBox="0 0 640 360"
            preserveAspectRatio="xMidYMid meet"
            role="img"
            aria-label="กราฟเปรียบเทียบค่าก่อนและหลังอบชุบของชิ้นงาน 10 ชิ้น"
            className="w-full"
            style={{ maxHeight: '34vh', width: '100%' }}
          >
          {Y_TICKS.map((tick) => {
            const y = yToSvg(tick);
            return (
              <g key={tick}>
                <line
                  x1={80}
                  y1={y}
                  x2={580}
                  y2={y}
                  stroke="#e2e8f0"
                  strokeWidth={1}
                />
                <text
                  x={70}
                  y={y + 5}
                  textAnchor="end"
                  fontSize={14}
                  fill="#475569"
                >
                  {tick.toFixed(1)}
                </text>
              </g>
            );
          })}

          <text x={X_BEFORE} y={24} textAnchor="middle" fontSize={15} fontWeight="bold" fill="#0f172a">
            ก่อนอบชุบ
          </text>
          <text x={X_AFTER} y={24} textAnchor="middle" fontSize={15} fontWeight="bold" fill="#0f172a">
            หลังอบชุบ
          </text>

          {isPaired &&
            before.map((bVal, idx) => (
              <line
                key={`line-${idx}`}
                x1={X_BEFORE}
                y1={yToSvg(bVal)}
                x2={X_AFTER}
                y2={yToSvg(after[idx])}
                stroke="#475569"
                strokeWidth={2}
              />
            ))}

          {!isPaired && (
            <g>
              <line
                x1={X_BEFORE - 36}
                y1={yToSvg(meanBefore)}
                x2={X_BEFORE + 36}
                y2={yToSvg(meanBefore)}
                stroke="#d97706"
                strokeWidth={3}
              />
              <text
                x={X_BEFORE - 44}
                y={yToSvg(meanBefore) + 5}
                textAnchor="end"
                fontSize={14}
                fontWeight="bold"
                fill="#b45309"
              >
                {meanBefore.toFixed(3)}
              </text>

              <line
                x1={X_AFTER - 36}
                y1={yToSvg(meanAfter)}
                x2={X_AFTER + 36}
                y2={yToSvg(meanAfter)}
                stroke="#d97706"
                strokeWidth={3}
              />
              <text
                x={X_AFTER + 44}
                y={yToSvg(meanAfter) + 5}
                textAnchor="start"
                fontSize={14}
                fontWeight="bold"
                fill="#b45309"
              >
                {meanAfter.toFixed(3)}
              </text>
            </g>
          )}

          {before.map((bVal, idx) => (
            <circle
              key={`before-${idx}`}
              cx={X_BEFORE}
              cy={yToSvg(bVal)}
              r={5}
              fill="#0284c7"
            />
          ))}

          {after.map((aVal, idx) => (
            <circle
              key={`after-${idx}`}
              cx={X_AFTER}
              cy={yToSvg(aVal)}
              r={5}
              fill="#059669"
            />
          ))}
          </svg>
        </div>

        <div className="space-y-2">
          <div
            data-mode={isPaired ? 'paired' : 'welch'}
            className="overflow-x-auto rounded-lg border border-slate-200 bg-white"
          >
            <table className="w-full text-left text-sm">
              <tbody className="divide-y divide-slate-200">
                {isPaired ? (
                  <>
                    <tr>
                      <th className="px-3 py-1 font-semibold text-slate-700">d̄ (หลัง − ก่อน)</th>
                      <td data-stat="meanDiff" className="px-3 py-1 font-mono text-slate-900">
                        {pairedResult.meanDiff.toFixed(4)}
                      </td>
                    </tr>
                    <tr>
                      <th className="px-3 py-1 font-semibold text-slate-700">SD ของผลต่าง</th>
                      <td data-stat="sdDiff" className="px-3 py-1 font-mono text-slate-900">
                        {pairedResult.sdDiff.toFixed(4)}
                      </td>
                    </tr>
                    <tr>
                      <th className="px-3 py-1 font-semibold text-slate-700">t</th>
                      <td data-stat="t" className="px-3 py-1 font-mono text-slate-900">
                        {pairedResult.t.toFixed(4)}
                      </td>
                    </tr>
                    <tr>
                      <th className="px-3 py-1 font-semibold text-slate-700">df</th>
                      <td data-stat="df" className="px-3 py-1 font-mono text-slate-900">
                        {pairedResult.df}
                      </td>
                    </tr>
                    <tr>
                      <th className="px-3 py-1 font-semibold text-slate-700">p-value</th>
                      <td data-stat="p" className="px-3 py-1 font-mono text-slate-900">
                        {formatP(pairedResult.p)}
                      </td>
                    </tr>
                    <tr>
                      <th className="px-3 py-1 font-semibold text-slate-700">CI95 (mm)</th>
                      <td data-stat="ci" className="px-3 py-1 font-mono text-slate-900">
                        [{pairedResult.ci[0].toFixed(4)}, {pairedResult.ci[1].toFixed(4)}]
                      </td>
                    </tr>
                  </>
                ) : (
                  <>
                    <tr>
                      <th className="px-3 py-1 font-semibold text-slate-700">ผลต่างค่าเฉลี่ย (หลัง − ก่อน)</th>
                      <td data-stat="meanDiff" className="px-3 py-1 font-mono text-slate-900">
                        {welchResult.diff.toFixed(4)}
                      </td>
                    </tr>
                    <tr>
                      <th className="px-3 py-1 font-semibold text-slate-700">t</th>
                      <td data-stat="t" className="px-3 py-1 font-mono text-slate-900">
                        {welchResult.t.toFixed(4)}
                      </td>
                    </tr>
                    <tr>
                      <th className="px-3 py-1 font-semibold text-slate-700">df</th>
                      <td data-stat="df" className="px-3 py-1 font-mono text-slate-900">
                        {welchResult.df.toFixed(4)}
                      </td>
                    </tr>
                    <tr>
                      <th className="px-3 py-1 font-semibold text-slate-700">p-value</th>
                      <td data-stat="p" className="px-3 py-1 font-mono text-slate-900">
                        {formatP(welchResult.p)}
                      </td>
                    </tr>
                    <tr>
                      <th className="px-3 py-1 font-semibold text-slate-700">CI95 (mm)</th>
                      <td data-stat="ci" className="px-3 py-1 font-mono text-slate-900">
                        [{welchResult.ci[0].toFixed(4)}, {welchResult.ci[1].toFixed(4)}]
                      </td>
                    </tr>
                  </>
                )}
              </tbody>
            </table>
          </div>

          <p data-verdict className="text-xs font-medium text-slate-800">
            {ciExcludesZero
              ? 'CI95 ไม่รวม 0 จึงมีหลักฐานว่าค่าเฉลี่ยหลังอบชุบต่างจากก่อนอบชุบ'
              : 'CI95 รวม 0 จึงยังสรุปความต่างไม่ได้ ทั้งที่ทุกชิ้นงานหดตัวลง ความผันผวนระหว่างชิ้นงานปนเข้ามาใน SE'}
          </p>

          {allowUnpair && !isPaired && (
            <div className="rounded-lg border border-amber-300 bg-amber-50 p-2.5 text-xs font-medium text-amber-900">
              ไม่จับคู่ทำให้ p แย่ลงมาก — การออกแบบการเก็บข้อมูลต้องมาก่อนการคำนวณ
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
