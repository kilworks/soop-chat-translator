"""A real SOOP live, signed out, with the built extension: are viewers' messages translated in
each reading language, and SOOP's own lines (notices, gifts, arrivals) left alone?

    py -X utf8 test/e2e/soop_live.py [--langs fr,en,ja,ar] [--minutes 5] [--live URL]
                                       [--dist dist] [--out .agent/RECON/live]

The reading language is changed the way a viewer does it, from the flag in the bar. Per language:
the messages that arrived, how many were translated, SOOP's own lines that arrived, how many of
those were (must be 0), and a capture of the chat with the viewers' names masked. `--out` also
gets `dom.html` and `measure.json`, which scripts/dom-drift.ts reads. Exit 1 when a language got
no translation, when one of SOOP's own lines was translated, or when the chat stopped following its
newest message although nobody scrolled (SOOP's own limit: 60 px from the end).

Needs `pip install playwright` and `playwright install chromium`. Not a gate: it needs the
network and a busy live.
"""
import argparse
import datetime
import json
import sys
import tempfile
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

TEXT = ".message-text .text-original"
TRANSLATION = ".kt-translation, .kt-translation-inline"

# One entry per row node, kept up to date while the row is on screen.
WATCH = """([TEXT, TR]) => {
  if (window.__kt) return; const seen = new Map(); window.__kt = {log: []};
  const add = (el) => { const words = el.querySelector(TEXT);
    const system = !el.querySelector('.message-container');
    if (!system && !words?.textContent.trim()) return; const e = {system, translated: false}; seen.set(el, e); window.__kt.log.push(e); };
  document.querySelectorAll('#chat_area .chatting-list-item').forEach(add);
  new MutationObserver((ms) => {
    for (const m of ms) for (const n of m.addedNodes) { if (n.nodeType !== 1) continue; if (n.matches('.chatting-list-item')) add(n); else n.querySelectorAll('.chatting-list-item').forEach(add); }
    for (const [el, e] of seen) { if (!el.isConnected) seen.delete(el); else if (el.querySelector(TR)) e.translated = true; }
  }).observe(document.querySelector('#chat_area'), {childList: true, subtree: true});
}"""

# The masking is a file of its own so src/content/soopLiveMask.test.ts can run it offline on an invented chat.
MASK = (Path(__file__).parent / "soop-mask.js").read_text(encoding="utf-8")
# A row that lands between the mask and the screenshot kept its name: mask again on every change,
# observer paused while the mask writes, and taken off after the shot.
HOLD_MASK = f"""() => {{ const m = {MASK}; const chat = document.querySelector('#chatbox');
  const o = new MutationObserver(() => {{ o.disconnect(); m(); o.observe(chat, {{ childList: true, subtree: true }}); }});
  m(); o.observe(chat, {{ childList: true, subtree: true }}); window.__ktMaskHold = o; }}"""

GAP = "() => { const l = document.querySelector('#chat_area'); return l.scrollHeight - l.scrollTop - l.clientHeight; }"

SNAPSHOT = """() => { const c = document.querySelector('#chatbox').cloneNode(true);
  c.querySelectorAll('[class^="kt-"], [class*=" kt-"], [id^="kt-"]').forEach((e) => e.remove());
  for (const e of [c, ...c.querySelectorAll('*')]) for (const a of [...e.attributes]) if (a.name.startsWith('data-kt')) e.removeAttribute(a.name);
  return c.outerHTML; }"""


def accept_player_terms(page):
    """First visit: the player asks to agree to its terms, over the live. Tick, then agree."""
    agree = page.locator("#gdpr_p2p_agree_btn")
    try:
        agree.wait_for(timeout=10000)
    except Exception:
        return
    page.locator("label[for=gdpr_p2p_agree_checkbox] .checkbox_item").click()
    agree.click()


def open_live(page, url):
    page.goto(url, wait_until="domcontentloaded", timeout=60000)
    accept_player_terms(page)
    page.locator("#chat_area .chatting-list-item").first.wait_for(timeout=30000)


