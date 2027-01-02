// What a member is told and asked of a letter before they send it: why a sentence stays though a figure in it is in nothing
// it cites; to look at it once more where something under it changed; what of an opinion reads as a fact; at which edition
// a finding was cited; and where a quotation went with its document. It needs no browser.
//
// Each act pressed here is only made up as far as its arguments, which are held against its op's parser (`PARSE` of
// `slice/filings`, `src/declare.ts`); nothing is sent, so no refusal of an op is met.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import { keysIn, type View } from "@civicsmith/ui-shell";
import { choosingHeld } from "../src/choosing.ts";
import type { Answer } from "../src/ops.ts";
import { fileText } from "../src/outgoing.ts";
import { startAndSend as screen } from "../src/send.ts";
import { approving } from "../src/text-approve.ts";
import { accountOf, keepingVersion, marksOf } from "../src/text-prepare.ts";
import { type Approval, EMPTY_TEXT, type Sentence, type Text, type TextView } from "../src/text-seen.ts";
import { sentencesShown } from "../src/text-sentences.ts";
import { drawn, OWN, page, whole, yes } from "./drawn.ts";

/** An id or a moment, as the type it is of. */
const as = <T extends string>(text: string): T => text as T;
const AT = "2026-10-04T16:12:00.000Z";
const FIGURE = "The repair cost $90,000.";
const sentence = (words: string, more: Partial<Sentence> = {}): Sentence => ({
  ...{ words, as: "fact", cites: [], faults: [], seems: [], pointed: [], accuses: [], resolved: null },
  ...more,
});
const LETTER: Text = {
  ...{ text: as("OUTG-1"), action: as("ACTN-1"), project: as(OWN.project), is: "filing", purpose: { for: "action" } },
  ...{ version: 1, latest: 1, by: as("mai"), at: as(AT), approvedBy: [], sent: null },
  words: { act: as("FA-1"), words: FIGURE, gone: null, drafted: null },
  ...{ sentences: [sentence(FIGURE)], statements: [], blanks: [], language: "en", phrasingsHeld: true },
  template: { template: "clerk-request", version: 1, since: "current", needsReview: false },
  ...{ lines: [], notices: [], exhibits: [], standard: null, approvals: [], signatories: [], asApproved: null },
  ...{ passageElsewhere: [], basisMoved: false, movedBy: null, withheld: false, seen: as("s") },
};
const WHY = { act: as<Text["words"]["act"]>("FA-2"), words: "The clerk read it out to me.", gone: null, drafted: null };
const APPROVAL: Approval = {
  ...{ approval: as("FA-2"), version: 1, by: as("ana"), at: as(AT), text: "{}", gone: null, left: null },
  file: {
    ...{ format: "civicsmith-outgoing/1", words: FIGURE, statements: [], language: "en", lines: [], exhibits: [] },
  },
  stamp: {
    ...{ format: "civicsmith-stamp/1", sha256: as("cd"), bytes: 2, date: as(AT), author: { level: "team" }, bar: null },
    identity: { team: { slug: as("lakeshore"), displayName: null }, domain: null, logo: null, stake: null },
    matterStake: null,
  } as Approval["stamp"],
  ...{ fingerprint: as("ab"), replaced: false, moved: false, takenBack: null },
  stays: [{ sentence: FIGURE, missing: "$90,000", why: WHY, at: as(AT) }],
};
const asks = (stays: Answer<"beforeApproving">["stays"]): Answer<"beforeApproving"> => ({
  ...{ refusedFor: [], otherwise: [] },
  stays,
});
const readings = (text: Text, judging = asks([])) => ({
  ...{ own: yes([OWN]), court: yes({ tell: false, told: [] }), zone: yes({ zone: "America/Los_Angeles" }) },
  ...{ letters: yes({ given: page(), more: {} }), clocks: yes(page()), proposed: yes({ dates: [] }) },
  ...{ pointed: yes([]), whole: whole() },
  texts: yes({ given: page(text), more: { text: yes({ given: { text }, more: { judging: yes(judging) } }) } }),
});
const shown = (text: Text, judging = asks([])) =>
  drawn(screen, { subject: "ACTN-1", readings: readings(text, judging) });
const viewOf = (text: Text, judging = asks([])): TextView =>
  ({
    ...{ me: { member: "ana", cover: null }, memory: EMPTY_TEXT, readings: readings(text, judging) },
    ...{ remember: () => undefined, offers: () => true, liking: { language: "en" } },
  }) as unknown as TextView;
/** What an act of a view would send, by what the fields hold; and the names of the fields. */
function pressed(view: View | null, op: string) {
  const fields: string[] = [];
  let args: ((given: object) => unknown) | null = null;
  JSON.stringify(view, (_, at: unknown) => {
    const one = at as { is?: string; op?: string; options?: { name?: string; args?: typeof args } } | null;
    if (one?.is === "field" && one.options?.name !== undefined) fields.push(one.options.name);
    if (one?.is === "act" && one.op === op) args = one.options?.args ?? null;
    return at;
  });
  const give = args as ((given: object) => unknown) | null;
  assert.ok(give !== null, op);
  const sends = (typed: Readonly<Record<string, string>>) =>
    give({
      ...{ typed: (name: string) => typed[name] ?? "", chosen: (name: string) => (name === "credit" ? "team" : null) },
      ...{ ticked: () => [], reason: "" },
    });
  return { fields, sends };
}
const ACTION = { action: "ACTN-1", project: OWN.project, asks: null } as unknown as Parameters<typeof approving>[1];

