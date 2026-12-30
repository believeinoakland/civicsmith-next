// What a member reads and is offered of the readings, the hunches, what relies on the question, what moved under it and
// the work toward an answer, in each state these can be in, drawn from given readings.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import type { Reading } from "@civicsmith/ui-shell";
import { question } from "../src/question.ts";
import {
  AT,
  asked,
  drawn,
  leg,
  naming,
  ofProject,
  read,
  stance,
  toldAllBut,
  UNREAD,
  WAITING,
  worth,
  yes,
} from "./given.ts";

const listed = (over: object = {}) => ({
  name: "The audit alone",
  description: "Only the audit.",
  claim: "Fewer than 9 in 10.",
  derivedFrom: null,
  by: { by: "member", member: "dev" },
  at: AT,
  state: "considering",
  moved: null,
  hidden: false,
  regrouped: null,
  drafted: null,
  suggested: null,
  accuses: [],
  legLeftBehind: false,
  digest: "d",
  ...over,
});
const SUGGESTED = listed({
  state: "suggested",
  by: { by: "machine" },
  suggested: { proposal: "P-1", run: "RUN-1", uptake: null, said: [] },
});
const PROPOSAL = {
  id: "P-1",
  proposal: { question: "INQ-1", derivedFrom: null, name: "The audit alone", description: "d", claim: null, legs: [] },
};
const versions = (one: object, strength: object = worth()) => ({
  versions: naming({ items: [one], next: null }, [yes(strength)]),
  offered: yes([PROPOSAL]),
  suggestedVersions: naming({ items: [one], next: null }, [
    naming({ ...one, basis: { legs: [leg("1")], grounds: [], withheld: false } }),
  ]),
});

