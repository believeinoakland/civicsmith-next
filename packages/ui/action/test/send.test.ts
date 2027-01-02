// What Start and send says and offers in each state of an action and its letter, drawn from given readings. It needs no
// browser.
import assert from "node:assert/strict";
import test from "node:test";
import { lineTold, printed } from "../src/outgoing.ts";
import { startAndSend as screen } from "../src/send.ts";
import { accountOf } from "../src/text-prepare.ts";
import { EMPTY_TEXT, type Text } from "../src/text-seen.ts";
import { marksFor } from "../src/text-sentences.ts";
import { CARRIED, drawn, OWN, page, STATED, whole, words, yes } from "./drawn.ts";

const AT = "2026-10-04T16:12:00.000Z";
const LETTER = "To the {{addressee_role}}: The city closed 40 reports. Write to {{contact}}.";
const sentence = (text: string, more: object = {}) => ({
  ...{ words: text, as: "fact", cites: [], faults: [], seems: [], pointed: [], accuses: [], resolved: null },
  ...more,
});
/** A letter as its page reads it: a filing's draft, made from a template that was reviewed, with nothing left open. */
const letter = (more: object = {}) => ({
  ...{ text: "OUTG-1", action: "ACTN-1", project: OWN.project, is: "filing", purpose: { for: "action" } },
  ...{ version: 1, by: "mai", at: AT, approvedBy: [], sent: null },
  words: { act: "FA-1", words: LETTER, gone: null, drafted: null },
  statements: [],
  sentences: [sentence("The city closed 40 reports.")],
  blanks: [{ name: "addressee_role", value: "City Clerk", from: ["ENT-1"] }],
  template: { template: "clerk-request", version: 1, since: "current", needsReview: false },
  ...{ language: "en", phrasingsHeld: true, lines: [], notices: [], exhibits: [], standard: null, approvals: [] },
  ...{
    signatories: [],
    latest: 1,
    asApproved: null,
    passageElsewhere: [],
    basisMoved: false,
    movedBy: null,
    withheld: false,
    seen: "s",
  },
  ...more,
});
const APPROVAL = {
  ...{ approval: "AP-1", version: 1, by: "ana", at: AT, text: "{}", gone: null, left: null, fingerprint: "ab" },
  file: {
    format: "civicsmith-outgoing/1",
    words: "The city closed 40 reports.",
    statements: [],
    language: "en",
    lines: [],
    exhibits: [],
  },
  stamp: {
    ...{ format: "civicsmith-stamp/1", sha256: "cd", bytes: 2, date: AT, author: { level: "team" }, bar: null },
    identity: { team: { slug: "lakeshore", displayName: null }, domain: null, logo: null, stake: null },
    matterStake: null,
  },
  ...{ replaced: false, moved: false, stays: [], unnamed: [], listsNobody: [], takenBack: null },
};
const APPROVED = letter({ approvedBy: ["ana"], approvals: [APPROVAL] });
const nothing = { refusedFor: [], stays: [], details: [], lists: [], otherwise: [] };
const shown = (
  text: object | null,
  more: { readonly readings?: object; readonly refusedFor?: readonly object[]; readonly memory?: object } = {},
) =>
  drawn(screen, {
    subject: "ACTN-1",
    ...(more.memory !== undefined && { memory: more.memory }),
    readings: {
      ...{ own: yes([OWN]), court: yes({ tell: false, told: [] }), zone: yes({ zone: "America/Los_Angeles" }) },
      ...{ letters: yes({ given: page(), more: {} }), clocks: yes(page()), proposed: yes({ dates: [] }) },
      ...{ pointed: yes([]), whole: whole() },
      texts: yes({
        given: page(...(text === null ? [] : [text])),
        more:
          text === null
            ? {}
            : {
                text: yes({
                  given: { text, approving: { ...nothing, refusedFor: more.refusedFor ?? [] } },
                  more: {},
                }),
              },
      }),
      ...more.readings,
    },
  });
const TIER_3 = { ofKind: "undetermined", stated: "not_without_counsel", governs: "not_without_counsel" };