// canon:v0sc9r — The member resolves each sentence pointed out; one that says whether a rule was followed, accuses a person or an office, or gives itself out as Civicsmith's is refused until it is rewritten
test("whoever approves says of each sentence asked about why it stays, once, and that stands by the approval and not in the file", () => {
  const other = "The pier is 40 feet long.";
  const text = { ...LETTER, sentences: [sentence(FIGURE), sentence(other)] };
  const asked = asks([
    { sentence: FIGURE, missing: "$90,000", said: null },
    { sentence: other, missing: "40", said: WHY },
  ]);
  const page = shown(text, asked);
  assert.ok(page.says("screen.send.stays") && !page.says("screen.send.nothing-stops"));
  assert.ok(page.text.includes("$90,000") && page.says("screen.send.stays-said"));
  const { fields, sends } = pressed(approving(viewOf(text, asked), ACTION, text), "approve_text");
  const [field = "", ...more] = fields.filter((name) => name.startsWith("stays-"));
  assert.deepEqual(more, []);
  assert.deepEqual(sends({ [field]: " " }), { missing: "screen.send.stays-needed" });
  // approve_text: PARSE.approveText takes `text`, `seen`, `credit` and `stays` of `sentence` and `why`, a reason.
  assert.deepEqual(sends({ [field]: "I saw the bill." }), {
    ...{ text: "OUTG-1", seen: "s", credit: { level: "team" } },
    stays: [{ sentence: FIGURE, why: { words: "I saw the bill.", drafted: null } }],
  });

  const none = shown(LETTER);
  assert.ok(none.says("screen.send.nothing-stops") && none.says("screen.send.uncited"));
  assert.ok(!none.says("screen.send.stays"));
  const approved = shown({ ...LETTER, approvedBy: [as("ana")], approvals: [APPROVAL] });
  assert.ok(approved.says("screen.send.stayed") && approved.text.includes(WHY.words));
  assert.ok(!fileText(APPROVAL, String)?.includes(WHY.words));
});

// canon:0c0fxw — Preparing and sending: choose the act, fill from the record, check, approve, send, record
// canon:vfprv3 — Each filing and communication is approved by the member who sends it, apart from recording the sending
test("where something under an approved letter changed, its file waits until the member approves once more, and the sending can be recorded", () => {
  const with_ = (more: Partial<Text>, ...moved: readonly boolean[]) =>
    shown({
      ...{ ...LETTER, approvedBy: [as("ana")], basisMoved: true },
      approvals: moved.map((one, nth) => ({
        ...{ ...APPROVAL, approval: as<Approval["approval"]>(`FA-${nth + 2}`), moved: one },
        replaced: nth < moved.length - 1,
      })),
      ...more,
    });
  const moved = with_({}, true);
  assert.ok(moved.says("screen.send.look-again") && moved.says("screen.send.file-again"));
  assert.ok(!moved.says("screen.send.file") && !moved.says("filings.event_withdrawn"));
  assert.ok(moved.acts.includes("approve_text") && moved.acts.includes("record_text_sent"));
  // Where a statement in the file fell the same is said first, and then why.
  const fell = { ...APPROVAL, moved: true, file: null, text: null, gone: "statement_moved" as const };
  const fallen = with_({ approvals: [fell] });
  assert.ok(fallen.says("screen.send.file-again") && fallen.says("filings.statement_moved"));
  const again = with_({}, false, false);
  assert.ok(again.says("screen.send.file") && !again.says("screen.send.look-again"));
  assert.ok(!again.acts.includes("approve_text"));
  assert.ok(with_({ movedBy: "event_withdrawn" }, true).says("filings.event_withdrawn"));
  // An approval of which words are gone counts for nobody, so its member may approve anew.
  const emptied = shown({ ...LETTER, approvals: [{ ...APPROVAL, file: null, text: null, gone: "expunged" }] });
  assert.ok(emptied.acts.includes("approve_text") && emptied.says("screen.send.file-gone"));
});

