"""Generate HT_workbook.xlsx from course CSV datasets using Excel formulas only."""

from __future__ import annotations

import csv
from pathlib import Path
from typing import Any

from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"
OUT_PATH = ROOT / "web" / "public" / "downloads" / "HT_workbook.xlsx"

FONT_HEADER = Font(name="Calibri", size=11, bold=True)
FONT_INPUT = Font(name="Calibri", size=11, color="0000FF")
FONT_FORMULA = Font(name="Calibri", size=11, color="000000")
FONT_REF = Font(name="Calibri", size=11, color="475569")
FILL_HEADER = PatternFill(start_color="E2E8F0", end_color="E2E8F0", fill_type="solid")

FMT_4DEC = "0.0000"
FMT_INT = "0"
FMT_SCI = "0.0E+00"


def read_csv_rows(path: Path) -> list[dict[str, str]]:
    """Read CSV file skipping comment lines starting with '#'."""
    lines = [
        line
        for line in path.read_text(encoding="utf-8").splitlines()
        if line.strip() and not line.lstrip().startswith("#")
    ]
    return list(csv.DictReader(lines))


def set_cell(
    ws: Any,
    coord: str,
    value: Any,
    *,
    font: Font | None = None,
    fill: PatternFill | None = None,
    num_format: str | None = None,
) -> None:
    cell = ws[coord]
    cell.value = value
    if font is not None:
        cell.font = font
    if fill is not None:
        cell.fill = fill
    if num_format is not None:
        cell.number_format = num_format


def auto_width(ws: Any, min_width: int = 12, max_width: int = 44) -> None:
    for col in ws.columns:
        col_letter = get_column_letter(col[0].column)
        longest = 0
        for cell in col:
            val = str(cell.value or "")
            if val.startswith("="):
                longest = max(longest, 12)
            else:
                longest = max(longest, len(val))
        ws.column_dimensions[col_letter].width = max(min_width, min(max_width, longest + 3))


def build_readme(wb: Workbook) -> None:
    ws = wb.active
    ws.title = "อ่านก่อน"
    rows = [
        ("สมุดงาน Hypothesis Testing (ใช้สูตร Excel อย่างเดียว — ไม่ต้องใช้ ToolPak)", True),
        ("", False),
        ("คำอธิบายชีต:", True),
        ("1. Welch_AB — เปรียบเทียบ 2 กลุ่มอิสระ (เครื่อง A vs เครื่อง B) ด้วย Welch t-test", False),
        ("2. Paired — เปรียบเทียบก่อน-หลังแบบจับคู่ (10 คู่) ด้วย Paired t-test", False),
        ("3. ANOVA3 — เปรียบเทียบ 3 เครื่อง (A, B, C) ด้วย One-Way ANOVA", False),
        ("", False),
        ("รหัสสีเซลล์:", True),
        ("• ตัวอักษรสีน้ำเงิน = ข้อมูลที่ใส่เอง (เปลี่ยนเป็นข้อมูลของคุณได้ทันที)", False),
        ("• ตัวอักษรสีดำ = สูตรคำนวณอัตโนมัติ (ห้ามแก้ทับ)", False),
        ("", False),
        ("วิธีใช้กับข้อมูลของตัวเอง:", True),
        ("วางข้อมูลใหม่ทับในคอลัมน์สีน้ำเงิน ผลลัพธ์ทุกช่องจะคำนวณใหม่ทันทีโดยไม่ต้องใช้ Data Analysis ToolPak", False),
    ]
    for idx, (text, is_bold) in enumerate(rows, start=1):
        cell = ws[f"A{idx}"]
        cell.value = text
        cell.font = FONT_HEADER if is_bold else FONT_FORMULA
        cell.alignment = Alignment(wrap_text=False)
    ws.column_dimensions["A"].width = 88


