// What Case says and offers of one draft, and of a project's drafts, drawn from given readings. They need no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import { theCase } from "../src/case.ts";
import * as given from "./a-draft.ts";
import { AT, drawn, MEMBER, yes } from "./drawn.ts";

const { at, beside, checked, copy, draft, evidence, fault, leg, page, part, question, refused, sentence, standing } =
  given;
const count = (all: readonly string[], one: string): number => all.filter((each) => each === one).length;

// canon:k1dpv8 — Every load-bearing finding of a case meets the project's bar
// canon:5ph26k — A case has no strength of its own
test("a finding the case rests on says on which axis it falls short, and a supporting one never says that it meets the bar", () => {
  const missing = {
    judged: "whole",
    more: false,
    missing: [fault("finding_below_bar", { finding: "one", axis: "connection" })],
  };
  for (const drawnAs of [
    at({ copy: copy({ copy: { missing } }) }),
    at({ standing: standing("owner"), check: beside(checked()) }),
  ]) {
    assert.equal(count(drawnAs.keys, "screen.project.short-on"), 1);
    assert.equal(count(drawnAs.keys, "screen.case.not-held-to-bar"), 1);
    assert.ok(!drawnAs.says("screen.case.meets-bar") && drawnAs.says("screen.case.no-strength"));
  }
});

// canon:8ghvb1 — Undetermined is a first-class answer
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("what isn't drawn, or couldn't be checked, is never told as nothing", () => {
  const untold = { judged: "undetermined", missing: [], more: false };
  const { says } = at({
    copy: copy({ copy: { evidence: null, missing: untold, drawn: { drawn: false, why: "no_longer_shown" } } }),
  });
  assert.ok(says(codeWord("review-copies", "no_longer_shown")) && says("screen.case.part-not-drawn"));
  assert.ok(says("screen.case.strength-not-drawn") && says("screen.case.needs-untold"));
  for (const none of ["tensions-none", "timeline-none", "needs-nothing", "meets-bar"]) {
    assert.ok(!says(`screen.case.${none}`), none);
  }
  assert.ok(at({ copy: refused("draft_unknown") }).says("screen.case.strength-unread"));
});

// canon:jwzyms — The document states the acknowledgments of the statement, or that only its author acknowledged it
test("that nobody but its author acknowledged what is left out is said, and its author isn't asked to", () => {
  const left_out = part({ sentences: [sentence("Whether the rents are fair.", [], "own_reason")], exclusions: [] });
  const by = (writer: string, read: readonly object[] = []) =>
    at({ draft: yes(draft({ left_out: { ...left_out, by: writer } })), copy: copy({ readings: { writer, read } }) });
  const others = by("dev");
  assert.ok(others.says("screen.case.readers-none") && others.acts.includes("acknowledge_statement"));
  assert.ok(!by(MEMBER.member).acts.includes("acknowledge_statement"));
  const done = by("dev", [{ by: { member: MEMBER.member }, words: "I read it.", removed: null, at: AT }]);
  assert.ok(!done.says("screen.case.readers-none") && !done.acts.includes("acknowledge_statement"));
});

// canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
// canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
test("an owner acknowledges each contradiction, one whose other side they can't see among them, and nobody else can", () => {
  const want = { want: "conflict_acknowledged", finding: "INQ-1", stated: "in_tension", shown: "x", told: "owners" };
  const side = (words: string) => ({ words, document: null, readInPart: false });
  const owner = at({
    standing: standing("owner"),
    check: beside(
      checked({
        wants: [
          { ...want, conflict: "CTD-1", unseen: false },
          { ...want, conflict: "CTD-2", unseen: true },
        ],
      }),
      [{ candidate: "CTD-1", a: side("No vote."), b: side("A vote in May.") }],
    ),
  });
  assert.equal(count(owner.acts, "acknowledge_for_case"), 2);
  assert.equal(count(owner.keys, "screen.published.side-other"), 1);
  assert.equal(count(owner.keys, "screen.case.side-unseen"), 1);
  const told = { findings: ["one"], standing: "in_tension", acknowledged: null, publisherSays: null };
  const contradictions = [{ ...told, sides: [{ says: "No vote." }, { notCarried: true }] }];
  const joined = at({ copy: copy({ copy: { evidence: { facts: evidence({ contradictions }), undrawn: [] } } }) });
  assert.ok(joined.says("screen.case.not-acknowledged") && !joined.acts.includes("acknowledge_for_case"));
});

