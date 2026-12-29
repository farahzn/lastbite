"""Run with Python Playwright, Chromium and a local preview URL."""
import os
import sys
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

url = sys.argv[1]
output = os.getenv("SCREENSHOTS")

def journey(browser, width, height):
    page = browser.new_page(viewport=dict(width=width,height=height),
                            reduced_motion="reduce" if width==320 else "no-preference")
    page.set_default_timeout(18000)
    errors=[]
    page.on("pageerror",lambda e: errors.append(str(e)))
    def click(name):
        page.get_by_role("button",name=name,exact=True).click()
    def state():
        return page.evaluate("JSON.parse(localStorage['lastbite-demo-v2'])")
    def shot(name, delay=350):
        page.wait_for_timeout(delay)
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), name
        if output:
            Path(output).mkdir(exist_ok=True,parents=True)
            page.mouse.move(0,0)
            page.screenshot(path=f"{output}/{name}-{width}.png",full_page=name!="chat")
    page.goto(url)
    page.locator(".hello").wait_for()
    shot("welcome",1450)
    click("Sound off")
    click("Get started")
    click("Say hello to Bumi")
    shot("meet")
    click("Continue")
    page.get_by_text("Thriving planet",exact=False).wait_for()
    shot("growth",900)
    if width==320:
        assert not page.evaluate("document.getAnimations().length")
    click("↻ Replay growth")
    click("Continue")
    click("Find a meal")
    shot("rescue-demo",1200)
    click("Continue")
    click("Buy anyway")
    click("Continue")
    shot("nourish-demo")
    click("Continue")
    shot("account")
    assert not state()['world']['wins']
    for provider in ("Google","Apple"):
        click("Continue with "+provider)
        page.locator(".provider").click()
        click("Previous step")
    click("I already have an account")
    click("Forgot password?")
    page.locator('input').fill("test@example.com")
    click("Send recovery link")
    click("Return to login")
    page.locator('input[type=password]').fill("Bumi1234")
    click("Sign in")
    click("Previous step")
    click("Continue with email")
    click("Create account")
    assert page.get_by_text("Enter a demo name.").count()
    for i,value in enumerate(["Sam","test@example.com","Bumi1234","Bumi1234"]):
        page.locator("input").nth(i).fill(value)
    click("Show password")
    click("Hide password")
    shot("register")
    click("Create account")
    assert page.locator("input").input_value()=="Sam"
    click("Continue")
    click("Remove an adult")
    click("Continue")
    page.reload()
    page.get_by_text("Step 3 of 8").wait_for()
    click("Previous step")
    assert state()['profile']['adults']==1
    shot("household")
    click("Continue")
    click("Skip")
    for _ in range(4):
        click("Continue")
    click("Finish setup")
    shot("celebrate",950)
    click("Let's go")
    page.reload()
    page.locator(".home").wait_for()
    saved=state()
    assert not saved['world']['wins'] and saved['world']['sound']
    assert "Bumi1234" not in str(saved) and "test@example.com" not in str(saved)
    page.locator(".avatar-button").click()
    click("Replay introduction")
    click("Exit")
    assert state()==saved
    click("Products")
    page.locator(".ask-pill").click()
    click("Demo microphone button")
    click("Type instead")
    box=page.get_by_placeholder("Ask about your food…")
    box.fill("What do I have?")
    box.press("Enter")
    assert "spinach" in page.locator(".bubble").last.inner_text().lower()
    box.fill("Low effort dinner")
    click("Send")
    shot("chat")
    assert page.locator("dialog").evaluate("e=>e.scrollHeight-e.clientHeight-e.scrollTop<3")
    click("Return to voice demo")
    assert page.locator(".bubble").count()==7
    click("View meal")
    page.locator(".jigsaw").wait_for()
    page.keyboard.press("Escape")
    page.locator("dialog").wait_for(state="detached")
    page.locator(".avatar-button").click()
    page.once("dialog", lambda d: d.dismiss())
    page.locator(".reset").click()
    assert state()==saved
    page.once("dialog", lambda d: d.accept())
    page.locator(".reset").click()
    page.locator(".hello").wait_for()
    assert not state()["profile"]["onboarded"]
    assert not errors,errors
    page.close()
    print(width,"passed",flush=True)

with sync_playwright() as driver:
    browser=driver.chromium.launch(executable_path=shutil.which("chromium"))
    for size in [(390,844),(320,568),(1440,900)]:
        journey(browser,*size)