// canon:ak61a3 — A version is suggested, considering, accepted or rejected, and only a member moves it
// canon:bce683 — A machine may only add a suggested version
test("a reading is decided on by where it stands, and a suggested one is taken up or set aside alone", () => {
  const of = (one: object) => drawn({ readings: { ...read(), ...versions(one) }, memory: { everyReading: true } });
  const suggested = of(SUGGESTED);
  assert.ok(suggested.acts.includes("accept_suggested_version"));
  assert.ok(suggested.acts.includes("set_aside_suggested_version"));
  assert.ok(!suggested.acts.includes("move_version") && !suggested.acts.includes("hide_version"));
  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  assert.ok(suggested.says("mark.origin.machine.name") && suggested.says("screen.question.strength-if-accepted"));
  const considering = of(listed());
  assert.ok(considering.says("screen.question.accept-reading") && considering.says("screen.question.reject-reading"));
  const accepted = of(listed({ state: "accepted" }));
  assert.ok(accepted.says("screen.question.undo-decision") && accepted.says("screen.question.its-strength"));
  assert.ok(of(listed({ state: "rejected" })).says("screen.question.weigh-again"));
});

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:12mkqr — What a member set aside stays reachable in the project
test("what was set aside stands in its own place with the act of its kind, and once taken up since without it", () => {
  const ASIDE = { by: "dev", at: AT, reason: "Not the bridge we meant." };
  const kept = { request: null, by: "agent", machine: true, at: AT, aside: ASIDE };
  const hunch = { question: "INQ-1", kind: "other", statement: "s", joins: null, about: [], how: "h", from: [] };
  const step = { propose: "step", work: "Ask the crews.", place: { on: "questions", questions: ["INQ-1"] }, why: "w" };
  const held = { suggestion: "SUG-1", document: "INFO-3", question: "INQ-1", reason: "It counts repairs.", at: AT };
  const signal = { bears: "cuts_against", how: "h", falseAlarms: { met: 1, of: 9 } };
  const find = {
    find: "FIND-1",
    question: "INQ-1",
    found: "INFO-4",
    heldLater: "INFO-5",
    signal,
    at: AT,
    setAside: ASIDE,
  };
  const taken = { by: "mai", at: "2026-10-05T08:00:00.000Z" };
  const later = leg("4", { role: "cuts_against", at: taken.at });
  const kinds = [
    ["offeredAside", (over: object) => yes([{ ...PROPOSAL, ...kept, ...over }]), "accept_suggested_version"],
    [
      "proposedAside",
      (over: object) => naming([{ id: "P-2", ...kept, keptTo: null, proposal: hunch, ...over }]),
      "take_up_hypothesis",
    ],
    ["stepsAside", (over: object) => naming([{ id: "P-3", ...kept, proposal: step, ...over }]), "accept_step"],
    ["dismissed", (over: object) => naming([{ ...held, dismissed: ASIDE, ...over }], [WAITING]), "answer_suggestion"],
    ["findsAside", () => naming({ items: [find], next: null }, [WAITING]), null],
  ] as const;
  const again = naming({
    ...SUGGESTED,
    state: "rejected",
    basis: { legs: [leg("1", { note: "n" })], grounds: [], withheld: false },
  });
  for (const [name, of, op] of kinds) {
    const open = drawn({ readings: { ...read(), again, [name]: of({}) }, memory: { again: "P-1" } });
    assert.ok(open.says("screen.shell.aside-count") && open.says("screen.shell.aside-by"), name);
    assert.equal(open.says("screen.shell.no-explanation"), name === "dismissed", name);
    assert.ok(op === null ? open.says("screen.question.aside-cite") : open.acts.includes(op), name);
    // canon:zq7qze — The system's judgment of a find is a labeled signal, never a grade, a stored score or a ranking
    if (op === null) assert.ok(open.says("screen.question.hunch-how") && open.says("screen.assistant.held-later"));
    assert.ok(!open.acts.some((act) => act.startsWith("set_") && act.endsWith("_aside") && act.includes("hyp")), name);
    const since = drawn({
      readings: { ...read({}, name === "findsAside" ? [later] : undefined), again, [name]: of({ taken }) },
    });
    assert.ok(since.says("screen.shell.aside-taken") && !since.says("screen.shell.aside-count"), name);
    assert.ok(op === null ? !since.says("screen.question.aside-cite") : !since.acts.includes(op), name);
  }
  // canon:cg6zej — Before a case is signed
  const word = { project: "PROJ-1", version: "Two counts", against: false, by: "ana", at: AT };
  const spoken = (...said: readonly object[]) =>
    drawn({
      readings: {
        ...read(),
        ...versions({
          ...SUGGESTED,
          state: "rejected",
          suggested: { proposal: "P-1", run: "RUN-1", uptake: null, said },
        }),
        offeredAside: kinds[0][1]({}),
      },
    }).says("screen.question.said-not-against");
  assert.deepEqual([spoken(word), spoken(word, { ...word, against: true })], [true, false]);
  // What it rests on, and with it the act, is there once a member looks at it again.
  const unread = drawn({ readings: { ...read(), offeredAside: kinds[0][1]({}) } });
  assert.ok(unread.says("screen.question.aside-look") && !unread.acts.includes("accept_suggested_version"));
  // canon:ak61a3 — A version is suggested, considering, accepted or rejected, and only a member moves it
  const beside = (one: object) =>
    drawn({ readings: { ...read(), ...versions(one) }, memory: { compare: { first: null, second: null } } }).says;
  const words = ["screen.question.readings-left", "screen.question.reading-shown", "screen.question.compare"];
  const [aside, rejected] = [listed({ ...SUGGESTED, state: "rejected" }), listed({ state: "rejected" })];
  assert.deepEqual(
    [aside, rejected].map((one) => words.filter(beside(one)).length),
    [0, 3],
  );
  // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
  const mayBeNamed = (machine: boolean) =>
    drawn({ readings: { ...read(), ...versions(SUGGESTED), offered: yes([{ ...PROPOSAL, machine }]) } }).says(
      "screen.question.reject-published",
    );
  assert.deepEqual([mayBeNamed(true), mayBeNamed(false)], [true, false]);
});

// canon:ak61a3 — A version is suggested, considering, accepted or rejected, and only a member moves it
test("a suggested reading is asked for by its proposal's id, and a version of the same name by its name", () => {
  const { versions: all, suggestedVersions } = question.asks(
    { subject: "INQ-1", within: null, secret: null },
    question.memory,
    null,
    null,
    () => 0,
  ) as unknown as Record<string, { readonly each: { readonly then: (answer: object) => readonly object[] } }>;
  const answer = { items: [SUGGESTED, listed({ state: "accepted" })], next: null };
  const asked = (one: typeof all) =>
    one?.each
      .then(answer)
      .map(
        (ask) => (ask as { readonly request: { readonly args: { readonly version: string } } }).request.args.version,
      );
  assert.deepEqual(asked(all), ["P-1", "The audit alone"]);
  assert.deepEqual(asked(suggestedVersions), ["P-1"]);
});

