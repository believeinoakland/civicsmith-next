// Concluding on a question and what ends or changes it, as a member is offered and shown it, drawn from given readings.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import type { Reading } from "@civicsmith/ui-shell";
import { THIS } from "../src/seen.ts";
import {
  AT,
  axis,
  counted,
  drawn,
  leg,
  naming,
  ofProject,
  read,
  stance,
  UNREAD,
  VERSION,
  WAITING,
  worth,
  yes,
} from "./given.ts";

const listed = (over: object = {}) => ({
  name: VERSION,
  description: "Only the audit.",
  claim: "Repairs are late.",
  derivedFrom: null,
  by: { by: "member", member: "dev" },
  at: AT,
  state: "accepted",
  moved: null,
  hidden: false,
  regrouped: null,
  drafted: null,
  suggested: null,
  accuses: [],
  ...over,
});
const versions = (...all: readonly object[]) => yes({ given: { items: all, next: null }, each: [] });
const BASIS = { legs: [leg("1")], grounds: [], withheld: false };
const account = () => naming({ ...listed(), legLeftBehind: false, basis: BASIS });
const CHOSEN = { version: VERSION } as const;

// canon:vtsr1n — A member may write a version themselves and conclude on it, marked as theirs
test("a reading that was accepted, or that the member wrote, is concluded on, and one that says nothing or waits isn't", () => {
  const offers = (over: object) =>
    drawn({ readings: { ...read(), versions: versions(listed(over)) } }).says("screen.question.conclude-reading");
  assert.ok(offers({}));
  assert.ok(offers({ state: "considering", by: { by: "member", member: "mai" } }));
  assert.ok(!offers({ state: "considering" }) && !offers({ claim: null }));
  const none = drawn({ readings: { ...read(), versions: versions() } });
  assert.ok(none.says("screen.question.conclude-no-reading") && !none.acts.includes("conclude_question"));
});

// canon:sda1e6 — A project's conclusion is written on the project; a question outside any project carries its own
test("a project concludes for itself, and only outside any project is the question concluded", () => {
  const over = { versions: versions(listed()) };
  const theirs = ofProject(stance(), over).acts;
  assert.ok(theirs.includes("conclude_for_project") && !theirs.includes("conclude_question"));
  const own = drawn({ readings: { ...read(), ...over } }).acts;
  assert.ok(own.includes("conclude_question") && !own.includes("conclude_for_project"));
});

// canon:45sfcp — A hunch is visible as a hunch on every surface from the moment it is made
test("before a member concludes they are told what in the reading is still held as a hunch", () => {
  const says = (hunches: readonly string[]) =>
    drawn({
      readings: { ...read({ hunches }), versions: versions(listed()), concludingOn: account() },
      memory: { concluding: CHOSEN },
    }).says("screen.question.conclude-hunch");
  assert.ok(says(["1"]) && !says([]));
});

// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
// canon:ghfdbc — A finding is against an office by what Civicsmith states in it from the evidence, and no member is asked
test("a reading that says whether a rule was followed isn't chosen to conclude on, and another is written from it", () => {
  const over = {
    claim: "The clerk failed to post “the agenda … for May”.",
    accuses: [{ in: "claim", words: "failed to post" }],
  };
  const chosen = naming({ ...listed(over), legLeftBehind: false, basis: BASIS });
  const at = (given: object = {}, memory: object = {}) =>
    drawn({
      readings: {
        ...read(),
        ...{ versions: versions(listed(over)), chosen, chosenStrength: yes(worth()), concludingOn: chosen },
        ...given,
      },
      memory: { reading: { version: VERSION }, concluding: CHOSEN, ...memory },
    });
  const { says, acts } = at();
  assert.ok(says("screen.question.accuses") && says("screen.question.reword"));
  assert.ok(!says("screen.question.conclude-reading") && !acts.includes("conclude_question"));
  // The form begins with the claim less those words, and isn't sent before the member has said something there.
  const { args } = at({}, { rewording: VERSION }).options("write_version") as unknown as {
    readonly args: (given: object) => { readonly missing?: string; readonly claim?: string };
  };
  const sent = (claim: string) =>
    args({
      typed: (name: string) => (name.startsWith("reading-claim") ? claim : "Again"),
      ticked: (name: string) => (name.startsWith("reading-legs") ? ["1"] : []),
      chosen: () => null,
    });
  assert.equal(sent("The clerk … “the agenda … for May”.").missing, "screen.question.reword-needed");
  // What the quotation itself leaves out is no gap.
  const reworded = "The clerk did not post “the agenda … for May”.";
  assert.equal(sent(reworded).claim, reworded);
});