// canon:33kt9c — Every filing and communication gets the sentence-by-sentence check a case's account gets
// canon:1ps0f1 — Civicsmith checks the marking of facts and opinions in a case, and then its publisher confirms it
// canon:t5sg25 — A citation names an edition, and is never silently redirected
test("each sentence says what was looked for in what it cites, whether an opinion reads as a fact, and at which edition it was cited", () => {
  const says = (one: Partial<Sentence>) => {
    const text = { ...LETTER, sentences: [sentence(FIGURE, one)] };
    return keysIn(sentencesShown(viewOf(text), text, false) ?? assert.fail("no sentence")) as readonly string[];
  };
  const finding = (edition: number) =>
    ({
      ...{ from: "published", at: { case: "CASE-1", edition }, finding: "INQ-1" },
    }) as unknown as Extract<Sentence["cites"][number], { readonly finding: unknown }>["finding"];
  const borne = says({ cites: [{ finding: finding(2) }] });
  assert.ok(borne.includes("screen.send.borne") && !borne.includes("screen.send.edition-moved"));
  assert.ok(says({ cites: [{ finding: finding(2), movedFrom: 1 }] }).includes("screen.send.edition-moved"));
  const seeming = says({ as: "opinion", seems: ["states", "reads_as_fact"] });
  for (const key of ["seems", "seems-states", "seems-instead"]) assert.ok(seeming.includes(`screen.send.${key}`), key);
  assert.ok(seeming.includes(codeWord("case-judging.seems", "reads_as_fact")));
  assert.ok(!seeming.includes("screen.send.borne") && !says({ as: "opinion" }).includes("screen.send.seems"));
  const uncited = says({ faults: [{ code: "sentence_unsupported", said: "$90,000" }] });
  assert.ok(uncited.includes("screen.send.unsupported-holds"));
});

// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
test("where a quotation went with its document its place and the day are told, nobody is asked to fill it, and no version keeps it", () => {
  const text: Text = {
    ...LETTER,
    words: { ...LETTER.words, words: "The clerk wrote “{{quoted_a}}” to us." },
    blanks: [{ name: "quoted_a", value: null, why: "passage_removed", at: as("2026-10-05T16:12:00.000Z") }],
  };
  const told = shown(text);
  assert.ok(told.says("screen.send.quoted-gone") && told.says("filings.passage_removed"));
  assert.ok(!told.says("screen.send.blanks-open") && !told.text.includes("{{quoted_a}}"));
  const changing = drawn(screen, {
    ...{ subject: "ACTN-1", readings: readings(text) },
    memory: { changing: true, version: 1 },
  });
  assert.ok(changing.says("screen.send.quoted-take-out") && !changing.text.includes("blank-quoted_a"));
  const view = { ...viewOf(text), memory: { ...EMPTY_TEXT, changing: true, version: 1 } };
  const { sends } = pressed(keepingVersion(view, text), "revise_text");
  const kept = (words: string) =>
    sends({ "words-OUTG-1-1": words, "language-OUTG-1-1": "en" }) as {
      readonly missing?: string;
      readonly states?: { readonly words: unknown; readonly fills: unknown };
    };
  assert.equal(kept("The clerk wrote “{{quoted_a}}” to us.").missing, "screen.send.quoted-needed");
  // revise_text: PARSE.reviseText takes `text`, `seen` and `states`, whose words and fills are these.
  const { states } = kept("The clerk wrote to us.");
  assert.deepEqual([states?.words, states?.fills], [{ words: "The clerk wrote to us.", drafted: null }, {}]);
});

// canon:ppqfx5 — For a possible infraction, the first option the plan offers is to describe and document it
// canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
test("an account from the record cites at each sentence as the program parts it, and leaves out what the newest edition doesn't say", () => {
  const cites = [{ determination: as<never>("DETR-1") }];
  const point = (says: string, sentences: readonly string[], more: object = {}) =>
    ({
      ...{ point: "act", says, sentences, cites, grade: null },
      ...more,
    }) as Answer<"beforePreparing">["points"][number];
  const points = [
    point("P.E.B.L. § 21", ["P.E.B.L. § 21"]),
    point("It was let. Nobody voted.", ["It was let.", "Nobody voted."]),
    point("It was sold.", ["It was sold."], { cites: [], newer: "without" }),
  ];
  const account = accountOf({ points, blanks: [] });
  assert.equal(account, "P.E.B.L. § 21\n\nIt was let. Nobody voted.");
  assert.deepEqual(
    marksOf(points, account).map((one) => [one.sentence, one.cites]),
    ["P.E.B.L. § 21", "It was let.", "Nobody voted."].map((one) => [one, cites]),
  );
});

// canon:h231mb — One search answers in lanes, each in its own order, with no ranking or total across them
test("a question that the team holds is found by its words, as the lane of questions answers it", () => {
  const record = { record: "INQ-1", type: "inquiry", shown: [{ part: "words", value: "Was the fee past the limit?" }] };
  const lane = { lane: "question_reading", searched: true, of: "records", looked: "whole", next: null };
  const found = { documents: [], observations: [], lanes: [{ ...lane, hits: [{ key: "k", found: record }] }] };
  const view = choosingHeld({
    ...{ name: "rests", label: "screen.find.look", looking: { for: "rests", words: "fee" } },
    ...{ look: () => undefined, choose: () => undefined, found: yes(found) },
  });
  assert.ok(JSON.stringify(view).includes("Was the fee past the limit?"));
  assert.ok((keysIn(view) as readonly string[]).includes("screen.find.kind-question"));
});