// canon:s8y2p6 — A fact is filled in with its source, a judgment is recommended, and nothing is preselected
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("a suggested reading is accepted beside what it cites alone, and what couldn't be read of suggestions is said", () => {
  const given = { ...read(), ...versions(SUGGESTED) };
  assert.ok(drawn({ readings: given }).says("screen.question.suggestion-rests"));
  const uncited = { ...given, suggestedVersions: naming({ items: [SUGGESTED], next: null }, [UNREAD]) };
  assert.ok(!drawn({ readings: uncited }).acts.includes("accept_suggested_version"));
  for (const name of ["offered", "stepsProposed", "proposed"]) {
    const { says } = drawn({ readings: { ...given, [name]: UNREAD } });
    assert.ok(says("screen.question.suggestions-unread"), name);
  }
});

// canon:vcecev — Question
test("where more is open or listed than one asking answers, there is a way to the rest and back", () => {
  const given = { ...read(), ...versions(SUGGESTED) };
  const other = (at: number) => ({
    id: `Q-${at}`,
    proposal: { question: "INQ-2", propose: "refer", step: "STEP-1", why: "w" },
  });
  const full = Array.from({ length: 200 }, (_, at) => other(at));
  for (const [name, as] of [
    ["offered", yes],
    ["stepsProposed", naming],
  ] as const) {
    const { says } = drawn({ readings: { ...given, [name]: as(full) } });
    assert.ok(says("screen.question.suggestions-more") && says("screen.intake.page-next"), name);
    const last = drawn({ readings: { ...given, [name]: as([]) }, memory: { onward: { [name]: ["Q-199"] } } });
    assert.ok(last.says("screen.intake.page-back") && !last.says("screen.intake.page-next"), name);
  }
  const many = Array.from({ length: 21 }, (_, at) => listed({ name: `Account ${at}` }));
  const readings = { ...read(), versions: naming({ items: many, next: null }) };
  assert.ok(drawn({ readings }).says("screen.question.more-readings"));
  assert.ok(!drawn({ readings, memory: { moreReadings: 1 } }).says("screen.question.more-readings"));
});

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
test("a suggestion that only a hidden project sees is opened to the team knowingly, once taking it up was refused", () => {
  const { acts, says } = drawn({ readings: { ...read(), ...versions(SUGGESTED) }, memory: { toOpen: ["P-1"] } });
  assert.ok(acts.includes("accept_suggested_for_team") && !acts.includes("accept_suggested_version"));
  assert.ok(says("screen.question.opens-to-team"));
});

// canon:7t05mf — Every leg is needed by default; independent sufficiency is claimed set by set
test("a reading nobody has said the structure of shows no strength, and none is written from one", () => {
  const unstated = worth({ structure: "not_stated" });
  const { says, acts } = drawn({ readings: { ...read({}, undefined, unstated), ...versions(listed(), unstated) } });
  assert.ok(!says("screen.question.strength-if-accepted") && !acts.includes("write_version"));
  assert.ok(drawn({ readings: { ...read(), ...versions(listed()) } }).acts.includes("write_version"));
});

// canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
test("a project stands on an accepted reading while it is open, and on no other", () => {
  const stands = (over: object, one: object) => ofProject(stance({ act: "a", ...over }), versions(one)).acts;
  const accepted = listed({ state: "accepted" });
  assert.ok(stands({}, accepted).includes("stand_on_version"));
  assert.ok(!stands({}, listed()).includes("stand_on_version"));
  const conclusion = {
    did: "concluded",
    version: "Two counts",
    claim: "c",
    by: "dev",
    at: AT,
    falsifier: { stated: "Logs." },
    falsifierDrafted: null,
    comment: null,
  };
  assert.ok(!stands({ state: "concluded", conclusion }, accepted).includes("stand_on_version"));
  assert.ok(!drawn({ readings: { ...read(), ...versions(accepted) } }).acts.includes("stand_on_version"));
});

// canon:vcecev — Question
test("what was rejected or put out of sight is counted, and listed once asked for", () => {
  const readings = { ...read(), ...versions(listed({ hidden: true })) };
  const first = drawn({ readings });
  assert.ok(first.says("screen.question.readings-left") && !first.says("screen.question.out-of-sight"));
  assert.ok(drawn({ readings, memory: { everyReading: true } }).says("screen.question.out-of-sight"));
});

