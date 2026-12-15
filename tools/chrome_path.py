#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""محدِّد Chromium لـ Playwright — بيدوّر على النسخة المثبَّتة فعلاً.

📌 السبب (١٥ ديسمبر ٢٠٢٦): المسار كان مكتوب ثابت (chromium-1243) في
   كل سكربتات الفحص البصري ⇒ أي بيئة جديدة (ساندوكس نضيف) كانت
   بتقع فوراً بـ «BrowserType.launch: executable doesn't exist»
   ⇒ كل أدوات مراجعة الواجهة كانت معطّلة.
✅ الحل: نبحث عن أحدث نسخة chromium-* موجودة على الجهاز ونرجع مسارها،
   ولو مفيش ⇒ رجوع للمسار الافتراضي.
"""
import glob
import os
import re

BASE = "/root/.cache/ms-playwright"
FALLBACK = os.path.join(BASE, "chromium-1255", "chrome-linux64", "chrome")


def _ver(path):
    m = re.search(r"chromium-(\d+)", path)
    return int(m.group(1)) if m else 0


def find_chrome():
    hits = []
    for d in glob.glob(os.path.join(BASE, "chromium-*")):
        for sub in ("chrome-linux64/chrome", "chrome-linux/chrome"):
            p = os.path.join(d, sub)
            if os.path.isfile(p):
                hits.append(p)
    hits.sort(key=_ver)
    return hits[-1] if hits else FALLBACK
