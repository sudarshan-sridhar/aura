from playwright.sync_api import sync_playwright

URL = "http://localhost:8082"
ORCH = "http://127.0.0.1:8000"

with sync_playwright() as p:
    context = p.chromium.launch_persistent_context(
        user_data_dir="C:/Users/sudar/aura/.pwtmp3",
        headless=True,
        args=["--disable-web-security", "--disable-features=IsolateOrigins,site-per-process"],
    )
    pg = context.new_page()
    pg.goto(URL)
    pg.evaluate(f"window.localStorage.setItem('symbion.serverUrl', '{ORCH}')")
    pg.reload()
    pg.wait_for_load_state("networkidle")
    pg.wait_for_timeout(4000)

    pg.get_by_text("Settings", exact=True).first.click()
    pg.wait_for_timeout(1500)
    body = pg.inner_text("body")
    print("[%s] Orchestrator URL label" % ("PASS" if "ORCHESTRATOR URL" in body else "FAIL"))
    print("[%s] Symbion footer" % ("PASS" if "Two robots, one brain" in body else "FAIL"))
    print("[%s] Noma+Nyx in connected robots" % ("PASS" if ("Noma" in body and "Nyx" in body) else "FAIL"))
    print("[%s] No AURA/Frankie copy" % ("PASS" if ("AURA" not in body and "Frankie" not in body) else "FAIL"))

    # Click Test
    pg.get_by_text("Test", exact=True).first.click()
    pg.wait_for_timeout(3000)
    b2 = pg.inner_text("body")
    print("[%s] Test button reports Online" % ("PASS" if "Online" in b2 else "FAIL"))
    print("[%s] Test shows latency ms" % ("PASS" if "ms" in b2 else "FAIL"))
    pg.screenshot(path="C:/Users/sudar/aura/test_settings.png", full_page=True)
    context.close()
