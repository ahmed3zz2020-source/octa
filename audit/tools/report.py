#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""تقرير يومي + تيليجرام. البوت الأول ميت (401) ⇒ fallback بالترتيب."""
import json, os, re, sys, urllib.request, urllib.parse, datetime, glob

AUDIT = "/workspace/octa-audit"
REPORTS = os.path.join(AUDIT, "reports")
CAIRO = datetime.timezone(datetime.timedelta(hours=2))
NL = chr(10)

def read(p, default=""):
    try:
        return open(p, encoding="utf-8").read()
    except Exception:
        return default

def ledger_counts():
    txt = read(os.path.join(AUDIT, "LEDGER.md"))
    c = {"open": 0, "fixed": 0, "verified": 0, "skipped": 0, "blocked": 0}
    for m in re.finditer(r"^- (F-\d{3}) \| (\w+)", txt, re.M):
        st = m.group(2)
        if st in c:
            c[st] += 1
    c["total"] = sum(c.values())
    return c

def _cnt(v):
    """console_errors/console_errors ممكن تكون قائمة أو رقم (أداة measure-poll بترجع رقم) => نطبّع الاتنين."""
    if isinstance(v, bool):
        return 0
    if isinstance(v, (int, float)):
        return int(v)
    if isinstance(v, list):
        return len(v)
    return 0


def probe_summary():
    rows = []
    for f in sorted(glob.glob(os.path.join(AUDIT, "probe", "*.json"))):
        try:
            d = json.load(open(f))
        except Exception:
            continue
        dom = d.get("dom", {}) or {}
        rows.append({
            "file": os.path.basename(f).replace(".json", ""),
            "status": d.get("status"),
            "fcp": d.get("fcp"),
            "load": d.get("load_seconds"),
            "req": d.get("total_requests"),
            "console_errors": _cnt(d.get("console_errors")),
            "pageerrors": _cnt(d.get("pageerrors")),
            "http_ge_400": _cnt(d.get("http_ge_400")),
            "failed_requests": _cnt(d.get("failed_requests")),
            "hScroll": dom.get("hScroll"),
            "dupIds": dom.get("dupIds"),
            "spinners": len(dom.get("spinners", []) or []),
            "smallTargets": len(dom.get("smallTargets", []) or []),
        })
    return rows

def build_report():
    st = {}
    try:
        st = json.loads(read(os.path.join(AUDIT, "state.json"), "{}"))
    except Exception:
        pass
    c = ledger_counts()
    probes = probe_summary()
    now = datetime.datetime.now(CAIRO)
    day = st.get("day", "?")
    lines = []
    lines.append("OCTA — تقرير يوم %s (%s)" % (day, now.strftime("%Y-%m-%d")))
    lines.append("اتصلح: %d · اتحقق: %d · اتأجل: %d · محظور: %d · لسه فاتح: %d" % (
        c["fixed"], c["verified"], c["skipped"], c["blocked"], c["open"]))
    lines.append("")
    lines.append("الفحص الحي:")
    for p in probes:
        lines.append("  %s — %s · FCP %s ms · تحميل %s ث · %s طلب · console %d · pageerror %d · 4xx+ %d · فشل %d" % (
            p["file"], p["status"], p["fcp"], p["load"], p["req"],
            p["console_errors"], p["pageerrors"], p["http_ge_400"], p["failed_requests"]))
    lines.append("")
    lines.append("الجولات: %s · آخر جولة: %s" % (st.get("runs"), st.get("last_run")))
    lines.append("")
    lines.append("المتبقي: %d بند open" % c["open"])
    return NL.join(lines)

def send_telegram(text):
    chat = os.environ.get("TELEGRAM_CHAT_ID", "").strip()
    if not chat:
        return "SKIP: مفيش TELEGRAM_CHAT_ID"
    tokens = [os.environ.get("TELEGRAM_BOT_TOKEN", "").strip(),
              os.environ.get("TELEGRAM_TOKEN", "").strip(),
              os.environ.get("OFFICE_TELEGRAM_TOKEN", "").strip()]
    last = "مفيش توكن تيليجرام"
    for tok in tokens:
        if not tok:
            continue
        try:
            payload = urllib.parse.urlencode({"chat_id": chat, "text": text[:3900]}).encode()
            req = urllib.request.Request("https://api.telegram.org/bot%s/sendMessage" % tok,
                                         data=payload,
                                         headers={"Content-Type": "application/x-www-form-urlencoded"})
            with urllib.request.urlopen(req, timeout=30) as r:
                body = r.read().decode("utf-8", "replace")
            if '"ok":true' in body.replace(" ", ""):
                return "OK"
            last = body[:200]
        except Exception as e:
            last = str(e)[:200]
    return "FAIL: " + last

if __name__ == "__main__":
    os.makedirs(REPORTS, exist_ok=True)
    now = datetime.datetime.now(CAIRO)
    path = os.path.join(REPORTS, now.strftime("%Y-%m-%d.md"))
    txt = build_report()
    prev = read(path, "")
    header = "# تقرير يوم %s — %s" % (now.strftime("%Y-%m-%d"), now.strftime("%H:%M EET"))
    with open(path, "a", encoding="utf-8") as f:
        f.write((NL + "---" + NL + NL if prev else "") + header + NL + NL + txt + NL)
    print("WROTE", path)
    print(txt)
    print("TELEGRAM:", send_telegram(txt))
