import { useEffect, useState } from 'react';
import { CERT_PASS_PERCENT, certificateStatus } from '../lib/certificate';
import { ALL_LESSONS, MODULES, TOTAL_LESSONS } from '../lib/course';
import { EMPTY_PROGRESS, loadProgress, type ModuleProgress } from '../lib/progress';

const NAME_KEY = 'ht-training:name';
const LESSON_IDS = ALL_LESSONS.map((l) => l.id);
const LESSON_NUM_BY_ID = new Map(ALL_LESSONS.map((l) => [l.id, l.number]));

export default function CertificatePanel() {
  const [progress, setProgress] = useState<ModuleProgress>(EMPTY_PROGRESS);
  const [name, setName] = useState('');

  useEffect(() => {
    setProgress(loadProgress());
    try {
      const saved = localStorage.getItem(NAME_KEY);
      if (saved) setName(saved);
    } catch {
      // โหมดส่วนตัว
    }
  }, []);

  const handleNameChange = (value: string) => {
    setName(value);
    try {
      localStorage.setItem(NAME_KEY, value);
    } catch {
      // โหมดส่วนตัว
    }
  };

  const status = certificateStatus(progress, LESSON_IDS, name);
  const progressPercent = status.total > 0 ? Math.round((status.done / status.total) * 100) : 0;
  const remainingNumbers = status.remainingIds
    .map((id) => LESSON_NUM_BY_ID.get(id) ?? id)
    .join(', ');
  const todayText = new Date().toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <section className="no-print rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <h1 className="text-xl font-bold text-slate-900">ใบประกาศจบหลักสูตร</h1>
        <p className="mt-1 text-sm text-slate-600">
          สร้างในเครื่องคุณเอง — ไม่มีข้อมูลส่งออกไปที่ใด · เรียนครบ {TOTAL_LESSONS} บท (H4–H7)
          และทำ quiz ท้ายบทครบทุกบท คะแนนเฉลี่ย ≥ {CERT_PASS_PERCENT}% จึงออกใบประกาศได้
        </p>
        <p className="mt-1 text-xs text-slate-500">
          H1–H3 เป็นบททบทวนที่เรียนต่อที่หลักสูตร SPC_Training จึงไม่นับในเกณฑ์
        </p>

        <div className="mt-4">
          <label htmlFor="cert-learner-name" className="block text-sm font-medium text-slate-800">
            ชื่อ-นามสกุลบนใบประกาศ
          </label>
          <input
            id="cert-learner-name"
            type="text"
            value={name}
            onChange={(e) => handleNameChange(e.target.value)}
            placeholder="เช่น สมชาย ใจดี"
            className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
          />
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <p className="text-xs text-slate-500">เรียนจบแล้ว</p>
            <p className="mt-0.5 text-lg font-bold text-slate-900">
              {status.done}/{status.total}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <p className="text-xs text-slate-500">ความคืบหน้า</p>
            <p className="mt-0.5 text-lg font-bold text-slate-900">{progressPercent}%</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <p className="text-xs text-slate-500">quiz เฉลี่ย</p>
            <p className="mt-0.5 text-lg font-bold text-slate-900">{status.quizPercent}%</p>
          </div>
        </div>

        <div className="mt-4">
          {!status.allDone ? (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
              <p className="font-medium">
                ยังเรียนไม่ครบ — เหลืออีก {status.remainingIds.length} บท (ทำ quiz ท้ายบทให้ครบ)
              </p>
              <p className="mt-1 text-xs text-amber-800">บทที่เหลือ: {remainingNumbers}</p>
            </div>
          ) : !status.passed ? (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
              quiz เฉลี่ยยังไม่ถึง {CERT_PASS_PERCENT}% (ตอนนี้ {status.quizPercent}%) — ทำ quiz
              ซ้ำได้
            </div>
          ) : !status.hasName ? (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
              ใส่ชื่อก่อนจึงจะออกใบประกาศได้
            </div>
          ) : (
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-11 cursor-pointer items-center rounded-lg bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500"
            >
              พิมพ์ / บันทึกเป็น PDF
            </button>
          )}
        </div>
      </section>

      <article
        aria-label="ใบประกาศจบหลักสูตร Hypothesis Testing"
        className={`rounded-2xl border-2 border-slate-800 bg-white p-8 text-center text-slate-900 shadow-sm print:border-slate-900 print:shadow-none ${
          status.eligible ? '' : 'opacity-60'
        }`}
      >
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-700">
          Certificate of completion
        </p>
        <h2 className="mt-2 text-2xl font-extrabold text-slate-900">
          หลักสูตร Hypothesis Testing
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          สำหรับวิศวกรโรงงาน · {MODULES.length} โมดูล {TOTAL_LESSONS} บท
        </p>

        <div className="my-6 border-y border-slate-200 py-5">
          <p className="text-xs text-slate-500">ขอมอบให้</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{name.trim() || '—'}</p>
          <p className="mt-3 text-sm text-slate-700">
            เรียนจบครบ {TOTAL_LESSONS} บท · คะแนน quiz เฉลี่ย {status.quizPercent}%
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-2">
          {MODULES.map((m) => (
            <span
              key={m.id}
              className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs text-slate-700"
            >
              {m.code} {m.title.split(' — ')[0]}
            </span>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>วันที่ออก: {todayText}</span>
          <span>ตรวจสอบในเครื่องที่ออกใบประกาศนี้เท่านั้น</span>
        </div>
      </article>
    </div>
  );
}
