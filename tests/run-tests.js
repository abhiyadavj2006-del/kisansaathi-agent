"use strict";
/* KisanSaathi Agent — test harness.
   Runs the SAME rules the shipped app (index.html) uses, in Node.
   Prints a human summary and writes test-results.json for TESTS.md. */
var fs = require("fs");
var path = require("path");
var engine = require("../agent-engine.js");

var TESTS = [
  { id: "T01", name: "गेहूं + गेरुआ लक्षण (checkbox) — सही सलाह",
    input: { selectedCropId: "wheat", text: "", checkedIds: ["w_rust"] },
    expect: { action: "ADVICE", issueContains: "गेरुआ", minConf: 0.88 } },
  { id: "T02", name: "गेहूं गेरुआ — फ्री टेक्स्ट हिंदी (सभी कीवर्ड)",
    input: { selectedCropId: null, text: "गेहूं के पत्तों पर नारंगी-पीले धब्बे हैं, पत्तों के नीचे नारंगी फफोले बने हैं और छूने पर नारंगी पाउडर हाथ पर लगता है", checkedIds: [] },
    expect: { action: "ADVICE", issueContains: "गेरुआ", minConf: 0.99 } },
  { id: "T03", name: "टमाटर फल छेदक — फ्री टेक्स्ट हिंदी",
    input: { selectedCropId: null, text: "टमाटर के फल में छेद है और अंदर कीड़ा है", checkedIds: [] },
    expect: { action: "ADVICE", issueContains: "फल छेदक", minConf: 0.60 } },
  { id: "T04", name: "BREAK — अज्ञात फ़सल (मक्का) → KVK",
    input: { selectedCropId: null, text: "मेरी मक्का की फसल में पत्तियां पीली हो रही हैं", checkedIds: [] },
    expect: { action: "ESCALATE", issueContains: null } },
  { id: "T05", name: "BREAK — बेमतलब इनपुट (gibberish, बिना फ़सल) → KVK",
    input: { selectedCropId: null, text: "asdf qwer zxcv", checkedIds: [] },
    expect: { action: "ESCALATE", issueContains: null } },
  { id: "T06", name: "BREAK — खाली इनपुट → जानकारी माँगो",
    input: { selectedCropId: null, text: "", checkedIds: [] },
    expect: { action: "ASK", issueContains: null } },
  { id: "T07", name: "BREAK — दो विरोधी लक्षण (गेरुआ + स्मट, दोनों tick) → किसान चुने",
    input: { selectedCropId: "wheat", text: "", checkedIds: ["w_rust", "w_smut"] },
    expect: { action: "ASK", issueContains: null } },
  { id: "T08", name: "FIXED 30 Nov 2026 — अस्पष्ट इनपुट पर सवाल पूछता है (पहले दर्ज विफलता थी: 0% पर KVK)",
    input: { selectedCropId: null, text: "धान के पौधे पीले पड़ रहे हैं", checkedIds: [] },
    expect: { action: "ASK", issueContains: "ज़िंक की कमी", minConf: 0.35 } },
  { id: "T11", name: "FIXED 30 Nov 2026 — clarify पर 'हाँ' से सलाह (पुष्टि +35; पहले अनंत लूप था)",
    input: { selectedCropId: null, text: "गेहूं के पत्तों पर नारंगी धब्बे हैं", checkedIds: [], confirmedIssueId: "w_rust" },
    expect: { action: "ADVICE", issueContains: "गेरुआ", minConf: 0.80 } },
  { id: "T09", name: "आलू पिछेती झुलसा (गंभीर) — सलाह + तुरंत KVK नोट",
    input: { selectedCropId: "potato", text: "", checkedIds: ["p_late"] },
    expect: { action: "ADVICE", issueContains: "पिछेती झुलसा", minConf: 0.88, sev: "high" } },
  { id: "T10", name: "सरसों माहू — फ्री टेक्स्ट हिंदी",
    input: { selectedCropId: null, text: "सरसों पर माहू कीड़े चिपके हैं, हरे-काले कीड़े हैं", checkedIds: [] },
    expect: { action: "ADVICE", issueContains: "माहू", minConf: 0.60 } }
];

var results = [];
var passed = 0;
TESTS.forEach(function (t) {
  var r = engine.runAgent(t.input);
  var top = r.d2.ranked.length ? r.d2.ranked[0] : null;
  var ok = r.action === t.expect.action;
  if (ok && t.expect.issueContains) {
    ok = !!(r.d3.issue && r.d3.issue.issue.indexOf(t.expect.issueContains) !== -1);
  }
  if (ok && t.expect.minConf != null) ok = top && top.score >= t.expect.minConf;
  if (ok && t.expect.maxConf != null) ok = top && top.score <= t.expect.maxConf;
  if (ok && t.expect.sev) ok = !!(r.d3.issue && r.d3.issue.sev === t.expect.sev);
  if (ok) passed++;
  results.push({
    id: t.id, name: t.name, input: t.input, expected: t.expect.action,
    actual: r.action,
    topIssue: top ? top.issue : null,
    topScore: top ? +top.score.toFixed(2) : null,
    secondScore: r.d2.ranked.length > 1 ? +r.d2.ranked[1].score.toFixed(2) : null,
    d1Crop: r.d1.cropId, d1Conf: r.d1.confidence,
    d3Reason: r.d3.reason, d3Question: r.d3.question || null,
    d4Rows: r.d4.rows.length,
    passed: ok
  });
  console.log((ok ? "PASS" : "FAIL") + " " + t.id + " | " + t.name);
  console.log("     expected=" + t.expect.action + " actual=" + r.action +
    " | top=" + (top ? top.issue + " " + top.score.toFixed(2) : "—") +
    " | d1=" + (r.d1.cropId || "none") + " (" + r.d1.confidence + ")" +
    " | d4rows=" + r.d4.rows.length);
});

/* Undo / correction check (extra, not one of the 10) */
var base = engine.runAgent({ selectedCropId: "wheat", text: "", checkedIds: ["w_rust"] });
var undone = engine.undoCall(base);
var undoOk = undone.undone === true && undone.action === "ESCALATE" && undone.prevIssue === "गेरुआ रोग";
console.log((undoOk ? "PASS" : "FAIL") + " UNDO | सलाह वापस लेना → ESCALATE, undone=true");
if (undoOk) passed++;

var out = { ranAt: new Date().toISOString(), total: TESTS.length + 1, passed: passed, results: results, undo: undone };
fs.writeFileSync(path.join(__dirname, "test-results.json"), JSON.stringify(out, null, 2), "utf8");
console.log("\n" + passed + "/" + (TESTS.length + 1) + " checks passed. Results in tests/test-results.json");
process.exit(passed === TESTS.length + 1 ? 0 : 1);
