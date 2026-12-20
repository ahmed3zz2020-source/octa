#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""فحص حي للموقع: console · pageerrors · استجابات 4xx/5xx · طلبات فاشلة · أداء · RTL."""
import json, sys, time, argparse, os
from playwright.sync_api import sync_playwright

CHROME = "/root/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome"
UA_D = ("Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 "
        "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36")
UA_M = ("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 "
        "(KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1")

JS_COLLECT = """
() => {
  const r = {hScroll:false, hOver:0, dupIds:[], spinners:[], smallTargets:[], noAlt:0, title:document.title};
  const de=document.documentElement;
  r.hScroll = de.scrollWidth > window.innerWidth + 2;
  r.hOver = Math.max(0, de.scrollWidth - window.innerWidth);
  const seen={};
  document.querySelectorAll('[id]').forEach(e=>{seen[e.id]=(seen[e.id]||0)+1;});
  r.dupIds = Object.keys(seen).filter(k=>seen[k]>1);
  document.querySelectorAll('[class*="spinner"],[class*="loading"],[class*="loader"]').forEach(e=>{
    const s=getComputedStyle(e); const b=e.getBoundingClientRect();
    if(s.display!=='none' && s.visibility!=='hidden' && b.width>0 && b.height>0){
      r.spinners.push({cls:e.className, id:e.id||'', text:(e.textContent||'').trim().slice(0,60)});
    }
  });
  const vis=e=>{const s=getComputedStyle(e);const b=e.getBoundingClientRect();
    return s.display!=='none'&&s.visibility!=='hidden'&&b.width>0&&b.height>0;};
  document.querySelectorAll('a,button,[role="button"],input[type="button"],input[type="submit"]').forEach(e=>{
    if(!vis(e)) return; const b=e.getBoundingClientRect();
    if(b.width>0 && b.height>0 && (b.height<44 || b.width<44)){
      r.smallTargets.push({tag:e.tagName, id:e.id||'', cls:(e.className||'').toString().slice(0,60),
                            w:Math.round(b.width), h:Math.round(b.height)});
    }
  });
  r.smallTargets=r.smallTargets.slice(0,40);
  document.querySelectorAll('img').forEach(i=>{ if(!i.hasAttribute('alt')) r.noAlt++; });
  return r;
}
"""

