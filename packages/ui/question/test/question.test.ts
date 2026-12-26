// What this screen says and offers, drawn from given readings. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import * as review from "@civicsmith/intake-review";
import * as text from "@civicsmith/intake-text";
import * as authority from "@civicsmith/kernel-authority";
import * as citing from "@civicsmith/slice-citing";
import * as content from "@civicsmith/slice-content";
import * as contradiction from "@civicsmith/slice-contradiction";
import * as importing from "@civicsmith/slice-import";
import * as stances from "@civicsmith/slice-project-stances";
import * as publicRead from "@civicsmith/slice-public-read";
import * as questionReading from "@civicsmith/slice-question-reading";
import * as analysis from "@civicsmith/substrate-analysis";
import * as entities from "@civicsmith/substrate-entities";
import * as binding from "@civicsmith/substrate-norm-binding";
import * as obligations from "@civicsmith/substrate-obligations";
import { actsIn, keysIn, misnamed, type Reading, type ScreenView } from "@civicsmith/ui-shell";
import { OPS } from "../src/ops.ts";
import { question } from "../src/question.ts";
import type { Memory, Reads } from "../src/seen.ts";

const AT = "2026-10-04T16:12:00.000Z";
const yes = (value: unknown): Reading<never> => ({ is: "read", value: value as never });
const UNREAD: Reading<never> = { is: "refused", refusal: { code: "failed" }, op: null };
const WAITING: Reading<never> = { is: "waiting" };

type Given = {
  readonly memory?: Partial<Memory>;
  readonly readings?: Readonly<Record<string, Reading<never>>>;
  readonly within?: string | null;
};
/** The screen as it stands with what is given, by the words it says and the acts it offers. */
function drawn({ memory, readings = {}, within = null }: Given) {
  const view = question.draw({
    address: { subject: "INQ-1", within, secret: null },
    beside: null,
    me: null,
    // What a test doesn't give is still being asked for.
    readings: new Proxy(readings, { get: (given, name: string) => given[name] ?? WAITING }),
    memory: { ...question.memory, ...memory },
    remember: () => {},
    offers: () => true,
    go: () => {},
    now: () => Date.parse(AT),
  } as unknown as ScreenView<Reads, Memory>);
  const keys = keysIn(view) as readonly string[];
  return { keys, acts: actsIn(view), says: (key: string) => keys.includes(key) };
}

const leg = (key: string, over: object = {}) => ({
  leg: key,
  target: { kind: "content", document: `INFO-${key}`, address: "a" },
  role: "supports",
  ground: null,
  hunch: false,
  stated: { capture: null, connection: null },
  note: null,
  drafted: null,
  by: { by: "member", member: "dev" },
  at: AT,
  capture: { state: "earned", letter: "B", bounds: [{ kind: "text_derivation", letter: "B" }] },
  connection: { state: "earned", letter: "C", bounds: [{ kind: "edge", letter: "C" }] },
  testimony: false,
  through: [],
  inherits: null,
  cited: null,
  applied: [],
  conditions: [],
  readInPart: false,
  wordsWider: false,
  ...over,
});
const asked = (over: object = {}, legs: readonly object[] = [leg("1")]) => ({
  question: "INQ-1",
  words: "Is it so?",
  state: "open",
  origin: { from: "member" },
  askedBy: "dev",
  at: AT,
  limited: false,
  about: [],
  claim: null,
  published: false,
  askedIn: null,
  drafted: null,
  basis: { legs, grounds: [], withheld: false },
  structure: null,
  conclusion: null,
  aside: null,
  dividedInto: [],
  ...over,
});
const counted = (key: string, letter: string, over: object = {}) => ({
  leg: key,
  role: "supports",
  ground: null,
  state: "counted",
  letter,
  loweredBy: [],
  beneath: [],
  sourceWithheld: false,
  ...over,
});
const axis = (state: string, letter: string | null, setBy: string | null, legs: readonly object[]) => ({
  state,
  letter,
  setBy,
  undeterminedAt: [],
  needed: null,
  grounds: [],
  legs,
  sourceWithheld: false,
});
const NONE = axis("unrated", null, null, []);
const worth = (over: object = {}, axes: object = {}) => ({
  question: "INQ-1",
  version: null,
  axes: {
    capture: axis("graded", "B", "1", [counted("1", "B")]),
    connection: axis("graded", "C", "1", [counted("1", "C")]),
    testimony: NONE,
    ...axes,
  },
  hunches: 0,
  ungraded: [],
  origins: { state: "not_asked", shared: [] },
  structure: "stated",
  conditions: [],
  exploration: false,
  withheld: false,
  ...over,
});
const naming = (given: unknown, each: readonly Reading<never>[] = []) => yes({ given, each });
const read = (over: object = {}, legs?: readonly object[], strength: object = worth()) => ({
  question: naming(asked(over, legs)),
  strength: yes(strength),
  history: yes({ items: [], next: null }),
});

