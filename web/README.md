# web — เว็บหลักสูตร Hypothesis Testing (Astro 5 + React 19 + TypeScript)

เว็บ static เรียน Manufacturing Hypothesis Testing 6 โมดูล (H1–H6) · ธีมเข้ม slate-950 + ฟอนต์ Noto Sans Thai ร่วมหน้าตากับ SPC_Training · ไม่มี backend · ไม่มีคีย์/ค่าบริการในนี้

## คำสั่งที่ใช้

```bash
cd web
npm install        # ครั้งแรก
npm test           # ตรวจแคตตาล็อกหลักสูตร (course.test.ts)
npm run build      # build static ลง dist/
npm run preview    # เปิดเว็บที่ build แล้ว (http://localhost:4321/Hypothesis_Testing/)
npm run check      # astro check: type error ใน .astro / .ts / .tsx
```

Node ≥ 22 · `base` ของเว็บคือ `/Hypothesis_Testing` (GitHub Pages project site)

## สถานะเฟส

| เฟส | ขอบเขต | สถานะ |
|---|---|---|
| P0 | โครง `web/`, Astro + TS + Tailwind, ฟอนต์ไทย, layout, `course.ts` (H1–H6, 9 บท, 48 ข้อ, 4.25 ชม.; H4 อยู่ระหว่างทำ), workflow CI | เสร็จ |
| P1 | `lib/stats.ts` + test (2-sample t, Welch/Pooled, tCDF/tQuantile; เหลือ paired t, ANOVA, power) | ทำบางส่วน (H4) |
| P1.5 | ชุดข้อมูล `data/*.csv` (`ht_machine_ab.csv` เสร็จแล้ว; เหลือชุดอื่น) | ทำบางส่วน (1/9) |
| P2–P5 | เนื้อหาบทเรียน H1–H3 (ทบทวน), H4 (เสร็จ), H5 (เสร็จ — ไม่มีซิม), H6 (ยังไม่เริ่ม) | ทำบางส่วน |
| P6 | QA a11y/Lighthouse/ตรวจตัวเลข | ยังไม่เริ่ม |
| P7 | เปิด GitHub Pages จริง | ยังไม่อนุมัติ |

## เครื่องเล่นบทเรียน (เหมือน SPC / DOE)

หน้าโมดูลทุกหน้าติดตั้งเครื่องเล่นแบบเดียวกับหลักสูตร SPC และ DOE: แถบตรึงบนจอแทนหัวเว็บ
เนื้อหาอยู่ในบัตรขาวใบเดียว และเนื้อหายาวถูกแบ่งเป็นหน้า ๆ อัตโนมัติจากโครงเดิม
(ภาพรวมโมดูล → แต่ละหัวข้อของบท → ตัวจำลอง → แบบฝึกหัด → quiz → สรุป) จึงไม่ต้องเขียนเนื้อหาใหม่
และถ้าปิด JavaScript ยังอ่านแบบยาวได้ครบ

| ส่วน | พฤติกรรม |
|---|---|
| หัวแถบ | ชื่อหลักสูตร · ป้าย `โมดูล H4` · ชื่อหน้าที่อ่าน · แถบความคืบหน้า `n / N` · `☰ สารบัญ` · `Resources` |
| ปุ่มเล่น | ▶ พร้อมเวลาประเมิน · «10 · 10» · ⟲ · 🔊 + สไลเดอร์ + % · AUTO · 1x · อ่านแบบยาว · CC |
| แถบเวลา | `‹` · ลากได้ · `›` · `0:00 / 0:17` |
| CC | ชื่อหัวข้อ + ประโยคแรกของหน้านั้น (ไม่เกิน 200 ตัวอักษร) |
| จำตำแหน่ง | ต่อโมดูล · ลิงก์ `#s3` เปิดตรงหน้า · คีย์ ← → , PageUp/PageDown , Home/End |

ไฟล์: `src/scripts/deck.ts` (ตัวเล่น) + บล็อก `.lp-*` ท้าย `src/styles/global.css`
ยังไม่มีไฟล์เสียงจริง หัวแถบจึงบอกตรง ๆ ว่า “ยังไม่มีไฟล์เสียง” และเวลาเดินด้วยนาฬิกาจำลอง
(อักษร ÷ 12 วินาที, ต่ำสุด 6 / สูงสุด 150 วินาที) — วาง `<audio data-slide-audio="n">` เมื่อมี mp3

## โครงไฟล์

```text
web/
├── astro.config.mjs          # site + base + tailwind plugin
├── src/
│   ├── lib/course.ts         # แคตตาล็อก H1–H6 (9 บท, 48 quiz, 4.25 ชม.; H4 อยู่ระหว่างทำ) ที่เดียว
│   ├── lib/progress.ts       # คะแนน/ความคืบหน้าใน localStorage (ht-training:v1)
│   ├── lib/urls.ts           # ลิงก์ภายใต้ base path
│   ├── components/           # Quiz, SimFrame, ProgressPanel (React islands)
│   ├── layouts/Layout.astro  # ฟอนต์ IBM Plex Sans Thai, nav, skip link
│   └── pages/                # index, path, module/[slug]
└── tests/course.test.ts      # ตรวจโครงสร้างหลักสูตรและตัวเลขจาก blueprint
```

## กติกาที่ห้ามฝ่าฝืน

- ตัวเลขในหน้าบทเรียนต้องมาจาก `data/*.csv` หรือค่าคงที่ที่อ้างใน `design/` เท่านั้น
- ไม่มี `.env` ไม่มีคีย์ ไม่เรียก API ภายนอกในหน้าบทเรียน
- ตัวจำลองใหม่ทุกตัวต้องมี test อย่างน้อย 1 เคส

## Deploy

`.github/workflows/pages.yml` ทำ 2 อย่างแยกกัน:
- `verify` — รันทุก push/PR: `npm ci` → `npm test` → `npm run build` (กันเว็บพัง)
- `deploy` — รันเฉพาะ push เข้า `main` **และ** เมื่อมีตัวแปร repo `PAGES_ENABLED=true` เท่านั้น
  (ต้องตั้ง Settings → Pages → Source = **GitHub Actions** ด้วย) — จนกว่าปะป๊าอนุมัติ P7 ตัว deploy จะถูก skip และ workflow เป็นเขียว
