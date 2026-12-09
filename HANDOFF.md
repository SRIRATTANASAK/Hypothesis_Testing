# HANDOFF.md — หลักสูตร Hypothesis Testing (ส่งต่องาน)

อัปเดต: 9 ธ.ค. 2026 · ผู้ส่งต่อ: น้องสีนวล (เลขาผู้ช่วยประสานงาน) · สถานะรวม: **P0 เสร็จ เว็บยังไม่ขึ้นจริง**

อ่านไฟล์นี้ก่อนลงมือทุกครั้ง ถ้าขัดกับ `design/*.md` ให้ `design/` เป็นแหล่งความจริงเรื่องตัวเลข แล้วแจ้งสีนวล

---

## 1. งานนี้คืออะไร

หลักสูตรอบรมออนไลน์ **Manufacturing Hypothesis Testing** (สถิติสำหรับวิศวกรโรงงาน) — เป็น **โปรเจกต์แยก** จาก `DOE_Training`
เนื้อหา: Variation → Probability → p-value → 2-Sample t → Paired t → ANOVA/CRD/RCBD (ไม่มี DOE ในหลักสูตรนี้)

| หัวข้อ | ค่า |
|---|---|
| โมดูล | 6 (H1–H6) |
| บท | 19 |
| เวลา | 440 นาที = 7.3 ชม. (อ่าน+ตัวจำลอง) + แบบฝึกหัด 190 นาที → 10.5 ชม. |
| quiz | 104 ข้อ |
| ตัวจำลอง | ออกแบบ 16 ตัว (S01–S16) · **เฟสแรกสร้าง 9 ตัวหลัก S01–S09** |
| เทคโนโลยี | Astro 5 (static) + React 19 islands + TypeScript + Tailwind 4 + Vitest |
| URL เป้าหมาย | https://srirattanasak.github.io/Hypothesis_Testing/ |

## 2. สถานะปัจจุบัน (9 ธ.ค. 2026)

| เฟส | สถานะ |
|---|---|
| ชุดออกแบบ (`design/` 6 เอกสาร + tools) | เสร็จ (8 ธ.ค. 2026) |
| **P0 web scaffold + แคตตาล็อก + CI** | **เสร็จ ปิดงานแล้ว** |
| P1 `stats.ts` + test เทียบค่าอ้างอิง | ยังไม่เริ่ม |
| P1.5 ชุดข้อมูล CSV 9 ไฟล์ | ยังไม่เริ่ม |
| P2–P5 บทเรียน + ตัวจำลอง S01–S09 | ยังไม่เริ่ม |
| P6 QA รวม | ยังไม่เริ่ม |
| P7 ขึ้น Pages | ยังไม่เริ่ม (ปิด gate ไว้) |
| เสียงบรรยาย | เลื่อน (ยังไม่เริ่ม ตามคำสั่งเจ้าของหลักสูตร) |

**หลักฐาน P0:** repo main = `ce937a9` · commit `e027cf3` scaffold → `1e14453` catalog → `b2f8029` pages → `cdac2a8` test → `6c37e95` CI → `8830b57` docs → `ce937a9` review fixes
CI run `48190409533` = `Test + build web/` success · `Deploy to GitHub Pages` **skipped**
ชุดหลักฐานเต็ม (ใบงาน ใบสั่งแก้ output ดิบ ปิดงาน): `D:\OpenBot\001_Deliverable\Hypothesis_Testing\P0_2026-12-09\`

## 3. ของที่มีในเว็บตอนนี้

```text
web/
├── astro.config.mjs        base: '/Hypothesis_Testing'
├── package.json            name: ht-training-web
└── src/
    ├── layouts/Layout.astro          ธีม + ฟอนต์ IBM Plex Sans Thai + lang="th"
    ├── components/Quiz.tsx           เกณฑ์ผ่านบท 70%
    ├── components/SimFrame.tsx       กรอบตัวจำลอง (ยังไม่มีตัวจำลองจริง)
    ├── components/ProgressPanel.tsx  ความคืบหน้าในเครื่อง (localStorage key ht-training:v1)
    ├── lib/course.ts                 แคตตาล็อก 6 โมดูล 19 บท (แหล่งความจริงของหน้าเว็บ)
    ├── lib/urls.ts                   withBase() / modulePath() สำหรับ sub-path
    ├── pages/index.astro             หน้าแรก
    ├── pages/path.astro              แผนการเรียน + ลิงก์ #lesson-id
    ├── pages/module/[slug].astro     หน้าบท h1..h6 (โครง: ยังไม่มีเนื้อหา 8 บล็อก)
    └── tests/course.test.ts          ตรึงแคตตาล็อกทีละบท + นาทีโมดูล + ยอดรวม
