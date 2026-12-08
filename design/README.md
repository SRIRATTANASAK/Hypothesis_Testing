# Hypothesis Testing Course — ชุดออกแบบบทเรียนออนไลน์ (โปรเจกต์แยก)

หลักสูตร **Manufacturing Hypothesis Testing** — จาก Variation ถึง ANOVA
แยกออกมาจาก repo `DOE_Training` ตามที่ปะป๊าอนุมัติ (8 ธ.ค. 2026) เพื่อให้แต่ละหลักสูตรโฟกัสเรื่องเดียว

> สถานะ: **แบบร่างเพื่อขออนุมัติ + ยังไม่มี repo บน GitHub** (ต้องสร้าง repo ว่างชื่อ `Hypothesis_Testing` ก่อน push)

## เอกสารในชุดนี้

| ไฟล์ | เนื้อหา |
|---|---|
| [01_course_design.md](01_course_design.md) | ภาพรวมหลักสูตร 6 โมดูล 19 บท ≈10.5 ชม. · ผลลัพธ์ 5 ข้อ · การวัดผล |
| [02_module_blueprints.md](02_module_blueprints.md) | พิมพ์เขียวรายโมดูล: บท/เวลา/ตัวจำลอง/ข้อมูล/quiz (16 ตัวจำลอง ≈104 ข้อ) |
| [03_interaction_specs.md](03_interaction_specs.md) | สเปกตัวจำลอง S01–S16 (ปรับอะไร แสดงอะไร สูตร เกณฑ์ตรวจ) |
| [04_technical_architecture.md](04_technical_architecture.md) | Astro 5 + React 19 + TS, โครงโฟลเดอร์, URL, มือถือ/การเข้าถึง, deploy Pages |
| [05_implementation_plan.md](05_implementation_plan.md) | แผน 8 เฟส ≈16 วันทำงาน (~3.5–4 สัปดาห์) + เกณฑ์เสร็จ + ความเสี่ยง |
| [06_verification_targets.md](06_verification_targets.md) | ค่าอ้างอิงจริงจาก SciPy สำหรับตรวจตัวเลข |
| [tools/](tools/) | `ht_reference_values.py` + ผลรันที่บันทึกไว้ |

## เนื้อหาที่มา

ย้ายมาจาก roadmap เดิม `Manufacturing_Statistics_Training_Roadmap_Probability_to_DOE.md`
Module 1–6 (variation · probability · p-value · t-test · paired t · ANOVA/CRD/RCBD) — **ครบ ไม่มีหัวข้อตกหล่น**
Module 7–12 (DOE) อยู่ในอีก repo: `SRIRATTANASAK/DOE_Training`

## ความสัมพันธ์กับหลักสูตร DOE

- DOE มีด่านตรวจ **D0** (30 นาที) ที่ลิงก์กลับมาที่นี่ (H3–H6) สำหรับคนที่ยังอ่าน p-value/t/F ไม่คล่อง
- จบหลักสูตรนี้แล้วต่อยอดด้วย DOE — ไม่ต้องเรียนซ้ำ

## ลำดับที่แนะนำ

DOE ก่อน (ปะป๊าเน้น) แล้วค่อยสร้างหลักสูตรนี้ — หรือสลับได้ ถ้าเปลี่ยนลำดับต้องแจ้งสีนวลเพื่อคุมคิวงาน
