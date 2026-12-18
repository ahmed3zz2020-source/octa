#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""قياس الطلبات الدورية على صفحة التطبيق (/tools) لزائر بلا جلسة.

السبب: probe.py بيستنى networkidle والصفحة بتعمل polling ⇒ بيفضل مستني
للأبد. الأداة دي بتقيس فترة ثابتة بدل ما تستنى سكون.
الاستخدام: python3 tools/measure-poll.py <base> <label> [ثواني]
"""
import sys, time, json
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

CHROME = "/root/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome"
UA_M = ("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 "
        "(KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1")


def main():
    base = sys.argv[1].rstrip("/")
    label = sys.argv[2] if len(sys.argv) > 2 else "x"
    wait = float(sys.argv[3]) if len(sys.argv) > 3 else 40
    api = {}
    total = {"n": 0}
    statuses = {}
    console = []
    perrors = []

    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=CHROME,
                                     args=["--no-sandbox", "--disable-dev-shm-usage"])
        ctx = browser.new_context(user_agent=UA_M, viewport={"width": 390, "height": 844},
                                  device_scale_factor=3, is_mobile=True, has_touch=True,
                                  locale="ar-EG")
        page = ctx.new_page()

        def on_req(r):
            total["n"] += 1
            u = r.url
            if "/api/" in u:
                p = urlparse(u).path
                api[p] = api.get(p, 0) + 1

        def on_resp(r):
            statuses[urlparse(r.url).path] = r.status

        page.on("request", on_req)
        page.on("response", on_resp)
        page.on("console", lambda m: console.append(m.text[:200]) if m.type == "error" else None)
        page.on("pageerror", lambda e: perrors.append(str(e)[:200]))
        t0 = time.time()
        resp = page.goto(base + "/tools", wait_until="domcontentloaded", timeout=60000)
        status = resp.status if resp else None
        time.sleep(wait)
        elapsed = round(time.time() - t0, 1)
        gate = page.evaluate("""() => {
            const g = document.querySelector('#gate, #gateRoot, .gate, .octa-gate');
            return {gateFound: !!g, gateText: g ? (g.innerText||'').trim().slice(0,40) : '',
                    appShell: !!document.getElementById('appShell'),
                    pmRows: document.querySelectorAll('.pm-row').length};
        }""")
        browser.close()

    api_total = sum(api.values())
    print(json.dumps({
        "label": label, "base": base, "status": status, "elapsed_s": elapsed,
        "requests_total": total["n"], "api_requests": api_total,
        "api_per_min": round(api_total / max(elapsed, 1) * 60, 1),
        "api_paths": dict(sorted(api.items(), key=lambda kv: -kv[1])),
        "status_401": sum(1 for v in statuses.values() if v == 401),
        "status_200": sum(1 for v in statuses.values() if v == 200),
        "console_errors": len(console), "pageerrors": len(perrors),
        "console_sample": console[:3], "gate": gate,
    }, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
