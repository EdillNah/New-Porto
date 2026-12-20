import os
import subprocess
import sys
import time
import urllib.request
from dataclasses import dataclass
from playwright.sync_api import sync_playwright

BASE_URL = "http://127.0.0.1:4173"
CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
EDGE_PATH = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"


@dataclass
class ViewportSpec:
    name: str
    width: int
    height: int
    is_mobile: bool


VIEWPORTS = [
    ViewportSpec("desktop", 1440, 900, False),
    ViewportSpec("tablet", 768, 1024, False),
    ViewportSpec("mobile", 390, 844, True),
]


def wait_for_server(url: str, timeout_sec: float = 20.0) -> None:
    deadline = time.time() + timeout_sec
    while time.time() < deadline:
        try:
            with urllib.request.urlopen(url, timeout=1.0) as resp:
                if resp.status == 200:
                    return
        except Exception:
            time.sleep(0.25)
    raise RuntimeError(f"Preview server did not become ready at {url}")


def find_browser_executable() -> str | None:
    for candidate in (CHROME_PATH, EDGE_PATH):
        if os.path.exists(candidate):
            return candidate
    return None


def verify_viewport(browser, spec: ViewportSpec) -> dict:
    context = browser.new_context(
        viewport={"width": spec.width, "height": spec.height},
        is_mobile=spec.is_mobile,
        has_touch=spec.is_mobile,
    )
    page = context.new_page()

    console_errors: list[str] = []
    console_warnings: list[str] = []
    page_errors: list[str] = []

    def on_console(msg) -> None:
        if msg.type == "error":
            console_errors.append(msg.text)
        elif msg.type == "warning":
            console_warnings.append(msg.text)

    page.on("console", on_console)
    page.on("pageerror", lambda err: page_errors.append(str(err)))

    page.goto(BASE_URL, wait_until="networkidle")
    page.wait_for_timeout(2450)

    canvas_count = page.locator("canvas").count()
    hero_name_check = page.evaluate(
        """() => {
            const heading = document.querySelector('[data-testid="hero-heading"]');
            const sub = document.querySelector('[data-testid="hero-subname"]');
            const hi = document.querySelector('[data-testid="hero-highlighter"]');
            if (!heading || !sub || !hi) return { ok: false };
            const s = window.getComputedStyle(sub);
            const hStyle = window.getComputedStyle(hi);
            const hRect = hi.getBoundingClientRect();
            return {
                ok: heading.innerText.includes('Aidil')
                    && sub.innerText.trim() === 'Al Qadri Az'
                    && parseInt(s.fontWeight, 10) === 800
                    && s.fontStyle === 'italic'
                    && s.fontFamily.toLowerCase().includes('inter')
                    && s.color === 'rgb(245, 245, 245)'
                    && hRect.width > 90
                    && parseFloat(hStyle.opacity) > 0.9,
                heading: heading.innerText.replace(/\\s+/g, ' ').trim(),
                fontFamily: s.fontFamily,
                fontWeight: s.fontWeight,
                fontStyle: s.fontStyle,
                color: s.color,
                highlighterWidth: Math.round(hRect.width),
            };
        }"""
    )
    tv_grain_present = page.locator('[data-testid="global-tv-grain"]').count() == 1
    about_bg = page.evaluate(
        "() => window.getComputedStyle(document.body).backgroundColor"
    )
    about_desc_color = page.evaluate(
        "() => window.getComputedStyle(document.querySelector('#about article p')).color"
    )
    about_text_ok = about_desc_color == "rgb(168, 176, 184)"

    # Test circular Night/Light theme toggle + circular wave event
    page.evaluate(
        "() => { window.__waveCount = 0; window.addEventListener('portfolio-theme-wave', () => { window.__waveCount += 1; }); }"
    )
    lang_ok = page.evaluate("() => document.documentElement.getAttribute('lang') === 'en'")
    theme_btn = page.locator('[data-testid="theme-toggle"]')
    theme_btn.click()
    page.wait_for_timeout(800)
    light_bg = page.evaluate(
        "() => window.getComputedStyle(document.body).backgroundColor"
    )
    light_attr = page.evaluate("() => document.documentElement.getAttribute('data-theme')")
    theme_btn.click()
    page.wait_for_timeout(800)
    restored_bg = page.evaluate(
        "() => window.getComputedStyle(document.body).backgroundColor"
    )
    wave_count = page.evaluate("() => window.__waveCount")
    theme_toggle_ok = (
        lang_ok
        and wave_count == 2
        and about_bg == "rgb(20, 20, 20)"
        and light_attr == "light"
        and light_bg == "rgb(244, 247, 249)"
        and restored_bg == "rgb(20, 20, 20)"
    )

    desktop_nav_contact_duplicates = page.locator('header nav a[href="#contact"]').count()
    overflow_initial = page.evaluate(
        "() => ({ scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth })"
    )

    # Scroll cleanly through each section to trigger GSAP ScrollTrigger reveals
    section_ids = ["hero", "about", "works", "stack", "experience", "contact"]
    section_visibility: dict[str, dict] = {}
    max_scroll_width = overflow_initial["scrollWidth"]

    for sec_id in section_ids:
        locator = page.locator(f"#{sec_id}")
        locator.scroll_into_view_if_needed()
        page.wait_for_timeout(750)
        metrics = page.evaluate(
            f"""() => {{
                const el = document.getElementById({sec_id!r});
                if (!el) return {{ exists: false }};
                const heading = el.querySelector('h1, h2');
                const hStyle = heading ? window.getComputedStyle(heading) : null;
                return {{
                    exists: true,
                    scrollWidth: document.documentElement.scrollWidth,
                    innerWidth: window.innerWidth,
                    headingOpacity: hStyle ? parseFloat(hStyle.opacity) : 1,
                    headingVisibility: hStyle ? hStyle.visibility : 'visible',
                    headingTag: heading ? heading.tagName : null,
                    headingFont: hStyle ? hStyle.fontFamily : '',
                    headingSizePx: hStyle ? parseFloat(hStyle.fontSize) : 0,
                }};
            }}"""
        )
        section_visibility[sec_id] = metrics
        max_scroll_width = max(max_scroll_width, metrics.get("scrollWidth", 0))

    section_headings_ok = all(
        (
            "antonio" in m.get("headingFont", "").lower()
            and m.get("headingSizePx", 0) >= 44
        )
        for sid, m in section_visibility.items()
        if sid != "hero"
    )

    # Verify bidirectional ScrollTrigger: while at #contact, #about heading has receded,
    # and scrolling back UP to #about re-triggers onEnterBack cleanly to opacity >= 0.9
    about_left_while_at_bottom = page.evaluate(
        "() => parseFloat(window.getComputedStyle(document.querySelector('#about-heading').closest('[data-reveal=\"heading\"]')).opacity)"
    )
    page.locator("#about-heading").scroll_into_view_if_needed()
    page.wait_for_timeout(950)
    about_returned_up = page.evaluate(
        "() => parseFloat(window.getComputedStyle(document.querySelector('#about-heading').closest('[data-reveal=\"heading\"]')).opacity)"
    )
    scroll_up_reveal_ok = about_left_while_at_bottom < 0.5 and about_returned_up >= 0.9
    page.locator("#hero").scroll_into_view_if_needed()
    page.wait_for_timeout(350)

    # Verify circular fluid cursor follower tracks mouse on desktop fine pointers
    fluid_cursor_check = {"skipped_mobile": True, "ok": True}
    if not spec.is_mobile:
        page.mouse.move(620, 410)
        page.wait_for_timeout(320)
        fluid_cursor_check = page.evaluate(
            """() => {
                const root = document.querySelector('[data-testid="fluid-cursor"]');
                const dot = document.querySelector('[data-testid="fluid-cursor-dot"]');
                if (!root || !dot) return { ok: false, present: false };
                const rStyle = window.getComputedStyle(root);
                const dRect = dot.getBoundingClientRect();
                const cx = dRect.left + dRect.width / 2;
                const cy = dRect.top + dRect.height / 2;
                return {
                    present: true,
                    ok: parseFloat(rStyle.opacity) > 0.9 && Math.abs(cx - 620) < 35 && Math.abs(cy - 410) < 35,
                    opacity: parseFloat(rStyle.opacity),
                    centerX: Math.round(cx),
                    centerY: Math.round(cy),
                };
            }"""
        )
        page.mouse.move(10, 10)
        page.wait_for_timeout(150)

    # Verify dual aligned portrait images, interactive hover/tap reveal, and CONNECT socials inside #hero
    hero_visual_check = page.evaluate(
        """() => {
            const container = document.querySelector('[data-testid="hero-interactive-portrait"]');
            const realImg = document.querySelector('[data-testid="hero-portrait-real"]');
            const silImg = document.querySelector('[data-testid="hero-portrait-silhouette"]');
            const socials = document.querySelectorAll('#hero a[aria-label*="Instagram"], #hero a[aria-label*="GitHub"], #hero a[aria-label*="LinkedIn"]');
            if (!container || !realImg || !silImg) {
                return { present: false, naturalWidth: 0, silNaturalWidth: 0, socialCount: socials.length };
            }
            return {
                present: true,
                complete: realImg.complete && silImg.complete,
                naturalWidth: realImg.naturalWidth,
                silNaturalWidth: silImg.naturalWidth,
                socialCount: socials.length,
            };
        }"""
    )

    portrait_interaction_ok = False
    portrait_btn = page.locator('[data-testid="hero-interactive-portrait"] button')
    if not spec.is_mobile:
        box = portrait_btn.bounding_box()
        if box:
            idle_tf_1 = page.evaluate(
                "() => getComputedStyle(document.querySelector('[data-testid=\"hero-interactive-portrait\"] button')).transform"
            )
            page.wait_for_timeout(300)
            idle_tf_2 = page.evaluate(
                "() => getComputedStyle(document.querySelector('[data-testid=\"hero-interactive-portrait\"] button')).transform"
            )
            cx = box["x"] + box["width"] * 0.68
            cy = box["y"] + box["height"] * 0.34
            page.mouse.move(cx, cy)
            page.wait_for_timeout(550)
            hover_state = page.evaluate(
                """() => {
                    const reveal = document.querySelector('[data-testid="hero-portrait-reveal"]');
                    const btn = document.querySelector('[data-testid="hero-interactive-portrait"] button');
                    const raw = reveal ? reveal.style.getPropertyValue('--reveal-r').trim() : '0';
                    return {
                        r: parseFloat(raw) || 0,
                        tf: btn ? getComputedStyle(btn).transform : 'none',
                    };
                }"""
            )
            if spec.name == "desktop":
                page.screenshot(
                    path=r"C:\Users\VICTUS\.gemini\antigravity-cli\brain\76ff9f38-6dc7-4257-b2ae-713207ca879d\scratch\hero_hover_check.png"
                )
            page.mouse.move(10, 10)
            page.wait_for_timeout(600)
            leave_r = page.evaluate(
                """() => {
                    const el = document.querySelector('[data-testid="hero-portrait-reveal"]');
                    if (!el) return 999;
                    const raw = el.style.getPropertyValue('--reveal-r').trim();
                    return parseFloat(raw) || 0;
                }"""
            )
            idle_static = idle_tf_1 == idle_tf_2
            hover_moved = hover_state["tf"] != idle_tf_1 and hover_state["tf"] != "none"
            portrait_interaction_ok = (
                idle_static
                and hover_moved
                and hover_state["r"] >= 100
                and leave_r <= 5
            )
            hero_visual_check["idle_static"] = idle_static
            hero_visual_check["hover_moved"] = hover_moved
            hero_visual_check["hover_radius"] = hover_state["r"]
            hero_visual_check["leave_radius"] = leave_r
    else:
        page.evaluate(
            "() => document.querySelector('[data-testid=\"hero-interactive-portrait\"]')?.scrollIntoView({ behavior: 'instant', block: 'center' })"
        )
        page.wait_for_timeout(200)
        portrait_btn.tap()
        page.wait_for_timeout(450)
        pressed_on = portrait_btn.get_attribute("aria-pressed") == "true"
        page.screenshot(
            path=r"C:\Users\VICTUS\.gemini\antigravity-cli\brain\76ff9f38-6dc7-4257-b2ae-713207ca879d\scratch\hero_mobile_toggled_check.png"
        )
        portrait_btn.tap(force=True)
        page.wait_for_timeout(450)
        pressed_off = portrait_btn.get_attribute("aria-pressed") == "false"
        portrait_interaction_ok = pressed_on and pressed_off
        hero_visual_check["tap_toggle_ok"] = portrait_interaction_ok
    hero_visual_check["interaction_ok"] = portrait_interaction_ok

    # Verify TechMarqueeDivider placement (between #works and #stack), all 17 icons, and hover slowdown
    marquee_loc = page.locator('[data-testid="tech-marquee"]')
    marquee_loc.scroll_into_view_if_needed()
    page.wait_for_timeout(200)
    marquee_check = page.evaluate(
        """() => {
            const m = document.querySelector('[data-testid="tech-marquee"]');
            const works = document.getElementById('works');
            const stack = document.getElementById('stack');
            if (!m || !works || !stack) return { present: false };
            const tracks = m.querySelectorAll('.will-change-transform');
            const expected = [
                'react', 'typescript', 'javascript', 'tailwind', 'gsap',
                'framer-motion', 'chakra-ui', 'html5', 'css3', 'nodejs',
                'express', 'socketio', 'postgresql', 'supabase', 'prisma',
                'php', 'mysql'
            ];
            const links = Array.from(m.querySelectorAll('a[data-tech-id]'));
            const renderedIds = links.map((el) => el.getAttribute('data-tech-id'));
            const uniqueCount = new Set(renderedIds).size;
            const hasAll17 = expected.every((id) => renderedIds.includes(id));
            const allLinksValid = links.length === 34 && links.every((el) => {
                const href = el.getAttribute('href') || '';
                const target = el.getAttribute('target');
                const rel = el.getAttribute('rel') || '';
                const rect = el.getBoundingClientRect();
                return href.startsWith('https://') && target === '_blank' && rel.includes('noopener') && rect.height >= 44;
            });
            const wRect = works.getBoundingClientRect();
            const mRect = m.getBoundingClientRect();
            const sRect = stack.getBoundingClientRect();
            return {
                present: true,
                singleRow: tracks.length === 1,
                uniqueCount,
                hasAll17,
                allLinksValid,
                betweenWorksAndStack: wRect.bottom <= mRect.top + 2 && mRect.bottom <= sRect.top + 2,
            };
        }"""
    )

    def sample_marquee_delta_x() -> float:
        x1 = page.evaluate(
            "() => new DOMMatrixReadOnly(window.getComputedStyle(document.querySelector('[data-testid=\"tech-marquee\"] .will-change-transform')).transform).m41"
        )
        page.wait_for_timeout(320)
        x2 = page.evaluate(
            "() => new DOMMatrixReadOnly(window.getComputedStyle(document.querySelector('[data-testid=\"tech-marquee\"] .will-change-transform')).transform).m41"
        )
        return abs(x2 - x1)

    delta_normal = sample_marquee_delta_x()
    marquee_loc.hover()
    page.wait_for_timeout(520)
    delta_hovered = sample_marquee_delta_x()
    page.mouse.move(10, 10)
    page.wait_for_timeout(200)
    marquee_hover_slow_ok = delta_normal > 2.0 and delta_hovered < (delta_normal * 0.45)

    page.evaluate(
        "() => window.scrollTo(0, Math.round((document.getElementById('hero')?.offsetHeight || window.innerHeight) * 0.98))"
    )
    page.wait_for_timeout(750)
    hero_fade_down = page.evaluate(
        "() => parseFloat(window.getComputedStyle(document.querySelector('.hero-canvas-fade')).opacity)"
    )
    page.evaluate("() => window.scrollTo(0, 0)")
    page.wait_for_timeout(750)
    hero_fade_up = page.evaluate(
        "() => parseFloat(window.getComputedStyle(document.querySelector('.hero-canvas-fade')).opacity)"
    )
    hero_fade_ok = hero_fade_down < 0.15 and hero_fade_up > 0.9

    # Test interactive SelectedWorks row toggle
    page.locator("#works").scroll_into_view_if_needed()
    page.wait_for_timeout(300)
    work_buttons = page.locator('#works article button[aria-expanded]')
    work_count = work_buttons.count()
    row_toggle_ok = False
    if work_count >= 2:
        second_btn = work_buttons.nth(1)
        second_btn.click()
        page.wait_for_timeout(250)
        row_toggle_ok = second_btn.get_attribute("aria-expanded") == "true"

    # Test navigation interaction per viewport
    nav_checks: dict[str, bool] = {}
    if spec.width >= 768:
        for nav_id in ("about", "works", "stack", "experience"):
            link = page.locator(f'header nav a[href="#{nav_id}"]')
            link.click()
            page.wait_for_timeout(700)
            top = page.evaluate(
                f"() => document.getElementById({nav_id!r})?.getBoundingClientRect().top ?? 9999"
            )
            nav_checks[f"desktop_nav_{nav_id}"] = abs(top) < 350 or top < spec.height * 0.65
        contact_cta = page.locator('header a[href="#contact"]')
        contact_cta.click()
        page.wait_for_timeout(700)
        contact_top = page.evaluate(
            "() => document.getElementById('contact')?.getBoundingClientRect().top ?? 9999"
        )
        nav_checks["desktop_cta_contact"] = abs(contact_top) < 350 or contact_top < spec.height * 0.85
        nav_checks["no_duplicate_nav_contact"] = desktop_nav_contact_duplicates == 0
    else:
        menu_btn = page.locator('button[aria-controls="mobile-navigation"]')
        menu_btn.click()
        page.wait_for_timeout(200)
        drawer_open = page.locator("#mobile-navigation").is_visible()
        nav_checks["mobile_menu_open"] = drawer_open
        if drawer_open:
            page.locator('#mobile-navigation a[href="#works"]').click()
            page.wait_for_timeout(700)
            drawer_closed = not page.locator("#mobile-navigation").is_visible()
            top = page.evaluate(
                "() => document.getElementById('works')?.getBoundingClientRect().top ?? 9999"
            )
            nav_checks["mobile_menu_nav_works"] = drawer_closed and top < spec.height * 0.65

    # Test Back to top link + AIDIL DEV wordmark + modular FooterAtmosphere (zero extra canvas)
    page.locator("#contact").scroll_into_view_if_needed()
    page.wait_for_timeout(450)
    hero_atmosphere_ok = page.locator('[data-testid="hero-atmosphere"]').count() == 1
    footer_atmosphere_ok = page.locator('[data-testid="footer-atmosphere"]').count() == 1
    footer_wordmark_ok = page.evaluate(
        """() => {
            const el = document.querySelector('[data-testid="footer-wordmark"]');
            if (!el) return false;
            const style = window.getComputedStyle(el);
            return el.innerText.trim() === 'AIDIL DEV' && style.fontFamily.toLowerCase().includes('antonio');
        }"""
    )
    if spec.name == "mobile":
        page.evaluate("() => window.scrollTo(0, document.body.scrollHeight)")
        page.wait_for_timeout(700)
        page.screenshot(
            path=r"C:\Users\VICTUS\.gemini\antigravity-cli\brain\76ff9f38-6dc7-4257-b2ae-713207ca879d\scratch\footer_mobile_check.png"
        )
    page.locator('#contact a[href="#hero"]').last.click()
    page.wait_for_timeout(900)
    scroll_y_after_top = page.evaluate("() => window.scrollY")
    nav_checks["back_to_top"] = scroll_y_after_top < 80
    nav_checks["footer_wordmark_ok"] = footer_wordmark_ok
    nav_checks["hero_atmosphere_ok"] = hero_atmosphere_ok
    nav_checks["footer_atmosphere_ok"] = footer_atmosphere_ok

    if spec.name == "desktop":
        page.evaluate("() => window.scrollTo(0, 0)")
        page.wait_for_timeout(450)
        page.screenshot(
            path=r"C:\Users\VICTUS\.gemini\antigravity-cli\brain\76ff9f38-6dc7-4257-b2ae-713207ca879d\scratch\hero_check.png"
        )
        page.locator('[data-testid="tech-marquee"]').scroll_into_view_if_needed()
        page.wait_for_timeout(350)
        page.locator('[data-testid="tech-marquee"]').screenshot(
            path=r"C:\Users\VICTUS\.gemini\antigravity-cli\brain\76ff9f38-6dc7-4257-b2ae-713207ca879d\scratch\marquee_check.png"
        )
        page.evaluate("() => window.scrollTo(0, 720)")
        page.mouse.move(480, 320)
        page.wait_for_timeout(500)
        page.screenshot(
            path=r"C:\Users\VICTUS\.gemini\antigravity-cli\brain\76ff9f38-6dc7-4257-b2ae-713207ca879d\scratch\about_check.png"
        )
        page.locator("#contact").scroll_into_view_if_needed()
        page.wait_for_timeout(700)
        page.screenshot(
            path=r"C:\Users\VICTUS\.gemini\antigravity-cli\brain\76ff9f38-6dc7-4257-b2ae-713207ca879d\scratch\footer_check.png"
        )
        page.evaluate("() => window.scrollTo(0, 0)")
        page.wait_for_timeout(200)

    context.close()

    return {
        "viewport": f"{spec.name} ({spec.width}x{spec.height})",
        "canvas_count": canvas_count,
        "hero_name_check": hero_name_check,
        "about_bg": about_bg,
        "about_text_ok": about_text_ok,
        "about_desc_color": about_desc_color,
        "tv_grain_present": tv_grain_present,
        "theme_toggle_ok": theme_toggle_ok,
        "hero_visual_check": hero_visual_check,
        "marquee_check": marquee_check,
        "marquee_hover_slow_ok": marquee_hover_slow_ok,
        "hero_fade_ok": hero_fade_ok,
        "overflow_detected": max_scroll_width > spec.width,
        "max_scroll_width": max_scroll_width,
        "inner_width": spec.width,
        "console_errors": console_errors,
        "console_warnings": console_warnings,
        "page_errors": page_errors,
        "section_visibility": section_visibility,
        "row_toggle_ok": row_toggle_ok,
        "section_headings_ok": section_headings_ok,
        "scroll_up_reveal_ok": scroll_up_reveal_ok,
        "fluid_cursor_check": fluid_cursor_check,
        "nav_checks": nav_checks,
    }


