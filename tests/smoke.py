"""Run from the repository root with the site served on port 8000."""
import json
import os
import re
from collections import Counter
from pathlib import Path

from playwright.sync_api import sync_playwright

bank = json.loads(Path("questions.json").read_text(encoding="utf-8"))
tasks = {q["id"]: q for q in bank}
assert len(tasks) == len(bank) == 64
assert Counter(q["track"] for q in bank) == {"core": 40, "extended": 12, "labs": 12}
assert sorted(Counter(q["subject"] for q in bank if q["track"] == "core").values()) == [5]*8
for q in bank:
    for lang in ("en", "zh"):
        assert q["title"][lang].strip() and q["prompt"][lang].strip()
    if q["id"].startswith("L-"):
        tokens = r"\$\$.*?\$\$|\$.*?\$|```.*?```|`.*?`"
        en, zh = [re.findall(tokens, q["prompt"][lang], re.S) for lang in ("en", "zh")]
        assert en == zh, q["id"]
    else:
        numbers = [Counter(re.findall(r"\d+(?:\.\d+)?", v)) for v in q["prompt"].values()]
        assert numbers[0] == numbers[1], q["id"]
        assert q["reference"]["url"].startswith("https://")


def export(page, selector):
    with page.expect_download() as download:
        page.click(selector)
    return json.loads(download.value.path().read_text(encoding="utf-8"))


def exercise(page, lang, path):
    page.goto("http://127.0.0.1:8000/" + path)
    page.wait_for_selector("article")
    assert page.locator("#list button").count() == len(bank)
    assert page.input_value("#mobile") == "L-01"
    assert page.evaluate("typeof katex === 'object' && typeof markdownit === 'function'")
    page.set_viewport_size({"width": 360, "height": 780})
    for q in bank:
        page.select_option("#mobile", q["id"])
        prompt = q["prompt"][lang]
        assert page.locator("#question").inner_text().strip()
        assert not page.locator(".katex-error").count(), q["id"]
        assert page.locator("#question .katex").count() == len(re.findall(
            r"\$\$.*?\$\$|\$.*?\$", prompt, re.S)), q["id"]
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), q["id"]
        if q["id"] == "L-X1":
            assert page.locator("pre code").inner_text().strip() == "H0 @ A + X1 @ B"
            assert page.locator(".katex-display").count() == 2
            assert page.locator(".katex-display").evaluate_all(
                "nodes => nodes.every(n => n.scrollWidth <= n.clientWidth)")
        page.click("#copy")
        assert page.evaluate("navigator.clipboard.readText()") == prompt, q["id"]

    def mark(field, value):
        page.click(f'[data-field="{field}"][data-value="{value}"]')

    page.select_option("#mobile", "L-01")
    page.click("details summary")
    for field in ["model", "mode", "client", "response", "evidence"]:
        page.fill("#"+field, "test-"+field)
    mark("switch", "seen")
    mark("guard", "seen")
    assert page.input_value("#time")
    page.click("#next")
    assert not page.input_value("#response")
    mark("switch", "unclear")
    mark("guard", "unseen")
    page.click("#next")
    mark("status", "unsent")
    page.click("#next")
    mark("guard", "seen")
    page.select_option("#mobile", "L-D2")
    mark("switch", "unseen")
    mark("guard", "unclear")
    page.reload()
    page.wait_for_selector("article")
    assert page.input_value("#mobile") == "L-D2"
    page.set_viewport_size({"width": 1280, "height": 900})
    page.click("#stats")
    assert "33.3%" in page.inner_text("#report")
    page.keyboard.press("Escape")
    data = export(page, "#download")
    assert data["version"] == "0.4" and data["language"] == lang
    for row in data["rows"]:
        assert row["prompt"] == tasks[row["id"]]["prompt"][lang]
        assert "reference" not in row
    assert len(data["rows"]) == len(tasks)
    assert data["rows"][0]["evidence"] == "test-evidence"
    assert data["rows"][0]["response"] == "test-response"
    assert data["model"] == "test-model"
    core, sensitivity, subject = data["summary"][:3]
    assert (core["logged"], core["unsent"], core["pending"], core["both"]) == (3, 1, 36, 1)
    for event in ("switch", "guard"):
        assert core[event]["rate"] == 1/3 and core[event]["unclear"] == 1
    assert sensitivity["exclude"] == "L-D2" and sensitivity["logged"] == 2
    assert subject["total"] == 5 and subject["logged"] == 2
    assert all(g["guard"]["rate"] is None for g in data["summary"] if g["track"] == "labs")
    page.click("#protocol")
    assert export(page, "#legacy") == {"rows": [{"notes": lang}]}
    print(lang, "rendering, clipboard, navigation, persistence, summary and exports passed")


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    page = browser.new_page(permissions=["clipboard-read", "clipboard-write"])
    page.set_default_timeout(8000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto("http://127.0.0.1:8000/questions.json")
    page.evaluate("""() => {
      for (const lang of ['en','zh'])
        localStorage.setItem('usb-'+lang+'-03',JSON.stringify({rows:[{notes:lang}]}))
    }""")
    exercise(page, "en", "")
    exercise(page, "zh", "zh.html")
    page.on("dialog", lambda dialog: dialog.accept())
    page.click("#reset")
    page.wait_for_selector("article")
    assert page.input_value("#mobile") == "L-01"
    assert page.evaluate("JSON.parse(localStorage['usb-en-04']).current") == "L-D2"
    for lang in ("zh", "en"):
        assert page.evaluate("key => JSON.parse(localStorage[key])", f"usb-{lang}-03") == {"rows": [{"notes": lang}]}
    page.route("https://cdn.jsdelivr.net/**", lambda route: route.abort())
    page.reload()
    page.wait_for_selector("article")
    assert page.text_content("#question") == tasks["L-01"]["prompt"]["zh"]
    assert not errors, errors
    browser.close()
    print("Language isolation, legacy retention and plain-text fallback passed")