def build_welch_ab(wb: Workbook) -> None:
    ws = wb.create_sheet("Welch_AB")
    rows = read_csv_rows(DATA_DIR / "ht_machine_ab.csv")
    a_vals = [float(r["value_mm"]) for r in rows if r["group"] == "A"]
    b_vals = [float(r["value_mm"]) for r in rows if r["group"] == "B"]

    set_cell(ws, "A1", "A (mm)", font=FONT_HEADER, fill=FILL_HEADER)
    set_cell(ws, "B1", "B (mm)", font=FONT_HEADER, fill=FILL_HEADER)

    for i, val in enumerate(a_vals, start=2):
        set_cell(ws, f"A{i}", val, font=FONT_INPUT, num_format=FMT_4DEC)
    for i, val in enumerate(b_vals, start=2):
        set_cell(ws, f"B{i}", val, font=FONT_INPUT, num_format=FMT_4DEC)

    a_end = 1 + len(a_vals)
    b_end = 1 + len(b_vals)
    a_rng = f"A2:A{a_end}"
    b_rng = f"B2:B{b_end}"

    # Group summary table
    for col, title in [("D", "กลุ่ม"), ("E", "n"), ("F", "Mean"), ("G", "SD")]:
        set_cell(ws, f"{col}1", title, font=FONT_HEADER, fill=FILL_HEADER)

    set_cell(ws, "D2", "A", font=FONT_FORMULA)
    set_cell(ws, "E2", f"=COUNT({a_rng})", font=FONT_FORMULA, num_format=FMT_INT)
    set_cell(ws, "F2", f"=AVERAGE({a_rng})", font=FONT_FORMULA, num_format=FMT_4DEC)
    set_cell(ws, "G2", f"=STDEV.S({a_rng})", font=FONT_FORMULA, num_format=FMT_4DEC)

    set_cell(ws, "D3", "B", font=FONT_FORMULA)
    set_cell(ws, "E3", f"=COUNT({b_rng})", font=FONT_FORMULA, num_format=FMT_INT)
    set_cell(ws, "F3", f"=AVERAGE({b_rng})", font=FONT_FORMULA, num_format=FMT_4DEC)
    set_cell(ws, "G3", f"=STDEV.S({b_rng})", font=FONT_FORMULA, num_format=FMT_4DEC)

    # Results table
    set_cell(ws, "D5", "รายการ", font=FONT_HEADER, fill=FILL_HEADER)
    set_cell(ws, "E5", "ค่าจากสูตร", font=FONT_HEADER, fill=FILL_HEADER)
    set_cell(ws, "F5", "ค่าอ้างอิงจากบทเรียน", font=FONT_HEADER, fill=FILL_HEADER)

    items = [
        ("ผลต่าง (A - B)", "=F2-F3", "-0.5500", FMT_4DEC),
        ("SE (Welch)", "=SQRT((G2^2)/E2+(G3^2)/E3)", "", FMT_4DEC),
        ("t (Welch)", "=E6/E7", "-4.9193", FMT_4DEC),
        (
            "df (Welch)",
            "=(((G2^2)/E2+(G3^2)/E3)^2)/((((G2^2)/E2)^2)/(E2-1)+(((G3^2)/E3)^2)/(E3-1))",
            "10.9935",
            FMT_4DEC,
        ),
        ("p-value (Welch, T.TEST)", f"=T.TEST({a_rng},{b_rng},2,3)", "0.000458", FMT_SCI),
        ("p-value ตำรา (df ปัดลง)", "=T.DIST.2T(ABS(E8),ROUNDDOWN(E9,0))", "0.000605", FMT_SCI),
        (
            "t วิกฤต (df ทศนิยม, 95%)",
            "=T.INV.2T(0.05,ROUNDDOWN(E9,0))+(E9-ROUNDDOWN(E9,0))*(T.INV.2T(0.05,ROUNDDOWN(E9,0)+1)-T.INV.2T(0.05,ROUNDDOWN(E9,0)))",
            "",
            FMT_4DEC,
        ),
        ("CI95 ล่าง", "=E6-E12*E7", "-0.7961", FMT_4DEC),
        ("CI95 บน", "=E6+E12*E7", "-0.3039", FMT_4DEC),
    ]

    for offset, (label, formula, ref, fmt) in enumerate(items):
        r = 6 + offset
        set_cell(ws, f"D{r}", label, font=FONT_FORMULA)
        set_cell(ws, f"E{r}", formula, font=FONT_FORMULA, num_format=fmt)
        set_cell(ws, f"F{r}", ref, font=FONT_REF)

    set_cell(
        ws,
        "D16",
        "หมายเหตุ: p-value จาก T.TEST ใช้ df ทศนิยม (10.9935) ส่วน p-value ตำราปัด df ลงเป็นจำนวนเต็ม (10) จึงต่างกันเล็กน้อย",
        font=FONT_REF,
    )
    auto_width(ws)


