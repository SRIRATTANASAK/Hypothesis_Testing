# บทบรรยายเสียง (Narration scripts) — Hypothesis Testing

`HT_narration_index.csv` คือรายการบทบรรยายครบทุกหน้าจอของหลักสูตร Hypothesis
(56 หน้า · รวมประมาณ 15 นาที) ใช้เป็นใบงานสำหรับขั้นอัดเสียง

| คอลัมน์ | ความหมาย |
|---|---|
| `module` | โมดูล เช่น `h4` |
| `code` | เลขโมดูล เช่น `H4` |
| `screen` | ลำดับหน้าจอ (1 = หน้าแรก) |
| `audioId` | รหัสไฟล์เสียง เช่น `AUD-H4-07` |
| `seconds` | ความยาวที่ประมาณไว้ |
| `title` | ชื่อหน้าจอ |
| `displayScriptTh` | บทที่ใช้พูดและใช้แสดงเป็น CC |
| `ttsCleanTh` | บทที่แปลงตัวเลข/สัญลักษณ์เป็นคำแล้ว สำหรับ TTS |

## ที่เก็บไฟล์เสียงเมื่ออัดเสร็จ

วาง mp3 ที่ `web/public/audio/<module>/AUD-<code>-<nn>.mp3` แล้วเพิ่ม
`<audio data-slide-audio="<n>" src="/Hypothesis_Testing/audio/h4/AUD-H4-07.mp3"></audio>`
ในหน้าโมดูลนั้น ตัวเล่นจะใช้เวลาจริงของไฟล์

## สร้างใหม่หลังแก้เนื้อหา

```bash
cd web && npm run build && cd ..
python narration_build.py
```

> สถานะ: ฉบับร่างจากเนื้อหาหน้าจอ รอคนอ่านทวนภาษาและจังหวะก่อนอัดเสียงจริง
