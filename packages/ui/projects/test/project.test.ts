// What Project says and offers of a project's work, drawn from given readings. They need no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import type { Reading } from "@civicsmith/ui-shell";
import { project } from "../src/project.ts";
import { AT, drawn, yes } from "./drawn.ts";

const PROJECT = "PROJ-1";
const page = (items: readonly object[], withheld = false) => ({ items, next: null, withheld, sourceWithheld: false });
const beside = (given: object, each: readonly unknown[] = []) => yes({ given, each: each.map(yes) });
const words = (said: string) => ({ act: `a-${said}`, drafted: null, words: said, gone: null });
const standing = (position: string) =>
  yes({ project: PROJECT, name: "The sewer fund", position, administrator: false, sight: "hidden", active: true });
const stage = {
  stage: "forming",
  atLeast: null,
  life: { is: "open" },
  withheld: false,
  stages: [{ stage: "forming", reached: true, earnedBy: null, since: null, needs: null }],
};
const work = (more: object = {}) =>
  yes({
    objective: null,
    condition: null,
    progress: { state: "cannot_be_computed", why: "no_objective", needs: [], at: AT },
    stage,
    questions: { open: 0, concluded: 0, deferred: 0, dismissed: 0, left: 0 },
    last: { objective: null, condition: null, bar: null },
    work: { open: false, awaited: false, fetches: false, quietSince: null, withheld: false },
    changedSinceClosed: false,
    watched: null,
    begunFrom: null,
    withheld: false,
    ...more,
  });
const shown = (readings: Readonly<Record<string, Reading<never>>>, position = "joined") =>
  drawn(project, { subject: PROJECT, readings: { standing: standing(position), work: work(), ...readings } });
const refused = (code: string): Reading<never> => ({ is: "refused", refusal: { code }, op: null });

// canon:a1sssq — An invited member sees the skeleton; a joined one works
test("whoever takes no part in a project is told so, and is offered nothing of its work", () => {
  const { acts, says } = shown({ work: refused("not_a_participant") }, "uninvited");
  assert.deepEqual(acts, []);
  assert.ok(!says("screen.project.questions"));
});

// canon:f4mp44 — An objective with no condition shows that its progress cannot be computed, never that it is met
test("progress toward an objective with no condition reads as one that can't be worked out", () => {
  const { says } = shown({
    work: work({
      objective: { statement: words("Who pays?"), scope: { about: [], from: null, to: null }, by: "ana", at: AT },
      progress: { state: "cannot_be_computed", why: "no_condition", needs: [], at: AT },
    }),
  });
  assert.ok(says(codeWord("projects", "cannot_be_computed")) && says(codeWord("projects", "no_condition")));
  assert.ok(!says(codeWord("projects", "met")) && !says(codeWord("projects", "not_met")));
});

// ---- the bar, and what is reached beside it ----

const bar = (letters: object | null, teamDefault: object | null = null) =>
  yes({
    bar: letters === null ? null : { bar: letters, by: "ana", at: AT, why: words("why") },
    last: null,
    teamDefault,
    history: page([]),
  });

// canon:5mhwtg — A project that declares no bar has none, stated as absent and never as zero
test("a bar that isn't declared, or leaves an axis unset, is said to be none, and the team's usual one is only offered", () => {
  const none = shown({ bar: bar(null, { capture: "B", connection: "B" }) }, "owner");
  assert.ok(none.says("screen.project.bar-none") && none.says("screen.project.bar-usual"));
  assert.equal(none.acts.filter((op) => op === "declare_bar").length, 2);
  assert.ok(shown({ bar: bar({ capture: "B", connection: null }) }).says("screen.project.bar-unset"));
});

// canon:7zybq2 — An owner of the project declares, changes or withdraws its bar, with a reason
test("a member who doesn't own the project is offered no bar to set", () => {
  assert.ok(!shown({ bar: bar(null) }).acts.includes("declare_bar"));
});

