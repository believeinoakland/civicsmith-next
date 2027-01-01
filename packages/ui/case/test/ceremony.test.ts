// What the publication ceremony says and offers of one case, drawn from given readings. They need no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import type { Reading } from "@civicsmith/ui-shell";
import { ceremony } from "../src/ceremony.ts";
import { signaturesOf, textsOf } from "../src/ceremony-sign.ts";
import {
  beside,
  checked,
  copy,
  DRAFT,
  determined,
  draft,
  fault,
  PROJECT,
  page,
  RULES,
  refused,
  ruled,
  standing,
  TOLD,
} from "./a-draft.ts";
import { AT, drawn, MEMBER, yes } from "./drawn.ts";

const KEY = "AAAAkey";
const key = {
  key: KEY,
  kind: "personal",
  member: MEMBER.member,
  status: "approved",
  accepted: true,
  why: null,
  at: AT,
};
const as = { case: "CASE-1", edition: 1 };
const prepared = (state: object = { is: "held" }, more: object = {}) => ({
  ...{ preparation: "PREP-1", draft: DRAFT, as, by: MEMBER.member, at: AT, findings: [], beneath: [], unseen: false },
  ...{ opens: "closed", draftMoved: false, state, text: "one\n{}\n", notices: [], documents: [] },
  ...{ owners: [], bar: null, weighed: [], objections: [] },
  ...more,
});
const statements = {
  case: "the case",
  findings: [{ finding: "one", statement: "a finding" }],
  evidence: [{ material: "m", statement: "a document" }],
};
const toSign = {
  ready: true,
  signing: "s",
  statements,
  as,
  keys: [KEY],
  hourToldUntil: null,
  requests: [],
  awaits: [],
};
const holding = (one: object, ...more: readonly object[]) => beside(page([one]), [one, ...more]);
const signing = (stands: object, more: object = {}) =>
  yes(
    page([
      {
        ...{ preparation: "PREP-1", as, by: MEMBER.member, deliveredBy: MEMBER.member, key: KEY, signedAt: AT },
        ...{ stands, stamp: "t", ...more },
      },
    ]),
  );
const at = (readings: Readonly<Record<string, Reading<never>>> = {}, position = "owner", memory: object = {}) =>
  drawn(ceremony, {
    ...{ subject: PROJECT, within: DRAFT },
    memory: { kept: { is: "read", held: null }, ...memory },
    readings: {
      ...{ standing: standing(position), draft: yes(draft()), copy: copy(), drafts: yes(page([])) },
      ...{ court: yes({ tell: false, told: [] }), roster: yes([key]), people: yes([]) },
      check: position === "owner" ? beside(checked({ replaces: null, over: "o" })) : refused("not_an_owner"),
      ...{ prepared: beside(page([])), signings: yes(page([])) },
      ...readings,
    },
  });

// canon:cg6zej — Publication ceremony
test("where the check or the signing was overtaken the checks are run again, and what the docket settles leads there", () => {
  const unsure = fault("not_publishable", { why: "numbers_unsure", by: null });
  const next = draft({}, { stands: { as: "next_edition", case: "CASE-1", edition: 2 } });
  const refusal = { ready: false, faults: [unsure], wants: [], requests: [], awaits: [] };
  const { acts, says } = at({ draft: yes(next), prepared: holding(prepared(), refusal) });
  assert.ok(acts.includes("check_case") && says("screen.publish.sign-not-now"));
  assert.ok(says("screen.case.settle-on-docket"));
});

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("an observation is no document of the case", () => {
  const its = { coAttested: false, lacking: [], acknowledged: null, photo: null, accounts: [] };
  const documents = [
    { ...its, document: "INFO-1", grade: "B" },
    { ...its, document: "OBS-1", grade: null },
  ];
  const read = [{ document: "INFO-1", mediaType: "application/pdf", name: "a.pdf" }];
  const { keys, says } = at({ check: beside(checked({ documents, over: "o", replaces: null }), read) });
  assert.equal(keys.filter((one) => one === "screen.publish.unconfirmed").length, 1);
  assert.ok(says("screen.publish.photos-none"));
});

// canon:jbyp51 — The ceremony's Photos step: marking who and what to obscure
test("of a photo that was public the Photos step says why nothing is asked, and of any other it asks both things", () => {
  const its = { coAttested: true, lacking: [], acknowledged: null, accounts: [], grade: "B" };
  const opened = (stands: string, publicBy: object | null, marks: readonly object[] = []) =>
    at(
      {
        check: beside(
          checked({ documents: [{ ...its, document: "INFO-1", photo: stands }], over: "o", replaces: null }),
        ),
        photo: yes({
          ...{ document: "INFO-1", checked: publicBy === null ? "unchecked" : "public", publicBy, marks },
          copy: { is: publicBy === null ? "unmarked" : "waiting" },
          uncoverable: null,
        }),
      },
      "owner",
      { photo: "INFO-1" },
    );
  const open = opened("public", { by: "record" });
  assert.ok(open.says("screen.publish.photo-public") && open.says("screen.document.photo-public"));
  assert.ok(!open.acts.includes("mark_photo"));
  const old = { mark: "mark-1", mine: false, areas: [], lists: null, publicAt: null, withdrawn: null };
  const own = opened("unchecked", null, [old]);
  assert.ok(own.acts.includes("mark_photo") && own.says("screen.document.photo-lists"));
  assert.ok(own.says("screen.document.photo-before") && !own.says("screen.publish.photo-looked-at"));
});

// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
test("what only a reader can judge names what is to be read", () => {
  const notices = [{ notice: "judge_by_reading", what: { in: "claim", finding: "INQ-1" } }];
  const { keys } = at({ check: beside(checked({ notices, over: "o", replaces: null })) });
  const place = keys.indexOf(codeWord("case-checks", "claim"));
  assert.ok(place > 0 && keys[place - 1] === "screen.project.question-card");
});

// canon:tnxf4b — The removal of cited material is never silent
test("what rests on what is left is named, with the letter it was read in", () => {
  const removed = [{ went: "passage", document: "INFO-9", on: "2026-12-20" }];
  const notices = [{ notice: "rests_on_what_is_left", what: { finding: "INQ-1", leg: 0 }, removed }];
  const { says } = at({ check: beside(checked({ notices, over: "o", replaces: null })) });
  assert.ok(says("screen.published.leg-of") && says("screen.subject.removed-from-letter"));
});

// canon:a1ndqv — Pre-flight
// canon:h3n85m — A case cannot be published while a hunch it leans on is uncleared
test("a hunch nobody cleared is told before all else that refuses the case, and then the case can't be prepared", () => {
  const faults = [fault("home_details_unchecked"), fault("finding_below_bar"), fault("hunch_uncleared")];
  const { keys, acts } = at({ check: beside(checked({ ready: false, faults, over: "o", replaces: null })) });
  const places = ["hunch_uncleared", "finding_below_bar", "home_details_unchecked"].map((one) =>
    keys.indexOf(codeWord("review-copies", one as "hunch_uncleared")),
  );
  assert.ok(!places.includes(-1));
  assert.deepEqual(
    places,
    places.toSorted((a, b) => a - b),
  );
  assert.ok(!acts.includes("prepare_case") && !acts.includes("sign_case"));
});

// canon:cg6zej — Publication ceremony
test("a missing key is told before the first step, with making one here, and one kept elsewhere is told as that", () => {
  const none = at({ roster: yes([]) });
  assert.ok(none.says("screen.publish.key-none") && none.acts.length > 0);
  assert.ok(at({ roster: yes([]) }, "owner", { kind: "personal" }).acts.includes("register_own_key"));
  const elsewhere = at();
  assert.ok(elsewhere.says("screen.publish.key-elsewhere") && !elsewhere.says("screen.publish.key-none"));
  assert.ok(!at({ roster: refused("not_a_session") }).says("screen.publish.key-none"));
});

// canon:ben2x2 — A case is committed only under an owner's signature
test("a member who is no owner is offered to ask one, and nothing that prepares or signs", () => {
  const { acts, says } = at({ prepared: holding(prepared()), signAsked: yes({ draft: DRAFT, asked: null }) }, "joined");
  assert.ok(says("screen.publish.owners-say") && acts.includes("ask_to_sign"));
  for (const one of ["prepare_case", "sign_case", "end_hold", "register_own_key"]) assert.ok(!acts.includes(one), one);
});

// canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
test("a case nothing stands against is prepared by its owner's word on their ties, and is signed only once it is held", () => {
  const { acts, says } = at();
  assert.ok(says("screen.publish.ties-none-undeclared") && acts.includes("prepare_case"));
  assert.ok(says("screen.publish.sign-first") && !acts.includes("sign_case"));
});

// canon:28se92 — Publishing is one signing: one confirmation signs the edition, its findings and their evidence
test("a held case shows each text the key signs and the last warning before it is signed", () => {
  const { acts, keys } = at({ prepared: holding(prepared(), toSign) });
  assert.equal(acts.filter((one) => one === "sign_case").length, 1);
  assert.ok(keys.includes("screen.publish.texts") && keys.includes("screen.publish.text-evidence"));
  assert.ok(keys.includes("screen.add-ons.warning"));
  const ready = toSign as unknown as Parameters<typeof textsOf>[0];
  assert.deepEqual(signaturesOf(ready, textsOf(ready)), {
    case: "the case",
    findings: [{ finding: "one", signature: "a finding" }],
    evidence: [{ material: "m", signature: "a document" }],
  });
});

// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:8ghvb1 — Undetermined is a first-class answer
test("a prepared case that holds no more, that can't be told or that is another owner's isn't offered for signing", () => {
  const gone = at({ prepared: holding(prepared({ is: "void", why: ["bar_changed"], findings: [] })) });
  assert.ok(gone.says("screen.publish.void-say") && !gone.acts.includes("end_hold"));
  const untold = at({ prepared: holding(prepared({ is: "undetermined" })) });
  assert.ok(untold.acts.includes("settle_prepared") && untold.says("screen.publish.untold-mine"));
  const theirs = at({ prepared: holding(prepared(undefined, { by: "dev" })) });
  assert.ok(theirs.says("screen.publish.prepared-another") && !theirs.acts.includes("prepare_case"));
  for (const one of [gone, untold, theirs]) assert.ok(!one.acts.includes("sign_case"));
});

// canon:28se92 — Publishing is one signing: one confirmation signs the edition, its findings and their evidence
test("a signed case that is still being published is gone on with by whoever signed it, and stopped by any owner", () => {
  const readings = { prepared: holding(prepared(), toSign), signings: signing({ is: "publishing", until: AT }) };
  const mine = at(readings);
  assert.ok(mine.says("screen.publish.publishing-until") && mine.acts.includes("go_on_publishing"));
  assert.ok(mine.says("screen.publish.stop") && !mine.acts.includes("sign_case"));
  const theirs = at({ ...readings, signings: signing({ is: "publishing", until: AT }, { by: "dev" }) });
  assert.ok(theirs.says("screen.publish.publishing-theirs") && !theirs.acts.includes("go_on_publishing"));
  assert.ok(theirs.acts.includes("end_hold"));
});

test("a stopped signing says why, by what had changed and what failed; a published one leads to its public page", () => {
  const why = { is: "stopped", at: AT, why: "case_not_ready", changed: ["bar_changed"] };
  const failed = ["photo_check", "finding_below_bar", "edition_stale"];
  const stopped = at({ prepared: holding(prepared()), signings: signing({ ...why, failed }) });
  for (const one of [
    codeWord("case-signing.stopped-by", "case_not_ready"),
    codeWord("case-checks.want", "photo_check"),
    codeWord("review-copies", "finding_below_bar"),
    codeWord("publication.edition-refusal", "edition_stale"),
  ])
    assert.ok(stopped.says(one), one);
  const out = at({
    prepared: holding(prepared({ is: "published", as })),
    signings: signing({ is: "published", at: AT }),
  });
  assert.ok(out.says("screen.publish.open-public"));
  assert.deepEqual(out.acts, []);
});

// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
test("where the case opens the project's thinking, only what was stamped before it was read can be judged", () => {
  const words = (act: string) => ({ act, words: act, gone: null, drafted: null });
  const lists = page([
    { milestone: "m1", name: words("a1") },
    { milestone: "m2", name: words("a2") },
  ]);
  const judged = [{ thing: "a1", stands: "not_judged", last: null, stamp: "t" }];
  const thought = { given: lists, each: [yes({ given: judged, each: [yes(lists)] })] };
  const none = { given: page([]), each: [] };
  const { keys, acts } = at({
    prepared: holding(prepared(undefined, { opens: "public" }), toSign),
    thinking: beside(page([]), [none, thought]),
  });
  assert.equal(keys.filter((one) => one === "screen.publish.thinking-ask").length, 1);
  assert.ok(acts.includes("judge_thinking") && !keys.includes("screen.publish.thinking-reports"));
});

// canon:d35sdn — A case that cites a rule and can state no outcome gives the reason, and its owners are warned first
// canon:cg6zej — Publication ceremony
test("the prepared text says what the case states of each rule, to every member, and the warnings go to the owners alone", () => {
  const text = `one\n${JSON.stringify({ determinations: determined({ none: "held_back" }) })}\n`;
  const its = (position: string, notices: unknown) => ({
    ...{ draft: yes(draft({ rules: RULES })), ruled: ruled(position) },
    prepared: holding(prepared({ is: "held" }, { text, notices })),
  });
  const owner = at(its("owner", TOLD));
  const member = at(its("joined", null), "joined");
  for (const one of [owner, member]) assert.ok(one.says("screen.published.rule-none-held_back"));
  assert.ok(owner.says("screen.case.rule-owners-alone") && !member.says("screen.case.rule-owners-alone"));
  assert.ok(owner.says("screen.case.take-out") && !member.says("screen.case.take-out"));
  for (const { notice } of TOLD) {
    const key = codeWord("case-checks.notice", notice as "left_out_others");
    assert.equal(owner.keys.filter((one) => one === key).length, 1, notice);
    assert.ok(!member.says(key), notice);
  }
  const unseen = { ...its("joined", null), prepared: holding(prepared({ is: "held" }, { text: null, unseen: true })) };
  assert.ok(at(unseen, "joined").keys.filter((one) => one === "screen.publish.preview-unseen").length === 2);
});
