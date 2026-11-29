# Accountability — KisanSaathi Agent

StudentChakra Agentic-AI Hackathon (#2) · Team Abhi Yadav (solo) · 29 Nov 2026

This is what the agent owes the farmer, in plain words. The same six points
are shown in the app's accountability panel, in Hindi.

## 1. State — what the agent knows

After every run the agent shows its working state:
- Which crop it thinks this is about, and how it decided that (chip the
  farmer tapped, or a word in the farmer's own text).
- Which symptoms it used (the words the farmer typed, and/or the symptoms
  the farmer ticked).
- Which problem it matched, with the score and the matched words listed.
- Which action it took — ADVICE, ASK, or ESCALATE — and the rule that
  chose it.

Nothing is hidden: if the agent is unsure, the confidence number says so.
There is no memory between runs — each run starts from what the farmer
enters now. The agent does not remember the farmer, the farm, or past runs.

## 2. Sources — where the answers come from

- **Crop advice rules:** the KisanSaathi prototype's rule table — 5 crops,
  21 known problems, each with symptom text, severity, and advice written
  in plain Hindi. The advice is general guidance, not a laboratory
  diagnosis.
- **Mandi prices:** a DEMO/SAMPLE table (10 rows). Labelled as demo in the
  app. Not live prices — the app says to check eNAM / Agmarknet or the
  local mandi before selling.
- **Why this problem matters:** 5 real conversations with farmers in
  Keshavpur Pach Pokhra on 28–29 Nov 2026 (Prahlad — wheat; Pradeep —
  mustard; Vipin — paddy; Parshuram — potato; Ramu — tomato). What they said
  is recorded in the FirstCheq R1 proof document. One fact from those
  conversations: Prahlad lost 20% of his wheat last time because the wrong
  medicine was sprayed on a shopkeeper's advice. That is the failure this
  agent is built to reduce — it is also why the agent must not guess.
- **What is NOT a source:** no LLM, no model, no live data feed, no
  scraped content. Nothing is invented: no users, no traction, no revenue,
  no prices beyond the labelled demo table.

## 3. Permissions — what the agent can and cannot do

- **It runs entirely in the farmer's browser.** No login, no account.
- **No data leaves the device.** Nothing the farmer types is sent to any
  server. There is no analytics, no tracking, no storage.
- **No camera, microphone, or location.** The agent never asks for them and
  never uses them.
- **It cannot buy, sell, spray, or contact anyone.** It gives words on a
  screen. Every action that costs money or affects the crop is the farmer's
  — or the agriculture officer's.

## 4. Confidence policy — when it speaks and when it stays quiet

- Match 60% or higher → advice.
- Match 35–60% → one clarifying question, with हाँ / नहीं buttons. "हाँ"
  adds the confirming detail and re-runs the agent; "नहीं" removes that
  candidate and re-checks the rest.
- Match below 35% → escalate to KVK / the agriculture officer; no guess.
- No crop identified at all (with input given) → escalate to KVK; nothing
  given at all → ask for input first.
- Two candidate problems within 5% of each other (both 60%+) → ask, don't
  pick.
- High-severity problem → advice always comes with an urgent KVK note.
- The full policy is in DECISION_MAP.md (D3). The numbers are the same in
  the app and in this document.

## 5. Human handoff — the agriculture officer is the backstop

- The agent escalates (instead of guessing) whenever it is unsure, and it
  adds a KVK note whenever the problem is severe.
- The handoff tells the farmer what to ask: the crop, the symptoms seen,
  and what the agent matched — so the officer does not start from zero.
- The final decision about medicine is the officer's (or the farmer's),
  never the agent's. The app says this on every advice card.

## 6. Undo path — correcting the agent

- **"सलाह गलत लगी? वापस लें" (This advice looks wrong — take it back):**
  the agent withdraws its call on the spot, records that the farmer
  corrected it, and escalates to KVK instead. The wrong advice does not
  stand.
- **"सुधारें — फिर से चलाएं" (Correct and re-run):** the farmer changes
  the crop, the text, or the ticked symptoms and runs the agent again. A
  new decision trail is produced; the old one is replaced, not hidden —
  the correction is visible in the accountability panel's state line.
- A correction is not a failure of the farmer. The agent is built on the
  assumption that it will sometimes be wrong, and being corrected is the
  mechanism that keeps a wrong call from costing a crop.

## What this layer does not cover (stated plainly)

- The agent cannot verify that its advice is right for a specific field —
  only a person on the ground (the farmer, the KVK officer) can do that.
- The demo mandi prices cannot be used for a selling decision.
- There is no human support desk behind this prototype. In a real
  deployment the KVK handoff would need a named officer and a working
  contact — that is future work, and it is not claimed here.
