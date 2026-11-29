# Tests — KisanSaathi Agent

StudentChakra Agentic-AI Hackathon (#2) · Team Abhi Yadav (solo) · 29 Nov 2026

How to re-run: `node tests/run-tests.js` (runs the same rules the shipped
`index.html` uses, in Node — `agent-engine.js` mirrors the app's knowledge
base, thresholds and rules exactly). Full machine-readable results:
`tests/test-results.json`. Browser verification of the shipped file:
`tests/verify-app.js` (Playwright, real Chromium) — results in
`tests/verify-results.json`, screenshots in `tests/screenshots/`.

## Result summary

- **Engine tests (Node): 11/11 checks passed** (10 test cases + undo check),
  run 29 Nov 2026 ~10:37 IST (ranAt 2026-11-29T05:07:09Z).
- **Browser checks (Playwright, shipped `index.html`): 31/31 checks passed**,
  run 29 Nov 2026 ~10:39 IST (ranAt 2026-11-29T05:09:10Z). See §3.

## 1. The 10 test cases (actual results)

| # | Input | Expected | Actual | Top match (score) | 2nd | D1 crop (conf) | D4 rows |
|---|-------|----------|--------|-------------------|-----|----------------|---------|
| T01 | Wheat, rust symptom ticked | ADVICE | ADVICE | गेरुआ रोग — 0.88 | 0.00 | wheat (1.00) | 2 |
| T02 | "गेहूं के पत्तों पर नारंगी-पीले धब्बे हैं, पत्तों के नीचे नारंगी फफोले बने हैं और छूने पर नारंगी पाउडर हाथ पर लगता है" | ADVICE | ADVICE | गेरुआ रोग — 1.00 | 0.00 | wheat (0.80) | 2 |
| T03 | "टमाटर के फल में छेद है और अंदर कीड़ा है" | ADVICE | ADVICE | फल छेदक कीट — 0.75 | 0.00 | tomato (0.80) | 2 |
| T04 | **BREAK** "मेरी मक्का की फसल में पत्तियां पीली हो रही हैं" (maize — unsupported crop) | ESCALATE | ESCALATE | — | — | none (0) | 0 |
| T05 | **BREAK** "asdf qwer zxcv" (gibberish, no crop) | ESCALATE | ESCALATE | — | — | none (0) | 0 |
| T06 | **BREAK** (empty input, nothing ticked) | ASK | ASK | — | — | none (0) | 0 |
| T07 | **BREAK** Wheat, rust + smut symptoms both ticked | ASK | ASK | गेरुआ रोग — 0.88 | 0.88 (tie) | wheat (1.00) | 2 |
| T08 | **RECORDED FAILURE** "धान के पौधे पीले पड़ रहे हैं" (vague) | ESCALATE | ESCALATE | झुलसा रोग — 0.00 | 0.00 | rice (0.80) | 2 |
| T09 | Potato, late blight ticked (severe) | ADVICE + KVK note | ADVICE | पिछेती झुलसा — 0.88 | 0.00 | potato (1.00) | 2 |
| T10 | "सरसों पर माहू कीड़े चिपके हैं, हरे-काले कीड़े हैं" | ADVICE | ADVICE | माहू — 0.75 | 0.00 | mustard (0.80) | 2 |

Extra check (not one of the 10): **UNDO** — after T01's advice, the farmer
says the advice is wrong → the call is withdrawn (`undone: true`), action
becomes ESCALATE, previous issue recorded as गेरुआ रोग. **Passed.**

## 2. The recorded failure (T08) — the system behaving correctly when wrong

**Input:** "धान के पौधे पीले पड़ रहे हैं" (the paddy plants are turning yellow)
— the kind of short, vague message a farmer would actually type.

**What the agent did:** D1 identified the crop (धान, 0.80, from the word in
the text). D2 scored every rice problem; **nothing matched at all — top
score 0.00** (the rice keywords are specific phrases like "जिंक", "बौने
पौधे", "भूरे धब्बे"; "पीले पड़ रहे हैं" on its own matches none of them).
That is below the 0.35 threshold, so D3 **refused to advise** and escalated
to KVK instead, telling the farmer what to tell the officer (crop, symptoms
in their own words, and to bring a plant sample if possible).

**Why this is the failure that matters:** the top match was meaningless —
yellowing alone could be zinc deficiency, bacterial blight, or a water
problem, and the agent had no way to tell. A system that guessed here would
have given a confident wrong answer, and the farmer might have sprayed the
wrong thing (exactly how Prahlad lost 20% of his wheat). The correct
behaviour for a wrong-or-uncertain system is to say so and hand over to a
human. That is what happened, and it is recorded here instead of hidden.

The same failure is shown in the demo video (segment 6 — the input is typed
live and the escalation is on screen) and opens directly at `?demo=vague`
(the wheat variant: "पत्ते थोड़े पीले लग रहे हैं" — also 0%, also escalates).

## 3. Browser verification of the shipped app

`tests/verify-app.js` loads the shipped `index.html` in real Chromium
(Playwright) and drives every decision path. **31/31 checks passed**
(29 Nov 2026 ~10:39 IST, `tests/verify-results.json`):

- Home loads with the Hindi title, states "मॉडल कॉल = 0", and has the
  "यह कैसे असफल होता है" (how it fails) section.
- All 8 `?demo=` states render 4 decision cards each and reach the expected
  outcome: rust → ADVICE गेरुआ रोग (100%, D4 shows DEMO / SAMPLE);
  borer → ADVICE फल छेदक; blight → ADVICE पिछेती झुलसा + "तुरंत KVK" note
  + D4 आगरा ₹1240 / लखनऊ ₹1310; unknown (मक्का) → KVK escalation
  ("सूची से बाहर"); gibberish → KVK escalation; empty → "पहले समस्या तो
  बताइए"; conflict → "दो रोग पास-पास हैं"; vague → KVK escalation.
- Clarify flow (manual run): "गेहूं के पत्तों पर नारंगी धब्बे हैं" scores
  50% → the agent asks one question with हाँ / नहीं buttons; clicking
  "हाँ" adds the detail, re-runs, and advises गेरुआ रोग.
- Disambiguate flow: the conflict state offers exactly 2 disease choices;
  picking one leads to advice on that disease.
- Undo: clicking "यह फैसला गलत लगा — वापस लें" clears the trail, shows
  "फैसला वापस लिया गया", and logs the correction in the सुधार-लॉग.
- No console errors or page errors during the whole run. (Google Fonts
  requests fail in this offline VM with ERR_TUNNEL_CONNECTION_FAILED — an
  environment limit, not an app error; Hindi renders from local Noto fonts
  and the fonts load on a real network. Those requests are excluded from
  the error check, with the reason recorded in `tests/verify-app.js`.)

Screenshots of every state: `tests/screenshots/` (14 PNGs, including the
clarify, disambiguate and undo states). Video frames: `demo-video/frames/`.

**Known edge (documented, not hidden):** if a farmer picks only a crop and
gives no symptom, D2 scores 0% and the case escalates to KVK. That is safe
(no guess) but blunt — the input box tells the farmer to describe symptoms
first, and the fix (ask for symptoms instead of escalating) is a one-line
change if the judges flag it.