const hunch = (over: object = {}) => ({
  hypothesis: "HYP-1",
  is: "hypothesis",
  question: "INQ-1",
  by: "mai",
  kind: "other",
  statement: { act: "h", words: "Crews close reports early.", drafted: null },
  joins: null,
  about: [],
  state: "held",
  at: AT,
  changedAt: AT,
  fromSystem: null,
  fromFinding: null,
  keptTo: null,
  ...over,
});
const held = (over: object = {}, more: Readonly<Record<string, Reading<never>>> = {}, memory: object = {}) =>
  drawn({ readings: { ...read(), hunches: naming({ items: [hunch(over)], next: null }), ...more }, memory });

// canon:45sfcp — A hunch is visible as a hunch on every surface from the moment it is made
// canon:va61b6 — A hypothesis is never edited in place; revising and withdrawing are appended
test("a hunch says that it is one and whose, and only its holder rewords it or takes it back", () => {
  const mine = held();
  assert.ok(mine.says("mark.hunch.name"));
  assert.ok(mine.acts.includes("revise_hypothesis") && mine.acts.includes("withdraw_hypothesis"));
  assert.ok(!held({ by: "dev" }).acts.includes("revise_hypothesis"));
  const back = held({ state: "withdrawn" });
  assert.ok(back.says("screen.question.hunch-taken-back") && !back.acts.includes("revise_hypothesis"));
});

// canon:rz2ym0 — The system's hunches are kept apart from members', and one taken up is the member's own
test("what was suggested stands apart as nobody's, and one taken up says where it came from", () => {
  const proposed = {
    id: "P-2",
    machine: true,
    by: "agent",
    at: AT,
    falseAlarms: "0.08",
    keptTo: null,
    proposal: { question: "INQ-1", kind: "other", statement: "s", joins: null, about: [], how: "h", from: [] },
  };
  const shown = held({}, { proposed: naming([proposed]) });
  assert.ok(shown.says("screen.question.hunches-offered-says") && shown.says("screen.question.false-alarms"));
  assert.ok(shown.acts.includes("take_up_hypothesis") && !shown.acts.includes("take_up_hypothesis_for_team"));
  assert.ok(!held().says("screen.question.hunch-from-system"));
  assert.ok(held({ fromSystem: { proposal: "P-2", taken: "as_proposed" } }).says("screen.question.hunch-from-system"));
});

// canon:7016j9 — Six forms present a contradiction, one per purpose
test("side by side, what nobody weighed has its row, and a member says how it bears", () => {
  const items = [{ weighed: { leg: "1" }, role: "supports", bearings: [] }];
  const weighed = naming({ hypotheses: [hunch()], items, next: null });
  const { says, acts } = held({}, { weighed }, { beside: ["HYP-1"] });
  assert.ok(says("screen.question.not-said-yet") && acts.includes("say_bearing"));
});

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("that nothing relies on it is said only where everything was read", () => {
  const none = naming({ items: [], next: null });
  const readings = { ...read(), drawings: none, resting: none };
  assert.ok(drawn({ readings }).says("screen.question.relies-none"));
  const unread = drawn({ readings: { ...readings, resting: UNREAD } });
  assert.ok(!unread.says("screen.question.relies-none") && unread.says("screen.question.relies-unread"));
  const question = naming(asked({ publishedIn: [{ case: "CASE-1", edition: 1 }] }), [
    WAITING,
    WAITING,
    WAITING,
    UNREAD,
  ]);
  const published = drawn({ readings: { ...readings, question } });
  assert.ok(!published.says("screen.question.relies-none") && published.says("screen.question.relies-unread"));
});

// canon:8hjqyh — Two projects' different conclusions are plurality; ones that cannot both hold carry a tension mark
test("what two projects concluded that can't both hold carries the mark where the two stand together", () => {
  const concluded = { claim: "It is.", by: "dev", at: AT };
  const all = { items: [{ project: "PROJ-2", drawing: { stands: { version: "Two counts" }, concluded } }], next: null };
  const marks = yes([
    { marks: [{ candidate: "CTD-1", mark: "in_tension" }], more: false },
    { marks: [], more: false },
  ]);
  const readings = { ...read(), drawings: naming(all, [WAITING]) };
  assert.ok(!drawn({ readings }).says("screen.question.how-differ"));
  assert.ok(
    drawn({ readings: { ...readings, conclusionMarks: naming(all, [marks]) } }).says("screen.question.how-differ"),
  );
  // canon:tnxf4b — The removal of cited material is never silent
  // It says so too where the document that went took the last mark there was.
  const removed = [{ went: "document", document: "INFO-1", on: "2026-12-27" }];
  const bare = yes([
    { marks: [], more: false, removed },
    { marks: [], more: false },
  ]);
  assert.ok(
    drawn({ readings: { ...readings, conclusionMarks: naming(all, [bare]) } }).says(
      "screen.subject.removed-with-document",
    ),
  );
});

