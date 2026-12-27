// Concluding on a question and what ends or changes it, as a member is offered and shown it, drawn from given readings.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import type { Given, Reading } from "@civicsmith/ui-shell";
import { askForRule, officeAnswered } from "../src/office.ts";
import { type Memory, type QuestionView, THIS } from "../src/seen.ts";
import { AT, drawn, leg, naming, ofProject, read, stance, UNREAD, VERSION, WAITING, yes } from "./given.ts";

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
  ...over,
});
const versions = (...all: readonly object[]) => yes({ given: { items: all, next: null }, each: [] });
const account = (legs: readonly object[] = [leg("1")]) =>
  naming({ ...listed(), legLeftBehind: false, basis: { legs, grounds: [], withheld: false } });
const office = (over: object = {}) =>
  naming({ asked: true, offices: ["ENT-9"], legs: [], whole: true, ...over }, [
    yes({ of: "labels", labels: [{ id: "ENT-9", label: "Public Works" }] }),
  ]);
const CHOSEN = { version: VERSION, against: null, duty: null } as const;

/** The question as a member concludes on it, with what they are asked of an office. */
const concluding = (asks: Reading<never>, chosen: object = {}) =>
  drawn({
    readings: { ...read(), versions: versions(listed()), concludingOn: account(), office: asks },
    memory: { concluding: { ...CHOSEN, ...chosen } },
  });
/** What the act is given of an office, by what is asked, what the member chose, and what they gave in the fields. */
const answered = (
  asks: object,
  against: "yes" | "no" | null,
  fields: Readonly<Record<string, string | readonly string[]>> = {},
) => {
  const at = (name: string) =>
    fields[Object.keys(fields).find((part) => name.startsWith(`office-${part}-${VERSION}`)) ?? ""];
  const view = {
    memory: { concluding: { ...CHOSEN, against }, bodies: null, done: 0 },
    readings: { office: naming({ asked: true, offices: ["ENT-9"], legs: [], whole: true, ...asks }) },
  } as unknown as QuestionView;
  return officeAnswered(view, {
    typed: (name) => (at(name) as string | undefined) ?? "",
    chosen: (name) => (at(name) as string | undefined) ?? null,
    ticked: (name) => (at(name) as readonly string[] | undefined) ?? [],
  } as Given);
};
const YES = { found: "ENT-9", did: ["1"], "cause-none": ["none"], action: "Repair what is still open." } as const;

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
      readings: { ...read({ hunches }), versions: versions(listed()), concludingOn: account(), office: office() },
      memory: { concluding: CHOSEN },
    }).says("screen.question.conclude-hunch");
  assert.ok(says(["1"]) && !says([]));
});

// canon:ghfdbc — Whether a conclusion is a finding against an office is asked as it is written
// canon:s8y2p6 — A fact is filled in with its source, a judgment is recommended, and nothing is preselected
test("where it is asked whether it is a finding against an office, nothing is taken for an answer until there is one", () => {
  const { says } = concluding(office());
  assert.ok(says("screen.contradiction.office-ask") && !says("screen.contradiction.office-which"));
  assert.deepEqual(answered({}, null), { missing: "screen.contradiction.office-needed" });
  assert.deepEqual(answered({}, "no"), { answer: { against: false } });
});

// canon:ghfdbc — Whether a conclusion is a finding against an office is asked as it is written
test("where it isn't asked the member may leave it unsaid, or say it all the same", () => {
  assert.ok(concluding(office({ asked: false })).says("screen.question.office-offer"));
  assert.deepEqual(answered({ asked: false }, null), { answer: null });
  assert.deepEqual(answered({ asked: false }, "no"), { answer: { against: false } });
});

// canon:ghfdbc — Whether a conclusion is a finding against an office is asked as it is written
test("where it couldn't be told whether it is asked, or what bears on it, that is said and an answer is needed", () => {
  const { says } = concluding(office({ asked: null, whole: false }));
  assert.ok(says("screen.contradiction.office-ask") && says("screen.contradiction.office-untold"));
  assert.deepEqual(answered({ asked: null, whole: false }, null), { missing: "screen.contradiction.office-needed" });
});