// canon:ang3nk — Every finding in a case has at least one piece of evidence for it that counts
test("that nothing for an answer has a grade is said before it is concluded and after, with what is why, and stops nobody", () => {
  const inert = axis("unrated", null, null, [{ ...counted("1", ""), state: "inert", why: "no_grade" }]);
  const support = { state: "none_counts", legs: ["1"] };
  const none = worth({ support }, { capture: inert, connection: inert });
  const before = (strength: object, over = {}) =>
    drawn({
      readings: {
        ...{ ...read(), versions: versions(listed()), concludingOn: account(), concludingStrength: yes(strength) },
        ...over,
      },
      memory: { concluding: CHOSEN },
    });
  const { says, acts } = before(none);
  assert.ok(says("screen.question.nothing-for-it") && says(codeWord("basis", "no_grade")));
  assert.ok(acts.includes("conclude_question") && says("screen.question.conclude-all-the-same"));
  // Nor is that promised where a hunch refuses it.
  const refused = before(none, { ...read({ hunches: ["1"] }), versions: versions(listed()), concludingOn: account() });
  assert.ok(!refused.says("screen.question.conclude-all-the-same"));
  assert.ok(!before(worth()).says("screen.question.nothing-for-it"));

  const own = (over: object) => {
    const conclusion = { ...CONCLUDED, drafted: null, adopted: true, applied: [], conditions: [], support, ...over };
    return drawn({ readings: read({ state: "concluded", conclusion }) });
  };
  assert.ok(own({}).says("screen.question.nothing-for-it") && !own({}).says("screen.question.for-it-where"));
  assert.ok(!own({ support: worth().support }).says("screen.question.nothing-for-it"));
  // One that can't be named here is no thing withheld: the reading itself shows it.
  assert.ok(own({ support: { ...support, legs: ["9"] } }).says("screen.question.for-it-where"));
  const given = stance({ state: "concluded", conclusion: CONCLUDED });
  const theirs = (version: string) =>
    ofProject({ ...given, axes: none.axes, reading: { ...given.reading, version, support } }).says;
  const its = theirs(CONCLUDED.version);
  assert.ok(its("screen.question.nothing-for-it") && its(codeWord("basis", "no_grade")));
  assert.ok(!its("screen.question.conclude-all-the-same"));
  // What is read for a project that stands on another reading since says nothing of what it concluded on.
  assert.ok(!theirs("Another")("screen.question.nothing-for-it"));
});

const CONCLUDED = {
  did: "concluded",
  act: "a1",
  by: "dev",
  at: AT,
  version: VERSION,
  claim: "Repairs are late.",
  falsifier: { stated: "A log that shows otherwise." },
  falsifierDrafted: null,
  comment: null,
};
const projectConcluded = () => ofProject(stance({ state: "concluded", conclusion: CONCLUDED }));

// canon:cg8p4y — A question concluded on its own and by a project that later withdraws keeps its own conclusion
test("a project takes its own conclusion back, and the question's own is reopened where it is shown", () => {
  const { acts } = projectConcluded();
  assert.ok(acts.includes("withdraw_project_conclusion") && !acts.includes("reopen_question"));
  const conclusion = {
    ...CONCLUDED,
    drafted: null,
    adopted: true,
    applied: [],
    conditions: [],
    support: worth().support,
  };
  const own = drawn({ readings: read({ state: "concluded", conclusion }) });
  assert.equal(own.acts.filter((name) => name === "reopen_question").length, 1);
  assert.ok(!own.acts.includes("withdraw_project_conclusion") && !own.acts.includes("conclude_question"));
});

// canon:0cca4v — Withdraw a project's conclusion
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("where the reading a project stands on can't be read, that is said, and its conclusion is still shown and taken back", () => {
  const given = stance({ state: "concluded", stands: { version: VERSION }, conclusion: CONCLUDED });
  const { says, acts } = ofProject(given, { stance: naming(given, [UNREAD]), versions: versions(listed()) });
  assert.ok(says("screen.question.stood-on-unread") && says("screen.question.concluded-by"));
  assert.ok(acts.includes("withdraw_project_conclusion") && says("screen.question.reading-shown"));
});