def build_paired(wb: Workbook) -> None:
    ws = wb.create_sheet("Paired")
    rows = read_csv_rows(DATA_DIR / "ht_before_after.csv")

    for col, title in [("A", "part"), ("B", "before_mm"), ("C", "after_mm"), ("D", "d = after - before")]:
        set_cell(ws, f"{col}1", title, font=FONT_HEADER, fill=FILL_HEADER)

    for i, row in enumerate(rows, start=2):
        set_cell(ws, f"A{i}", int(row["part"]), font=FONT_INPUT, num_format=FMT_INT)
        set_cell(ws, f"B{i}", float(row["before_mm"]), font=FONT_INPUT, num_format=FMT_4DEC)
        set_cell(ws, f"C{i}", float(row["after_mm"]), font=FONT_INPUT, num_format=FMT_4DEC)
        set_cell(ws, f"D{i}", f"=C{i}-B{i}", font=FONT_FORMULA, num_format=FMT_4DEC)

    d_rng = f"D2:D{1 + len(rows)}"

    set_cell(ws, "F1", "รายการ", font=FONT_HEADER, fill=FILL_HEADER)
    set_cell(ws, "G1", "ค่าจากสูตร", font=FONT_HEADER, fill=FILL_HEADER)
    set_cell(ws, "H1", "ค่าอ้างอิงจากบทเรียน", font=FONT_HEADER, fill=FILL_HEADER)

    items = [
        ("n (จำนวนคู่)", f"=COUNT({d_rng})", "10", FMT_INT),
        ("d̄ (ค่าเฉลี่ยผลต่าง)", f"=AVERAGE({d_rng})", "-0.0880", FMT_4DEC),
        ("SD ของ d", f"=STDEV.S({d_rng})", "", FMT_4DEC),
        ("SE = SD / √n", "=G4/SQRT(G2)", "", FMT_4DEC),
        ("t = d̄ / SE", "=G3/G5", "-24.5118", FMT_4DEC),
        ("df = n - 1", "=G2-1", "9", FMT_INT),
        ("p-value", "=T.DIST.2T(ABS(G6),G7)", "≈ 1.5e-9", FMT_SCI),
        ("t วิกฤต (95%)", "=T.INV.2T(0.05,G7)", "", FMT_4DEC),
        ("CI95 ล่าง", "=G3-G9*G5", "-0.0961", FMT_4DEC),
        ("CI95 บน", "=G3+G9*G5", "-0.0799", FMT_4DEC),
    ]

    for offset, (label, formula, ref, fmt) in enumerate(items):
        r = 2 + offset
        set_cell(ws, f"F{r}", label, font=FONT_FORMULA)
        set_cell(ws, f"G{r}", formula, font=FONT_FORMULA, num_format=fmt)
        set_cell(ws, f"H{r}", ref, font=FONT_REF)

    auto_width(ws)