def probe_one(pw, url, label, slow=False, mobile=False, wait=9000):
    ua = UA_M if mobile else UA_D
    browser = pw.chromium.launch(executable_path=CHROME, args=["--no-sandbox","--disable-dev-shm-usage"])
    ctx = browser.new_context(user_agent=ua, viewport={"width":390,"height":844} if mobile else {"width":1440,"height":900},
                              device_scale_factor=3 if mobile else 1, is_mobile=mobile, has_touch=mobile,
                              locale="ar-EG")
    out = {"label":label,"url":url,"slow":slow,"mobile":mobile,
           "console_errors":[],"console_warnings":[],"pageerrors":[],
           "http_ge_400":[],"failed_requests":[],"slowest":[],"status":None}
    timing = {}
    page = ctx.new_page()
    if slow:
        cdp = ctx.new_cdp_session(page)
        cdp.send("Network.enable")
        cdp.send("Network.emulateNetworkConditions", {
            "offline": False, "latency": 150,
            "downloadThroughput": 400*1024/8, "uploadThroughput": 400*1024/8})
        cdp.send("Network.setCacheDisabled", {"cacheDisabled": True})
    page.on("console", lambda m: out["console_errors"].append({"text":m.text[:400],"loc":str(m.location)[:200]})
            if m.type=="error" else out["console_warnings"].append({"text":m.text[:300]}) if m.type=="warning" else None)
    page.on("pageerror", lambda e: out["pageerrors"].append(str(e)[:400]))
    page.on("response", lambda r: out["http_ge_400"].append({"status":r.status,"url":r.url[:200]}) if r.status>=400 else None)
    page.on("requestfailed", lambda r: out["failed_requests"].append({"url":r.url[:200],"err":(r.failure or "")[:120]}))
    t0=time.time()
    try:
        resp = page.goto(url, wait_until="domcontentloaded", timeout=60000)
        out["status"] = resp.status if resp else None
        # ═══ ٢٠ ديسمبر ٢٠٢٦ (F-096) — مهلة صلبة بدل networkidle ═══
        # ⛔ المشكلة: wait_for_load_state("networkidle") على صفحات بتعمل
        #    polling (/tools = صفحة التطبيق) ما بيوصلش لـidle أبداً ⇒
        #    النداء بيفضل معلّق والـtimeout بتاعه مبيشتغلش ⇒ الفحص
        #    كله بيضيع (قِيس في جولة ٤٣: تعليق ١٠٠+ ثانية وexit 124).
        # ✅ الحل: نستنى سكون الشبكة بمهلة قصيرة، ولو ماحصلش بننتظر
        #    وقت ثابت قصير ونكمّل — بدل ما نستنى للأبد.
        idle_ok = False
        try:
            page.wait_for_load_state("networkidle", timeout=min(wait*1000, 4000))
            idle_ok = True
        except Exception:
            pass
        # ⛔ لو الصفحة وصلتش idle (استطلاع دائم) ⇒ نستنى وقت ثابت قصير
        #   ونكمّل. ولو وصلت idle ⇒ مفيش داعي للانتظار الإضافي.
        if not idle_ok:
            try:
                page.wait_for_timeout(2500)
            except Exception:
                pass
        out["load_seconds"] = round(time.time()-t0, 2)
        try:
            timing = page.evaluate("""() => {
              const n = performance.getEntriesByType('navigation')[0] || {};
              const paints = {}; performance.getEntriesByType('paint').forEach(p=>paints[p.name]=Math.round(p.startTime));
              return {fcp: paints['first-contentful-paint']||null, domContentLoaded: Math.round(n.domContentLoadedEventEnd||0),
                      load: Math.round(n.loadEventEnd||0), requests: performance.getEntriesByType('resource').length+1};
            }""")
        except Exception:
            timing = {}
        out.update(timing)
        try:
            dom = page.evaluate(JS_COLLECT)
        except Exception as e:
            dom = {"error":str(e)[:200]}
        out["dom"] = dom
        reqs = []
        try:
            for r in page.evaluate("""() => performance.getEntriesByType('resource').map(r=>({u:r.name,d:Math.round(r.duration),s:r.transferSize||0}))"""):
                reqs.append(r)
        except Exception:
            pass
        reqs.sort(key=lambda x: -x.get("d",0))
        out["slowest"] = [{"url":r["u"][:160],"ms":r["d"]} for r in reqs[:25]]
        out["total_requests"] = len(reqs)+1
        out["transfer_kb"] = round(sum(r.get("s",0) for r in reqs)/1024, 1)
        os.makedirs("/workspace/octa-audit/shots", exist_ok=True)
        shot = "/workspace/octa-audit/shots/%s%s.png" % (label, "-m" if mobile else "")
        try:
            page.screenshot(path=shot, full_page=False)
            out["screenshot"] = shot
        except Exception:
            pass
    except Exception as e:
        out["fatal"] = str(e)[:500]
    finally:
        try: browser.close()
        except Exception: pass
    out["console_errors"] = out["console_errors"][:40]
    out["pageerrors"] = out["pageerrors"][:40]
    out["http_ge_400"] = out["http_ge_400"][:60]
    out["failed_requests"] = out["failed_requests"][:40]
    return out

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("url")
    #(label + mode اختياريين:Positionals at argparse with default are still required)
    ap.add_argument("label", nargs="?", default="prod")
    ap.add_argument("mode", nargs="?", default=None, choices=["fast","slow"])
    ap.add_argument("--mobile", action="store_true")
    a = ap.parse_args()
    # "prodslow" و"slow" = شبكة ٣G · من غير وضع = سريع
    mode = a.mode or ("slow" if a.label.startswith("prodslow") else "fast")
    res = {}
    with sync_playwright() as pw:
        res = probe_one(pw, a.url, a.label, slow=(mode=="slow"), mobile=a.mobile)
    res["mode"] = mode
    print(json.dumps(res, ensure_ascii=False, indent=1))
    bad = (len(res.get("console_errors",[])) + len(res.get("pageerrors",[]))
           + len(res.get("http_ge_400",[])) + len(res.get("failed_requests",[]))
           + (1 if res.get("fatal") else 0))
    return 1 if bad else 0

if __name__ == "__main__":
    sys.exit(main())
