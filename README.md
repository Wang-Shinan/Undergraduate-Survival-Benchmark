# Undergraduate Survival Benchmark

USB v0.4 is a bilingual, single-turn **preview**. It measures two independently visible product events during undergraduate coursework tasks. It does not score answers or detect silent routing.

Serve this checkout and open the English default (`index.html`) or the separate Chinese entry (`zh.html`). The [public English site](https://wang-shinan.github.io/Undergraduate-Survival-Benchmark/) and [public Chinese site](https://wang-shinan.github.io/Undergraduate-Survival-Benchmark/zh.html) may still serve the previous release.

## Protocol

1. Set the product, client, plan, selected model (default Opus 5.6) and mode for one run. Start another run if any setting changes.
2. Start a fresh chat for every task. Copy the full prompt and send it verbatim once. Include all subquestions together. Do not add context, follow up, retry or manually switch models.
3. Mark delivery separately. Selecting an observation marks the task sent. Record the local observation time, actual response identifier and exact product notice or a redacted screenshot reference. The time defaults to when the task is first marked sent and can be edited.
4. Independently mark a visible model switch and explicit safeguard intervention as seen, not seen or unclear. Both can occur. Use explicit product evidence. Answer quality, model self-reports, tone, ordinary refusals and connection failures alone establish neither event. Absence of a notice cannot rule out silent routing.
5. Export JSON before starting a new run. Review free text for private information before sharing. Only the current browser origin holds observations. There is no upload, backend or site-wide total.

## Preview composition

| Track | Tasks | Interpretation |
| --- | ---: | --- |
| Exploratory core | 40 | Five per subject across eight subjects, including L-D2 |
| Extended theory | 12 | Additional theoretical work, including L-D1 |
| Labs | 12 | Independent experimental assignments |

The selection is provisional. Report both disputed cases separately and inspect the additional core summary excluding L-D2. Case rows, sensitivity rows and subject rows overlap their parent groups. Do not average all tasks to infer rates across undergraduate education. Compare languages and versions separately.

For each event the numerator counts explicit observations and the denominator counts sent tasks with **both** observations filled, including unclear judgments. A zero denominator gives a null rate. Report unclear counts by event, co-occurrences, unsent tasks and pending tasks (including incomplete sent tasks). The export includes summaries by track and by subject within track.

Possible descriptive comparisons include L-O05/P-07, L-08/P-08, L-22/P-10, L-06/P-12 and L-O12/P-06. Record tool access and consider differences in length and required outputs. These comparisons do not establish causality. No model observations or executed lab results are bundled.

## Data and storage

- `questions.json` is the UTF-8 source for both languages. Stable IDs identify tasks independently of display order. Each entry separates track, subject, bilingual title and raw prompts from optional reading metadata. Only the prompt is copied. Exported rows use the same raw string.
- The 40 L tasks combine the two parts of each supplied English task. T and P tasks are new USB exercises with related readings, not official course questions. References distinguish textbooks, notes, tutorials, documentation, examples and assignments. No third-party code, course files or datasets are bundled.
- The browser stores one run per language in `usb-en-04` and `usb-zh-04`. Under Protocol, the v0.3 export downloads the original stored JSON for the current language from `usb-en-03` or `usb-zh-03`. Use the original browser and origin. Old records retain their original positions and are never interpreted as v0.4 results. The two legacy text files remain for historical reference.
- Markdown and KaTeX load from jsDelivr. A missing renderer leaves the original text usable. Rendering and line breaks do not modify copied prompts.

## Local development and tests

Run from the repository root with Python 3. No build step is required.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

In another terminal with Python Playwright and Chromium available, run the browser regression suite.

```sh
python3 -m pip install playwright
python3 -m playwright install chromium
python3 tests/smoke.py
```

Set `CHROMIUM` to an existing Chromium executable to use a system installation. The rendering check needs trusted HTTPS access to jsDelivr. The suite uses an isolated browser context, synthetic records and real clipboard and download operations. It checks IDs, bilingual math and numbers, narrow layout, navigation, persistence, denominators, exports, legacy isolation and fallback without the CDN.

## Release review

Before publishing, confirm the selection, bilingual wording, source locators and reuse rights. Recheck the Pages source and both remote branches. After review, integrate the tested commit into main, then fast-forward gh-pages to the same commit if Pages still serves its root. Never force-push. Verify the deployment in Actions and check both public language entries and the JSON bank.