```

หน้าบทเป็น **โครง** โดยเจตนา — เนื้อหาบท ตัวจำลอง และ quiz จริงจะมาใน P2–P5

## 4. วิธีรัน / ทดสอบ / ปล่อยขึ้นเว็บ

```bash
cd web
npm ci            # ต้องผ่าน (lock ผูกกับแพ็กเกจ ht-training-web)
npm test          # ต้องเขียว — เทสต์ตรึงแคตตาล็อกทุกบท
npm run check     # astro check 0 error 0 warning
npm run dev       # เปิดดูในเครื่อง
npm run build     # 8 หน้าใน web/dist
```

**ขึ้นเว็บจริง (P7 เท่านั้น):** ต้องมีสองอย่างพร้อมกัน — Settings → Pages → Source = GitHub Actions, และ repo variable `PAGES_ENABLED = true`
จนกว่าจะอนุมัติ P7 **ห้ามตั้งค่านี้** · ตรวจว่าไม่ขึ้นจริงด้วย `curl -o /dev/null -w "%{http_code}" https://srirattanasak.github.io/Hypothesis_Testing/` ต้องได้ `404`

## 5. กฎที่ห้ามฝ่าฝืน (บทเรียนจาก P0)

1. **ห้ามแก้ `design/**` หรือ `Roadmap_source_modules_1_to_6.md`** — ถ้าตัวเลขในเว็บไม่ตรงเอกสาร ให้แก้เว็บ ไม่ใช่แก้เอกสาร และรายงานสีนวล
2. **ห้ามยกไฟล์จาก DOE_Training 4 ไฟล์นี้มา**: `web/src/lib/stats.ts`, `web/src/lib/reference.ts`, `web/src/components/LibPreview.tsx`, `web/tests/stats.test.ts` — ทั้งหมดผูกกับสูตร DOE และทำให้ build พัง
3. **ห้ามทับ `.gitignore` รากด้วยของ DOE** (ของ DOE มีกฎ `lib/` ที่เคยกลืน `web/src/lib`) — ใช้ `web/.gitignore` เท่านั้น
4. **เทสต์ต้องจับได้จริง** — ถ้าแก้ `course.ts` (นาที/จำนวนข้อ/ไฟล์ข้อมูล/ตัวจำลอง) `npm test` ต้องแดง ถ้าเขียวแปลว่าเทสต์อ่อน ให้เขียนเพิ่ม (เคยเกิดมาแล้วรอบ Gate 2)
5. `TOTAL_SIMS = 16` คือจำนวนที่ออกแบบ ส่วนที่สร้างจริงรอบแรก 9 ตัว — อย่าลดเลขนี้ให้ตรงกับจำนวนที่สร้าง
6. เกณฑ์ผ่านบท = **70%** (ตาม `design/01` §6) ไม่ใช่ 80%
7. ลิงก์ภายในต้องผ่าน `withBase()` / `modulePath()` เสมอ ไม่งั้นพังใต้ sub-path
8. ไม่มี backend / ไม่มีคีย์ / ไม่มี API ภายนอกในหน้าบทเรียน

## 6. งานถัดไป (เรียงตามลำดับที่เจ้าของอนุมัติ)

**P1 — `web/src/lib/stats.ts` + `web/tests/stats.test.ts`** (≈2 วัน)
- ฟังก์ชัน: t-test (Welch + pooled), paired t, one-way ANOVA, CRD/RCBD, binomial/Poisson/normal, power (noncentral t)
- ต้องให้ผลตรง `design/06_verification_targets.md`: Welch t −4.9193 p 0.000458 · pooled t −4.8608 p 0.000502 · paired t 21.1162 · ANOVA F 19.8095 (SSB 0.8320 + SSW 0.2520 = SST 1.0840) · binom P(X≥2)=0.264160 · Poisson P(X≤1)=0.199148 · normal P(X>10.35)=0.040059 · power n=20 = 0.869 (n=5 0.286 · n=10 0.562 · n=31 0.972)
- เกณฑ์: t/F ±0.0001, p ±1e−6 · **ห้ามแก้ตารางอ้างอิงตามโค้ด** — ไม่ตรงให้หยุดและรายงาน
- ตัวเลขชุดนี้สีนวลรันซ้ำด้วย SciPy 1.16.2 แล้ว ตรงทุกตัว (9 ธ.ค. 2026)