// canon:vcecev — Question
test("setting the question aside for a project shows what it touches first, and is undone by the project alone", () => {
  const resting = naming({ items: [{ question: "INQ-7", live: true }], next: null }, [WAITING]);
  const open = ofProject(stance(), { resting, steps: naming({ items: [], next: null }) });
  assert.ok(open.acts.includes("set_stance") && open.says("screen.question.touches-cites"));
  // What couldn't be read is never said to be nothing.
  const unread = ofProject(stance(), { resting: UNREAD, steps: naming({ items: [], next: null }) });
  assert.ok(unread.says("screen.question.unread-refused") && !unread.says("screen.question.touches-nothing"));
  const why = { words: "Later.", gone: null };
  const aside = ofProject(stance({ state: "deferred", aside: { by: "mai", at: AT, why } }), {
    versions: versions(listed()),
  });
  assert.ok(aside.says("screen.question.take-up-again") && aside.says("screen.question.conclude-aside"));
  assert.ok(!aside.acts.includes("conclude_for_project"));
});

// canon:37c2ek — A question can serve several projects, each with its own relationship to it
// canon:z7fmf4 — A published finding cannot be set down
test("the team sets aside only a question that no project draws on and no case published", () => {
  const none = naming({ items: [], next: null });
  const team = (over: object, drawings: Reading<never>) =>
    drawn({ readings: { ...read(over), drawings, resting: none } });
  assert.ok(team({}, none).acts.includes("set_question_aside"));
  const drawnOn = team({}, naming({ items: [{ project: "PROJ-1", drawing: null }], next: null }, [WAITING]));
  assert.ok(drawnOn.says("screen.question.aside-drawn-on") && !drawnOn.acts.includes("set_question_aside"));
  assert.ok(!team({ publishedIn: [{ case: "CASE-1", edition: 1 }] }, none).says("screen.question.aside-team"));
});

// canon:y0j0xt — A division needs two children with a leg each, places every leg, and is final
test("a question is divided only where the member can say where all of it goes, and nothing else rests on it", () => {
  const divides = (over: object, resting: readonly object[] = []) =>
    drawn({ readings: { ...read(over), resting: naming({ items: resting, next: null }, [WAITING]) } });
  assert.ok(divides({}).acts.includes("divide_question") && divides({}).says("screen.question.divide-where"));
  const stopped = [
    [divides({}, [{ question: "INQ-7", live: true }]), "screen.question.divide-rested-on"],
    [divides({ basis: { legs: [leg("1")], grounds: [], withheld: true } }), "screen.question.divide-withheld"],
    [divides({ state: "deferred", aside: { by: "dev", at: AT, reason: "r" } }), "screen.question.reopen-first"],
  ] as const;
  for (const [{ acts, says }, why] of stopped) assert.ok(says(why) && !acts.includes("divide_question"), why);
});

// canon:ddfese — A finding in a published case is reopened before it is divided or regrouped, and is never set down
test("a finding of a published case is reopened before its words change", () => {
  const { acts, says } = drawn({ readings: read({ published: true, publishedIn: [{ case: "CASE-1", edition: 1 }] }) });
  assert.ok(acts.includes("reopen_question") && !acts.includes("reword_question"));
  assert.ok(says("screen.question.reopen-first"));
});

// canon:0m0wv0 — A machine-surfaced question looks like one wherever it is shown
test("a question a machine raised is taken up, and by an act of its own where that shows it to the whole team", () => {
  const raised = {
    state: "surfaced",
    askedBy: null,
    origin: {
      from: "machine",
      run: "RUN-1",
      askedBy: null,
      instances: ["INFO-1"],
      more: false,
      why: null,
      takenUp: null,
    },
  };
  const first = drawn({ readings: read(raised) }).acts;
  assert.ok(first.includes("take_up_question") && !first.includes("take_up_for_team"));
  const opens = drawn({ readings: read(raised), memory: { toOpen: [THIS] } });
  assert.ok(opens.acts.includes("take_up_for_team") && opens.says("screen.question.take-up-opens"));
  assert.ok(!drawn({ readings: read() }).acts.includes("take_up_question"));
});

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
test("words are removed for good on a ground, and of a divided question those that stand now too", () => {
  const live = drawn({ readings: { ...read(), versions: versions(listed()) } });
  assert.ok(live.acts.includes("expunge_from_question") && live.says("screen.intake.ground"));
  assert.ok(live.says("screen.question.remove-words-first") && !live.says("screen.question.remove-instead"));
  const over = { state: "divided", dividedInto: ["INQ-2", "INQ-3"] };
  const divided = drawn({ readings: { ...read(over, [leg("1", { note: "n" })]), versions: versions(listed()) } });
  assert.ok(divided.says("screen.question.remove-instead") && divided.says("screen.question.remove-note"));
});
