#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""مصفوفة الـAPI + صفحات الواجهة + المسارات المحمية."""
import json, sys, urllib.request, urllib.error, ssl

API = ["/api/health","/api/quotes?market=egypt","/api/prices","/api/markets","/api/rank",
       "/api/intelligence","/api/technical/<CODE>","/api/engines","/api/gold","/api/gold/signal",
       "/api/strategies","/api/movers","/api/news","/api/alerts/state"]
PAGES = ["/","/market.html","/gate.html","/reset.html","/admin/","/chart","/tools"]
PROTECTED = ["/admin/users.json","/admin/data.json","/mgmt/","/docs/","/private-docs/",
             "/content/","/data/data_markets.js","/data/opp_snapshot.json","/data/alpha_snapshot.json",
             "/data_full.json","/users.json"]

def code(base, path, ua="Mozilla/5.0 (X11; Linux x86_64) octa-audit"):
    req = urllib.request.Request(base + path, headers={"User-Agent": ua})
    ctx = ssl.create_default_context(); ctx.check_hostname=False; ctx.verify_mode=ssl.CERT_NONE
    try:
        with urllib.request.urlopen(req, timeout=30, context=ctx) as r:
            body = r.read()
            return r.status, len(body)
    except urllib.error.HTTPError as e:
        return e.code, 0
    except Exception as e:
        return 0, str(e)[:80]

def matrix(base, label):
    out = {"label": label, "base": base, "api": {}, "pages": {}, "protected": {}}
    for p in API:
        pp = p.replace("<CODE>", "COMI")
        out["api"][p] = code(base, pp)[0]
    for p in PAGES:
        out["pages"][p] = code(base, p)[0]
    for p in PROTECTED:
        out["protected"][p] = code(base, p)[0]
    return out

if __name__ == "__main__":
    bases = [("https://octashares.com", "prod"),
             ("https://octa-preview.ahmed3zz2020.workers.dev", "preview")]
    res = [matrix(b, l) for b, l in bases]
    print(json.dumps(res, ensure_ascii=False, indent=1))
    bad = []
    for r in res:
        for k, v in r["api"].items():
            if v >= 500 or v == 0: bad.append((r["label"], "api", k, v))
        for k, v in r["pages"].items():
            if v >= 500 or v == 0: bad.append((r["label"], "page", k, v))
        for k, v in r["protected"].items():
            if v == 200: bad.append((r["label"], "LEAK", k, v))
    print("PROBLEMS:", json.dumps(bad, ensure_ascii=False))
