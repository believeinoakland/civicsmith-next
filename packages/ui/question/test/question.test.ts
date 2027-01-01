// What this screen says and offers, drawn from given readings. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import * as review from "@civicsmith/intake-review";
import * as text from "@civicsmith/intake-text";
import * as withholding from "@civicsmith/intake-withholding";
import * as authority from "@civicsmith/kernel-authority";
import * as instance from "@civicsmith/kernel-instance";
import * as assistant from "@civicsmith/slice-assistant";
import * as citing from "@civicsmith/slice-citing";
import * as content from "@civicsmith/slice-content";
import * as contradiction from "@civicsmith/slice-contradiction";
import * as finding from "@civicsmith/slice-find";
import * as importing from "@civicsmith/slice-import";
import * as inquiry from "@civicsmith/slice-inquiry";
import * as stances from "@civicsmith/slice-project-stances";
import * as publicRead from "@civicsmith/slice-public-read";
import * as questionReading from "@civicsmith/slice-question-reading";
import * as reevaluation from "@civicsmith/slice-reevaluation";
import * as steps from "@civicsmith/slice-steps";
import * as understanding from "@civicsmith/slice-understanding";
import * as analysis from "@civicsmith/substrate-analysis";
import * as entities from "@civicsmith/substrate-entities";
import * as binding from "@civicsmith/substrate-norm-binding";
import * as obligations from "@civicsmith/substrate-obligations";
import * as ties from "@civicsmith/substrate-ties";
import * as feed from "@civicsmith/ui-feed";
import { misnamed, type Reading } from "@civicsmith/ui-shell";
import { OPS } from "../src/ops.ts";
import {
  AT,
  asked,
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

// canon:rzqj80 — Every use of another package names an item of its contract
test("each op is asked for by its own name", () => {
  const ops = {
    ...review,
    ...text,
    ...withholding,
    ...authority,
    ...instance,
    ...finding,
    ...inquiry,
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
    ...assistant,
    ...citing,
    ...reevaluation,
    ...steps,
    ...understanding,
    ...ties,
    ...feed,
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

// canon:8ghvb1 — Undetermined is a first-class answer
// canon:cbck84 — Four neighbors of Undetermined, each visibly different: Withheld, Unrated, Nobody looked, Refused
test("a thing cited of which its grade can't be told is undetermined, and never unrated", () => {
  const untold = axis("undetermined", null, null, [{ ...counted("1", ""), state: "undetermined", why: "unread" }]);
  const { says } = drawn({ readings: read({}, undefined, worth({}, { capture: untold, connection: untold })) });
  assert.ok(says("mark.gap.undetermined.name") && !says("mark.gap.unrated.name"));
});

// canon:4kcqa8 — A mark's explanation opens beside it on hover, focus or tap, never over what it explains
test("where a project reads another grade than the team, what sets each is given as its own", () => {
  const own = stance();
  const letter = (at: string) => ({ state: "graded", letter: at, sourceWithheld: false });
  const strength = { ...own.reading.strength, capture: letter("A"), connection: letter("C") };
  const axes = { ...own.axes, capture: axis("graded", "A", "1", [counted("1", "A")]) };
  const { says, keys } = ofProject({ ...own, axes, reading: { ...own.reading, strength } });
  assert.ok(says("screen.question.sets-capture") && says("screen.question.sets-connection"));
  const otherwise = keys.indexOf("screen.question.project-reads-otherwise");
  assert.ok(keys.indexOf("screen.question.held-capture") < otherwise);
  assert.ok(keys.lastIndexOf("screen.question.held-capture") > otherwise);
  // What it leaves out counts for nothing on its page, though it counts for the team.
  const none = axis("unrated", null, null, [{ ...counted("1", ""), state: "inert", why: "set_aside" }]);
  const left = ofProject({ ...own, axes: { ...axes, capture: none, connection: none } });
  assert.ok(left.says("screen.question.carries-nothing") && !ofProject(own).says("screen.question.carries-nothing"));
  assert.ok(!ofProject(own).says("screen.question.project-reads-otherwise"));
  // It may read another version beneath than the team does, and what went of that is said too.
  const removed = [{ went: "document", document: "INFO-9", on: "2026-12-20" }];
  assert.ok(ofProject({ ...own, reading: { ...own.reading, removed } }).says("screen.subject.removed-with-document"));
  assert.ok(!ofProject(own).says("screen.subject.removed-with-document"));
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

// canon:tnxf4b — The removal of cited material is never silent
test("a strength says what went of all it was read through, and a thing cited what went of itself", () => {
  const removed = [{ went: "passage", document: "INFO-9", on: "2026-12-20" }];
  const told = (given: object) =>
    drawn({ readings: { ...read(), ...given } }).keys.filter((key) => key === "screen.subject.removed-from-letter")
      .length;
  const cited = naming(asked({}, [leg("1", { removed })]));
  assert.deepEqual([told({}), told({ strength: yes(worth({ removed })) }), told({ question: cited })], [0, 1, 1]);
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

// canon:tnxf4b — The removal of cited material is never silent
test("what one document took from a rule and from its marks is said once, and still where the marks are unread", () => {
  const removed = [{ went: "document", document: "INFO-9", on: "2026-12-27" }];
  const legs = [leg("1", { target: { kind: "standard", norm: "NRM-1", portion: "4.2" } })];
  const rule = yes({ of: "rule", rule: { norm: { citation: "§ 12", removed } }, words: [] });
  const marks = yes({ of: "marks", marks: [{ marks: [], more: false, removed }] });
  const said = (one: Reading<never>) =>
    drawn({
      readings: { ...read({}, legs), question: naming(asked({}, legs), [rule, one]) },
    }).keys.filter((key) => key === "screen.subject.removed-with-document").length;
  assert.deepEqual([said(marks), said(UNREAD)], [1, 1]);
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
    accuses: [],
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
  const raised = {
    from: "machine",
    run: null,
    askedBy: null,
    instances: ["INFO-9"],
    more: false,
    why: "alike",
    takenUp: null,
  };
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
          ground: null,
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
