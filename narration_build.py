#!/usr/bin/env python3
"""Build the Thai narration script and caption data for the Hypothesis course.

Reads the built pages in web/dist, groups each module page into the same screens
the lesson player uses, then writes one JSON file per module under
web/src/data/narration/. Run after `npm run build` in web/.

    python narration_build.py
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parent
DIST = ROOT / "web" / "dist"
OUT = ROOT / "web" / "src" / "data" / "narration"

SKIP_TAGS = {"script", "style", "template", "link"}

TH_DIGITS = ["ศูนย์", "หนึ่ง", "สอง", "สาม", "สี่", "ห้า", "หก", "เจ็ด", "แปด", "เก้า"]


def clean(text: str) -> str:
    text = re.sub(r"\s+", " ", text or "").strip()
    return text


def sentences(text: str) -> list[str]:
    parts = re.split(r"(?<=[.!?])\s+|(?<=ฯ)\s+|\s{2,}", text)
    return [clean(p) for p in parts if clean(p)]


TH_UNITS = ["", "สิบ", "ร้อย", "พัน", "หมื่น", "แสน"]


def thai_int(n: int) -> str:
    if n == 0:
        return "ศูนย์"
    if n >= 1_000_000:
        return " ".join(thai_int(int(ch)) if d else "" for d, ch in enumerate(str(n))) if False else " ".join(
            thai_int(int(ch)) for ch in str(n)
        )
    text = ""
    digits = str(n)
    for i, ch in enumerate(digits):
        d = int(ch)
        if d == 0:
            continue
        pos = len(digits) - i - 1
        if pos == 0:
            word = "เอ็ด" if d == 1 and len(digits) > 1 else TH_DIGITS[d]
        elif pos == 1:
            if d == 1:
                word = ""
            elif d == 2:
                word = "ยี่"
            else:
                word = TH_DIGITS[d]
            word += TH_UNITS[pos]
        else:
            word = TH_DIGITS[d] + TH_UNITS[pos]
        text += word
    return text


def thai_number(token: str) -> str:
    """Spell a number for the TTS copy only (the display copy keeps digits)."""
    if "." in token:
        whole, frac = token.split(".", 1)
        head = thai_int(int(whole)) if whole.isdigit() else whole
        tail = " ".join(TH_DIGITS[int(d)] if d.isdigit() else d for d in frac)
        return f"{head} จุด {tail}"
    if token.isdigit():
        return thai_int(int(token))
    return token


def tts_clean(text: str) -> str:
    out = text
    for src, dst in [
        ("≥", " มากกว่าหรือเท่ากับ "),
        ("≤", " น้อยกว่าหรือเท่ากับ "),
        ("×", " คูณ "),
        ("÷", " หาร "),
        ("%", " เปอร์เซ็นต์ "),
        ("²", " กำลังสอง "),
        ("√", " รากที่สอง "),
        ("Σ", " ซิกมา "),
        ("±", " บวกลบ "),
        ("+", " บวก "),
        ("−", " ลบ "),
        ("=", " เท่ากับ "),
        ("–", " ถึง "),
        ("—", " "),
    ]:
        out = out.replace(src, dst)
    out = re.sub(r"(?<=\d)-(?=\d)", " ถึง ", out)
    out = re.sub(r"\b\d+(?:\.\d+)?\b", lambda m: thai_number(m.group(0)), out)
    out = re.sub(r"\s+", " ", out)
    return clean(out)


def text_of(el) -> str:
    return clean(el.get_text(" ", strip=True))



def has_heading(el) -> bool:
    if getattr(el, "name", None) is None:
        return False
    return el.name in {"h1", "h2", "h3", "h4"} or el.find(["h1", "h2", "h3", "h4"]) is not None


def kids(el):
    return [c for c in el.children if getattr(c, "name", None) and c.name not in SKIP_TAGS]


def chunk(el):
    parts = kids(el)
    headed = [p for p in parts if has_heading(p)]
    if len(headed) < 2:
        cards = [p for p in parts if len(text_of(p)) > 60]
        if len(cards) >= 2 and len(cards) == len(parts):
            return [[p] for p in parts]
        return [parts]
    chunks = []
    for part in parts:
        if has_heading(part) or not chunks:
            chunks.append([part])
        else:
            chunks[-1].append(part)
    return chunks


def build_screens(html: str):
    soup = BeautifulSoup(html, "lxml")
    deck = soup.select_one("[data-deck]")
    if deck is None:
        return []
    children = kids(deck)
    intro, body = [], []
    for child in children:
        if not body and not intro and child.name == "p":
            intro.append(child)
        else:
            body.append(child)

    screens_out = []

    def screen(elements):
        prose_parts = []
        for el in elements:
            if el.name in {"nav", "header"}:
                continue
            pieces = []
            if el.name in {"p", "li", "h2", "h3", "h4", "blockquote"}:
                pieces.append(el)
            pieces.extend(el.find_all(["p", "li"], recursive=True))
            for piece in pieces:
                if piece.find_parent(["table", "pre", "td", "th"]) is not None:
                    continue
                text = text_of(piece)
                if text:
                    prose_parts.append(text)
        prose = clean(" ".join(prose_parts))
        cells = []
        for el in elements:
            for cell in el.find_all(["td", "th"]):
                text = text_of(cell)
                if text and re.search(r"[\u0E00-\u0E7F]", text) and not re.search(r"\d", text) and text not in cells:
                    cells.append(text)
        title = ""
        for el in elements:
            holder = el if el.name in {"h1", "h2", "h3", "h4"} else el.find(["h1", "h2", "h3", "h4"])
            if holder is not None:
                title = text_of(holder)
                break
        if not title:
            for el in elements:
                bold = el.find(["h3", "h4", "strong"])
                if bold is not None:
                    title = text_of(bold)
                    break
        screens_out.append(
            {
                "title": title,
                "body": clean(" ".join(text_of(el) for el in elements)),
                "prose": prose,
                "table_prose": clean(" ".join(cells[:8])),
                "island": any(el.name == "astro-island" for el in elements),
                "has_table": any("".join(str(el) for el in elements).count("<table") for _ in [0]),
            }
        )

    def add_article(article):
        parts = kids(article)
        head = parts[0] if parts and parts[0].name != "section" and parts[0].find("h2") else None
        blocks = [p for p in parts if p is not head]
        sections = []
        for block in blocks:
            if block.name in {"section", "astro-island"}:
                sections.append([block])
            else:
                sections.extend(chunk(block))
        for i, section in enumerate(sections):
            screen(([head] if (i == 0 and head is not None) else []) + section)
        if not sections:
            screen([article])

    if intro:
        screen(intro)

    for el in body:
        if el.name == "article":
            add_article(el)
            continue
        articles = [c for c in el.children if getattr(c, "name", None) == "article"]
        if articles:
            for article in articles:
                add_article(article)
            continue
        for part in chunk(el):
            screen(part)
    return screens_out


def excerpt(text: str, limit: int) -> str:
    text = clean(text)
    if len(text) <= limit:
        return text
    window = text[:limit]
    cut = max(window.rfind(" "), window.rfind("."), window.rfind("?"), window.rfind("!"), window.rfind("ฯ"))
    return (window[:cut] if cut > 80 else window).strip() + " …"


def narrate(screens, module_code: str, module_title: str):
    out = []
    for i, screen in enumerate(screens):
        title = screen["title"] or f"หน้า {i + 1}"
        if i == 0:
            title = "เริ่มบทเรียน"
        prose = screen.get("prose") or screen["body"]
        if screen["title"] and prose.startswith(screen["title"]):
            prose = prose[len(screen["title"]):].strip()
        prose = clean(prose) or screen.get("table_prose", "")
        if i == 0:
            script = f"ยินดีต้อนรับสู่โมดูล {module_code} เรื่อง {module_title} โมดูลนี้มี {len(screens)} หน้า {excerpt(prose, 180)}"
        elif screen["island"]:
            script = f"หน้านี้เป็นตัวจำลอง {title} ลองเลื่อนสไลเดอร์หรือแก้ค่าตามที่หน้าจอแนะนำ แล้วดูว่าผลลัพธ์เปลี่ยนไปอย่างไร"
        elif "quiz" in title.lower() or "แบบทดสอบ" in title:
            script = "ถึงเวลาเช็กความเข้าใจ ลองตอบคำถามบนหน้าจอก่อนดูเฉลย ผิดไม่เป็นไร ย้อนกลับไปอ่านหน้าที่เกี่ยวข้องได้"
        elif "แบบฝึกหัด" in title:
            script = f"แบบฝึกหัดชุดนี้ คือส่วน {title} ลองทำบนหน้าจอก่อน แล้วค่อยกดดูเฉลย"
        elif "สรุป" in title:
            script = f"สรุปท้ายบท {title} {excerpt(prose, 240)}"
        else:
            picked = excerpt(prose, 230)
            if not picked:
                picked = "ดูภาพและตารางบนหน้าจอประกอบคำอธิบาย"
            if screen.get("has_table"):
                picked = f"{picked} ตัวเลขทั้งหมดอยู่ในตารางบนหน้าจอ"
            script = f"{title} {picked}".strip()
        script = clean(script)
        if len(script) > 300:
            cut = script[:300]
            stop = max(cut.rfind(". "), cut.rfind("? "), cut.rfind("! "))
            script = cut[: stop + 1] if stop > 160 else cut.rstrip() + "…"
        seconds = max(6, min(150, round(len(script) / 12)))
        out.append(
            {
                "index": i,
                "title": title,
                "displayScriptTh": script,
                "ttsCleanTh": tts_clean(script),
                "seconds": seconds,
            }
        )
    return out


def main() -> None:
    manifest = []
    total = 0
    for page in sorted((DIST / "module").glob("*/index.html")):
        module = page.parent.name
        html = page.read_text(encoding="utf-8")
        screens = build_screens(html)
        if not screens:
            print(f"skip {module}: no screens")
            continue
        soup = BeautifulSoup(html, "lxml")
        h1 = soup.select_one("h1")
        heading = clean(h1.get_text(" ", strip=True)) if h1 else module
        code_match = re.search(r"\bH\d\b", heading)
        code = code_match.group(0) if code_match else module.upper()
        title = re.sub(r"^\s*H\d\s*[—-]\s*", "", heading).strip() or module
        entries = narrate(screens, code, title)
        for entry in entries:
            entry["audioId"] = f"AUD-{code}-{entry['index'] + 1:02d}"
            entry["audioFile"] = f"/audio/{module}/AUD-{code}-{entry['index'] + 1:02d}.mp3"
        OUT.mkdir(parents=True, exist_ok=True)
        (OUT / f"{module}.json").write_text(
            json.dumps(
                {"module": module, "code": code, "title": title, "pageId": module, "screens": entries},
                ensure_ascii=False,
                indent=1,
            )
            + "\n",
            encoding="utf-8",
        )
        total += len(entries)
        manifest.append((module, code, title, len(entries), sum(e["seconds"] for e in entries)))
        print(f"{module}: {len(entries)} screens, {sum(e['seconds'] for e in entries)} s")

    csv_lines = ["module,code,screen,audioId,seconds,title,displayScriptTh,ttsCleanTh"]
    for module, code, title, count, _ in manifest:
        data = json.loads((OUT / f"{module}.json").read_text(encoding="utf-8"))
        for e in data["screens"]:
            row = [module, code, str(e["index"] + 1), e["audioId"], str(e["seconds"]), e["title"], e["displayScriptTh"], e["ttsCleanTh"]]
            csv_lines.append(",".join('"' + cell.replace('"', '""') + '"' for cell in row))
    (ROOT / "narration").mkdir(exist_ok=True)
    (ROOT / "narration" / "HT_narration_index.csv").write_text("\ufeff" + "\n".join(csv_lines) + "\n", encoding="utf-8")
    print(f"total screens: {total}")


if __name__ == "__main__":
    main()
