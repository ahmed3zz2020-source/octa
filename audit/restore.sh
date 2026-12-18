#!/bin/bash
# ══════════════════════════════════════════════════════════════════
#  استرجاع أدوات المراجعة من الريبو (بعد تصفير الساندوكس)
#  السبب: الساندوكس اتصفّر ١٤ مرة والسجل والأدوات اتفقدوا كل مرة.
#  الحل: نسخة من كل حاجة متخزّنة في الريبو (مجلد audit/) وبتترجّع هنا.
# ══════════════════════════════════════════════════════════════════
set -e
SRC="$(cd "$(dirname "$0")" && pwd)"
DST=/workspace/octa-audit
mkdir -p "$DST/tools" "$DST/reports" "$DST/shots" "$DST/probe"
for f in "$SRC"/reports/*.md; do
  [ -e "$f" ] && cp "$f" "$DST/reports/$(basename "$f")"
done
[ -f "$SRC/LEDGER.md" ]   && cp "$SRC/LEDGER.md"   "$DST/LEDGER.md"
[ -f "$SRC/STATE.md" ]    && cp "$SRC/STATE.md"    "$DST/STATE.md"
[ -f "$SRC/state.json" ]  && cp "$SRC/state.json"  "$DST/state.json"
for f in "$SRC"/probe/*.json; do
  [ -e "$f" ] && cp "$f" "$DST/probe/$(basename "$f")"
done
for f in "$SRC"/tools/*.py; do
  [ -e "$f" ] && cp "$f" "$DST/tools/$(basename "$f")"
done
echo "استرجع: السجل والأدوات من الريبو → $DST"
ls -la "$DST" "$DST/tools"
