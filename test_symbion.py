import json
from playwright.sync_api import sync_playwright

URL = "http://localhost:8082"
ORCH = "http://127.0.0.1:8000"
results = []

def rec(name, ok, detail=""):
    results.append((name, ok, detail))
    print(f"[{'PASS' if ok else 'FAIL'}] {name} {detail}")

with sync_playwright() as p:
    # Disable web security so the cross-origin (8082 -> 8000) fetch to the
    # orchestrator works in the test harness. Native RN has no CORS, so this
    # mirrors on-device behavior for verifying the data wiring.
    context = p.chromium.launch_persistent_context(
        user_data_dir="C:/Users/sudar/aura/.pwtmp",
        headless=True,
        args=["--disable-web-security", "--disable-features=IsolateOrigins,site-per-process"],
    )
    ctx = context.new_page()
    logs = []
    ctx.on("console", lambda m: logs.append(m.text))

    # Pre-seed the orchestrator URL so the app talks to the live backend.
    ctx.goto(URL)
    ctx.evaluate(f"window.localStorage.setItem('symbion.serverUrl', '{ORCH}')")
    ctx.reload()
    ctx.wait_for_load_state("networkidle")
    ctx.wait_for_timeout(6000)

    body = ctx.inner_text("body")

    # 1. Symbion branding present
    rec("Symbion wordmark renders", "SYMBION" in body, "(found wordmark)" if "SYMBION" in body else f"body head: {body[:120]!r}")

    # 2. Two robot cards
    rec("Noma card present", "Noma" in body)
    rec("Nyx card present", "Nyx" in body)

    # 3. LLM selector options
    for llm in ["Claude", "Gemini", "Both", "Compete"]:
        rec(f"LLM option '{llm}' present", llm in body)

    # 4. Mode options
    for mode in ["Search and Rescue", "Sign", "Free"]:
        rec(f"Mode '{mode}' present", mode in body)

    # 5. Live status from /health: connected count should reflect orchestrator
    rec("Fleet status line present", "connected" in body, f"(line includes connected)")

    # 6. Battery readout for Noma (orchestrator reports ~7452 mV)
    rec("Noma battery readout shown", "Battery" in body and "V" in body,
        "(battery shown)" if "Battery" in body else "(no battery text)")

    ctx.screenshot(path="C:/Users/sudar/aura/test_home.png", full_page=True)

    # 7. Switch LLM to Gemini via UI and confirm POST hit orchestrator
    try:
        ctx.get_by_text("Gemini", exact=True).first.click()
        ctx.wait_for_timeout(2500)
        # Verify against orchestrator state
        import urllib.request
        active = json.load(urllib.request.urlopen(f"{ORCH}/api/llm"))["active"]
        rec("LLM switch to gemini took effect", active == "gemini", f"(active={active})")
        # switch back to claude to leave clean state
        ctx.get_by_text("Claude", exact=True).first.click()
        ctx.wait_for_timeout(1500)
    except Exception as e:
        rec("LLM switch to gemini took effect", False, f"(error {e})")

    # 8. Navigate to Camera tab and confirm camera views render
    try:
        ctx.get_by_text("Camera", exact=True).first.click()
        ctx.wait_for_timeout(3000)
        cbody = ctx.inner_text("body")
        rec("Camera screen shows both feeds", "Noma" in cbody and "Nyx" in cbody)
        rec("Camera screen header present", "each robot sees" in cbody.lower() or "live cameras" in cbody.lower())
    except Exception as e:
        rec("Camera screen shows both feeds", False, f"(nav error {e})")

    ctx.screenshot(path="C:/Users/sudar/aura/test_camera.png", full_page=True)
    context.close()

passed = sum(1 for _, ok, _ in results if ok)
print(f"\n=== {passed}/{len(results)} PASSED ===")
errs = [l for l in logs if "error" in l.lower()][:8]
if errs:
    print("Console errors:")
    for e in errs:
        print("  ", e[:160])