// canon:5ph26k — A case has no strength of its own
test("what each case froze stands under that case, beside what it is worth today", () => {
  const letter = (at: string) => ({ state: "graded", letter: at, sourceWithheld: false });
  const strength = { capture: letter("C"), connection: letter("C"), testimony: { state: "unrated", letter: null } };
  const published = (title: string, edition: number) => ({
    in: { case: "CASE-1", edition },
    title,
    claim: "c",
    opening: { strength },
    standing: { newest: 2, withdrawn: false, stamps: [] },
    laterMissing: null,
    removed: null,
  });
  const told = { of: "published", page: { published: [published("One", 1), published("One", 2)], next: null } };
  const question = asked({ publishedIn: [{ case: "CASE-1", edition: 1 }] });
  // The passage, its document, the marks on it, and then what was published.
  const { keys } = drawn({
    readings: { ...read(), question: naming(question, [UNREAD, UNREAD, UNREAD, yes(told)]) },
  });
  assert.equal(keys.filter((key) => key === "screen.question.as-frozen").length, 2);
  assert.equal(keys.filter((key) => key === "screen.question.today").length, 2);
  assert.ok(keys.includes("screen.question.edition-newer"));
});

const CAUSE = {
  cause: "C-1",
  why: "source_moved",
  through: [],
  target: { kind: "content", document: "INFO-1", address: "a" },
  since: AT,
};
const moves = (over: object) => naming({ question: "INQ-1", causes: [], unread: [], closed: [], ...over });

// canon:rmtb4v — Silence is earned, and only a member re-points a reference
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
test("what moved is closed by a recorded look, and what could not be read is said to be so", () => {
  const moved = drawn({ readings: { ...read(), moved: moves({ causes: [CAUSE] }) } });
  assert.ok(moved.says(codeWord("reevaluation", "source_moved")) && moved.acts.includes("record_reevaluation"));
  const still = drawn({ readings: { ...read(), moved: moves({}) } });
  assert.ok(still.says("screen.question.moved-none") && !still.acts.includes("record_reevaluation"));
  const unread = drawn({ readings: { ...read(), moved: moves({ unread: [{ leg: "1", target: CAUSE.target }] }) } });
  assert.ok(unread.says("screen.question.moved-untold") && !unread.says("screen.question.moved-none"));
});

// canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
test("a project that concluded looks again for itself, also where what moved is withheld", () => {
  const conclusion = {
    did: "concluded",
    version: "Two counts",
    claim: "c",
    by: "dev",
    at: AT,
    falsifier: { stated: "Logs." },
    falsifierDrafted: null,
    comment: null,
  };
  const shown = (over: object, own: object | null) =>
    ofProject(
      {
        ...stance({ act: "a", state: own === null ? "open" : "concluded", conclusion: own }),
        lookAgain: { causes: [], unread: [], withheld: false, stamp: "s", ...over },
      },
      { moved: moves({}) },
    );
  const withheld = shown({ withheld: true }, conclusion);
  assert.ok(withheld.acts.includes("looked_again") && withheld.says("screen.question.moved-withheld"));
  assert.ok(!shown({}, conclusion).acts.includes("looked_again"));
  // One that hasn't concluded has nothing to stand by, and is shown what concluding would settle.
  const open = shown({ causes: [{ is: "question_set_aside", at: AT }] }, null);
  assert.ok(!open.acts.includes("looked_again") && open.says("screen.question.moved-settled"));
  assert.ok(open.says(codeWord("project-stances", "question_set_aside")) && !open.says("screen.question.moved-none"));
});

const step = (over: object = {}) => ({
  step: "STEP-1",
  work: { act: "w", words: "Ask the clerk." },
  place: { on: "questions", questions: ["INQ-1"] },
  takenIn: null,
  plannedBy: "dev",
  proposed: null,
  doer: null,
  state: "planned",
  waiting: false,
  day: null,
  outcomes: [{ question: "INQ-1", outcome: null, judged: null, foundSince: false }],
  foundLater: null,
  at: AT,
  ended: null,
  ...over,
});
const working = (over: object) => {
  const { acts, says } = drawn({ readings: { ...read(), steps: naming({ items: [step(over)], next: null }) } });
  return { does: (name: string) => acts.includes(name), says };
};