// canon:eaw7h9 — Where Civicsmith's statement in a letter already sent has changed since, the letter's page shows both, and nobody has to write again
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
test("what Civicsmith states in a letter stands beside what it states now, and words that accuse have no way of standing", () => {
  const placed = {
    ...CARRIED,
    says: STATED,
    stands: "moved",
    now: "Otherwise.",
    statedBy: null,
    from: [],
    withheld: false,
  };
  assert.ok(shown(letter({ statements: [placed] })).says("screen.send.states-now"));
  assert.ok(
    !shown(letter({ statements: [{ ...placed, stands: "stands", now: STATED }] })).says("screen.send.states-now"),
  );
  const pointed = [{ for: "asserts_breach", phrase: "broke", by: "list" }];
  const saying = (accuses: readonly string[]) =>
    shown(letter({ sentences: [sentence("The city broke the law.", { pointed, accuses })] }), {
      memory: { sentence: "The city broke the law." },
    });
  assert.ok(saying(["broke the law"]).says("screen.send.accuses-instead"));
  assert.ok(!saying(["broke the law"]).says("screen.send.it-stands"));
  assert.ok(saying([]).says("screen.send.it-stands"));
});

// canon:w37m75 — At tier 3 counsel drafts and files, and tier 3 filing templates are excluded from evidence packages
test("where counsel files, nothing is prepared, approved or given to send, and what went before can still be recorded", () => {
  const readings = { whole: whole({ tier: TIER_3 }) };
  const none = shown(null, { readings });
  assert.ok(none.says("screen.action.counsel-first"));
  assert.ok(!none.says("screen.send.prepare"));
  assert.deepEqual(shown(letter(), { readings }).acts, []);
  const before = shown(APPROVED, { readings });
  assert.ok(before.acts.includes("record_text_sent"));
  for (const key of ["screen.send.file", "screen.send.templates", "screen.send.keep-template"])
    assert.ok(!before.says(key), key);
});

// canon:mnvwe4 — Each profile carries a starter set of templates, labeled as needing competent review before filing until a lawyer has reviewed them
test("a letter made from a starter template that no lawyer reviewed says so first, and can be approved all the same", () => {
  const template = { template: "clerk-request", version: 1, since: "current", needsReview: true };
  const { keys, acts } = shown(letter({ template }));
  assert.ok(keys.indexOf("filing-templates.starter" as never) >= 0);
  assert.ok(keys.indexOf("filing-templates.starter" as never) < keys.indexOf("screen.send.the-letter"));
  assert.ok(acts.includes("approve_text"));
  assert.ok(!shown(letter()).says("filing-templates.starter"));
});

// canon:0c0fxw — Preparing and sending: choose the act, fill from the record, check, approve, send, record
test("a blank left open says what it is of and why, and keeps the letter from being approved", () => {
  const open = { name: "contact", value: null, why: "yours_to_fill" };
  const refusedFor = [{ code: "blank_open", sentences: [], blanks: ["contact"] }];
  const { says, acts } = shown(letter({ blanks: [open] }), { refusedFor });
  assert.ok(says("screen.send.blank-contact"));
  assert.ok(says("filings.yours_to_fill"));
  assert.ok(says("screen.send.cannot-approve"));
  assert.ok(!acts.includes("approve_text"));
});

// canon:vfprv3 — Each filing and communication is approved by the member who sends it, apart from recording the sending
test("whoever approved it takes the file away and records that they sent it, and nobody else does", () => {
  const mine = shown(APPROVED);
  assert.ok(mine.says("screen.send.file"));
  assert.ok(mine.acts.includes("record_text_sent"));
  assert.ok(mine.acts.includes("take_back_approval"));
  assert.ok(!mine.acts.includes("approve_text"));
  const theirs = shown(letter({ approvedBy: ["mai"], approvals: [{ ...APPROVAL, by: "mai" }] }));
  assert.ok(theirs.says("screen.send.sent-by-approver"));
  assert.ok(!theirs.acts.includes("record_text_sent"));
  assert.ok(theirs.acts.includes("approve_text"));
});

test("where something it rests on moved since, that is said, and the member may approve it anew or keep it anew", () => {
  const { says, acts } = shown({ ...APPROVED, basisMoved: true, approvals: [{ ...APPROVAL, moved: true }] });
  assert.ok(says("screen.send.moved"));
  assert.ok(acts.includes("approve_text"));
  assert.ok(acts.includes("revise_text"));
});

// canon:ej45e4 — A member sends by the venue's own means, and records the sending with the bytes sent
test("one that was sent says what the document sent shows, and is changed, approved and sent no more", () => {
  const { says, acts } = shown({ ...APPROVED, sent: { version: 1, entry: "CORR-1" }, asApproved: "undetermined" });
  assert.ok(says("screen.send.as-approved-untold"));
  for (const act of ["revise_text", "approve_text", "record_text_sent", "take_back_approval"])
    assert.ok(!acts.includes(act), act);
});