// canon:nh6ewp — The published form of an obligation-against-act finding
test("a yes says of the cause what it is or that it isn't established, and names an office, an act and what is to be done", () => {
  assert.ok(concluding(office(), { against: "yes" }).says("screen.question.office-cause-none"));
  const unestablished = answered({}, "yes", YES);
  assert.ok("answer" in unestablished && unestablished.answer?.against === true && unestablished.answer.cause === null);
  assert.deepEqual(answered({}, "yes", { ...YES, "cause-none": [] }), {
    missing: "screen.question.office-cause-needed",
  });
  assert.deepEqual(answered({}, "yes", { ...YES, action: "" }), {
    missing: "screen.contradiction.office-action-needed",
  });
});

// canon:nh6ewp — The published form of an obligation-against-act finding
test("a yes that names no rule is sent as that, and the rule is asked for once the act was refused for want of it", () => {
  const unnamed = answered({}, "yes", YES);
  assert.ok("answer" in unnamed && unnamed.answer?.against === true && unnamed.answer.duty.length === 0);
  assert.ok(!concluding(office(), { against: "yes" }).says("screen.question.office-rule-needed"));
  assert.ok(
    concluding(office(), { against: "yes", duty: { to: "name", legs: ["1"] } }).says(
      "screen.question.office-rule-needed",
    ),
  );
});

// canon:jkdhqp — Otherwise a policy, a commitment included, or a standard is a benchmark, labeled "not binding on" the body
test("a yes that was refused over a rule that doesn't bind the office says so where it is to be taken out", () => {
  const refused = (code: string) => {
    let kept: Partial<Memory> = {};
    const view = { memory: { concluding: { ...CHOSEN, against: "yes" } }, remember: (one: object) => (kept = one) };
    askForRule(view as unknown as QuestionView)({ code, facts: [{ name: "leg", value: "1" }] } as never);
    return concluding(office(), { against: "yes", ...kept.concluding });
  };
  const benchmark = refused("office_duty_benchmark");
  assert.ok(benchmark.says("screen.question.office-rule-not-binding"));
  assert.ok(!benchmark.says("screen.question.office-rule-needed"));
  assert.ok(refused("office_duty_unnamed").says("screen.question.office-rule-needed"));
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
  againstOffice: null,
  comment: null,
};
const projectConcluded = (againstOffice: unknown) =>
  ofProject(stance({ state: "concluded", conclusion: { ...CONCLUDED, againstOffice } }));

// canon:ghfdbc — Whether a conclusion is a finding against an office is asked as it is written
test("an answer that is withheld, gone or was never asked for is said to be so, and never reads as a no", () => {
  const isNo = "screen.question.office-said-no";
  assert.ok(projectConcluded({ against: false }).says(isNo));
  const withheld = projectConcluded("withheld");
  assert.ok(withheld.says("screen.question.office-withheld") && !withheld.says(isNo));
  const before = projectConcluded("not_asked");
  assert.ok(before.says(codeWord("basis.office-kept", "not_asked")) && !before.says(isNo));
  const gone = { act: "a1", drafted: null, words: null, gone: "expunged" };
  const removed = projectConcluded({
    ...{ against: true, office: "ENT-9", duty: [], did: ["1"] },
    ...{ cause: { says: gone, legs: [] }, effect: null, action: gone },
  });
  assert.ok(removed.says(codeWord("project-stances", "expunged")) && removed.says("screen.question.office-no-rule"));
  assert.ok(!removed.says(isNo) && !removed.says("screen.question.office-cause-none"));
});

// canon:cg8p4y — A question concluded on its own and by a project that later withdraws keeps its own conclusion
test("a project takes its own conclusion back, and the question's own is reopened where it is shown", () => {
  const { acts } = projectConcluded(null);
  assert.ok(acts.includes("withdraw_project_conclusion") && !acts.includes("reopen_question"));
  const conclusion = { ...CONCLUDED, drafted: null, adopted: true, applied: [], conditions: [] };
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
    origin: { from: "machine", run: "RUN-1", instances: ["INFO-1"], more: false, why: null, takenUp: null },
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
