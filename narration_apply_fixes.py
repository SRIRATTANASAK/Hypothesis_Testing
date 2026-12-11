# -*- coding: utf-8 -*-
"""Turn the generated H6 narration into its spoken form.

Run from the repo root, right after the builder:

    python narration_build.py --module h6
    python narration_apply_fixes.py

It lives in the repo, not in a task folder, because a plain
`narration_build.py --module h6` on its own would otherwise bring back the
English technical terms and the caption-based durations, and the index CSV
would disagree with the JSON the audio step reads.
"""
from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "web" / "src" / "data" / "narration"
INDEX = ROOT / "narration" / "HT_narration_index.csv"

# Spoken form of English technical terms still present in the generated text.
TERMS = [
    ("Completely Randomized Design", "คอมพลีตลี แรนดอมไมซ์ ดีไซน์"),
    ("completely randomized design", "คอมพลีตลี แรนดอมไมซ์ ดีไซน์"),
    ("Completely randomized design", "คอมพลีตลี แรนดอมไมซ์ ดีไซน์"),
    ("Randomized Complete Block Design", "แรนดอมไมซ์ คอมพลีต บล็อก ดีไซน์"),
    ("randomized complete block design", "แรนดอมไมซ์ คอมพลีต บล็อก ดีไซน์"),
    ("Factorial Design", "แฟกทอเรียล ดีไซน์"),
    ("One-Way ANOVA", "วันเวย์ อะโนวา"),
    ("One-Way", "วันเวย์"),
    ("Paired t-test", "แพร์ ทีเทสต์"),
    ("Paired", "แพร์"),
    ("Welch", "เวลช์"),
    ("Sample", "แซมเปิล"),
    ("Hypothesis Testing", "ไฮโพเทซิส เทสติง"),
    ("One-sample", "วันแซมเปิล"),
    ("RCBD", "อาร์ซีบีดี"),
    ("CRD", "ซีอาร์ดี"),
    ("ANOVA", "อะโนวา"),
    ("p-value", "พีแวลู"),
    ("MSW", "เอ็มเอสดับบลิว"),
    ("MSE", "เอ็มเอสอี"),
    ("SSW", "เอสเอสดับบลิว"),
    ("SSE", "เอสเอสอี"),
    ("SSB", "เอสเอสบี"),
    ("SST", "เอสเอสที"),
    ("SS_block", "เอสเอสบล็อก"),
    ("SS_treat", "เอสเอสทรีตเมนต์"),
]

# Single Latin letters that survive as option labels or recipe names.
LETTERS = {"A": "เอ", "B": "บี", "C": "ซี", "D": "ดี", "t": "ที", "F": "เอฟ", "p": "พี"}

# The page wording changed; the script must say the same thing.
WARNINGS = [("สูงขึ้นจนแตะ", "สูงขึ้นได้ถึง")]

# Openers that read like a form label instead of speech. The same opener is
# used on both tracks, so the caption never drifts from the audio.
OPENERS = {
    4: ("ถึงเวลาลงมือทำสรุปบทที่ หก จุด หนึ่ง และแบบฝึกหัดกัน", "สรุปบทที่ หก จุด หนึ่ง กันก่อน แล้วค่อยลงมือทำแบบฝึกหัด"),
    9: ("ถึงเวลาลงมือทำสรุปบทที่ หก จุด สอง และแบบฝึกหัดกัน", "ปิดบทที่ หก จุด สอง ด้วยสรุปสั้น ๆ ก่อนลงมือทำแบบฝึกหัด"),
    14: ("ถึงเวลาลงมือทำสรุปบทที่ หก จุด สาม และแบบฝึกหัดกัน", "สรุปบทที่ หก จุด สาม กันก่อน แล้วค่อยลงมือทำแบบฝึกหัด"),
    19: ("สรุปสั้น ๆ หลักสูตรและก้าวต่อไป", "ก่อนปิดหลักสูตร สรุปภาพรวมและก้าวต่อไปกันอีกครั้ง"),
}

# The caption keeps the English form of technical terms; the page is what the
# reader sees, so only these two edits are shared with the caption track.
CAPTION_OPENERS = {
    "ถึงเวลาลงมือทำสรุปบทที่ 6.1 และแบบฝึกหัดกัน": "สรุปบทที่ 6.1 กันก่อน แล้วค่อยลงมือทำแบบฝึกหัด",
    "ถึงเวลาลงมือทำสรุปบทที่ 6.2 และแบบฝึกหัดกัน": "ปิดบทที่ 6.2 ด้วยสรุปสั้น ๆ ก่อนลงมือทำแบบฝึกหัด",
    "ถึงเวลาลงมือทำสรุปบทที่ 6.3 และแบบฝึกหัดกัน": "สรุปบทที่ 6.3 กันก่อน แล้วค่อยลงมือทำแบบฝึกหัด",
}


def fix_spoken(text: str) -> str:
    out = text
    for a, b in TERMS:
        out = out.replace(a, b)
    for a, b in WARNINGS:
        out = out.replace(a, b)
    # a dash read as "ถึง" between two shift names is not a range
    out = out.replace("กะเช้า ถึง กะเย็น", "กะเช้ากับกะเย็น")
    # "2-sample" is read as two words, not as a hyphenated token
    out = out.replace("-แซมเปิล", " แซมเปิล")
    # leftover single Latin letters: option labels (A B C D) and "t" / "F" / "p"
    out = re.sub(r"(?<![A-Za-z])[A-DtFp](?![A-Za-z])", lambda m: LETTERS[m.group(0)], out)
    out = re.sub(r"\s+", " ", out).strip()
    return out


def fix_caption(text: str) -> str:
    out = text
    for a, b in CAPTION_OPENERS.items():
        if out.startswith(a):
            out = b + out[len(a):]
    return out


def rewrite_index() -> None:
    """Regenerate the index CSV from the JSON the audio step actually reads."""
    lines = ["module,code,screen,audioId,seconds,title,displayScriptTh,ttsCleanTh"]
    for path in sorted(OUT.glob("h*.json")):
        data = json.loads(path.read_text(encoding="utf-8"))
        for e in data["screens"]:
            row = [
                data["module"],
                data["code"],
                str(e["index"] + 1),
                e["audioId"],
                str(e["seconds"]),
                e["title"],
                e["displayScriptTh"],
                e["ttsCleanTh"],
            ]
            lines.append(",".join('"' + cell.replace('"', '""') + '"' for cell in row))
    INDEX.parent.mkdir(parents=True, exist_ok=True)
    INDEX.write_text("\ufeff" + "\n".join(lines) + "\n", encoding="utf-8")


def main() -> None:
    path = OUT / "h6.json"
    data = json.loads(path.read_text(encoding="utf-8"))
    for screen in data["screens"]:
        idx = screen["index"]
        screen["displayScriptTh"] = fix_caption(screen["displayScriptTh"])
        tts = fix_spoken(screen["ttsCleanTh"])
        if idx in OPENERS:
            a, b = OPENERS[idx]
            if tts.startswith(a):
                tts = b + tts[len(a):]
        screen["ttsCleanTh"] = tts
        # the audio lasts as long as the spoken text, not the caption
        screen["seconds"] = max(6, round(len(tts) / 12))
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    rewrite_index()
    print(f"patched {len(data['screens'])} screens and rewrote {INDEX.name}")


if __name__ == "__main__":
    main()