def main() -> int:
    exe_path = find_browser_executable()
    server = subprocess.Popen(
        ["npm", "run", "preview", "--", "--host", "127.0.0.1", "--port", "4173", "--strictPort"],
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        shell=(os.name == "nt"),
    )

    try:
        print("Waiting for Vite preview server...", flush=True)
        wait_for_server(BASE_URL)
        print(f"Server ready. Launching browser ({exe_path or 'default'})...", flush=True)
        with sync_playwright() as p:
            launch_kwargs = {
                "headless": True,
                "args": ["--enable-webgl", "--ignore-gpu-blocklist"],
            }
            if exe_path:
                launch_kwargs["executable_path"] = exe_path

            browser = p.chromium.launch(**launch_kwargs)
            results = []
            for spec in VIEWPORTS:
                print(f"Testing {spec.name}...", flush=True)
                results.append(verify_viewport(browser, spec))
            browser.close()

        has_failure = False
        for res in results:
            print(f"\n=== {res['viewport']} ===")
            print(f"canvas_count: {res['canvas_count']} (max allowed: 1)")
            print(f"hero_name_check: {res['hero_name_check']}")
            print(
                f"about_bg: {res['about_bg']}, about_text_ok: {res['about_text_ok']} ({res['about_desc_color']}), "
                f"tv_grain_present: {res['tv_grain_present']}, theme_toggle_ok: {res['theme_toggle_ok']}"
            )
            print(f"hero_visual_check: {res['hero_visual_check']}")
            print(
                f"marquee_check: {res['marquee_check']}, marquee_hover_slow_ok: {res['marquee_hover_slow_ok']}, "
                f"hero_fade_ok: {res['hero_fade_ok']}"
            )
            print(
                f"horizontal_overflow: {res['overflow_detected']} "
                f"(maxScrollWidth={res['max_scroll_width']}, innerWidth={res['inner_width']})"
            )
            print(f"row_toggle_ok: {res['row_toggle_ok']}")
            print(f"section_headings_ok (Antonio H1): {res['section_headings_ok']}")
            print(f"scroll_up_reveal_ok: {res['scroll_up_reveal_ok']}")
            print(f"fluid_cursor_check: {res['fluid_cursor_check']}")
            print(f"nav_checks: {res['nav_checks']}")
            print(f"console_errors ({len(res['console_errors'])}): {res['console_errors']}")
            print(f"console_warnings ({len(res['console_warnings'])}): {res['console_warnings']}")
            print(f"page_errors ({len(res['page_errors'])}): {res['page_errors']}")

            hidden_sections = [
                sid
                for sid, m in res["section_visibility"].items()
                if not m.get("exists") or m.get("headingOpacity", 0) < 0.9 or m.get("headingVisibility") == "hidden"
            ]
            print(f"hidden_or_missing_sections: {hidden_sections}")

            if (
                res["canvas_count"] > 1
                or not res["tv_grain_present"]
                or not res["about_text_ok"]
                or not res["hero_name_check"].get("ok")
                or not res["theme_toggle_ok"]
                or not res["hero_visual_check"].get("present")
                or not res["hero_visual_check"].get("complete")
                or res["hero_visual_check"].get("naturalWidth", 0) != 900
                or res["hero_visual_check"].get("silNaturalWidth", 0) != 900
                or not res["hero_visual_check"].get("interaction_ok")
                or res["hero_visual_check"].get("socialCount", 0) != 3
                or not res["marquee_check"].get("singleRow")
                or res["marquee_check"].get("uniqueCount", 0) != 17
                or not res["marquee_check"].get("hasAll17")
                or not res["marquee_check"].get("allLinksValid")
                or not res["marquee_check"].get("betweenWorksAndStack")
                or not res["marquee_hover_slow_ok"]
                or not res["hero_fade_ok"]
                or res["overflow_detected"]
                or len(res["console_errors"]) > 0
                or len(res["page_errors"]) > 0
                or not res["row_toggle_ok"]
                or not res["section_headings_ok"]
                or not res["scroll_up_reveal_ok"]
                or not res["fluid_cursor_check"].get("ok")
                or not all(res["nav_checks"].values())
                or len(hidden_sections) > 0
            ):
                has_failure = True

        return 1 if has_failure else 0
    finally:
        if os.name == "nt":
            subprocess.run(
                ["taskkill", "/F", "/T", "/PID", str(server.pid)],
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )
        else:
            server.terminate()


if __name__ == "__main__":
    sys.exit(main())
