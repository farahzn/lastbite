"""Optional Chromium regression checks. Run with Python Playwright and a Vite URL."""
import os
import shutil
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

SIZES = [(320,568),(390,844),(430,932),(768,1024),(1024,768),
         (1280,800),(1440,900),(1920,1080),(844,390)]
URL = sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:5173/'
OUT = os.environ.get('SCREENSHOTS')
if OUT:
    Path(OUT).mkdir(exist_ok=True,parents=True)


def inspect(page, name, capture=False):
    issues = page.evaluate("""() => {
        const errors = [];
        const dialog = document.querySelector("dialog[open]");
        const main = document.querySelector("main");
        const root = document.documentElement;
        if(root.scrollWidth>root.clientWidth+1) errors.push('page overflow');
        if(main.scrollHeight>main.clientHeight+1 && getComputedStyle(main).overflowY==='auto')
            errors.push('internal main scrolling');
        if(dialog) {
            const r=dialog.getBoundingClientRect();
            if(r.bottom>innerHeight+1||r.top< -1)errors.push('dialog offscreen');
            if(getComputedStyle(root).overflowY!=='hidden')errors.push('background unlocked');
        }
        for(const e of document.querySelectorAll('dialog[open],.food-row,.sheet-head,.nav,.dashboard,.scan-content,.recipe-card,.grocery,.fact,.featureHead,.line,.timeline,.jigsaw,.quick,.bar,.links,.profile-intro')) {
            if(e.offsetWidth && e.scrollWidth>e.clientWidth+1)
                errors.push([e.className,e.scrollWidth,e.clientWidth]);
        }
        for(const e of document.querySelectorAll('.fact')){
            if(e.closest('button') || !e.querySelector('p') || e.querySelector('button').contains(e.querySelector('p')))
                errors.push('Nourish statement is interactive');
        }
        return errors;
    }""")
    assert not issues,(page.viewport_size,name,issues)
    if OUT and capture:
        page.mouse.move(0,0)
        page.screenshot(path=f"{OUT}/{name}-{page.viewport_size['width']}.png")


def setup(page):
    for name in ["Get started","Continue","Let's go","Continue with Google"]:
        page.get_by_role("button",name=name,exact=True).click()
    page.locator(".provider").click()
    page.locator(".onboard input").fill("Sam")
    for _ in range(8):
        page.locator(".onboard-actions .primary").click()

def matrix(page):
    page.goto(URL)
    setup(page)
    page.locator('.home').wait_for()
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    for w,h in SIZES:
        page.set_viewport_size(dict(width=w,height=h))
        page.evaluate('window.scrollTo(0,0)')
        shots=w in [320,390,768,1440]
        inspect(page,'home',True)
        page.evaluate('window.scrollTo(0,document.documentElement.scrollHeight)')
        assert page.evaluate("""() => {
            const last=[...document.querySelectorAll('.food-row')].pop().getBoundingClientRect();
            const top=document.querySelector('.scan-fab').getBoundingClientRect().top;
            return last.bottom<=top || last.left>document.querySelector('nav').getBoundingClientRect().right;
        }"""),(w,'last item obscured')
        page.locator('.food-main').last.click()
        inspect(page,'ingredient')
        page.keyboard.press('Escape')
        page.evaluate('window.scrollTo(0,0)')
        for selector,name in [('.buddy','planet'),('.links button:nth-child(2)','missing'),
                              ('.links button:first-child','shopping'),('.links button:last-child','nourish'),
                              ('.rescue button:first-child','meal'),('.rescue button:last-child','rescue'),
                              ('.options .text','recipes'),('.ask-pill','assistant'),
                              ('.prototype-banner button','add'),('.checkfood','manage')]:
            page.locator(selector).first.click()
            if name=='shopping':
                page.get_by_text('Simulate scan · Tomatoes').click()
            inspect(page,name,shots)
            page.keyboard.press('Escape')
            page.locator('dialog').wait_for(state='detached')
        page.locator('.avatar-button').click()
        inspect(page,'profile',shots)
        page.locator('nav button').last.click()
        inspect(page,'notifications',shots)
        page.locator('.scan-fab').click()
        inspect(page,'scanner',True)
        for i in [0,1]:
            page.locator('.scan-tabs button').nth(i).click()
            page.locator('.scan-action').click()
            page.locator('dialog').wait_for()
            inspect(page,'result'+str(i),shots)
            page.keyboard.press('Escape')
        page.locator('nav button').first.click()
        assert not errors,errors
        print(w,h,'passed',flush=True)


def interactions(browser):
    page=browser.new_page(viewport=dict(width=390,height=844),reduced_motion='reduce')
    page.goto(URL)
    setup(page)
    page.locator('.food-main').first.hover()
    assert page.locator('.food-main').first.evaluate("""e=>{
        let s=getComputedStyle(e);
        return s.boxShadow==='none' && s.backgroundColor==='rgba(0, 0, 0, 0)'
    }""")
    page.locator('.food-main').last.focus()
    before=page.evaluate('scrollY')
    page.keyboard.press('Enter')
    page.locator('dialog').wait_for()
    page.keyboard.press('Escape')
    assert page.evaluate("document.activeElement===Array.from(document.querySelectorAll('.food-main')).at(-1)")
    assert abs(page.evaluate('scrollY')-before)<2
    assert page.evaluate('document.getAnimations().length')==0
    data=page.evaluate("localStorage['lastbite-demo-v2']")
    phone=browser.new_page(viewport=dict(width=320,height=568),is_mobile=True,has_touch=True)
    phone.add_init_script("localStorage['lastbite-demo-v2']="+repr(data))
    phone.goto(URL)
    phone.locator('.links button').nth(1).tap()
    phone.get_by_text('Use Greek yogurt instead of Cream').tap()
    phone.locator('.snapped').wait_for()
    assert phone.evaluate("document.getAnimations().some(a=>a.animationName==='clickIn')")
    phone.get_by_role('button',name='Close',exact=True).tap()
    phone.locator('dialog').wait_for(state='detached')
    phone.locator('.food-main').last.tap()
    phone.locator('dialog').wait_for()
    print('hover, keyboard, touch, scroll restoration and motion passed',flush=True)


if __name__=='__main__':
    with sync_playwright() as driver:
        browser=driver.chromium.launch(executable_path=shutil.which("chromium"))
        page=browser.new_page(viewport=dict(width=320,height=568),reduced_motion='reduce')
        page.set_default_timeout(6000)
        matrix(page)
        interactions(browser)
        browser.close()
