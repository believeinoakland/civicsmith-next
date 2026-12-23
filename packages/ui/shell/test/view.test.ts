// What a view says and holds, before anything draws it: these need no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { type createProject, type memberFacts, ownFacts, roster } from "@civicsmith/kernel-authority";
import { ASSETS } from "@civicsmith/ui-assets";
import {
  act,
  actsIn,
  called,
  defineScreen,
  due,
  field,
  gap,
  grade,
  keysIn,
  ladder,
  look,
  misnamed,
  opRef,
  origin,
  type ProgramCode,
  pageHtml,
  type Reading,
  reading,
  refusal,
  said,
  screenAddress,
  state,
  strength,
  strip,
  table,
  undetermined,
  wait,
  written,
} from "../contract.ts";

// canon:k5yf9r — "Undetermined" never appears without its reason, a mandatory "because…" line
test("undetermined is never said without its reason", () => {
  for (const none of [null, [], [null, [null]]]) assert.throws(() => undetermined(none));
  const keys = keysIn(undetermined(said("screen.shell.no-answer")));
  assert.ok(keys.includes("mark.gap.undetermined.name"));
  assert.ok(keys.includes("screen.shell.no-answer"));
});

// canon:cbck84 — Four neighbors of Undetermined, each visibly different: Withheld, Unrated, Nobody looked, Refused
test("each gap is named by its own term", () => {
  const names = (["withheld", "unrated", "nobody"] as const).map((one) => keysIn(gap(one))[0]);
  assert.deepEqual(names, ["mark.gap.withheld.name", "mark.gap.unrated.name", "mark.gap.nobody.name"]);
});

// canon:b19vyf — Every grade, bar step and mark opens its meaning on hover, focus or tap
test("a grade names its scale and what its letter means, and a strength says its weakest part", () => {
  const one = grade({ scale: "connection", letter: "C", because: said("screen.shell.no-answer") });
  for (const key of ["mark.scale.connection.name", "mark.scale.connection.means", "mark.grade.C.means"])
    assert.ok((keysIn(one) as readonly string[]).includes(key), key);
  const whole = strength({ grades: [one], phrase: said("screen.shell.met"), weakest: said("screen.shell.no-answer") });
  assert.ok(keysIn(whole).includes("mark.strength.means"));
  assert.ok(keysIn(whole).includes("screen.shell.no-answer"));
});

// canon:4y3mhy — Machine work has a dotted edge and another team's work a double rule, and the words always say it too
test("who made something is said in words", () => {
  assert.ok(keysIn(origin({ by: "machine" })).includes("mark.origin.machine.name"));
  assert.ok(
    keysIn(origin({ by: "elsewhere", team: called("Bay Records, edition 2") })).includes("mark.origin.elsewhere.means"),
  );
});

// canon:9v552n — Each ladder has its own color family and texture, and every step is named, reached or not
// canon:1j31gn — An abandoned project never reads as a finished one
test("every step of a ladder is named, with whether it was reached", () => {
  const steps = (["reached", "ahead", "unjudged", "closed"] as const).map(
    (state) => ({ word: "screen.shell.path", state }) as const,
  );
  assert.deepEqual(keysIn(ladder("stage", steps)), [
    "screen.shell.path",
    "screen.shell.step-reached",
    "screen.shell.path",
    "screen.shell.step-ahead",
    "screen.shell.path",
    "mark.origin.unevaluated.name",
    "screen.shell.path",
    "screen.shell.step-closed",
  ]);
});

test("a date that has passed is said to be overdue, and only that one", () => {
  const says = (state: "ahead" | "near" | "overdue" | "met"): boolean =>
    keysIn(due({ day: "2026-03-04" }, state)).includes("screen.shell.overdue");
  assert.deepEqual((["ahead", "near", "overdue", "met"] as const).map(says), [false, false, true, false]);
});

// canon:922p09 — Every wait names what is awaited, from whom, and the expected or legal date, or that none is set
test("a wait with no date says that none is set", () => {
  const given = { what: called("A reply"), from: called("the City Clerk") };
  assert.ok(keysIn(wait({ ...given, by: null })).includes("screen.shell.waiting-undated"));
  assert.ok(!keysIn(wait({ ...given, by: called("Friday") })).includes("screen.shell.waiting-undated"));
});

// canon:97p86s — The home never shows a reading at zero or a block with nothing in it
// canon:zmnsc2 — Every dashboard has three tiers, keeps the rail, and passes two tests
test("a strip leaves out what is at zero, and holds at most four", () => {
  const one = (value: number) => ({ label: "screen.shell.met", value }) as const;
  assert.equal(keysIn(strip([one(0), one(2)])).length, 1);
  assert.deepEqual(keysIn(strip([one(0)])), []);
  assert.throws(() => strip([1, 2, 3, 4, 5].map(one)));
  assert.equal(keysIn(reading(one(0))).length, 1);
});

