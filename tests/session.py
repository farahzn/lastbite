"""Verify migration, session routing and confirmation against an older kitchen."""
import shutil
import sys
from playwright.sync_api import sync_playwright

with sync_playwright() as driver:
    browser = driver.chromium.launch(executable_path=shutil.which("chromium"))
    page = browser.new_page(reduced_motion="reduce")
    page.set_default_timeout(7000)
    page.goto(sys.argv[1])
    page.locator(".hello").wait_for()

    def state():
        return page.evaluate("JSON.parse(localStorage['lastbite-demo-v2'])")

    def restore(data):
        page.evaluate("d=>localStorage.setItem('lastbite-demo-v2',JSON.stringify(d))", data)
        page.reload()

    def click(name):
        page.get_by_role("button", name=name, exact=True).click()

    data = state()
    data.pop("signedIn")
    data["setup"] = dict(page=7, step=4)
    data["profile"]["name"] = "Lee"
    data["world"]["wins"] = [dict(key="old", title="Shared", date="2025-11-01")]
    data["world"]["list"] = [dict(name="Rice", bought=False)]
    data["foods"] = [dict(id="batch",name="Potatoes",qty=3,expiry="2099-01-01")]
    restore(data)
    page.get_by_text("Step 5 of 8").wait_for()
    data.pop("setup")
    data["profile"]["onboarded"] = True
    restore(data)
    page.locator(".home").wait_for()
    saved = state()
    assert saved["signedIn"]
    for field in ("foods","world","profile"):
        assert data[field] == saved[field]
    click("Open profile")
    click("Replay introduction")
    click("Exit")
    click("Sign out")
    page.reload()
    click("Continue with Google")
    page.locator(".provider").click()
    page.locator(".home").wait_for()
    assert state()==saved
    page.locator(".food-main").click()
    page.get_by_text("Review ingredients",exact=True).first.click()
    click("I made this")
    assert state()==saved
    assert '3 potatoes' in page.locator('dialog .line').first.inner_text()
    click("Confirm deductions")
    page.locator(".celebration").wait_for()
    assert state()["foods"][0]["used"]
    assert len(state()["world"]["wins"]) == 2
    print("Legacy resume, sign-out, replay, batch deduction and reward passed")
