// What a sentence of a test cites: a finding of a prepared case, as it is held or published, and a letter of an action.
// And a text whose marks are judged as an act that prepares or revises one judges them.
import assert from "node:assert/strict";
import { recordGiver } from "@civicsmith/intake-sources";
import type { Id } from "@civicsmith/kernel-grammar";
import type { ActionId, EntryId } from "@civicsmith/slice-action";
import type { EntryKept, StatementKept } from "@civicsmith/slice-action-keeping";
import { type citeLeg, concludeQuestion } from "@civicsmith/slice-citing";
import { type FindingAsked, statementOf } from "@civicsmith/slice-determinations";
import { readQuestion } from "@civicsmith/slice-question-reading";
import { addIdentifier } from "@civicsmith/substrate-entities";
import { holdEventFound } from "@civicsmith/substrate-time";
import { type ArgsOf, at, id, START, TIPS, value, type Who, type World } from "@civicsmith/world";
import { published } from "@civicsmith/world/editions";
import { arrivedAt, bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { accepted, opened as asked, cited } from "@civicsmith/world/slice-inquiry";
import { PART } from "@civicsmith/world/stated-cases";
import { entity } from "@civicsmith/world/substrate-entities";
import { determinationsOf, preparedOf } from "@civicsmith/world-actions";
import type { OneOfEach } from "@civicsmith/world-actions/cases";
import type { SentenceMark, SentenceShown, TextId } from "../../contract.ts";
import { Eyes, textSeen } from "../../src/eyes.ts";
import { versionsHeld } from "../../src/held.ts";
import { type Marked, marksJudged, sentencesShown } from "../../src/sentences.ts";
import { type BlankKept, keepVersion, makeText } from "../../src/write.ts";
import { stateOf, writing } from "./kept.ts";
import { opened, words, wrote } from "./world.ts";

/** A paper that nobody gave. */
export async function nobodys(w: World, text: string) {
  const { document } = await bring(w, text);
  const said = { document, arrived: arrivedAt(w, document), giver: "no_one", reason: "It lay there." } as const;
  await w.done("ann", recordGiver, said);
  return { document, extent: paragraph(0) };
}
/** Gives a thing a number that such a paper has. */
export async function numbered(w: World, its: string, space: string, value: string) {
  const basis = await nobodys(w, `It has the number ${value}.`);
  await w.done("ann", addIdentifier, { entity: its, space, value, valid: null, basis } as never);
  return basis.document;
}
/** An award, on the day of `oneOfEach` where no other is said, by a paper that nobody gave, and of a contract whose number another such gives. */
export async function awarded(w: World, label: string, number: string, on = "2026-05-01") {
  const contract = await entity(w, "contract", label);
  const numberIn = await numbered(w, contract, "contract", number);
  const passage = await nobodys(w, `${label} was awarded on ${on}.`);
  const value = { value: on, precision: "day", zone: "America/Halifax" };
  const { id: event } = await w.done("ann", holdEventFound, {
    ...{ kind: "award", status: "scheduled", passage, directness: "direct", where: null, concerns: [contract] },
    ...{ within: null, date: { passage, kind: "issued", value, method: "read" } },
  } as never);
  return { event, numberIn };
}

type Rests = ArgsOf<typeof citeLeg>["rests"];
const PREPARATION = id("PREP-2026-aaaaaaaaaaaaaaaa");
/** A finding that a project's case holds, checked and not published: the lease was approved without a vote. It rests on
 *  the board's paper, and on what else a test gives, and its question is what a test `asks`. */
export async function findingOf(
  w: World,
  {
    project = TIPS,
    also = [],
    asks = "Was the lease put to a vote?",
  }: { readonly project?: Id<string>; readonly also?: readonly Rests[]; readonly asks?: string } = {},
) {
  const paper = await bring(w, "The board approved the lease on March 3, 2026, for $4,200.");
  const claim = "The lease was approved without a vote";
  const question = await asked(w, asks);
  for (const rests of [{ document: paper.document, place: null }, ...also]) await cited(w, question, rests);
  await accepted(w, question, claim);
  const { seen } = await w.done("ann", readQuestion, { question });
  await w.done("ann", concludeQuestion, {
    ...{
      question,
      seen,
      version: "first",
      falsifier: { none: true },
      drafted: null,
      againstOffice: { against: false },
    },
  });
  await w.settle();
  const finding = {
    ...{ preparation: PREPARATION, as: { case: id("CASE-2026-aaaaaaaaaaaaaaaa"), edition: 1 }, finding: id(question) },
    ...{ version: "first", role: "finding", checkedAt: at(START) },
  };
  preparedOf(w).held = {
    findings: () => ({ held: [finding as never], untold: false }),
    stands: () => ({ is: "held" }),
    movedAfter: (_project, after) => ({ moved: [], next: after }),
  };
  const held: FindingAsked = { from: "held", preparation: PREPARATION, finding: question };
  /** Publishes it, or the next edition of the case given, which claims the same. */
  const publish = async (of?: Id<"CASE">): Promise<Extract<FindingAsked, { readonly from: "published" }>> => {
    const about = { project, question, papers: [paper], claim } as const;
    const edition = await published(w, about, of === undefined ? {} : { of });
    return { from: "published", ...edition, finding: question };
  };
  return { question, document: paper.document, asked: held, publish };
}
/** An event that a document tells of, seen by whoever may see that: a meeting on a day. */
export async function meetingIn(w: World, on: string, limitedTo: readonly Id<string>[] | null = null) {
  const { document } = await bring(w, `The council meets on ${on}.`, { limitedTo } as never);
  const passage = { document, extent: paragraph(0) };
  const value = { value: on, precision: "day", zone: "America/Halifax" };
  const { id: event } = await w.done("ann", holdEventFound, {
    ...{ kind: "meeting", status: "scheduled", passage, directness: "direct", where: null, concerns: [], within: null },
    date: { passage, kind: "meeting", value, method: "read" },
  } as never);
  return { document, event };
}
/** What a date before an event states: so many days ahead of it. */
export const beforeEvent = (event: string) => ({
  ...{ says: words("Their answer"), owedBy: "them", law: null, proposed: null },
  basis: { basis: "dependency", precedes: event, lead: 3, why: "The papers are read before it." },
});
/** Has a member record a letter of an action, or a reply, and answers its entry. */
export async function letter(w: World, action: ActionId, on: string, given: object = {}): Promise<EntryId> {
  const entry = {
    ...{ is: "sent", at: { value: on, precision: "day", zone: "America/Halifax" }, by: "by hand", held: null },
    ...{ note: null, stage: null, answers: null, spokenBy: null, receipt: null, saidBy: null, came: null },
    ...{ decided: null, fee: null, pressure: null, ...given },
  } as unknown as EntryKept;
  const done = value(await wrote(w, action, { write: "entry", entry }));
  if (done.entry === null) throw new TypeError("no entry was made");
  return done.entry;
}

type Says = {
  readonly marks?: readonly SentenceMark[];
  readonly fills?: readonly BlankKept[];
  readonly language?: string;
  /** The text of which this is the next version. */
  readonly of?: TextId;
};
/** Judges a member's marks on words for an action, as they would be kept. */
export async function judged(w: World, action: ActionId, stated: string, says: Says = {}, who: Who = "ann") {
  const state = stateOf(w);
  const eyes = Eyes.on(state, await w.as(who), action);
  if (eyes === null) throw new TypeError("an action not seen");
  const fills = says.fills ?? [];
  const of: Marked = {
    ...{ text: says.of ?? null, stated, language: says.language ?? "en", project: eyes.action?.project ?? null },
    fills: new Map(fills.map((one) => [one.name, one.value] as const)),
    before: says.of === undefined ? null : (versionsHeld(state, says.of).at(-1) ?? null),
  };
  return marksJudged(eyes, says.marks ?? [], of);
}
/** Keeps a version of a text with its marks as they are judged, and answers its text. */
export async function stating(w: World, action: ActionId, stated: string, says: Says = {}, who: Who = "ann") {
  const { marks } = value(await judged(w, action, stated, says, who));
  const { fills = [], language = "en" } = says;
  return writing(w, who, (state, tx, ctx) => {
    const project = Eyes.on(state, ctx, action)?.action?.project ?? null;
    const text = says.of ?? makeText(state, tx, ctx, { action, project, purpose: { for: "action" } });
    keepVersion(state, tx, ctx, text, {
      ...{ words: words(stated), language, namesBallot: false, answerBy: null, template: null },
      ...{ starterBorn: false, basis: "{}", fills, marks },
    });
    return text;
  });
}
/** The sentences of a text's latest version as a member reads them, and whether anything was withheld. */
export async function readBy(w: World, text: TextId, who: Who = "ann") {
  const state = stateOf(w);
  const eyes = textSeen(state, await w.as(who), text)?.eyes;
  const latest = versionsHeld(state, text).at(-1);
  if (eyes === undefined || latest === undefined) throw new TypeError("a text not seen");
  const sentences = await sentencesShown(eyes, latest);
  return { sentences, withheld: eyes.withheld };
}
export const mark = (sentence: string, more: Partial<SentenceMark> = {}): SentenceMark => ({
  ...{ sentence, as: "fact", cites: [], resolved: null },
  ...more,
});
export const codes = (one: SentenceShown | undefined) => one?.faults?.map(({ code }) => code) ?? null;

/** Says of every paper that a determination's statement rests on that no one gave it: of one that nobody said it of, it
 *  isn't known whether whoever gave it may be told. */
export async function statementsOpened(w: World, { norm }: OneOfEach, determination: string) {
  const papers = new Set<Id<string>>();
  const of = { norm: id(norm) as never, portion: null };
  statementOf(determinationsOf(w), await w.as("ann"), determination, of, (paper) => {
    papers.add(paper);
    return true;
  });
  for (const document of papers) {
    const arrived = arrivedAt(w, document);
    const given = await w.refused("ann", recordGiver, { document, arrived, giver: "no_one", reason: "It lay there." });
    // What the copy fetched itself was given by nobody.
    assert.ok(["accepted", "not_given"].includes(given), given);
  }
}

/** What an action carries of a determination, and rests on. */
export const carrying = (
  { determination, norm }: { readonly determination: string; readonly norm: string },
  gave: StatementKept["gave"],
) => ({
  ...{ tier: "file_freely" as const, rests: [{ on: { determination }, as: "rests_on" }] as never },
  states: [{ determination, norm, portion: null, gave, part: PART }] as never,
});

/** What is found of each sentence that a letter to an office states so, by all that it cites. */
export async function foundOf(
  w: World,
  office: string,
  cites: SentenceMark["cites"],
  said: readonly (readonly [string, SentenceMark["as"]])[],
) {
  const marks = said.map(([one, as]) => mark(one, { as, cites }));
  const text = await stating(w, await opened(w, office), said.map(([one]) => one).join("\n\n"), { marks });
  return (await readBy(w, text)).sentences.map((one) => codes(one));
}
export const UNBORNE = ["sentence_fact_not_cited"];
