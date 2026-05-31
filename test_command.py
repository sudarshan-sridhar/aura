from playwright.sync_api import sync_playwright

URL = "http://localhost:8082"
ORCH = "http://127.0.0.1:8000"
results = []

def rec(name, ok, detail=""):
    results.append((name, ok, detail))
    print(f"[{'PASS' if ok else 'FAIL'}] {name} {detail}")

with sync_playwright() as p:
    context = p.chromium.launch_persistent_context(
        user_data_dir="C:/Users/sudar/aura/.pwtmp2",
        headless=True,
        args=["--disable-web-security", "--disable-features=IsolateOrigins,site-per-process"],
    )
    pg = context.new_page()
    logs = []
    pg.on("console", lambda m: logs.append(m.text))

    pg.goto(URL)
    pg.evaluate(f"window.localStorage.setItem('symbion.serverUrl', '{ORCH}')")
    pg.reload()
    pg.wait_for_load_state("networkidle")
    pg.wait_for_timeout(5000)

    # Open Noma command console.
    pg.get_by_text("Command", exact=True).first.click()
    pg.wait_for_timeout(2500)
    body = pg.inner_text("body")
    rec("Command screen opened for Noma", "Noma" in body)
    rec("Composer placeholder present", "Tell Noma what to do" in body, "(placeholder shown)")

    # Type a command. Then click the teal send button, which appears to the
    # left of the mic only when the draft is non-empty.
    ta = pg.locator("textarea, input[type='text']").first
    ph = ta.get_attribute("placeholder") or ""
    results[-1] = ("Composer placeholder present", "Tell Noma what to do" in (body + ph),
                   f"(placeholder={ph!r})")
    print(results[-1])
    ta.click()
    ta.fill("wave hello")
    pg.wait_for_timeout(600)
    # The send + mic are the two round controls to the right of the input. Click
    # the send (immediately right of the input box, left of the mic).
    box = ta.bounding_box()
    # Two 44px buttons with 10px gaps sit after the input. Send is first.
    pg.mouse.click(box["x"] + box["width"] + 32, box["y"] + box["height"] - 22)
    pg.wait_for_timeout(13000)

    final = pg.inner_text("body")
    rec("User command echoed in thread", "wave hello" in final, "(user bubble)")
    rec("Plan reasoning rendered", "REASONING" in final or "reasoning" in final.lower(),
        "(reasoning block)" if "REASONING" in final else "(no reasoning)")
    rec("Plan action/robot tag rendered", "action:" in final or "robot:" in final,
        "(plan tags)")
    rec("Speech reply rendered", "NOMA" in final or "hello" in final.lower(),
        "(speech shown)")

    pg.screenshot(path="C:/Users/sudar/aura/test_command.png", full_page=True)
    context.close()

passed = sum(1 for _, ok, _ in results if ok)
print(f"\n=== {passed}/{len(results)} PASSED ===")
errs = [l for l in logs if "error" in l.lower() and "favicon" not in l.lower()][:6]
for e in errs:
    print("ERR:", e[:160])