// canon:wjr8wm — Every reference is pinned to the capture it was made against
test("each citation says that it is pinned, that it names a copy alone, or that its version can't be told", () => {
  const targets = ["a1", "a2", "a3"].map((address) => ({ kind: "content", document: "INFO-1", address }));
  const legs = targets.map((target, place) => leg({ leg: `L${place}`, target }));
  const passages = [{ quoted: "none put to a vote" }];
  const versions = [
    { version: { capture: "x" }, passages },
    { version: { capture: "x" }, passages: [] },
    { version: "undetermined", passages: [] },
  ];
  const stated = versions.map((one, place) => ({ ...one, target: targets[place], role: "supports" }));
  const facts = evidence({ chain: [{ key: "one", inquiry: "INQ-1", legs: stated }] });
  const { keys, acts } = at({
    draft: yes(draft({ findings: part([{ key: "k1", question: "INQ-1", role: "relied_on" }]) })),
    questions: beside({}, [{ given: question("INQ-1", legs), each: [] }]),
    copy: copy({ copy: { evidence: { facts, undrawn: [] } } }),
  });
  for (const one of ["pinned", "pinned-copy", "version-undetermined"])
    assert.equal(count(keys, `screen.case.${one}`), 1, one);
  assert.equal(count(acts, "withdraw_leg"), 3);
});

// canon:1xppq4 — Case
test("a machine's draft is labeled and offered for the account alone, and an owner alone writes the acknowledgment of bias", () => {
  const proposal = {
    project: given.PROJECT,
    draft: given.DRAFT,
    is: "account",
    framing: "in_time",
    sentences: [sentence("A.")],
  };
  const suggested = yes([{ id: "PR-1", request: null, machine: true, by: "agent", at: AT, proposal }]);
  const { acts, says } = at({ suggested });
  assert.equal(count(acts, "take_up_drafting"), 1);
  assert.ok(says("screen.case.bias-owner") && !says("screen.case.bias-help"));
  assert.ok(at({ standing: standing("owner"), check: beside(checked()) }).says("screen.case.bias-help"));
  const waits = drawn(theCase, { subject: given.PROJECT, within: given.DRAFT });
  assert.deepEqual(waits.acts, []);
});

// canon:343836 — A write over a stale base is never silently applied
test("what somebody else changed since the member began to write is said, before anything is written over it", () => {
  const scope = part([sentence("The lease.", [], "own_reason")], { stamp: "s2" });
  const writing = (over: string) => at({ draft: yes(draft({ scope })) }, { writing: { part: "scope", over, at: 0 } });
  assert.ok(writing("s1").says("screen.case.moved") && !writing("s2").says("screen.case.moved"));
});

test("nothing is written in a draft that was published or set aside, nor by whoever takes no part", () => {
  const fixed = at({ draft: yes(draft({}, { stands: { as: "published", case: "CASE-1", edition: 1 } })) });
  assert.ok(fixed.says("screen.case.fixed"));
  assert.deepEqual(fixed.acts, []);
  assert.deepEqual(at({ draft: yes(draft({}, { aside: true })) }).acts, ["take_up_case_draft"]);
  assert.deepEqual(at({ standing: standing("none") }, {}, { ...MEMBER, administrator: true }).acts, []);
});

// canon:w2wh7f — Anyone with edit permission writes a draft; only the project's owner issues or revokes a grant
test("a draft that somebody outside can read is set aside by an owner alone, and says first that their links end", () => {
  const read = { draft: yes(draft({}, { readers: 2 })) };
  const joined = at(read);
  assert.ok(joined.says("screen.case.links-owner") && !joined.acts.includes("set_case_draft_aside"));
  const owner = at({ ...read, standing: standing("owner"), check: beside(checked()) });
  assert.ok(owner.says("screen.case.links-end") && owner.acts.includes("set_case_draft_aside"));
});

