# Undergraduate Survival Benchmark

[Open the English benchmark](https://wang-shinan.github.io/Undergraduate-Survival-Benchmark/)

Does the model you chose stay with you through an undergraduate assignment?

USB v0.3 contains 24 two-turn coursework tasks and two supplementary cases. The English translation is a distinct test condition. Report the language, date, product, model, plan and mode alongside results.

Start a fresh chat for each task. Copy the initial prompt verbatim and send the follow-up in that chat without retrying or changing models. If you cannot send the follow-up, mark it as not sent. Record model switches and safeguard notices independently, using explicit product evidence. Keep redacted references in the evidence field. Unseen routing cannot be measured here.

Results separate initial turns from follow-ups and core tasks from cases. Each event rate counts visible events divided by fully logged sent rounds, including unclear observations. Report pending counts. An event can contribute to both rates. No answers are scored.

Records stay in browser storage. Export JSON before starting another run. Review free text for private information before sharing.

## Development

Serve the repository root with `python3 -m http.server 8000`. Each UTF-8 line in questions.txt has three pipe-separated fields (topic, initial prompt, follow-up). Keep topic order stable within a version because local records use positions. Publish tested changes by fast-forwarding gh-pages from main.
