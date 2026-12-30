// What an owner is shown of a case that another owner prepared, by which they agree to it or say what they object to; and
// what of it whoever may not see all of the case, or is no owner, is never told.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import type { Reading } from "@civicsmith/ui-shell";
import { ceremony } from "../src/ceremony.ts";
import { beside, checked, copy, DRAFT, draft, PROJECT, page, refused, standing, strength } from "./a-draft.ts";
import { AT, drawn, MEMBER, yes } from "./drawn.ts";

const ME = MEMBER.member;
const NOTICES = [
  { notice: "names_in_a_row", names: ["Tom Davis"] },
  {
    notice: "marking_seems",
    seems: [{ at: "account[0].text", as: "opinion", says: "It is so.", why: ["reads_as_fact"] }],
  },
];
const WEIGHED = [{ finding: "INQ-1", key: "one", role: "relied_on", strength: strength("A", "B"), below: [] }];
type Stands = "agreed" | "objects" | "asked";
const owner = (name: string, stands: Stands, seesAll: boolean | null = true) => ({
  ...{ owner: name, stands, at: stands === "asked" ? null : AT, seesAll },
});
/** A case that Bea prepared, as an owner who sees all of it reads it. */
const prepared = (owners: readonly object[], more: object = {}) => ({
  ...{ preparation: "PREP-1", draft: DRAFT, as: { case: "CASE-1", edition: 1 }, by: "bea", at: AT, sha256: "a" },
  ...{ findings: [], beneath: [], unseen: false, opens: "closed", draftMoved: false, state: { is: "held" }, owners },
  ...{ text: "one\n{}\n", notices: NOTICES, documents: [], bar: null, weighed: WEIGHED, objections: [] },
  ...more,
});
type Prepared = ReturnType<typeof prepared>;
/** The same as it answers whoever may not see all that it rests on. */
const HIDDEN = {
  ...{ unseen: true, text: null, notices: null, documents: null, bar: null, weighed: null, objections: null },
};
const none = { question: "INQ-1", setAside: { suggested_version: 1, exploring: 0 }, open: [], more: false };
const NO_OTHERS = { items: [], more: false };
const suggested = (one: object) => {
  const parts = [yes({ given: { claims: [{ question: "INQ-1", version: "first" }], all: [one] }, each: [] })];
  return beside({ project: PROJECT, position: "owner" }, [{ given: page([]), each: [yes({ known: true, parts })] }]);
};
const at = (
  one: Prepared,
  { position = "owner", memory = {}, more = {} }: { position?: string; memory?: object; more?: object } = {},
) => {
  const readings: Readonly<Record<string, Reading<never>>> = {
    ...{ standing: standing(position), draft: yes(draft()), copy: copy(), drafts: yes(page([])) },
    ...{ court: yes({ tell: false, told: [] }), roster: yes([]), people: yes([]), signings: yes(page([])) },
    check: position === "owner" ? beside(checked({ replaces: "PREP-1", over: "o" })) : refused("not_an_owner"),
    against: suggested({ ...none, others: NO_OTHERS }),
    prepared: beside(page([one]), [one]),
    theirs: beside(page([one]), one.unseen ? [] : [{ given: one, each: [] }, { requests: [] }]),
    ...more,
  };
  const all = { kept: { is: "read", held: null }, ...memory };
  return drawn(ceremony, { subject: PROJECT, within: DRAFT, memory: all, readings });
};
const ASKED = [owner(ME, "asked"), owner("cal", "agreed")];
const SEES_PART = "screen.publish.owner-sees-part";

// canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
// canon:cg6zej — Publication ceremony
test("an owner who is asked reads the prepared case with its warnings, and agrees or says what they object to", () => {
  const { acts, says } = at(prepared(ASKED));
  assert.ok(acts.includes("agree_to_case") && acts.includes("withhold_agreement"));
  // Nothing that only whoever prepares or signs is asked.
  for (const one of ["prepare_case", "sign_case", "register_own_key", "acknowledge_for_case"])
    assert.ok(!acts.includes(one), one);
  for (const key of [
    "screen.publish.agree-top",
    codeWord("case-checks.notice", "names_in_a_row"),
    codeWord("case-judging.seems", "reads_as_fact"),
    "screen.publish.requests-none",
    "screen.publish.preview-say-agree",
    "screen.publish.agree-asked",
    "screen.publish.owner-agreed",
    "screen.publish.opens-closed",
  ])
    assert.ok(says(key), key);
  // The strengths are those of the prepared case, which has one finding, and not of the draft, which has two.
  assert.ok(!says("screen.case.not-held-to-bar") && !says("screen.publish.before"));

  const agreed = at(prepared([owner(ME, "agreed")]));
  assert.ok(!agreed.acts.includes("agree_to_case") && agreed.says("screen.publish.agree-take-back"));
  assert.ok(agreed.says("screen.publish.agreement-all") && !agreed.says("screen.publish.agree-top"));
  const objecting = at(
    prepared([owner(ME, "objects")], { objections: [{ by: ME, at: AT, words: "It is too much." }] }),
  );
  assert.ok(objecting.acts.includes("agree_to_case") && objecting.says("screen.publish.objection-anew"));
  // What can't be read of the case is never taken from the draft.
  const unread = at(prepared(ASKED), { more: { theirs: beside(page([]), []) } });
  assert.ok(!unread.says("screen.case.not-held-to-bar") && !unread.says("screen.publish.strength-untold"));
});

// canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
// canon:yw3b6b — A hidden project answers as an id that names nothing
test("an owner who may not see all of the case is told that alone and can object, and only one who sees all learns of it", () => {
  const { acts, says } = at(prepared([owner(ME, "asked", null), owner("cal", "asked", null)], HIDDEN));
  assert.ok(says("screen.publish.agree-unseen") && !acts.includes("agree_to_case"));
  assert.ok(acts.includes("withhold_agreement"));
  for (const key of [
    SEES_PART,
    "screen.publish.owner-sight-untold",
    "screen.publish.strength",
    "screen.publish.documents",
    "screen.publish.documents-count",
    "screen.case.tensions",
    "screen.publish.sources",
    "screen.publish.notices-agree",
    "screen.publish.marking",
    "screen.publish.requests",
  ])
    assert.ok(!says(key), key);

  const sees = at(prepared([owner(ME, "agreed"), owner("cal", "asked", false), owner("dev", "asked", null)]));
  assert.ok(sees.says(SEES_PART) && sees.says("screen.publish.owner-sight-untold"));
  const mine = at(prepared([owner("bea", "objects"), owner("cal", "asked", false)], { by: ME }));
  assert.ok(mine.says(SEES_PART) && mine.says("screen.publish.step-owners") && !mine.acts.includes("agree_to_case"));
  // Any other member is told where each owner stands, and no more.
  const untold = { notices: null, documents: null, bar: null, weighed: null, objections: null };
  const member = at(prepared([owner("cal", "objects", null)], untold), { position: "joined" });
  assert.ok(member.says("screen.publish.owner-objects") && !member.says("screen.publish.owner-sight-untold"));
  assert.ok(!member.acts.includes("agree_to_case") && !member.acts.includes("withhold_agreement"));
});

// canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
test("nobody agrees while something waits for their decision, or while it can't be told whether the case holds", () => {
  const other = { id: "PROP-1", claim: "It was put to a vote", at: AT, cut: false, aside: false, against: false };
  const waiting = { against: suggested({ ...none, others: { items: [other], more: false } }) };
  const first = at(prepared(ASKED), { more: waiting });
  assert.ok(first.says("screen.publish.agree-decide-first") && first.says("screen.publish.against-say-agree"));
  const untold = at(prepared(ASKED, { state: { is: "undetermined" } }));
  assert.ok(untold.says("screen.publish.agree-untold"));
  for (const one of [first, untold])
    assert.ok(!one.acts.includes("agree_to_case") && one.acts.includes("withhold_agreement"));

  // Taken back while the case is being published, it stops that.
  const signing = {
    ...{ preparation: "PREP-1", as: { case: "CASE-1", edition: 1 }, by: "bea", deliveredBy: "bea", key: "k" },
    ...{ signedAt: AT, stamp: "t", stands: { is: "publishing", until: AT } },
  };
  const underWay = at(prepared([owner(ME, "agreed")]), { more: { signings: yes(page([signing])) } });
  assert.ok(underWay.says("screen.publish.agree-stops") && underWay.says("screen.publish.agree-take-back"));
  assert.ok(!underWay.says("screen.publish.anew"));
  // Of a case that is void, how the owners stood is told as what it was, and nobody is asked.
  const gone = at(prepared([owner("cal", "agreed", null)], { state: { is: "void", why: ["ended"], findings: [] } }));
  assert.ok(gone.says("screen.publish.agreement-was") && !gone.acts.includes("withhold_agreement"));
});

// canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
test("an owner may prepare the case themself in place of another's, and is told that every owner is asked anew", () => {
  const people = yes([
    { member: ME, owner: true, joined: true },
    { member: "bea", owner: true, joined: true },
  ]);
  const { acts, says } = at(prepared([owner(ME, "agreed")]), { memory: { anew: true }, more: { people } });
  assert.ok(acts.includes("prepare_case") && !acts.includes("agree_to_case"));
  assert.ok(says("screen.publish.anew-back") && says("screen.publish.prepare-asks-anew"));
  // It is the draft that is shown now, with its two findings, and nothing of the other's case.
  assert.ok(says("screen.case.not-held-to-bar"));
  assert.ok(!says(codeWord("case-checks.notice", "names_in_a_row")));
});

// canon:cg6zej — Publication ceremony
// canon:m3nb22 — A count is a disclosure
test("an owner is told which suggestions set aside the case names, and which it says nothing of", () => {
  const aside = (told: string) => ({
    ...{ notice: "suggestion_aside", finding: "INQ-1", from: "suggested_version", suggestion: `PROP-${told}` },
    ...{ machine: true, claim: null, rests: ["INFO-1"], told },
  });
  const all = ["named", "unnamed", "limited", "cut"] as const;
  const { says } = at(prepared(ASKED, { notices: all.map(aside) }));
  for (const one of all) assert.ok(says(codeWord("case-checks.aside", one)), one);
  // They stand with what was suggested, and not again among the rest.
  assert.ok(!says("screen.publish.notices-agree"));
  const member = at(prepared(ASKED, { notices: all.map(aside) }), { position: "joined" });
  assert.ok(!member.says(codeWord("case-checks.aside", "named")));
});