const graded = (letter: string) => ({ state: "graded", letter, sourceWithheld: false });
const question = (more: object, reading: object) => ({
  stance: "STANCE-1",
  act: "a",
  question: "INQ-1",
  words: "Who pays?",
  questionState: "open",
  state: "open",
  stands: null,
  conclusion: null,
  aside: null,
  lookAgain: false,
  by: "ana",
  at: AT,
  ...more,
  reading: {
    version: null,
    strength: { capture: graded("B"), connection: graded("C"), testimony: { state: "unrated" } },
    against: { stands: "short", on: ["connection"] },
    supports: 1,
    cutsAgainst: 0,
    applied: [],
    idle: [],
    withheld: false,
    whole: true,
    removed: [],
    ...reading,
  },
});

// canon:yw3pf5 — A question's strength reads as its two grades side by side and one plain phrase against the project's bar
test("a question shows its two badges, testimony beside only where there is some, and what it is short on", () => {
  const plain = shown({ evidence: yes(page([question({}, {})])) });
  assert.ok(plain.says("screen.project.short-on") && plain.says(codeWord("basis", "connection")));
  assert.ok(!plain.says("screen.project.testimony-beside"));
  const strength = { capture: graded("B"), connection: { state: "undetermined" }, testimony: graded("D") };
  const { says } = shown({ evidence: yes(page([question({}, { strength })])) });
  assert.ok(says("screen.project.testimony-beside") && says(codeWord("basis", "inherited")));
});

// canon:tnxf4b — The removal of cited material is never silent
test("a question's strength says what went of what it is read through, and nothing where nothing did", () => {
  const removed = [{ went: "document", document: "INFO-9", on: "2026-12-20" }];
  const says = (more: object) =>
    shown({ evidence: yes(page([question({}, more)])) }).says("screen.subject.removed-with-document");
  assert.deepEqual([says({ removed }), says({})], [true, false]);
});

test("a question the project concluded on says so, and that what it rests on moved", () => {
  const concluded = { state: "concluded", conclusion: { did: "concluded", by: "ana", at: AT }, lookAgain: true };
  const { says } = shown({ evidence: yes(page([question(concluded, {})])) });
  assert.ok(says(codeWord("project-stances", "concluded")) && says("screen.project.look-again"));
});

test("a question asked in the project that it doesn't draw on is offered to be drawn on, until it does", () => {
  const asked = {
    question: "INQ-2",
    words: "Since when?",
    state: "open",
    origin: { from: "member" },
    at: AT,
  };
  const askedHere = yes({ items: [asked], next: null });
  assert.ok(shown({ askedHere, drawn: yes(page([])) }).acts.includes("draw_on_question"));
  const drawnOn = yes(page([{ question: "INQ-2", words: "Since when?", state: "open" }]));
  assert.ok(!shown({ askedHere, drawn: drawnOn }).acts.includes("draw_on_question"));
});

// canon:3f1ekm — Every journey and screen is designed both ways, with and without the assistant
test("what the assistant suggests is labeled machine work, and there is no such part where it suggested nothing", () => {
  const raised = { question: "INQ-3", words: "By whom?", origin: { from: "machine", why: "They differ." }, at: AT };
  const some = shown({ raised: yes({ items: [raised], next: null }) });
  assert.ok(some.says("mark.origin.machine.name") && some.acts.includes("take_up_question"));
  assert.ok(!shown({ raised: yes({ items: [], next: null }) }).says("screen.project.suggested"));
});

// ---- its cases ----

const cases = (more: object) => ({
  furthest: "draft",
  draftsUnread: false,
  cases: page([
    {
      draft: "DRAFT-1",
      case: null,
      readiness: "draft",
      internal: "not_yet_evaluated",
      external: "not_yet_evaluated",
      editions: 0,
      ...more,
    },
  ]),
});

