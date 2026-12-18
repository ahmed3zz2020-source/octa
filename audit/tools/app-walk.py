#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""مشاية تفاعلية على الصفحة العامة: تبويبات · بحث · عرض المزيد · سمة hidden."""
import json, sys, time, argparse
from playwright.sync_api import sync_playwright

CHROME = "/root/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome"
UA = ("Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36")

def visible(page, sel):
    try:
        el = page.query_selector(sel)
        if not el:
            return False
        return el.is_visible()
    except Exception:
        return False

def count_rows(page):
    try:
        return page.eval_on_selector_all(".pm-row", "els => els.length")
    except Exception:
        return 0

def walk(pw, base, label):
    out = {"label": label, "base": base, "errors": [], "steps": {}}
    browser = pw.chromium.launch(executable_path=CHROME, args=["--no-sandbox","--disable-dev-shm-usage"])
    ctx = browser.new_context(user_agent=UA, viewport={"width":1440,"height":900}, locale="ar-EG")
    page = ctx.new_page()
    errs = []
    page.on("console", lambda m: errs.append("console:"+m.text[:200]) if m.type=="error" else None)
    page.on("pageerror", lambda e: errs.append("pageerror:"+str(e)[:200]))
    try:
        page.goto(base, wait_until="domcontentloaded", timeout=60000)
        try:
            page.wait_for_load_state("networkidle", timeout=15000)
        except Exception:
            pass
        page.wait_for_timeout(2500)
        out["steps"]["initial_rows"] = count_rows(page)
        out["steps"]["count_text"] = (page.inner_text("#pmCount").strip() if page.query_selector("#pmCount") else "")
        out["steps"]["empty_hidden_at_start"] = not visible(page, "#pmEmpty")
        # تبويبات الأسواق
        tabs = []
        chips = page.query_selector_all(".pm-chip")
        for i in range(len(chips)):
            try:
                txt = chips[i].inner_text().strip()
                chips[i].click()
                page.wait_for_timeout(2200)
                tabs.append({"tab": txt, "rows": count_rows(page),
                             "count": (page.inner_text("#pmCount").strip() if page.query_selector("#pmCount") else "")})
            except Exception as e:
                tabs.append({"tab": "?", "error": str(e)[:120]})
        out["steps"]["tabs"] = tabs
        # البحث
        try:
            page.fill("#pmQ", "البنك")
            page.wait_for_timeout(2200)
            out["steps"]["search_rows"] = count_rows(page)
            out["steps"]["search_count"] = (page.inner_text("#pmCount").strip() if page.query_selector("#pmCount") else "")
            out["steps"]["empty_hidden_with_search"] = not visible(page, "#pmEmpty")
            out["steps"]["empty_text"] = (page.inner_text("#pmEmpty").strip() if page.query_selector("#pmEmpty") else "")
            page.fill("#pmQ", "")
            page.wait_for_timeout(1800)
        except Exception as e:
            out["steps"]["search_error"] = str(e)[:160]
        # فلتر يقتل النتائج (سمة hidden)
        try:
            sel = page.query_selector("#pmSect")
            if sel:
                opts = sel.query_selector_all("option")
                if len(opts) > 1:
                    sel.select_option(index=1)
                    page.wait_for_timeout(1800)
                    out["steps"]["filter_rows"] = count_rows(page)
                    out["steps"]["filter_empty_hidden"] = not visible(page, "#pmEmpty")
                    out["steps"]["filter_count"] = (page.inner_text("#pmCount").strip() if page.query_selector("#pmCount") else "")
                    sel.select_option(index=0)
                    page.wait_for_timeout(1500)
        except Exception as e:
            out["steps"]["filter_error"] = str(e)[:160]
        # عرض المزيد
        try:
            before = count_rows(page)
            more = page.query_selector("#pmMore")
            more_txt = more.inner_text().strip() if more else ""
            more_visible = visible(page, "#pmMore")
            if more and more_visible:
                more.click()
                page.wait_for_timeout(2200)
            out["steps"]["more"] = {"rows_before": before, "rows_after": count_rows(page),
                                    "label": more_txt, "visible_before": more_visible,
                                    "visible_after": visible(page, "#pmMore")}
        except Exception as e:
            out["steps"]["more_error"] = str(e)[:160]
        # فحص عام
        out["steps"]["h_scroll"] = page.evaluate("document.documentElement.scrollWidth > window.innerWidth + 2")
        out["steps"]["dup_ids"] = page.evaluate("""() => {const s={};document.querySelectorAll('[id]').forEach(e=>s[e.id]=(s[e.id]||0)+1);return Object.keys(s).filter(k=>s[k]>1);}""")
        out["steps"]["small_targets"] = page.evaluate("""() => {const v=e=>{const s=getComputedStyle(e),b=e.getBoundingClientRect();return s.display!=='none'&&s.visibility!=='hidden'&&b.width>0&&b.height>0;};const o=[];document.querySelectorAll('a,button,[role=button],input[type=button],input[type=submit]').forEach(e=>{if(!v(e))return;const b=e.getBoundingClientRect();if(b.height<44||b.width<44)o.push({t:e.tagName,c:(e.className||'').toString().slice(0,40),w:Math.round(b.width),h:Math.round(b.height)});});return o.slice(0,20);}""")
    except Exception as e:
        out["fatal"] = str(e)[:400]
    finally:
        out["errors"] = errs
        try:
            browser.close()
        except Exception:
            pass
    return out

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("base")
    ap.add_argument("label", default="prod")
    a = ap.parse_args()
    with sync_playwright() as pw:
        r = walk(pw, a.base, a.label)
    print(json.dumps(r, ensure_ascii=False, indent=1))