// canon:2g6e7b — The ordinary states share one vocabulary on every screen
test("what was asked is drawn in one of the ordinary states, its own only once it is read", () => {
  const drawn = (one: Reading<number>) =>
    keysIn(state(one, () => said("screen.shell.met"), { none: (value) => value === 0 }));
  assert.deepEqual(drawn({ is: "waiting" }), ["screen.shell.loading"]);
  assert.deepEqual(drawn({ is: "read", value: 0 }), ["screen.shell.nothing-here"]);
  assert.deepEqual(drawn({ is: "read", value: 1 }), ["screen.shell.met"]);
  assert.equal(drawn({ is: "unreached" })[0], "screen.shell.could-not-read");
  assert.equal(
    drawn({ is: "refused", refusal: { code: "capability_missing" }, op: null })[0],
    "screen.shell.could-not-read",
  );
});

// canon:bectt8 — A refusal reads as the standard sentence for its condition, then the act's own recommendation of what to do next or instead
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
test("a refusal says its condition, then what to do next, and names its items; the program's own codes have words too", () => {
  const keys = keysIn(
    refusal({
      refusal: { code: "capability_missing", items: ["a"] },
      act: true,
      names: () => said("screen.shell.pick"),
    }),
  );
  const at = [
    "refusal.capability_missing.says",
    "screen.shell.pick",
    "refusal.capability_missing.next",
    "refusal.nothing-written",
  ].map((key) => (keys as readonly string[]).indexOf(key));
  assert.deepEqual(
    [...at].sort((a, b) => a - b),
    at,
  );
  assert.ok(!at.includes(-1));
  const own: Readonly<Record<ProgramCode, true>> = {
    request_malformed: true,
    request_too_large: true,
    origin_refused: true,
    path_unknown: true,
    page_undrawn: true,
    being_put_back: true,
    not_started: true,
    failed: true,
  };
  for (const code of Object.keys(own)) {
    const said = keysIn(refusal({ refusal: { code }, act: true })) as readonly string[];
    assert.ok(said.includes(`screen.shell.${code.replaceAll("_", "-")}`), code);
    assert.ok(!said.includes("refusal.nothing-written"), code);
  }
});

test("a reference is checked against the op it is of", () => {
  const refs = { ownFacts: opRef<typeof ownFacts>("own_facts"), roster: opRef<typeof roster>("rooster") };
  assert.deepEqual(misnamed(refs, { ownFacts, roster }), ["roster"]);
});

test("an op is asked and pressed with its own arguments, and only an op that writes nothing is read", () => {
  const create = opRef<typeof createProject>("create_project");
  // @ts-expect-error — an act is not something a screen reads
  look(create, { title: "x" });
  // @ts-expect-error — a member is named by text
  look(opRef<typeof memberFacts>("member_facts"), { member: 3 });
  // @ts-expect-error — no sentence can be written into a view
  said("Something a screen wrote");
  // @ts-expect-error — nor text passed off as a view
  assert.ok(undetermined("because"));
});

test("a table's words and acts are found in its panels and its hold too", () => {
  const press = opRef<typeof createProject>("create_project");
  const one = act(press, { args: () => ({ missing: "screen.shell.pick" }) });
  const view = table({
    name: "all",
    rows: [1, 2],
    key: String,
    columns: [{ heading: "screen.shell.path", cell: (row) => called(String(row)) }],
    panel: () => [field({ name: "f", label: "screen.shell.reason", takes: "line" }), one],
    hold: { acts: () => one },
  });
  assert.deepEqual(actsIn(view), ["create_project", "create_project", "create_project"]);
  assert.deepEqual(keysIn(view), ["screen.shell.path", "screen.shell.reason", "screen.shell.reason"]);
});

test("an address keeps an id whole, and leaves out what it is not given from there on", () => {
  const at = ["app", "question", ":subject", ":within"];
  assert.equal(screenAddress(at, { subject: "a/b c", within: "p" }), "/app/question/a%2Fb%20c/p");
  assert.equal(screenAddress(at, { subject: "a" }), "/app/question/a");
  assert.equal(screenAddress(at, { within: "p" }), "/app/question");
  assert.equal(screenAddress([]), "/");
});

// canon:0c8e49 — Everything the interface needs ships inside the team's own installation: no outside fonts, analytics or trackers
test("the page brings no script or style of its own, and names nothing outside the team's Civicsmith", () => {
  const page = pageHtml('/a"b.js');
  assert.doesNotMatch(page, /<style|style=|<script(?![^>]*\bsrc=)|https?:|\son\w+=/);
  assert.match(page, /src="\/a&quot;b\.js"/);
  for (const { address, type } of ASSETS) if (type === "text/css") assert.ok(page.includes(address));
});

test("a screen is held as it was given", () => {
  const screen = defineScreen({
    id: "one",
    at: ["app"],
    frame: "working",
    title: "screen.shell.path",
    memory: {},
    asks: () => ({}),
    draw: () => written("x"),
  });
  assert.equal(screen.id, "one");
});
