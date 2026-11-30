# KisanSaathi Agent — किसान साथी एजेंट

An agentic extension of [KisanSaathi](https://abhiyadavj2006-del.github.io/kisansaathi/)
(Hindi-first AI companion for small farmers in India).

**StudentChakra Agentic-AI Hackathon (#2) · Team Abhi Yadav (solo) · 29 Nov 2026**

## The problem

Small farmers decide crop-disease treatment alone, in Hindi, without timely
help. Wrong medicine cost Prahlad — a wheat farmer in Keshavpur Pach
Pokhra — 20% of his crop last time (from 5 real farmer conversations,
28–29 Nov 2026). This agent helps a farmer decide what to do when a crop
looks sick — and shows every step of its thinking, including when it is not
sure enough to answer.

## Try it

- **Live demo:** `https://abhiyadavj2006-del.github.io/kisansaathi-agent/` (GitHub Pages)
- **Demo video:** `demo-video/demo.mp4` in this repo
  (raw: `https://raw.githubusercontent.com/abhiyadavj2006-del/kisansaathi-agent/main/demo-video/demo.mp4`)
- Open `index.html` in any browser — no login, no server, nothing is sent
  anywhere.

**Demo states** (open directly, the agent auto-runs):
- `?demo=rust` — wheat + rust symptoms → advice
- `?demo=borer` — tomato fruit borer → advice
- `?demo=blight` — potato late blight (severe) → advice + urgent KVK note
- `?demo=unknown` — maize (unsupported crop) → escalates to KVK
- `?demo=gibberish` — meaningless input → escalates to KVK
- `?demo=empty` — nothing entered → asks
- `?demo=conflict` — two conflicting symptoms → asks to disambiguate
- `?demo=vague` — vague yellowing → **escalates to KVK instead of guessing** (the recorded failure)

## How it decides (all four decisions are visible in the app)

| # | Decision | Type | Rule |
|---|----------|------|------|
| D1 | Crop identification | RULE | Chip, or Hindi crop name in the text |
| D2 | Symptom matching | STRUCTURED SCORING | Hindi phrase matching vs a fixed 21-issue table |
| D3 | Action selection | RULE | ≥60% advise · 35–60% ask · <35% escalate to KVK |
| D4 | Mandi price check | RULE + LOOKUP | Demo price table (labelled DEMO/SAMPLE) |

**Model calls: ZERO.** No LLM API key, no model endpoint, no network call.
Language understanding is structured Hindi keyword matching + scoring. The
LLM slot is documented as a future step in `DECISION_MAP.md` — not claimed
as working.

## Files

- `index.html` — the app (single self-contained file)
- `agent-engine.js` — the decision engine (same logic, also used by the tests)
- `tests/run-tests.js` — 11 test cases + undo check; run with `node tests/run-tests.js`
- `tests/test-results.json` — actual results from running the tests
- `tests/verify-app.js` — Playwright browser verification of the shipped app
- `tests/capture-frames.js` — captures the demo-video frames from the app
- `DECISION_MAP.md` — the 4 typed decisions, and why the line is drawn there
- `ACCOUNTABILITY.md` — state, sources, permissions, confidence policy, human handoff, undo path
- `TESTS.md` — the 11 test cases with actual results + the fixed failure (T08) and the clarify-yes fix (T11)
- `BUILD_TRAIL.md` — commits, decisions, dead ends, next pilot candidate
- `demo-video/demo.mp4` — ~80-second recorded demo of the working flow
  (frames in `demo-video/frames/`, narration in `demo-video/narration.txt`)

## Honesty notes

- Mandi prices are DEMO/SAMPLE — labelled in the app. Not live prices.
- No invented stats, users, traction, or revenue. No invented LLM integration.
- Built by Abhi Yadav (BTech CSE, GOEL Institute of Technology and
  Management, Lucknow) with Python, C++, HTML/CSS, Git & GitHub — no other
  skills claimed.
- Advice is general guidance, not a diagnosis. Confirm serious cases with
  your nearest KVK / agriculture officer.

## Next pilot candidate

Prahlad, wheat farmer, Keshavpur Pach Pokhra — one of the 5 farmers
interviewed for this project. A *candidate* for the first field pilot, not
someone who has agreed (see `BUILD_TRAIL.md`).
