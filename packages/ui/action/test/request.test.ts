// What Request records says and offers before a request is started and once it stands, drawn from given readings; and what
// stands at the top of the file that is sent. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { fileText, topLine } from "../src/outgoing.ts";
import { requestRecords as screen } from "../src/request.ts";
import type { Approval } from "../src/text-seen.ts";
import { drawn, OWN, page, whole, words, yes } from "./drawn.ts";

const KIND = {
  ...{
    kind: "records_request",
    label: null,
    tier: "file_freely",
    evidenceSeeking: true,
    recognition: false,
    guide: null,
  },
  ...{ level: "city", venue: { name: "the city's records portal" }, laws: [] },
};
const LAW = {
  ...{ name: "Public Records Act", level: "state", citation: "Gov. Code § 7920.000", binds: null, untold: null },
  bases: [{ profile: "lakeshore", basis: "2026-09-02 https://leginfo.example" }],
};
const FEDERAL = { ...KIND, kind: "federal_records_request" };
const ALWAYS = { own: yes([OWN]), court: yes({ tell: false, told: [] }), zone: yes({ zone: "America/Los_Angeles" }) };

/** The page of a project's new request, to an office that was chosen. */
const anew = (kinds: readonly object[], more: { readonly start?: object; readonly own?: object } = {}) =>
  drawn(screen, {
    subject: OWN.project,
    readings: { ...ALWAYS, kinds: yes({ kinds }), ...(more.own !== undefined && { own: yes([more.own]) }) },
    memory: { start: { whom: "office", to: { id: "ENT-1", name: "City Clerk" }, ...more.start } },
  });
/** The page of one that stands, with no letter yet. */
const begun = (kind: object, action: object = {}, readings: object = {}) =>
  drawn(screen, {
    subject: "ACTN-1",
    readings: {
      ...ALWAYS,
      ...{ letters: yes({ given: page(), more: {} }), clocks: yes(page()), proposed: yes({ dates: [] }) },
      ...{ pointed: yes([]), texts: yes({ given: page(), more: {} }) },
      whole: yes({
        ...(whole({ kind: KIND.kind, laws: [], ...action }) as unknown as { value: object }).value,
        more: { kinds: yes({ kinds: [kind] }), labels: yes([]) },
      }),
      before: yes({
        given: {
          ...{ templates: [], blanks: [], points: [], exhibits: [], standard: null, responsible: null, notices: [] },
          ...{ withheld: false, refusedFor: [], seen: "given" },
        },
        more: {},
      }),
      ...readings,
    },
  });

// canon:ktjrgt — Request records
test("a request is started where records can be asked for, and which law's kind it is isn't chosen for the member", () => {
  const one = anew([{ ...KIND, laws: [LAW] }]);
  assert.ok(one.acts.includes("create_action"));
  assert.ok(one.says("screen.start-action.kind-laws"));
  assert.ok(!one.says("screen.request.kind"));
  const two = anew([{ ...KIND, laws: [LAW] }, FEDERAL]);
  assert.ok(two.says("screen.request.kind"));
  assert.ok(!two.says("screen.start-action.kind-laws"));
});

// canon:e9s7mm — Each entry of a shipped layer shows how current it is, and Civicsmith promises only the date it read
test("a law tells on what day it was read, as the kind is told and as it is offered to be put on", () => {
  assert.ok(anew([{ ...KIND, laws: [LAW] }]).says("screen.elsewhere.read"));
  assert.ok(begun({ ...KIND, laws: [LAW] }).says("screen.elsewhere.read"));
});

test("whoever was invited to the project joins it here, and starts nothing before that", () => {
  const { acts, says } = anew([KIND], { own: { ...OWN, position: "invited" } });
  assert.deepEqual(acts, ["join_project"]);
  assert.ok(says("screen.request.join-first"));
});

// canon:70tr0q — A records request's due date cites a governing law, and every law that governs the body and the request is named
test("what the places' rules don't say of the law and the time is said to be not known", () => {
  assert.ok(anew([KIND]).says("screen.request.laws-untold"));
  assert.ok(anew([{ ...KIND, venue: null }]).says("screen.request.venue-none"));
  assert.ok(begun(KIND).says("screen.request.dates-untold"));
});

test("a date that a letter sent has started is put on the request only once a law it cites is there", () => {
  const date = {
    ...{ proposed: "rule.1", entry: "CORR-1", states: { says: "Their answer", basis: {}, owedBy: "them" } },
    due: { due: { value: "2026-10-13", precision: "day", zone: "America/Los_Angeles" }, basisKind: "window" },
    removed: [],
  };
  const proposed = yes({ dates: [{ ...date, due: { ...date.due, statedBy: "team", trace: {} } }] });
  const none = begun(KIND, {}, { proposed });
  assert.ok(none.says("screen.action.law-first"));
  assert.ok(!none.says("screen.action.state-proposed"));
  const cited = { law: "L-1", level: "state", citation: words(LAW.citation), norm: null };
  assert.ok(begun(KIND, { laws: [cited] }, { proposed }).says("screen.action.state-proposed"));
});

test("its letter is what it sends itself, and an action of another kind is led to its own steps", () => {
  const request = begun(KIND);
  assert.ok(request.says("screen.send.starts-from"));
  assert.ok(!request.says("screen.send.what-for"));
  const other = begun({ ...KIND, kind: "other", evidenceSeeking: false }, { kind: "other" });
  assert.ok(other.says("screen.request.is-other"));
  assert.deepEqual(other.acts, []);
});

test("the line a records request begins with stands at the top of its file, above what is printed before the words", () => {
  const letter = "Immediate Disclosure Request\n\nTo the City Clerk:\n\nWe ask for the logs.";
  const approval = {
    ...{ text: "{}", file: { words: letter, language: "en", lines: [], exhibits: [] } },
    stamp: {
      ...{ sha256: "cd", bytes: 2, date: "2026-10-04T16:12:00.000Z", author: { level: "team" }, bar: null },
      identity: { team: { slug: "lakeshore", displayName: null }, domain: null, logo: null, stake: null },
      matterStake: null,
    },
  } as unknown as Approval;
  const top = (isRequest: boolean) => fileText(approval, () => "", isRequest)?.split("\n")[0];
  assert.equal(top(true), "Immediate Disclosure Request");
  assert.notEqual(top(false), "Immediate Disclosure Request");
  for (const none of [
    "To the City Clerk:\n\nWe ask.",
    "City Clerk\n1 Main Street\n\nWe ask.",
    "October 4, 2026\n\nWe ask.",
  ])
    assert.equal(topLine(none), null, none);
});