// canon:e4s6q4 — Each question a step serves records its own outcome, by someone working on the question, never by the system
test("a step is started, taken over, ended or set aside by where it stands, and judged once somebody began it", () => {
  const planned = working({});
  assert.ok(planned.does("start_step") && planned.does("set_step_aside"));
  assert.ok(!planned.does("end_step") && !planned.does("judge_step_outcome"));
  const others = working({ state: "under_way", doer: { by: "member", member: "dev" } });
  assert.ok(others.says("screen.question.step-take-over") && others.does("end_step"));
  assert.ok(!working({ state: "under_way", doer: { by: "member", member: "mai" } }).does("start_step"));
  const ended = working({ state: "ended", ended: AT, doer: { by: "member", member: "dev" } });
  assert.ok(ended.says("screen.question.step-not-judged") && ended.does("judge_step_outcome"));
  assert.ok(!ended.does("set_step_aside"));
});

// canon:ddebj4 — Before a step is created, an existing one doing the same work is looked for and referred to instead
test("where a step does the work already, it is offered in place of another", () => {
  const alike = yes({ steps: [{ step: step(), same: true }], more: false });
  const { acts, says } = drawn({
    readings: { ...read(), alike },
    memory: { alike: { key: "plan", work: "Ask the clerk." } },
  });
  assert.ok(acts.includes("refer_step") && says("screen.question.steps-apart"));
});

// canon:v1cqjq — A project owner may ask for a check by naming an expertise
test("only an owner of the project it was opened from asks for a check", () => {
  const checks = yes({ checks: [] });
  const asks = (position: string) =>
    ofProject(stance(), { checks, project: yes({ name: "P", position }) }).acts.includes("ask_for_check");
  assert.ok(asks("owner") && !asks("joined"));
});

// canon:6skcb0 — Each team's administrator chooses whether members are told that a court order can still require material to be shown
test("what a court can reach stands over each act on readings, hunches and steps that is marked as told", () => {
  const proposal = { question: "INQ-1", kind: "other", statement: "s", joins: null, about: [], how: "h", from: [] };
  const hunchOffered = { id: "P-2", machine: true, by: "agent", at: AT, falseAlarms: null, keptTo: null, proposal };
  const work = { propose: "step", work: "Ask.", why: "w", place: { on: "questions", questions: ["INQ-1"] } };
  const items = [{ weighed: { leg: "1" }, role: "supports", bearings: [] }];
  const over = {
    ...versions(SUGGESTED),
    hunches: naming({ items: [hunch()], next: null }),
    proposed: naming([hunchOffered]),
    weighed: naming({ hypotheses: [hunch()], items, next: null }),
    steps: naming({
      items: [step(), step({ step: "STEP-2", state: "under_way", doer: { by: "member", member: "dev" } })],
      next: null,
    }),
    stepsProposed: naming([{ id: "P-3", proposal: work, machine: true, by: "agent", at: AT }]),
    alike: yes({ steps: [{ step: step(), same: true }], more: false }),
  };
  const memory = { beside: ["HYP-1"], alike: { key: "plan", work: "Ask." } };
  for (const act of [
    "accept_suggested_version",
    "revise_hypothesis",
    "say_bearing",
    "take_up_hypothesis",
    "start_step",
    "end_step",
    "set_step_aside",
    "judge_step_outcome",
    "refer_step",
    "accept_step",
  ]) {
    const shown = drawn({ readings: { ...read(), ...over, court: toldAllBut(act) }, memory });
    assert.ok(shown.acts.includes(act) && shown.says("screen.setup.court-says"), act);
  }
  const stands = { ...versions(listed({ state: "accepted" })), court: toldAllBut("stand_on_version") };
  assert.ok(ofProject(stance({ act: "a" }), stands).says("screen.setup.court-says"));
});

// canon:tnxf4b — The removal of cited material is never silent
test("a cause to look again says what went of it, once where the team and the project both have it", () => {
  const cause = { ...CAUSE, removed: [{ went: "document", document: "INFO-9", on: "2026-12-20" }] };
  const told = (teams: readonly object[]) =>
    ofProject(
      {
        ...stance({}),
        lookAgain: { causes: [{ is: "finding", cause }], unread: [], withheld: false, stamp: "s" },
      },
      { moved: moves({ causes: teams }) },
    ).keys.filter((key) => key === "screen.subject.removed-with-document").length;
  assert.deepEqual([told([cause]), told([])], [1, 1]);
});