def build_anova3(wb: Workbook) -> None:
    ws = wb.create_sheet("ANOVA3")
    rows = read_csv_rows(DATA_DIR / "ht_three_machines.csv")
    groups: dict[str, list[float]] = {"A": [], "B": [], "C": []}
    for row in rows:
        groups[row["machine"]].append(float(row["value_mm"]))

    for col, title in [("A", "A (mm)"), ("B", "B (mm)"), ("C", "C (mm)")]:
        set_cell(ws, f"{col}1", title, font=FONT_HEADER, fill=FILL_HEADER)

    max_len = max(len(v) for v in groups.values())
    for idx in range(max_len):
        r = 2 + idx
        if idx < len(groups["A"]):
            set_cell(ws, f"A{r}", groups["A"][idx], font=FONT_INPUT, num_format=FMT_4DEC)
        if idx < len(groups["B"]):
            set_cell(ws, f"B{r}", groups["B"][idx], font=FONT_INPUT, num_format=FMT_4DEC)
        if idx < len(groups["C"]):
            set_cell(ws, f"C{r}", groups["C"][idx], font=FONT_INPUT, num_format=FMT_4DEC)

    a_rng = f"A2:A{1 + len(groups['A'])}"
    b_rng = f"B2:B{1 + len(groups['B'])}"
    c_rng = f"C2:C{1 + len(groups['C'])}"
    all_rng = f"A2:C{1 + max_len}"

    for col, title in [("E", "เครื่อง"), ("F", "n"), ("G", "Mean"), ("H", "DEVSQ")]:
        set_cell(ws, f"{col}1", title, font=FONT_HEADER, fill=FILL_HEADER)

    for idx, (name, rng) in enumerate([("A", a_rng), ("B", b_rng), ("C", c_rng)], start=2):
        set_cell(ws, f"E{idx}", name, font=FONT_FORMULA)
        set_cell(ws, f"F{idx}", f"=COUNT({rng})", font=FONT_FORMULA, num_format=FMT_INT)
        set_cell(ws, f"G{idx}", f"=AVERAGE({rng})", font=FONT_FORMULA, num_format=FMT_4DEC)
        set_cell(ws, f"H{idx}", f"=DEVSQ({rng})", font=FONT_FORMULA, num_format=FMT_4DEC)

    set_cell(ws, "E5", "รวม (Grand)", font=FONT_HEADER)
    set_cell(ws, "F5", "=SUM(F2:F4)", font=FONT_FORMULA, num_format=FMT_INT)
    set_cell(ws, "G5", f"=AVERAGE({all_rng})", font=FONT_FORMULA, num_format=FMT_4DEC)

    # ANOVA table
    for col, title in [("E", "แหล่งความแปรปรวน"), ("F", "SS"), ("G", "df"), ("H", "MS"), ("I", "F"), ("J", "p-value"), ("K", "ค่าอ้างอิง")]:
        set_cell(ws, f"{col}7", title, font=FONT_HEADER, fill=FILL_HEADER)

    set_cell(ws, "E8", "Between (SSB)", font=FONT_FORMULA)
    set_cell(ws, "F8", "=F2*(G2-G5)^2+F3*(G3-G5)^2+F4*(G4-G5)^2", font=FONT_FORMULA, num_format=FMT_4DEC)
    set_cell(ws, "G8", "=3-1", font=FONT_FORMULA, num_format=FMT_INT)
    set_cell(ws, "H8", "=F8/G8", font=FONT_FORMULA, num_format=FMT_4DEC)
    set_cell(ws, "I8", "=H8/H9", font=FONT_FORMULA, num_format=FMT_4DEC)
    set_cell(ws, "J8", "=F.DIST.RT(I8,G8,G9)", font=FONT_FORMULA, num_format=FMT_SCI)
    set_cell(ws, "K8", "SSB 0.8067, F 36.48, p < 0.001", font=FONT_REF)

    set_cell(ws, "E9", "Within (SSW)", font=FONT_FORMULA)
    set_cell(ws, "F9", "=SUM(H2:H4)", font=FONT_FORMULA, num_format=FMT_4DEC)
    set_cell(ws, "G9", "=F5-3", font=FONT_FORMULA, num_format=FMT_INT)
    set_cell(ws, "H9", "=F9/G9", font=FONT_FORMULA, num_format=FMT_4DEC)
    set_cell(ws, "K9", "SSW 0.1659", font=FONT_REF)

    set_cell(ws, "E10", "Total (SST)", font=FONT_FORMULA)
    set_cell(ws, "F10", f"=DEVSQ({all_rng})", font=FONT_FORMULA, num_format=FMT_4DEC)
    set_cell(ws, "G10", "=F5-1", font=FONT_FORMULA, num_format=FMT_INT)
    set_cell(ws, "K10", "SST 0.9726", font=FONT_REF)

    auto_width(ws)


def main() -> None:
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    wb = Workbook()
    build_readme(wb)
    build_welch_ab(wb)
    build_paired(wb)
    build_anova3(wb)
    wb.save(OUT_PATH)
    print(f"Saved {OUT_PATH}")


if __name__ == "__main__":
    main()
