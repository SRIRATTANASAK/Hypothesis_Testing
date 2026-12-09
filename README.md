# Hypothesis Testing Training (Manufacturing Statistics)

หลักสูตรอบรมออนไลน์สำหรับวิศวกรโรงงาน: Variation, Probability, Hypothesis Testing,
2-Sample t-Test, Paired t-Test และ ANOVA (CRD/RCBD)

โปรเจกต์นี้เป็น **โปรเจกต์แยก** จาก `SRIRATTANASAK/DOE_Training` (ซึ่งเหลือ DOE หลักสูตรเดียว)

## สถานะ

- ชุดออกแบบเสร็จแล้ว → [`design/`](design/README.md)
- repo GitHub: [`SRIRATTANASAK/Hypothesis_Testing`](https://github.com/SRIRATTANASAK/Hypothesis_Testing) (สร้าง 8 ธ.ค. 2026)
- P0 เสร็จแล้ว → [`web/`](web/README.md) (โครง Astro 5 + React + Tailwind, ฟอนต์ไทย, `course.ts` 6 โมดูล 9 บท 48 ข้อ 4.25 ชั่วโมง, H4 อยู่ระหว่างทำ, CI gate `PAGES_ENABLED`)

## การรันเว็บในเครื่อง

```bash
cd web
npm ci
npm test
npm run build
npm run check
```

## ภาพรวมหลักสูตร

| หัวข้อ | ค่า |
|---|---|
| โมดูล | 6 (H1–H6) |
| บทเรียน | 9 (48 ข้อ) |
| เวลาเรียน | 4.25 ชั่วโมง (H4 อยู่ระหว่างทำ) |
| ตัวจำลอง | 16 |
| กลุ่มเป้าหมาย | Manufacturing / Process / Quality / Production / Industrial / CI Engineer |

## รับชุดข้อมูลและสูตรจากที่ไหน

ทุกค่าที่เว็บต้องแสดงถูกคำนวณไว้แล้วด้วย SciPy ใน
[`design/06_verification_targets.md`](design/06_verification_targets.md) และสร้างซ้ำได้ด้วย
`python design/tools/ht_reference_values.py`

## ซอร์สเนื้อหา

[`Roadmap_source_modules_1_to_6.md`](Roadmap_source_modules_1_to_6.md) — roadmap ต้นทาง (Module 1–6 คือส่วนของหลักสูตรนี้)
