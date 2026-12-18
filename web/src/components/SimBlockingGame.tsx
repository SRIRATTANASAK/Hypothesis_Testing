import { useMemo, useState } from 'react';
import { RCBD_DATA } from '../lib/data';
import { oneWayAnova, rcbdAnova } from '../lib/stats';

export default function SimBlockingGame() {
  const [usePreset, setUsePreset] = useState(true);
  const [nBlocks, setNBlocks] = useState(2);
  const [blockNoise, setBlockNoise] = useState(2.25);

  const { rcbd, crd } = useMemo(() => {
    if (usePreset) {
      const obs = RCBD_DATA.rows.map((r) => ({ block: r.block, treatment: r.method, value: r.value }));
      const a = RCBD_DATA.rows.filter((r) => r.method === 'A').map((r) => r.value);
      const b = RCBD_DATA.rows.filter((r) => r.method === 'B').map((r) => r.value);
      return { rcbd: rcbdAnova(obs), crd: oneWayAnova([a, b]) };
    }

    // Deterministic synthetic RCBD with nBlocks blocks, 2 treatments (A/B), 2 reps per cell
    const residuals = [-0.15, 0.15, -0.1, 0.1];
    const obs: Array<{ block: string; treatment: string; value: number }> = [];
    const a: number[] = [];
    const b: number[] = [];
    for (let bi = 0; bi < nBlocks; bi++) {
      const centered = nBlocks > 1 ? (bi / (nBlocks - 1) - 0.5) * blockNoise : 0;
      const bName = `B${bi + 1}`;
      const a1 = 49.0 + centered + residuals[0];
      const a2 = 49.0 + centered + residuals[1];
      const b1 = 49.85 + centered + residuals[2];
      const b2 = 49.85 + centered + residuals[3];
      obs.push(
        { block: bName, treatment: 'A', value: a1 },
        { block: bName, treatment: 'A', value: a2 },
        { block: bName, treatment: 'B', value: b1 },
        { block: bName, treatment: 'B', value: b2 },
      );
      a.push(a1, a2);
      b.push(b1, b2);
    }
    return { rcbd: rcbdAnova(obs), crd: oneWayAnova([a, b]) };
  }, [usePreset, nBlocks, blockNoise]);

  return (
    <div className="mt-4 rounded-xl border border-sky-200 bg-sky-50/60 p-4" data-sim="S15">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-sky-700">ตัวจำลอง S15 · Blocking Game (RCBD vs CRD)</p>
          <p className="text-sm text-slate-700">
            ปรับจำนวนบล็อกและขนาดนอยซ์ระหว่างบล็อก เพื่อเทียบตาราง RCBD กับ CRD แบบข้างต่อข้าง
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setUsePreset(true);
            setNBlocks(2);
            setBlockNoise(2.25);
          }}
          className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100"
        >
          ค่าตั้งต้นจาก CSV (8 รัน)
        </button>
      </div>

      <p className="mt-2 text-[11px] leading-relaxed text-slate-600">
        {usePreset
          ? 'ตัวเลขชุดนี้มาจากไฟล์ ht_rcbd.csv (8 รันสาธิต)'
          : 'ตัวเลขชุดนี้เป็นข้อมูลจำลองที่สร้างจากการปรับสไลเดอร์ ไม่ใช่ 8 รันสาธิต — ใช้ดูทิศทางของผลเท่านั้น กด “ค่าตั้งต้นจาก CSV” เพื่อกลับไปใช้ข้อมูลสาธิต'}
      </p>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <label className="block rounded-lg border border-slate-200 bg-white p-3 text-xs">
          <div className="flex justify-between font-semibold">
            <span>จำนวนบล็อก (Blocks)</span>
            <span className="font-mono text-sky-700">{usePreset ? 2 : nBlocks} บล็อก</span>
          </div>
          <input
            type="range"
            min={2}
            max={6}
            step={1}
            value={nBlocks}
            onChange={(e) => {
              setUsePreset(false);
              setNBlocks(Number(e.target.value));
            }}
            className="mt-2 w-full accent-sky-600"
          />
        </label>
        <label className="block rounded-lg border border-slate-200 bg-white p-3 text-xs">
          <div className="flex justify-between font-semibold">
            <span>นอยซ์ระหว่างบล็อก (mm)</span>
            <span className="font-mono text-sky-700">{(usePreset ? 2.25 : blockNoise).toFixed(2)} mm</span>
          </div>
          <input
            type="range"
            min={0}
            max={4}
            step={0.25}
            value={blockNoise}
            onChange={(e) => {
              setUsePreset(false);
              setBlockNoise(Number(e.target.value));
            }}
            className="mt-2 w-full accent-sky-600"
          />
        </label>
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-emerald-300 bg-white p-3 text-xs">
          <p className="font-bold text-emerald-800">RCBD (แยกบล็อกออก)</p>
          <ul className="mt-2 space-y-1 font-mono text-slate-800">
            <li>SS_treat = {rcbd.ssTreat.toFixed(3)} (df = {rcbd.dfTreat})</li>
            <li>SS_block = {rcbd.ssBlock.toFixed(3)} (df = {rcbd.dfBlock})</li>
            <li>SSE = {rcbd.sse.toFixed(3)} (df = {rcbd.dfError}) · MSE = {rcbd.mse.toFixed(3)}</li>
            <li className="font-bold text-emerald-700">
              F = {rcbd.fTreat.toFixed(2)} · {rcbd.pTreat < 0.0001 ? 'p < 0.0001' : `p = ${rcbd.pTreat.toFixed(4)}`}
            </li>
          </ul>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-3 text-xs">
          <p className="font-bold text-slate-700">CRD (ไม่แยกบล็อก — ชุดข้อมูลเดียวกัน)</p>
          <ul className="mt-2 space-y-1 font-mono text-slate-800">
            <li>SSB = {crd.ssb.toFixed(3)} (df = {crd.dfBetween})</li>
            <li>SSW = {crd.ssw.toFixed(3)} (df = {crd.dfWithin}) · MSW = {crd.msw.toFixed(3)}</li>
            <li className="font-bold text-rose-700">
              F = {crd.f.toFixed(2)} · {crd.p < 0.0001 ? 'p < 0.0001' : `p = ${crd.p.toFixed(4)}`}
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