test("a draft opened by its own id is found among the member's projects, and one not found is told by how far was looked", () => {
  const own = [{ project: given.PROJECT, position: "joined" }];
  const found = (whose: Parameters<typeof beside>, next: string | null = null) =>
    drawn(theCase, {
      subject: given.DRAFT,
      readings: { whose: beside(whose[0], [{ ...(whose[1]?.[0] as object), next }]) },
    });
  assert.ok(found([own, [page([draft()])]]).says("screen.case.written-by"));
  assert.ok(found([own, [page([])]]).says("screen.case.not-found"));
  assert.ok(found([own, [page([])]], "p2").says("screen.case.not-found-so-far"));
});

/** Case for an owner, of whom something is wanted. */
const wanting = (...wants: readonly object[]) =>
  at({ standing: standing("owner"), check: beside(checked({ ready: false, wants })) });

// canon:0pr841 — Publish a document whose co-attestation failed, by an acknowledgment
test("a document nothing confirms is asked for again before an owner can rely on it all the same", () => {
  const want = { want: "self_attested_acknowledged", document: "INFO-1", lacking: ["timestamp"], shown: "x" };
  const before = wanting({ ...want, askedAgain: null });
  assert.ok(before.says("screen.case.ready-first") && !before.acts.includes("acknowledge_for_case"));
  const after = wanting({ ...want, askedAgain: AT });
  assert.ok(after.acts.includes("acknowledge_for_case") && !after.says("screen.case.ready-first"));
});

// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address
test("what was found of where a person lives says that it stays covered, and what can't be covered by itself says so", () => {
  const want = { want: "home_details_check", document: "INFO-1" };
  const looking = { document: "INFO-1", from: want.want, marks: null, page: null, on: [], missing: null };
  const found = [
    { key: "a", what: "home_address", words: "1 A St", stands: [{ at: {}, places: [] }], inTheCase: { as: "covered" } },
  ];
  const home = yes({
    ...{ document: "INFO-1", shown: "x", found, marked: [], unread: [], readsStreets: false, notLookedThrough: null },
    ...{ checked: null, copy: null, cannot: null },
  });
  const open = at({ standing: standing("owner"), check: beside(checked({ wants: [want] })), home }, { looking });
  for (const one of ["home-say", "home-unchecked", "home-no-place", "home-no-streets"])
    assert.ok(open.says(`screen.case.${one}`), one);
  assert.ok(open.acts.includes("check_home_details"));
});

// canon:9xr2xx — Choose how I am named for my observation in a case
test("a member chooses how they are named for what is theirs alone, and nobody chooses for another", () => {
  const credit = (more: object) => ({
    ...{ for: { observation: "OBS-1" }, mine: false, chosen: null, last: null, asked: null },
    ...more,
  });
  const credits = (...items: readonly object[]) => at({ credits: yes({ credits: page(items), withheld: false }) });
  assert.ok(!credits(credit({}), credit({ for: "publishing" })).acts.includes("choose_credit"));
  assert.equal(count(credits(credit({ mine: true }), credit({ for: "publishing" })).acts, "choose_credit"), 1);
});

// canon:yw3b6b — A hidden project answers as an id that names nothing
test("whoever is asked how a case names them is told nothing of the project, and chooses until it is published", () => {
  const asked = (open: boolean) =>
    drawn(theCase, {
      subject: "k3f9",
      readings: {
        court: yes({ tell: false, told: [] }),
        named: beside({ for: { observation: "OBS-1" }, at: AT, chosen: null, open, sayKnows: false }),
      },
    });
  assert.ok(asked(true).says("screen.case.named-say") && asked(true).acts.includes("choose_credit"));
  assert.ok(asked(false).says("screen.case.named-closed") && !asked(false).acts.includes("choose_credit"));
});
