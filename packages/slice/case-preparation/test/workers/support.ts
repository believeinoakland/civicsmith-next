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
import { concludeCandidate, takeUpCandidate } from "@civicsmith/slice-contradiction-acts";
import { readQuestion } from "@civicsmith/slice-question-reading";
import { type ArgsOf, actor, SECOND, TIPS, value, type Who, type World } from "@civicsmith/world";
import { carried } from "@civicsmith/world/editions";
import { capture } from "@civicsmith/world/intake-capture";
import { keyOf } from "@civicsmith/world/keys";
import { paragraph } from "@civicsmith/world/slice-content";
import { conflict } from "@civicsmith/world/slice-contradiction";
import { accepted, cited, opened } from "@civicsmith/world/slice-inquiry";
import { publishedFamilyOf } from "@civicsmith/world/slice-publication";
import { draftOn } from "@civicsmith/world-drafts";
import { publishCase } from "@civicsmith/world-published/publishers";
import { concludedFor } from "@civicsmith/world-stances/cases";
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
): Promise<string> {
  await pause();
  const question = await opened(w, "Was the lease put to a vote?");
  await cited(w, question, { document, place: paragraph(0) });
  await accepted(w, question, claim);
  await pause();
  await concludedFor(w, TIPS, question);
  await w.settle();
  return question;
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
 *  chosen, every part written, and why it relies on the document said. */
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
  await w.done(who, checkHomeDetails, { ...on, document, shown, notPersonal, marked: [] });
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
/** Prepares a draft's case as it was just checked. */
export async function prepare(w: World, draft: string, who: Who = "ann"): Promise<C.PreparedShown> {
  const { over } = await check(w, draft, who);
  await pause();
  const made = await w.done(who, C.prepareCase, {
    ...{ project: TIPS, draft, opens: "closed", noUndeclaredTie: true },
    over: over as string,
  });
  await w.pass(SECOND);
  return made;
}
/** A conflict that a claim of a finding is in with another's of the same document, which members hold to be
 *  irreconcilable: it reads as resolved, and a case would have to state it. */
export async function irreconcilable(w: World, document: string, question: string): Promise<void> {
  const other = await finding(w, document, "Nobody can tell whether it was put to a vote");
  const claim = (one: string) => ({ claim: { question: one, version: "first" } });
  const candidate = await conflict(w, claim(question), claim(other));
  const asks = { candidate, around: "a", words: "Was there a vote?", drafted: null, project: null } as const;
  const { question: taken } = await w.done("ann", takeUpCandidate, {
    ...{ ...asks, about: [], acknowledged: [], limited: false },
  });
  await accepted(w, taken, "Both cannot be so");
  const { seen } = await w.done("ann", readQuestion, { question: taken });
  await w.done("ann", concludeCandidate, {
    ...{ question: taken, seen: seen as string, version: "first", falsifier: { none: true }, drafted: null },
    turnedOut: { kind: "irreconcilable" },
  });
  await w.pass(SECOND);
}
export const readBack = (w: World, preparation: string, who: Who = "ann") =>
  w.done(who, C.readPrepared, { project: TIPS, preparation });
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