const VERSION = "The audit alone";
const stance = (over: object = {}, against: object = { stands: "short", on: ["connection"] }) => {
  const letter = (at: string) => ({ state: "graded", letter: at, sourceWithheld: false });
  return {
    stance: { state: "open", stands: null, conclusion: null, aside: null, ...over },
    reading: {
      version: null,
      strength: { capture: letter("B"), connection: letter("C"), testimony: { state: "unrated", letter: null } },
      against,
    },
  };
};
const ofProject = (given: object, over: Readonly<Record<string, Reading<never>>> = {}) =>
  drawn({
    within: "PROJ-1",
    readings: {
      ...read(),
      stance: naming(given),
      bar: yes({ bar: { bar: { capture: "B", connection: "B" } } }),
      ...over,
    },
  });

// canon:rzqj80 — Every use of another package names an item of its contract
test("each op is asked for by its own name", () => {
  const ops = {
    ...review,
    ...text,
    ...authority,
    ...content,
    ...contradiction,
    ...importing,
    ...stances,
    ...publicRead,
    ...analysis,
    ...entities,
    ...binding,
    ...obligations,
    ...questionReading,
    ...citing,
  };
  assert.deepEqual(misnamed(OPS, ops as unknown as Parameters<typeof misnamed>[1]), []);
});

// canon:7t05mf — Every leg is needed by default; independent sufficiency is claimed set by set
test("no grade is shown until a member has said how what supports the answer belongs together", () => {
  const { says } = drawn({ readings: read({}, undefined, worth({ structure: "not_stated" })) });
  assert.ok(says("screen.question.structure-first"));
  assert.ok(!says("screen.question.two-grades") && !says("screen.question.sets-capture"));
  assert.ok(!says("screen.question.rests-on") && !says("screen.question.what-if"));
});

// canon:yw3pf5 — A question's strength reads as its two grades side by side and one plain phrase against the project's bar
test("a project's question is held against its bar, and the weakest thing says how it is raised", () => {
  const { says } = ofProject(stance());
  assert.ok(says("screen.question.short-on-connection") && says("screen.question.bar-is"));
  assert.ok(says("screen.question.held-connection") && says("screen.question.raise-edge"));
  assert.ok(ofProject(stance({}, { stands: "no_bar" })).says(codeWord("basis", "no_bar")));
  const team = drawn({ readings: read() });
  assert.ok(team.says("screen.question.bar-of-project") && !team.says("screen.question.bar-is"));
});

