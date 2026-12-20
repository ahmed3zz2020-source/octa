#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""تقطيع مخرجات probe/app-walk/measure-poll من ملف نصي لملفات JSON في probe/.
التمييز بالشكل مش بالـlabel (التلات أدوات بتستخدم نفس أسماء prod و preview)."""
import json, os, re, sys

SRC = sys.argv[1]
ROUND = sys.argv[2]
OUT = "/workspace/octa-audit/probe"

text = open(SRC, encoding="utf-8").read()
blocks = re.findall(r"\{\n\s+\"label\".*?\n\}", text, re.S)
saved = []
for b in blocks:
    try:
        d = json.loads(b)
    except Exception:
        continue
    lab = d.get("label", "")
    side = "prod" if "preview" not in lab and "prodmobile" not in lab else "preview"
    if "api_per_min" in d:
        name = "poll-" + side
    elif "steps" in d:
        name = "walk-" + side
    elif d.get("mobile"):
        name = "prod-mobile"
    elif d.get("slow"):
        name = "prod-slow"
    else:
        name = "preview" if side == "preview" else "prod"
    p = os.path.join(OUT, "%s-%s.json" % (ROUND, name))
    json.dump(d, open(p, "w"), ensure_ascii=False, indent=1)
    saved.append(os.path.basename(p))
print("SAVED:", ", ".join(saved) if saved else "none")