// canon:dcwvjr — A work product's readiness
test("a case nobody evaluated says so on both rungs, published or not", () => {
  const { keys, says } = shown({ cases: beside(cases({})) });
  assert.equal(keys.filter((key) => key === codeWord("projects", "not_yet_evaluated")).length, 2);
  assert.ok(says("screen.project.case-unpublished"));
  const out = shown({
    cases: beside(cases({ case: "CASE-1", readiness: "distributed", editions: 1 }), [
      { items: [], next: null, untold: [] },
    ]),
  });
  assert.equal(out.keys.filter((key) => key === codeWord("projects", "not_yet_evaluated")).length, 2);
  assert.ok(out.says("screen.project.case-editions") && !out.says("screen.project.case-is-draft"));
});

// canon:ar00xf — A tension found after publication leaves the signed edition as it is
test("what a published case met since it was signed is told to an owner alone", () => {
  const owed = { case: "CASE-1", since: AT, owes: "contradiction", edition: 1, finding: "INQ-1" };
  const met = beside(cases({ case: "CASE-1", readiness: "distributed", editions: 1 }), [
    { items: [owed], next: null, untold: [] },
  ]);
  assert.ok(shown({ cases: met }, "owner").says(codeWord("docket-signing", "contradiction")));
  assert.ok(!shown({ cases: met }).says("screen.project.since"));
});

// ---- what moved, and what it goes by ----

// canon:tnxf4b — The removal of cited material is never silent
test("what moved under the project's work is shown to be looked at, but not by whoever can't see all of it", () => {
  const flag = (withheld: boolean) => ({
    on: "selection",
    moved: [{ source: "INFO-1", cause: "gated_deletion", at: AT }],
    last: AT,
    untold: false,
    withheld,
    stamp: "s",
  });
  const open = shown({ flags: beside(page([flag(false)])) });
  assert.ok(open.says(codeWord("record-declared", "gated_deletion")) && open.acts.includes("looked_at_flag"));
  const held = shown({ flags: beside(page([flag(true)])) });
  assert.ok(held.says("screen.project.moved-withheld") && !held.acts.includes("looked_at_flag"));
});

// canon:q84dy1 — With nothing adopted, "no manifest was in force", never an empty lens
test("with no lens in force that is said, and a lens whose words are gone is undetermined", () => {
  const lens = (now: object) => shown({ lens: yes({ lens: now, total: 0, next: null }) });
  assert.ok(lens({ inForce: false, pinsNotInForce: [] }).says("screen.project.lens-none"));
  const gone = lens({ inForce: null, unreadable: [], pinsNotInForce: [] });
  assert.ok(gone.says("screen.bias.words-gone") && !gone.says("screen.project.lens-none"));
});

// canon:h0msnz — An aspiration is scoped to the team, a project or a member
test("an aspiration of the team's that the project departs from is marked, and can be held to again", () => {
  const { says, acts } = shown({
    aspirations: yes({
      items: [],
      next: null,
      departures: [
        { aspiration: { aspiration: "ASP-1", statement: words("Fair.") }, why: words("No."), by: "ana", at: AT },
      ],
    }),
  });
  assert.ok(says("screen.project.departed") && says("screen.project.aspirations-never"));
  assert.ok(acts.includes("depart_from_aspiration"));
});

// canon:a796a9 — A step is done when it has ended, and a member may take a stuck item off a milestone, on the record
test("a stuck thing can be taken off a milestone, but not the last one it waits for", () => {
  const off = (...waitsFor: readonly object[]) =>
    shown({
      milestones: yes(
        page([
          {
            milestone: "m1",
            act: "a",
            name: words("Ready"),
            day: "2026-11-02",
            waitsFor,
            stands: "stuck",
            looks: "ahead",
            by: "ana",
            at: AT,
            takenOff: [],
            remindMe: null,
            withheld: false,
          },
        ]),
      ),
    }).acts.filter((op) => op === "take_off_milestone").length;
  const stuck = { step: "STEP-1", stands: "stuck" };
  assert.equal(off(stuck), 1);
  assert.equal(off(stuck, { question: "INQ-1", stands: "not_yet" }), 2);
});