**P1.5 — `data/` 9 CSV** (`ht_dice_runs`, `ht_copq`, `ht_defect_counts`, `ht_fill_volume`, `ht_machine_ab`, `ht_before_after`, `ht_three_machines`, `ht_crd_shift`, `ht_rcbd`) สร้างด้วย `data/make_data.py` seed คงที่ · ชุดข้อมูลในตาราง H4–H6 ของ `design/06` ต้องตรงเป๊ะ

**P2–P5 — บทเรียน + ตัวจำลอง**: P2 = H1–H2 (S01–S06) · P3 = H3 (S07–S09, บทเสี่ยงสุด ต้องตรวจถ้อยคำ) · P4 = H4–H5 (S10–S12) · P5 = H6 (S13–S16)
ตัวจำลองจริงรอบแรก 9 ตัว S01–S09 ตามที่เจ้าของสั่ง (S10–S16 เลื่อน)

**P6 QA** — `npm test` + build + ไม่มีเนื้อหาล้นกรอบ + กดตัวจำลองเทียบค่าอ้างอิง + ลิงก์ข้าม DOE
**P7** — เปิด Pages ตามข้อ 4 แล้วยืนยันบนเว็บจริง

## 7. เรื่องที่ยังค้าง / รอเจ้าของตัดสิน

1. `design/01` §1 เขียน 7.6 + 2.9 ชม. แต่ `design/02` รวมได้ 7.3 ชม. (440 นาที) — เว็บใช้ 7.3 + 190 นาที = 10.5 ชม. **ยังไม่อนุญาตให้แก้เอกสาร**
2. จะสร้างตัวจำลอง S10–S16 ต่อเมื่อไหร่ (ตอนนี้จัดเป็นเฟสหลัง)
3. เสียงบรรยาย: ยังไม่เริ่ม รอเลือก engine
4. หน้า `/glossary` และ `/certificate` ที่ออกแบบไว้ใน `design/04` ยังไม่มี (จัดเข้า P6/P7)
5. ลำดับคิว: หลักสูตรนี้หยุดพักระหว่างที่ทีมทำ `DOE_Training` ให้จบก่อนตามคำสั่งเจ้าของ

## 8. ทีมและด่านตรวจ (สำหรับผู้รับงาน)

| บทบาท | ใคร | ทำอะไร |
|---|---|---|
| เจ้าของ/อนุมัติ | ปะป๊า | อนุมัติทุกเฟสก่อนเริ่ม |
| ประสานงาน/ใบงาน/ตรวจปิด | น้องสีนวล | เขียนใบงาน 7 หัวข้อ ส่งตรวจ ตรวจหลักฐานเอง ปิดงาน |
| ผู้ตรวจ | น้องน้ำฝน (Claude) | Gate 1 ความเป็นไปได้ · Gate 2 โค้ด/ตัวเลขหลักสูตร — ห้ามแก้ไฟล์ |
| ผู้ลงมือ | น้องมะลิ (Gemini) | เขียนโค้ดตามใบงาน เก็บหลักฐานเอง — ห้ามแก้ใบงาน ห้ามคิด requirement เอง |

**ห้ามข้ามสาย:** ปะป๊า → สีนวล → bot → สีนวล → ปะป๊า · bot ห้ามรายงานเจ้าของโดยตรง · ทุกงานต้องมี approve ก่อนลงมือ
งานระหว่างทางเก็บที่ `D:\OpenBot\_Team\tasks\<task_id>\` · งานที่ปิดแล้วเก็บที่ `D:\OpenBot\001_Deliverable\Hypothesis_Testing\`

## 9. เช็กลิสต์ก่อนส่งงานทุกครั้ง

- [ ] `npm ci` / `npm test` / `npm run check` / `npm run build` ผ่าน และแปะ output จริง
- [ ] `design/06_verification_targets.md` ยังไม่ถูกแก้ และตัวเลขในโค้ดตรงตาราง
- [ ] ไม่มีคำว่า DOE ตกค้างใน `web/src` ยกเว้นลิงก์ข้ามหลักสูตร 2 จุด (`Layout.astro`, `path.astro`)
- [ ] `PAGES_ENABLED` ไม่ถูกตั้ง ถ้าไม่ได้รับอนุมัติ P7
- [ ] หลักฐาน + ใบงาน + ผลตรวจ ครบในโฟลเดอร์งาน ก่อนแจ้งสีนวลปิดงาน

— จัดทำโดยน้องสีนวล 9 ธ.ค. 2026
