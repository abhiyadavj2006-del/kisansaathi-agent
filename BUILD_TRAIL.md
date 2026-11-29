# Build Trail — KisanSaathi Agent

StudentChakra Agentic-AI Hackathon (#2) · Team Abhi Yadav (solo) · 29 Nov 2026

## What was built

KisanSaathi Agent — an agentic extension of the KisanSaathi prototype
(Hindi-first web app for small farmers). The agent answers one question: a
farmer's crop looks sick — what should they do? It shows all four of its
decisions (D1 crop, D2 symptom match with confidence, D3 action, D4 mandi
price check), an accountability panel, and a "how it fails" section.

## Decisions taken (and why)

1. **Reuse the KisanSaathi rule base, don't invent a new one.** The 5 crops,
   21 problems, advice text and 10 demo mandi rows come verbatim from the
   working KisanSaathi prototype (built 28 Nov 2026 for Techfest Campus to
   Cloud). Reusing tested content keeps every advice line grounded.
2. **Zero LLM, stated plainly.** No API key exists for this build, so the
   design never pretends a model is involved. Language understanding is
   structured Hindi keyword matching + scoring. This is in the app, in
   DECISION_MAP.md, and in the submission description — not buried.
3. **Confidence thresholds 60% / 35%.** Chosen so that a single clear
   symptom (e.g. "फल में छेद + कीड़ा") advises, a vague single word
   ("पीले") asks or escalates, and two tied candidates ask instead of
   guessing. Verified against all 10 test cases (TESTS.md).
4. **Single self-contained index.html.** The shipped app is one file: it
   loads anywhere (GitHub Pages, any static host) with no build step and
   no backend. The engine also lives as `agent-engine.js` so the same
   logic can be run and tested in Node (`tests/run-tests.js`).
5. **Demo states via `?demo=`.** Every decision path opens directly from a
   URL (rust, borer, blight, unknown, gibberish, empty, conflict, vague),
   so judges and the demo video can reproduce each path exactly.
6. **Demo video from real screenshots.** The video frames are actual
   screenshots of the shipped app in a real browser (Playwright), not
   mockups. Narration is Hindi TTS; title/closing cards carry the key
   honesty lines (model calls = 0, mandi prices DEMO/SAMPLE).
7. **Engine mirrors the shipped app exactly.** The first engine draft used
   stemming and ASK-for-unknown-crop; the shipped app uses plain substring
   phrase matching, ticked = 0.88, and ESCALATE for no-crop. The engine was
   rewritten to match the app (not the other way round) so Node tests and
   browser tests agree on every case — see TESTS.md.

## Dead ends

- **Meta-chromium headless screenshots:** the local meta-chromium binary
  refuses to start ("Hatch WebGL domain policy is required for browser
  startup"). Abandoned; Playwright + downloaded Chromium used instead.
- **`pip install playwright` (system pip):** blocked by PEP 668
  (externally-managed environment). Abandoned; a venv (`/tmp/pwvenv`)
  was used instead.
- **GitHub CLI push from this machine:** `gh` is not logged in and the
  GitHub connector is not connected, so the repo cannot be created from
  here. The repo contents are delivered ready to upload; repo creation,
  file upload and GitHub Pages enabling need the signed-in browser
  (abhiyadavj2006-del). Not a code problem — an access problem.
- **Direct HTML file write:** the workspace blocks writing a new HTML file
  directly (preview cannot run its scripts). The app was built through the
  artifact builder and exported as a single file instead — the same route
  used for the KisanSaathi prototype.
- **Narration MP3s lost after compaction:** the 7 segments generated before
  the session compacted still appeared in `ls`/`find` but could not be
  opened (ENOENT on every read, even with retries) — stale entries whose
  data never synced to this container. Regenerated fresh with the TTS tool
  (29 Nov ~10:41 IST); seg4/seg6 wording corrected at the same time to the
  shipped numbers (rust 100%, vague 0%).
- **PIL title cards — Latin tofu:** Noto Sans Devanagari has no Latin
  letters, so "KVK", "StudentChakra" and the GitHub URL rendered as boxes.
  Fixed by drawing mixed-script runs (Devanagari chars in the Devanagari
  font, everything else in Noto Sans) — see `demo-video/make-cards.py`.
- **First browser-verification script:** written against the planned DOM
  (`#agent-text`, `.d-card`); the shipped app uses different ids/classes
  (`#symText`, `.step`). Rewritten against the real DOM; 31/31 pass.

## Commits / file history (local build)

- 29 Nov ~10:20 IST — `agent-engine.js` (first draft: stemming) + tests.
- 29 Nov ~10:21 IST — engine tests in Node: 11/11 (old rules).
- 29 Nov ~10:30 IST — `DECISION_MAP.md`, `ACCOUNTABILITY.md`, `README.md`
  written (first versions).
- 29 Nov ~10:31 IST — app built via artifact builder (slug
  `kisansaathi-agent`), exported as `index.html` (81,104 bytes).
- 29 Nov ~10:36 IST — `agent-engine.js` rewritten to mirror the shipped app
  exactly (substring phrase matching, ticked = 0.88, ESCALATE for no-crop,
  clarify yes/no, disambiguate buttons); tests re-run: **11/11**
  (`tests/test-results.json`). Stale root `test-results.json` removed.
- 29 Nov ~10:37 IST — `DECISION_MAP.md` + `TESTS.md` rewritten to the
  shipped behaviour.
- 29 Nov ~10:39 IST — `tests/verify-app.js`: Playwright browser verification
  of the shipped file: **31/31 checks passed**
  (`tests/verify-results.json`; screenshots in `tests/screenshots/`).
- 29 Nov ~10:41 IST — narration segments regenerated (7 × MP3, Hindi TTS,
  voice avocado_v2:MAI_03); seg4/seg6 numbers corrected to shipped values.
  `demo-video/narration.txt` updated.
- 29 Nov ~10:44 IST — video frames captured (`tests/capture-frames.js`, 8
  viewport shots) + title/closing cards built (`demo-video/make-cards.py`).
- 29 Nov ~10:46 IST — `demo-video/demo.mp4` assembled
  (`demo-video/assemble-video.sh`): **77.3 s, 1280×720, H.264 + AAC,
  1,922,289 bytes**; verified by frame extraction (title, trail, rust,
  blight, T08 failure, closing all correct) and audio level check
  (mean −20.3 dB).
- 29 Nov ~10:47 IST — `BUILD_TRAIL.md` + `README.md` corrected to shipped
  behaviour (unknown/gibberish escalate, D1 Hindi-only, file paths).

## Who could pilot it next (candidate, NOT agreed)

**Prahlad, wheat farmer, Keshavpur Pach Pokhra** — one of the 5 farmers
interviewed on 28–29 Nov 2026 for this project. He lost 20% of his wheat
last time to wrong medicine, which is exactly the failure this agent is
built to reduce. He is a *candidate* for the first field pilot: no one has
asked him yet, and he has not agreed to anything. The honest next step is
to show him the agent on a phone, in Hindi, with one real symptom from his
own field, and ask whether it would have helped.

## What is still open (for the parent agent / Abhi)

- **Upload first (user's instruction, 29 Nov ~10:43 IST):** create the public
  repo `abhiyadavj2006-del/kisansaathi-agent`, upload ALL files in this
  folder (app + docs + engine + tests + demo video), enable GitHub Pages
  (main branch, / root) and verify the live links load. **No Google Drive
  or other host for the submission links — GitHub only.**
- Submit on StudentChakra before 1 Dec 2026, 3:30 AM IST (hard deadline)
  with the GitHub field values in the handoff report (repo URL, Pages demo
  URL, raw GitHub URL of `demo-video/demo.mp4`).