def busiest(page):
    """The live of the home page where the most messages came by in ten seconds. The Korean home
    page: the one served to an English browser lists small lives whose chat stays quiet."""
    page.goto("https://www.sooplive.com/", wait_until="domcontentloaded", timeout=60000)
    page.wait_for_timeout(8000)
    lives = page.evaluate(r"""() => [...new Set([...document.querySelectorAll('a[href]')].map((a) => a.href.split('?')[0])
      .filter((h) => /^https:\/\/play\.sooplive\.com\/\w+\/\d+$/.test(h)))].slice(0, 10)""")
    best = (0, None)
    for live in lives:
        try:
            open_live(page, live)
            ids = "() => [...document.querySelectorAll('#chat_area .message-container .message-text')].map((e) => e.id)"
            before = set(page.evaluate(ids))
            page.wait_for_timeout(10000)
            n = len(set(page.evaluate(ids)) - before)
            if n > best[0]:
                best = (n, live)
        except Exception as e:
            print("skipped a live:", str(e)[:80].replace("\n", " "), file=sys.stderr)
        if best[0] >= 15:
            break
    if not best[1]:
        sys.exit("no live with a chat on the home page")
    return best[1]


def pick_language(page, code):
    page.locator(".kt-float-lang").first.click()
    page.locator(f'#kt-float-lang-menu [data-code="{code}"]').first.click()
    page.wait_for_function("(c) => document.querySelector('#kt-floating-bar')?.dataset.lang === c", arg=code, timeout=10000)


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--langs", default="fr,en,ja,ar")
    p.add_argument("--minutes", type=float, default=5)
    p.add_argument("--live")
    p.add_argument("--dist", default="dist")
    p.add_argument("--out", default=".agent/RECON/live")
    a = p.parse_args()
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    langs = a.langs.split(",")
    dist = str(Path(a.dist).resolve())
    results, failures = [], []
    with sync_playwright() as pw:
        browser = pw.chromium.launch_persistent_context(
            tempfile.mkdtemp(prefix="sct-live-"), channel="chromium", headless=True, locale="ko-KR", viewport={"width": 1600, "height": 900},
            args=[f"--disable-extensions-except={dist}", f"--load-extension={dist}", "--autoplay-policy=no-user-gesture-required", "--mute-audio"])
        try:
            page = browser.new_page()
            open_live(page, a.live or busiest(page))
            page.locator("#kt-floating-bar").wait_for(timeout=60000)
            page.evaluate(WATCH, [TEXT, TRANSLATION])
            for code in langs:
                pick_language(page, code)
                page.evaluate("() => { window.__kt.log.length = 0; }")
                share, start, shot, gaps = a.minutes * 60 / len(langs), time.time(), False, []
                # A quiet spell proves nothing: a language nobody wrote under yet gets up to three shares.
                while time.time() < start + share or (
                    time.time() < start + 3 * share and not page.evaluate("() => window.__kt.log.some((e) => !e.system && e.translated)")
                ):
                    page.wait_for_timeout(1000)
                    gaps.append(page.evaluate(GAP))
                    if not shot and page.locator(f"#chatbox :is({TRANSLATION})").count() >= 3:
                        page.evaluate(HOLD_MASK)
                        page.locator("#chatbox").first.screenshot(path=str(out / f"live-{code}.png"))
                        page.evaluate("() => window.__ktMaskHold.disconnect()")
                        shot = True
                log = page.evaluate("() => window.__kt.log")
                r = {"lang": code, "rows": sum(not e["system"] for e in log), "translated": sum(e["translated"] and not e["system"] for e in log),
                     "system": sum(e["system"] for e in log), "systemTranslated": sum(e["translated"] and e["system"] for e in log), "capture": shot,
                     "secondsBehind": sum(g > 60 for g in gaps), "seconds": len(gaps)}
                results.append(r)
                print(json.dumps(r), flush=True)
                if not r["translated"]:
                    failures.append(f"{code}: nothing translated")
                if min(gaps[-5:]) > 60:
                    failures.append(f"{code}: the chat no longer follows, {gaps[-1]:.0f} px behind")
                if r["systemTranslated"]:
                    failures.append(f"{code}: {r['systemTranslated']} of SOOP's own lines translated")
            page.evaluate(MASK)
            (out / "dom.html").write_text(page.evaluate(SNAPSHOT), encoding="utf-8", newline="\n")
            (out / "measure.json").write_text(
                json.dumps({"date": datetime.datetime.now(datetime.timezone.utc).date().isoformat(), "results": results}, indent=1) + "\n",
                encoding="utf-8", newline="\n")
        finally:
            browser.close()
    for f in failures:
        print("x", f)
    print(f"{len(langs) - len({f.split(':')[0] for f in failures} & set(langs))}/{len(langs)} languages translated a live chat" + ("" if not failures else ", see above"))
    sys.exit(1 if failures else 0)


if __name__ == "__main__":
    main()
