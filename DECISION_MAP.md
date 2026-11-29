# Decision Map — KisanSaathi Agent

StudentChakra Agentic-AI Hackathon (#2) · Team Abhi Yadav (solo) · 29 Nov 2026

## The honest headline

**Model calls in this build: ZERO.** There is no LLM API key, no model
endpoint, and no network call anywhere in the agent. Every decision below is
either a **RULE** (a deterministic lookup or threshold) or **STRUCTURED
SCORING** (Hindi phrase matching counted against a fixed table). The LLM slot
is a documented future step (see D2 note) — it is NOT claimed as working.

Why the line is drawn there: the farmer's decision has real consequences —
wrong medicine cost Prahlad (wheat farmer, Keshavpur Pach Pokhra) 20% of his
crop last time. A wrong guess from a model the builder cannot test, pay for,
or verify would be worse than an honest rule that says "I don't know". Rules
are used where the answer must be certain and checkable; scoring is used
where the input is messy human language and the honest output is a
confidence number, not a pretended certainty.

## The four decisions

### D1 — Crop identification · type: RULE
- **What:** Which of the 5 known crops is this about?
- **How:** (a) The farmer taps a crop chip → confidence 1.00. (b) Otherwise
  the free text is scanned for the Hindi crop name (गेहूं/गेहूँ, धान, सरसों,
  आलू, टमाटर). A match → confidence 0.80. No match → no crop, confidence 0.
  A named crop outside the 5 (मक्का, गन्ना, कपास, चना, सोयाबीन, बाजरा,
  ज्वार, प्याज, मिर्च, अरहर, मूंगफली, सूरजमुखी) is detected and flagged as
  unsupported.
- **Why a rule:** Crop names are a closed list of 5. There is nothing to
  "understand" — either the word is there or it is not. A model call here
  would add cost, latency and failure modes for zero benefit.
- **Failure it owns:** An unknown crop (e.g. मक्का/maize) is not guessed at —
  D1 returns "no crop" and D3 escalates the case to KVK instead of asking
  the farmer to pick a crop they do not grow. (Test T04.)

### D2 — Symptom-to-issue matching · type: STRUCTURED SCORING
- **What:** Which known problem best matches the symptoms?
- **How:** Each known issue (21 in total across the 5 crops) carries a short
  list of Hindi keyword phrases (e.g. गेरुआ रोग: नारंगी, फफोले, धब्बे,
  पाउडर). The farmer's text is matched by plain substring search — no
  stemming, no model; score = matched phrases ÷ total phrases for that
  issue. A ticked symptom checkbox sets that issue's score to 0.88 (the
  farmer confirmed the symptom text, but a tick alone is not 100% — the
  farmer may have ticked loosely). Issues are ranked by score; the top 3 are
  shown with the words that matched and the words that did not.
- **Why scoring, not a model:** The input is free Hindi text, so a pure
  lookup cannot work — some judgement is needed. But the judgement is
  deliberately kept structured and inspectable: the score is a visible
  fraction, the matched words are listed, and anyone can re-derive it by
  hand. A model would return a confident-sounding answer with no auditable
  reason. For a decision where a wrong call costs a farmer money, an
  auditable 100% (4 of 4 phrases matched) beats an opaque 95%.
- **Future LLM slot (NOT working):** Later, a language model could sit
  *beside* this scorer to rewrite the farmer's words into the same keyword
  form (e.g. handling dialect or spelling variation) — but the score, the
  thresholds and the final call would still come from these rules. The model
  would never decide alone. No key, no endpoint and no code path for this
  exists in the build.
- **Failure it owns:** Vague input scores 0% on everything (test T08) and
  the agent refuses to diagnose. Two near-tied issues are not broken by a
  coin flip — D3 asks instead. (Tests T07, T08.)

### D3 — Action selection · type: RULE (thresholds on D2's score)
- **What:** Given the match, what does the agent do — advise, ask, or
  escalate?
- **How (confidence policy):**
  - Score ≥ 60% → **ADVICE** (the matched issue's advice).
  - Score 35–60% → **ASK** one clarifying question, with हाँ / नहीं
    buttons. "हाँ" adds the confirming detail and re-runs the agent;
    "नहीं" removes that candidate and re-checks the rest.
  - Score < 35% → **ESCALATE** to KVK / the agriculture officer — no guess.
  - Top two issues within 5% of each other and both ≥ 60% → **ASK** the
    farmer to pick between the two (two buttons, each with its symptom).
  - No crop identified at all (with input given) → **ESCALATE** to KVK —
    the agent cannot match symptoms without a crop, and asking the farmer
    to pick from 5 crops they do not grow would be wrong.
  - Nothing given at all (no crop, no text, no tick) → **ASK** for input
    ("पहले समस्या तो बताइए").
  - Issue severity "high" → advice is given WITH an urgent KVK note.
- **Why a rule:** The choice of action is a policy, not a prediction. It must
  be the same every time for the same score, explainable in one sentence, and
  safe by construction (the default when unsure is to ask a human, never to
  guess). A model choosing the action could silently change policy.
- **Failure it owns:** The agent sometimes asks when a human expert would
  have answered — that is a deliberate cost of the policy, and it is stated
  in the app's "How it fails" section. Known edge: if only a crop is picked
  and no symptom is given, D2 scores 0% and the case escalates (safe but
  blunt); the input box tells the farmer to describe symptoms first.

### D4 — Mandi price check · type: RULE + LOOKUP
- **What:** What are the mandi prices for this crop?
- **How:** A fixed table lookup (10 demo rows, 5 crops × 2 mandis). No
  computation, no model.
- **Why a rule:** Prices are facts from a table. There is nothing to infer.
- **Honesty:** The table is **DEMO/SAMPLE data** — it is labelled so in the
  app, in the decision card, and in this document. It is not live market
  data. The app tells the farmer to check eNAM / Agmarknet or the local
  mandi before selling. A live feed (Agmarknet/eNAM via a Lambda job) is a
  documented future step, not a claim.

## Decision summary table

| # | Decision | Type | Input | Output | When it refuses |
|---|----------|------|-------|--------|-----------------|
| D1 | Crop identification | RULE | Chip or free text | Crop + confidence | Unknown crop → no crop, D3 escalates |
| D2 | Symptom matching | STRUCTURED SCORING | Text + ticked symptoms | Ranked issues + scores | Scores everything low → D3 escalates |
| D3 | Action selection | RULE | D2 score + severity | ADVICE / ASK / ESCALATE | Never guesses below 35% |
| D4 | Mandi price check | RULE + LOOKUP | Crop | Demo prices, labelled | No crop → skipped, says why |

## What is NOT a decision here

- Nothing is sent to any server, model, or API. The whole agent runs in the
  browser (see ACCOUNTABILITY.md — Permissions).
- No decision depends on who the farmer is, where they are, or any personal
  data. There is no personalisation, no tracking, no account.