// canon:5ptd22 — An axis with no load-bearing leg is unrated, and the answer says which legs are why
// canon:bxd3z6 — Every ungraded leg is named
test("an unrated axis names what carries nothing there, and an ungraded leg says that it carries nothing", () => {
  const inert = { ...counted("1", ""), state: "inert", why: "no_grade" };
  const { says } = drawn({
    readings: read(
      {},
      undefined,
      worth(
        { ungraded: ["1"] },
        { capture: axis("unrated", null, null, [inert]), connection: axis("unrated", null, null, [inert]) },
      ),
    ),
  });
  assert.ok(says("mark.gap.unrated.name") && says("screen.question.unrated-connection"));
  assert.ok(says(codeWord("basis", "no_grade")) && says("screen.question.carries-nothing"));
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("an axis that can't be told is undetermined, with why", () => {
  const untold = { ...counted("1", ""), state: "undetermined", why: "unread" };
  const { says } = drawn({
    readings: read({}, undefined, worth({}, { capture: axis("undetermined", null, null, [untold]) })),
  });
  assert.ok(says("mark.gap.undetermined.name") && says(codeWord("basis", "unread")));
});

// canon:sbcvxz — The system says whether the grounds of a basis share an origin upstream
test("a reason that is enough beside another doesn't take the answer with it, and a shared origin is said", () => {
  const ground = (label: string) => ({ label, assertedBy: "dev", at: AT, statement: null, drafted: null });
  const legs = [leg("1", { ground: "a" }), leg("2", { ground: "b" })];
  const { says } = drawn({
    readings: read(
      { basis: { legs, grounds: [ground("a"), ground("b")], withheld: false } },
      legs,
      worth({ origins: { state: "shared", shared: [{ first: "a", second: "b", through: ["issuer"] }] } }),
    ),
  });
  assert.ok(says("screen.question.answer-holds") && !says("screen.question.answer-falls"));
  assert.ok(says("screen.question.shared-origin") && says(codeWord("basis.origin-kind", "issuer")));
  assert.ok(drawn({ readings: read() }).says("screen.question.answer-falls"));
});

// canon:nkb9cw — A "what if" over a basis is exploration, never a record value
test("what would be left is labeled as exploration", () => {
  const given = { ...read(), whatIf: yes(worth({ exploration: true })) };
  assert.ok(!drawn({ readings: given }).says("screen.question.exploration"));
  const tried = drawn({ memory: { without: { version: null, legs: ["1"] } }, readings: given });
  assert.ok(tried.says("screen.question.exploration") && tried.says("screen.question.would-be-left"));
});

// canon:vcecev — Question
test("a passage says what is owed on it: a wider place, a part unread, and the limit on a register's row", () => {
  const legs = [leg("1", { wordsWider: true, readInPart: true })];
  const piece = {
    place: { kind: "pdf-page", ref: "p", page: 1 },
    text: { words: "within seven days", stretches: [], whole: true },
    hidden: false,
    machineRead: false,
    typed: false,
    wordsWider: false,
    readInPart: false,
    releases: [],
    useLimit: { limit: null, law: "Gov. Code", words: "No sale of lists." },
    heldFrom: null,
  };
  const given = read({}, legs);
  const { says } = drawn({
    readings: { ...given, question: naming(asked({}, legs), [yes({ of: "content", content: piece })]) },
  });
  assert.ok(says("screen.document.words-wider") && says(codeWord("content", "read_in_part")));
  assert.ok(says("screen.document.use-limit"));
});

// canon:pqp298 — A tension mark opens a short clarifier
test("two that conflict carry the mark with its clarifier, and one that couldn't be asked is said", () => {
  const each = (marks: Reading<never>) => [WAITING, WAITING, marks];
  const marks = yes({ of: "marks", marks: [{ marks: [{ candidate: "CTD-1", mark: "in_tension" }], more: false }] });
  const given = read();
  const shown = (one: Reading<never>) => drawn({ readings: { ...given, question: naming(asked(), each(one)) } });
  assert.ok(shown(marks).says("screen.question.how-differ") && shown(marks).says("screen.question.see-both"));
  assert.ok(shown(UNREAD).says("screen.question.marks-unread"));
});

// canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
test("what one project made of the question is shown there alone", () => {
  const aside = { by: "mai", at: AT, why: { act: "x", drafted: null, words: "Waiting.", gone: null } };
  const here = ofProject(stance({ state: "deferred", aside }));
  assert.ok(here.says("screen.question.deferred-here") && here.says("screen.question.here-alone"));
  const conclusion = {
    by: "dev",
    at: AT,
    version: VERSION,
    claim: "It is.",
    falsifier: { stated: null, gone: "expunged" },
    falsifierDrafted: null,
    comment: null,
  };
  const theirs = ofProject(stance({ state: "concluded", conclusion }));
  // Words that are gone are never taken for a conclusion that nothing would overturn.
  assert.ok(theirs.says("screen.question.concluded-by") && theirs.says(codeWord("project-stances", "expunged")));
  assert.ok(!theirs.says("screen.question.nothing-overturns"));
  // Where its stance can't be read, the question is shown as the team has it, and that is said.
  const unread = ofProject(stance(), { stance: UNREAD });
  assert.ok(unread.says("screen.question.as-the-team") && unread.says("screen.question.supports"));
});

// canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
test("the reading a project stands on is the one shown there, until the member chooses another", () => {
  const stands = { version: VERSION, by: "dev", at: AT };
  const account = {
    name: VERSION,
    description: "Only the audit.",
    claim: null,
    by: { by: "machine" },
    at: AT,
    state: "accepted",
    regrouped: null,
    legLeftBehind: true,
    basis: { legs: [], grounds: [], withheld: false },
  };
  const each = [
    yes({ of: "version", version: { given: account, each: [] } }),
    yes({ of: "strength", strength: worth() }),
  ];
  const given = { stance: naming(stance({ stands }), each) };
  const shown = ofProject(stance({ stands }), given);
  assert.ok(shown.says("screen.question.stands-on-this") && shown.says("screen.question.supports-none"));
  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  assert.ok(shown.says("mark.origin.machine.name") && shown.says("screen.question.leg-left-behind"));
  const now = drawn({
    within: "PROJ-1",
    memory: { reading: { version: null } },
    readings: { ...read(), ...given },
  });
  assert.ok(!now.says("screen.question.stands-on-this") && !now.says("screen.question.supports-none"));
});

// canon:hn6nna — A machine-surfaced question nobody acts on is deferred with its reason, and never vanishes
test("a question raised by the machine and left by everybody says so, and never as a member's reason", () => {
  const raised = { from: "machine", run: null, instances: ["INFO-9"], more: false, why: "alike", takenUp: null };
  const { says } = drawn({
    readings: read({
      state: "deferred",
      askedBy: null,
      origin: raised,
      aside: { by: null, at: AT, reason: null },
    }),
  });
  assert.ok(says("mark.origin.machine.name") && says("screen.question.not-taken-up"));
  assert.ok(says(codeWord("inquiry", "no_member_acted")) && !says("screen.question.reason"));
});

// canon:vcecev — Question
test("who reopened or divided a question is told, with why", () => {
  const act = (did: string) =>
    yes({
      items: [
        {
          did,
          by: "ana",
          at: AT,
          reason: "New logs.",
          removed: false,
          leg: null,
          target: null,
          version: null,
          words: null,
          document: null,
        },
      ],
      next: null,
    });
  const reopened = drawn({ readings: { ...read(), history: act("reopened") } });
  assert.ok(reopened.says("screen.question.reopened") && reopened.says("screen.question.reason"));
  const divided = drawn({
    readings: { ...read({ state: "divided", dividedInto: ["INQ-2", "INQ-3"] }), history: act("divided") },
  });
  assert.ok(divided.says("screen.question.divided") && !divided.says("screen.question.step-source"));
});
