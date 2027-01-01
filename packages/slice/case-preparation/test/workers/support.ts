// What the cases do again and again: a finding a project concluded on; a draft whose case rests on it, with what a
// member does and writes before it can be prepared; and that case checked, and prepared.
import type { Id } from "@civicsmith/kernel-grammar";
import { acknowledgeForCase } from "@civicsmith/slice-case-checks";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import { readDraft, writeDraft } from "@civicsmith/slice-case-drafts";
import {
  bytesOf,
  checkHomeDetails,
  chooseCredit,
  type FileBehind,
  homeDetails,
  readyEvidence,
} from "@civicsmith/slice-case-evidence";
import type { citeLeg } from "@civicsmith/slice-citing";
import { createEntity } from "@civicsmith/substrate-entities";
import { declareNorm } from "@civicsmith/substrate-norms";
import { declareObligation, occurrencesOf } from "@civicsmith/substrate-obligations";
import { type ArgsOf, actor, SECOND, TIPS, value, type Who, type World } from "@civicsmith/world";
import { carried } from "@civicsmith/world/editions";
import { capture } from "@civicsmith/world/intake-capture";
import { keyOf } from "@civicsmith/world/keys";
import { paragraph } from "@civicsmith/world/slice-content";
import { accepted, cited, opened } from "@civicsmith/world/slice-inquiry";
import { publishedFamilyOf } from "@civicsmith/world/slice-publication";
import { draftOn } from "@civicsmith/world-drafts";
import { publishCase } from "@civicsmith/world-published/publishers";
import { concludedFor } from "@civicsmith/world-stances/cases";
import { checkedText } from "../../../case-checks/test/workers/checked-text.ts";
import * as C from "../../contract.ts";
import { evidenceOf } from "./world.ts";

/** Ends one storage operation, which the platform allows thirty seconds, as requests in production are apart. */
export const pause = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0));
export const MINUTES = "Item 7. The Board approved the lease.\n\nNo vote was taken.";

/** A question that rests on a passage of a document and answers it with a claim, on which the project draws and
 *  concludes. */
export async function finding(
  w: World,
  document: string,
  claim = "The lease was approved without a vote",
  others: readonly ArgsOf<typeof citeLeg>["rests"][] = [],
): Promise<string> {
  await pause();
  await checkedText(w, document, paragraph(0));
  const question = await opened(w, "Was the lease put to a vote?");
  await cited(w, question, { document, place: paragraph(0) });
  for (const one of others) await cited(w, question, one);
  await accepted(w, question, claim);
  await pause();
  await concludedFor(w, TIPS, question);
  await w.settle();
  return question;
}
export const entityOf = async (w: World, kind: "body" | "institution" | "office", label: string) =>
  (await w.done("ann", createEntity, { kind, label, aliases: [] })).entity;
/** A law held in a document, by whoever issued it. */
export async function lawIn(
  w: World,
  document: string,
  { citation, issuer }: { readonly citation: string; readonly issuer: object },
): Promise<string> {
  const { id } = await w.done("ann", declareNorm, {
    ...{ citation, kind: "ordinance", issuer },
    held: { state: "text", text: [{ document, extent: paragraph(0) }] },
    copy: { declared: "official", saysOfItself: [], currentThrough: null },
    period: { start: { stated: false }, end: { stated: false } },
    reason: "It is what the port is measured by.",
    ...{ basis: null, supersedes: null, inquiry: null, restrictedTo: null, detail: null },
  } as never);
  return id;
}
/** A duty by a law held in a document, as the one time that it fell due. */
export async function dutyIn(w: World, document: string): Promise<ArgsOf<typeof citeLeg>["rests"]> {
  const day = (value: string) => ({ value, precision: "day", zone: "America/Los_Angeles" });
  const law = { citation: "Port Ellery Municipal Code 1.01", issuer: { name: "City of Port Ellery" } };
  const norm = await lawIn(w, document, law);
  const { obligation } = await w.done("ann", declareObligation, {
    clause: "each year",
    fields: {
      ...{ modality: "duty", obligor: await entityOf(w, "office", "Port of Port Ellery"), obligee: null },
      performance: { act: "Put every lease to a vote", moneyFacts: [], reaches: [] },
      source: { kind: "norm", norm, path: null },
      trigger: { kind: "date", date: day("2026-11-01") },
      due: { basis: "window", date: day("2026-12-01") },
      ...{ actingFor: null, commitsTo: null, exceptions: [], enforcer: null, observers: [], matter: null },
      ...{ reported: [], delegation: null, reviews: null, focus: null },
    },
  } as never);
  const asOf = `${new Date(w.clock.now()).toISOString().slice(0, 19)}Z`;
  const { occurrences } = (await w.done("ann", occurrencesOf, {
    obligation,
    asOf,
    from: null,
    to: null,
  })) as unknown as {
    readonly occurrences: readonly { readonly key: string }[];
  };
  return { target: { kind: "occurrence", obligation, occurrence: occurrences[0]?.key } } as never;
}
/** Writes parts of a draft over what they hold now. */
export async function write(w: World, draft: string, words: Readonly<Record<string, unknown>>, who: Who = "ann") {
  const { parts } = await w.done(who, readDraft, { project: TIPS, draft });
  const puts = Object.entries(words).map(([part, one]) => ({
    ...{ part, words: one, began: null },
    over: parts[part as keyof typeof parts].stamp,
  }));
  await w.done(who, writeDraft, { project: TIPS, draft, parts: puts } as unknown as ArgsOf<typeof writeDraft>);
}
/** The words a draft's case needs to pass, each sentence resting on a finding. */
function worded(question: string): Readonly<Record<string, unknown>> {
  const says = (text: string, as = "fact") => [{ text, cites: [{ to: "finding", question }], as, framedBy: null }];
  return {
    title: "The lease of the berth",
    addressed: { to: "The Harbor Board", for: "An answer in public" },
    area: "Harbors",
    says: says("The lease was approved without a vote."),
    why_this_subject: says("We chose it since nobody had asked.", "own_reason"),
    scope: says("It covers the one lease.", "own_reason"),
    acknowledgment: says("We could be wrong about the vote.", "opinion"),
    account: says("The lease was approved without a vote."),
    left_out: { sentences: says("We left out the rent.", "own_reason"), exclusions: [] },
  };
}
/** A draft whose case could be prepared by the member who made it: its document looked through, its publisher's credit
 *  chosen, every part written, why it relies on the document said, and how it is marked confirmed. */
