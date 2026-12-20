#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""عدّ بنود ملف الأخطاء من جسم السجل (مش من الترويسة) — أداة مصدر الحقيقة.

الاستخدام:
  python3 audit/tools/ledger-counts.py            # اطبع الأعداد الفعلية
  python3 audit/tools/ledger-counts.py --check    # قارن بترويسة الملخص وارجع 1 عند التعارض

السبب (F-097 · جولة ٤٤): ترويسة LEDGER.md كانت بتتحدّث يدوي وبتتخلف عن جسم
السجل ⇒ العدّاد بقى غلط. الأداة دي بتعدّ من جسم السجل مباشرة فتبقى صاحبة
الحقيقة، و--check بيقول لو الترويسة اتأخرت.
"""
import re
import sys

LEDGER = "/workspace/octa-audit/LEDGER.md"
STATUSES = ("open", "fixed", "verified", "skipped", "blocked")

ITEM_RE = re.compile(r"^- (F-\d+) \| (open|fixed|verified|skipped|blocked) \|", re.M)
HEAD_RE = re.compile(r"^- (open|fixed|verified|skipped|blocked): (.+)$", re.M)

ARABIC_DIGITS = "\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669"


def to_int(text):
    t = text.strip()
    if not t:
        return None
    for ch in list(t):
        if ch in ARABIC_DIGITS:
            t = t.replace(ch, str(ARABIC_DIGITS.index(ch)))
    m = re.search(r"\d+", t)
    return int(m.group()) if m else None


def count_items(text):
    counts = dict((s, 0) for s in STATUSES)
    total = 0
    for _, status in ITEM_RE.findall(text):
        counts[status] += 1
        total += 1
    counts["total"] = total
    return counts


def count_header(text):
    head = {}
    for status, raw in HEAD_RE.findall(text):
        val = to_int(raw)
        if val is not None:
            head[status] = val
    return head


def main():
    try:
        text = open(LEDGER, encoding="utf-8").read()
    except OSError as e:
        print("FAIL: مش قادر أقرأ السجل: %s" % e)
        return 2

    actual = count_items(text)
    header = count_header(text)

    print("من جسم السجل: إجمالي %d · open %d · fixed %d · verified %d · skipped %d · blocked %d" % (
        actual["total"], actual["open"], actual["fixed"],
        actual["verified"], actual["skipped"], actual["blocked"]))

    if "--check" not in sys.argv:
        return 0

    problems = []
    for status in STATUSES:
        if status in header and header[status] != actual[status]:
            problems.append("%s: الترويسة بتقول %d والجسم بيقول %d" % (status, header[status], actual[status]))
    if "total" in header and header["total"] != actual["total"]:
        problems.append("total: الترويسة بتقول %d والجسم بيقول %d" % (header["total"], actual["total"]))

    if problems:
        for p in problems:
            print("تعارض: %s" % p)
        return 1
    print("الترويسة مطابقة للجسم.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
