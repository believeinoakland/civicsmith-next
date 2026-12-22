// The readings and judgments the module was measured against: over the corpus of real published documents, the
// made-up Port Alder documents under four views, the test profile's policy, the 74 captured policies and the
// codifier's 55 documents, every reading, and every assessment and connection of two readings of one type, is what
// `fixtures/oracle.json` holds, recorded with the same views passed. Words (keys ending in `why`, signals, labels and a
// source's `ref`) are left out of the comparison; the recorded grade `event` and list `events` are read as this
// contract's `significant` and `changes`.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import type { View } from "@civicsmith/found-jurisdictions";
import { contentRegistry, type Reading, readText, registerContentTypes, stackRegistry } from "../contract.ts";
import {
  CODIFIER,
  calendarHtml,
  DIRECTORIES,
  EMPTY,
  FRESH,
  HELD,
  LK,
  PA,
  PA_AGENDA,
  PA_BYLAW,
  PA_CODE,
  PA_DIRECTORY,
  PA_MINUTES,
  PA_REPORT,
  PE,
  PE_POLICY,
  POLICIES,
  PUBLISHED,
  servedDocuments,
  textOf,
} from "./fixtures.ts";

/** A recorded value in this contract's terms: the grade `event` is `significant`, the list `events` is `changes`, and a
 *  source's `ref`, a word, is left out. */
function recorded(x: unknown): unknown {
  if (Array.isArray(x)) return x.map(recorded);
  if (!x || typeof x !== "object") return x;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(x)) {
    if (k === "ref") continue;
    out[k === "events" ? "changes" : k] = k === "significance" && v === "event" ? "significant" : recorded(v);
  }
  return out;
}
const ORACLE = recorded(JSON.parse(readFileSync(new URL("./fixtures/oracle.json", import.meta.url), "utf8"))) as {
  readonly readings: Record<string, unknown>;
  readonly assessments: Record<string, unknown>;
};
const NOW = "2026-03-20T12:00:00Z";
const VIEWS: Record<string, View> = { held: HELD, pa: PA, lk: LK, empty: EMPTY, pe: PE };

/** A value as compared: keys in camel case, words (keys ending in `why`, signals, labels) and work counts left out. */
const camel = (k: string): string => k.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase());
const DROP = new Set(["signals", "label", "work", "considered"]);
function norm(x: unknown): unknown {
  if (Array.isArray(x)) return x.map(norm);
  if (x && typeof x === "object") {
    const out: Record<string, unknown> = {};
    for (const k of Object.keys(x).sort()) {
      const c = camel(k);
      const v = (x as Record<string, unknown>)[k];
      if (DROP.has(c) || /why$/i.test(c) || typeof v === "function" || v === undefined) continue;
      out[c] = norm(v);
    }
    return out;
  }
  if (typeof x === "number" && Number.isNaN(x)) return "NaN";
  return x;
}

/** Whether `got` holds everything `want` holds: equal values, every key of an object (an empty object may be absent). */
function contains(want: unknown, got: unknown, path: string): string | null {
  if (want && typeof want === "object" && !Array.isArray(want)) {
    if (got === undefined && Object.keys(want).length === 0) return null;
    if (!got || typeof got !== "object" || Array.isArray(got)) return `${path}: ${JSON.stringify(got)?.slice(0, 120)}`;
    for (const k of Object.keys(want)) {
      const d = contains((want as Record<string, unknown>)[k], (got as Record<string, unknown>)[k], `${path}.${k}`);
      if (d) return d;
    }
    return null;
  }
  if (Array.isArray(want)) {
    if (!Array.isArray(got) || got.length !== want.length)
      return `${path}: length ${Array.isArray(got) ? got.length : "none"} for ${want.length}`;
    for (let i = 0; i < want.length; i++) {
      const d = contains(want[i], got[i], `${path}[${i}]`);
      if (d) return d;
    }
    return null;
  }
  return JSON.stringify(want) === JSON.stringify(got)
    ? null
    : `${path}: ${JSON.stringify(got)?.slice(0, 120)} for ${JSON.stringify(want)?.slice(0, 120)}`;
}