export async function draftReady(
  w: World,
  question: string,
  document: string,
  { of = null, who = "ann" }: { readonly of?: string | null; readonly who?: Who } = {},
): Promise<string> {
  const draft = await draftOn(w, [{ question, role: "relied_on" }], of, who);
  const on = { project: TIPS, draft };
  await pause();
  const { shown, found } = await w.done(who, homeDetails, { ...on, document });
  const notPersonal = found.map(({ key }) => key);
  await w.done(who, checkHomeDetails, {
    ...on,
    document,
    shown,
    notPersonal,
    marked: [],
    lists: false,
    publicAt: null,
  });
  const credit = { level: "team" } as const;
  await w.done(who, chooseCredit, { on: { ...on, for: "publishing" }, credit, reason: "It is the team's." });
  await write(w, draft, worded(question), who);
  // Nothing outside the team confirms the document, which its owner says they rely on all the same.
  await w.done(who, readyEvidence, { ...on, after: null });
  await pause();
  const want = (await check(w, draft, who)).wants.find((one) => one.want === "self_attested_acknowledged");
  if (want?.want !== "self_attested_acknowledged") throw new Error("the document isn't wanted");
  const says = { selfAttested: document, reason: "The Board publishes nothing else." };
  await w.done(who, acknowledgeForCase, { ...on, shown: want.shown as string, of: says });
  await marked(w, draft, who);
  await w.settle();
  await w.pass(SECOND);
  return draft;
}
/** A finding over one captured document, and a draft of it that is ready to be prepared. */
export async function ready(w: World) {
  const { document, bytes } = await capture(w, "https://port.example.gov/minutes", MINUTES);
  const question = await finding(w, document);
  const draft = await draftReady(w, question, document);
  return { document, bytes, question, draft };
}
export const check = (w: World, draft: string, who: Who = "ann") =>
  w.done(who, C.checkCase, { project: TIPS, draft, opens: "closed" });
/** Has whoever prepares a draft's case confirm how it is marked, where its words moved since they did. */
// canon:1ps0f1 — Civicsmith checks the marking of facts and opinions in a case, and then its publisher confirms it
async function marked(w: World, draft: string, who: Who): Promise<void> {
  await pause();
  const want = (await check(w, draft, who)).wants.find((one) => one.want === "marking_confirmed");
  if (want?.want !== "marking_confirmed") return;
  await pause();
  const act = { project: TIPS, draft, shown: want.shown as string, of: { marking: true } } as const;
  await w.done(who, acknowledgeForCase, act);
  await pause();
}
/** Prepares a draft's case as it was checked a moment before: the clock goes on between the two, as it does for a member. */
export async function prepare(w: World, draft: string, who: Who = "ann"): Promise<C.PreparedShown> {
  await marked(w, draft, who);
  const { over } = await check(w, draft, who);
  await pause();
  w.clock.advance(SECOND);
  const made = await w.done(who, C.prepareCase, {
    ...{ project: TIPS, draft, opens: "closed", noUndeclaredTie: true },
    over: over as string,
  });
  await w.pass(SECOND);
  return made;
}
/** Reads a prepared case back. Each reading judges the case whole, so a test that reads again and again would hold all
 *  its readings, and what passes between them, in one storage operation if they didn't start apart. */
export async function readBack(w: World, preparation: string, who: Who = "ann") {
  await pause();
  return w.done(who, C.readPrepared, { project: TIPS, preparation });
}
/** The files that a case of one captured document carries, given those of the document itself. */
export async function filesOf(w: World, { materials }: CaseDocument, bytes: Uint8Array): Promise<Uint8Array[]> {
  const [material] = materials;
  const file = { sha256: material?.text, material: material?.document, is: "text" } as FileBehind;
  const read = await bytesOf(evidenceOf(w), await w.as("ann"), file, { offset: 0, length: 10_000 });
  return [bytes, value(read).bytes];
}
/** Publishes a prepared case's very document, as an owner signs it; `files` are the bytes it carries. */
export async function publish(w: World, document: CaseDocument, files: readonly Uint8Array[]): Promise<void> {
  for (const file of files) carried(file);
  await w.pass(SECOND);
  const by = { ctx: await w.as("ann"), member: actor("ann"), key: await keyOf(w, "ann") };
  await publishCase({ ...publishedFamilyOf(w), clock: w.clock, team: w.team() }, by, document);
}
export type { Id };