// canon:r366w0 — Documenting is first and the default, never a gate, and a member who takes another step first records why
test("an option of a plan says what its action will say, asks why it goes first, and can be started", () => {
  const says = words("Ask the clerk for the logs");
  const option = {
    ...{ option: "OPTION-1", summary: says, detail: null, category: "legal", to: null, dates: [], tier: null },
    ...{ support: "hypothetical", decided: null, action: null, withheld: false },
  };
  const plan = {
    plan: "PLAN-1",
    project: OWN.project,
    title: words("The logs"),
    options: [option],
    removed: [],
    seen: "s",
  };
  const at = (...refusedFor: string[]) => {
    const states = {
      to: { is: "undetermined", why: { words: "Nobody knows.", drafted: null } },
      rests: [],
      states: [],
    };
    const waiting = { is: "waiting" };
    return drawn(screen, {
      ...{ subject: "PLAN-1", within: "OPTION-1" },
      readings: {
        option: yes({
          given: { plan },
          more: {
            own: yes([OWN]),
            option: yes({
              given: { states, withheld: false, refusedFor },
              more: { own: yes([OWN]), court: yes({ tell: false, told: [] }), zone: waiting, kinds: waiting },
            }),
          },
        }),
      },
    });
  };
  const first = at("documenting_not_begun");
  assert.ok(first.says("screen.send.why-first"));
  assert.ok(first.acts.includes("start_option"));
  assert.ok(!at("option_not_chosen").acts.includes("start_option"));
});

// canon:v0sc9r — The member resolves each sentence pointed out; one that says whether a rule was followed, accuses a person or an office, or gives itself out as Civicsmith's is refused until it is rewritten
test("what was said of a sentence goes on only while the words have it, and a reason that came since is looked at again", () => {
  const stands = (covers: boolean) => ({ stands: words("It only asks."), covers });
  const text = letter({
    sentences: [
      sentence("The city closed 40 reports.", { cites: [{ entry: "CORR-1" }], resolved: stands(false) }),
      sentence("Write to us.", { as: "own_doing", resolved: stands(true) }),
    ],
  }) as unknown as Text;
  const kept = (all: string) => marksFor(text, EMPTY_TEXT, all).map(({ sentence: one, resolved }) => [one, !!resolved]);
  assert.deepEqual(kept("The city closed 40 reports. Write to us."), [
    ["The city closed 40 reports.", false],
    ["Write to us.", true],
  ]);
  assert.deepEqual(kept("The city closed 40 reports, we heard. Write to us."), [["Write to us.", true]]);
});

// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
test("no member writes what Civicsmith states, in a blank or in an account begun from the record", () => {
  const blank = (value: string) => ({ name: "statement", value, from: value === "" ? [] : ["DETR-1"] });
  const changing = (value: string) =>
    shown(
      letter({ blanks: [blank(value)], words: { act: "FA-1", words: "{{statement}}", gone: null, drafted: null } }),
      { memory: { changing: true, version: 1 } },
    );
  assert.ok(changing(STATED).says("screen.send.blank-statement"));
  assert.ok(!changing(STATED).says("screen.send.blank-instead"));
  assert.ok(changing("").says("screen.send.statement-none"));
  const point = (name: string, says: string) => ({ point: name, says, cites: [], grade: null, sentences: [says] });
  const points = [point("act", "The award was made."), point("statement", STATED)];
  const begins = (value: string) => accountOf({ points, blanks: [blank(value)] } as never);
  assert.equal(begins(STATED), "The award was made.\n\n{{statement}}");
  assert.equal(begins(""), "The award was made.");
});

// canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
test("a letter that rests on another team's finding says whether it is shown to be theirs, and that they declared no stake", () => {
  const work = {
    ...{ team: "Eastside", case: "CASE-1", edition: 2, acceptedAt: AT, shown: "key_not_listed" },
    says: { identity: { stake: null }, matterStake: "stake_none" },
  };
  const what = { discloses: "another_team", finding: {}, work };
  const told = lineTold(printed({ line: "discloses", what } as never, String));
  assert.ok(told.includes("The team does not list the key it was signed with."));
  assert.ok(told.endsWith("That team has declared nothing that it has at stake."));
});