interface Case {
  readonly id: string;
  readonly view: string;
  readonly supplied: unknown;
  readonly locator?: string;
}
const cases: Case[] = [];
for (const [k, d] of Object.entries(PUBLISHED)) cases.push({ id: `published:${k}`, view: "held", supplied: d.text });
for (const [k, d] of Object.entries(DIRECTORIES))
  cases.push({ id: `directories:${k}`, view: "held", supplied: d.text });
const MADE: Record<string, string> = {
  agenda: PA_AGENDA,
  minutes: PA_MINUTES,
  report: PA_REPORT,
  bylaw: PA_BYLAW,
  directory: PA_DIRECTORY,
  code: PA_CODE,
  calendar: calendarHtml([
    ["1", "Harbor Commission", "3/2/2026", null, "11"],
    ["2", "Select Board", "3/4/2026", null, "21", "22"],
    ["3", "Harbor Commission", "4/2/2026"],
  ]),
  calendar_cancelled: calendarHtml([
    ["1", "Harbor Commission", "3/2/2026", "CANCELLED", "11"],
    ["2", "Select Board", "3/4/2026", null, "21", "22"],
  ]),
};
for (const v of ["pa", "lk", "empty"])
  for (const [k, t] of Object.entries(MADE))
    cases.push({ id: `made:${k}@${v}`, view: v, supplied: t, locator: "https://r.test/Calendar.aspx" });
cases.push({ id: "pe:policy@pe", view: "pe", supplied: PE_POLICY });
for (const d of POLICIES.documents) cases.push({ id: `policy:${d.id}`, view: "held", supplied: d.text });
for (const d of FRESH.documents) cases.push({ id: `fresh:${d.id}`, view: "held", supplied: d.text });
servedDocuments().forEach(
  ({ doc }, i) => void cases.push({ id: `codifier:${i}`, view: "held", supplied: textOf(doc) }),
);
void CODIFIER;

const types = contentRegistry();
registerContentTypes(types);
const R = { stacks: stackRegistry(), types };
const readings = new Map(
  cases.map((c) => [
    c.id,
    readText(c.supplied, { view: VIEWS[c.view] ?? EMPTY, ...(c.locator ? { locator: c.locator } : {}), at: NOW }, R),
  ]),
);

// canon:x0m0ts — The three axes
test("every reading of the corpus, its stack, type and what else it is, is what was recorded", () => {
  assert.equal(cases.length, Object.keys(ORACLE.readings).length);
  assert.equal(cases.length, 168);
  for (const c of cases) {
    const r = readings.get(c.id);
    assert.ok(r);
    const got = norm({
      determined: r.determined,
      stack: r.determined
        ? {
            key: r.stack.handler.key,
            confidence: r.stack.confidence,
            kind: r.stack.kind ?? null,
            shell: !!r.stack.shell,
          }
        : undefined,
      type: r.determined
        ? {
            key: r.classification.type.key,
            confidence: r.classification.confidence,
            also: r.classification.also.map((a) => a.key),
          }
        : undefined,
      parsed: r.determined ? r.parsed : undefined,
    });
    const d = contains(ORACLE.readings[c.id], JSON.parse(JSON.stringify(got)), c.id);
    assert.equal(d, null);
  }
});

// canon:j44fan — Change kinds come from one shared catalog
test("every assessment and connection of two readings of one type under one view is what was recorded", () => {
  const pairs = Object.keys(ORACLE.assessments);
  assert.equal(pairs.length, 85);
  const byId = new Map(cases.map((c) => [c.id, c]));
  for (const pair of pairs) {
    const [a, b] = pair.split("|") as [string, string];
    const ra = readings.get(a);
    const rb = readings.get(b);
    assert.ok(ra?.determined && rb?.determined);
    const t = ra.classification.type;
    const v = VIEWS[byId.get(a)?.view ?? "empty"] ?? EMPTY;
    const m = t.assess?.(ra.parsed as Reading, rb.parsed as Reading, { view: v, now: NOW });
    const conns =
      t.connections?.(ra.parsed as Reading, rb.parsed as Reading, { view: v, now: NOW, changes: m?.changes ?? [] }) ??
      [];
    const got = JSON.parse(JSON.stringify(norm({ assess: m, connections: conns })));
    assert.equal(contains(ORACLE.assessments[pair], got, pair), null);
  }
});
