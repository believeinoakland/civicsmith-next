// A sound case over records the cases hold, signed by an owner's throwaway key and taken through the published record's
// own steps; an order that withholds something of it; and its deletion.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import type { EditionRef, EntryBody, OrderedPart } from "@civicsmith/slice-public-docket";
import { drawCaseId } from "@civicsmith/slice-publication";
import {
  type EntryFacts,
  nextEntry,
  type Publishing,
  paperOf,
  placeEntry,
  publishCase,
  type Signer,
  sealing,
  soundCase,
} from "@civicsmith/world-published/publishers";
import type { World } from "./support.ts";
import { actor, TEAM, value } from "./world.ts";

/** What a case is about: its project, its one question, and the papers its finding rests on. */
export type About = {
  readonly project: Id<string>;
  readonly question: Id<string>;
  readonly papers: readonly Id<string>[];
};

const publishing = ({ publicDocket: docket, publication, clock }: World): Publishing => ({
  docket,
  publication,
  clock,
  team: TEAM,
});
const ann = async (w: World): Promise<Signer> => ({ ctx: await w.as("ann"), member: actor("ann"), key: w.key });

/** An id for a case not yet published. */
export const newCase = (w: World): Id<"CASE"> => value(drawCaseId(w.publication));

/** Publishes a case, or the next edition of the one given, with some of its facts put in place of the usual ones. */
export async function publish(w: World, about: About, of: Id<"CASE"> = newCase(w), over: Partial<CaseDocument> = {}) {
  const [first, ...rest] = about.papers;
  assert.ok(first !== undefined, "a case rests on a paper");
  const papers = [paperOf(first), ...rest.map(paperOf)] as const;
  const doc = soundCase(publishing(w), of, { ...about, papers }, over);
  await publishCase(publishing(w), await ann(w), doc);
  return { case: of, edition: doc.edition } satisfies EditionRef;
}

/** Places an entry about a case's first edition on its docket, and answers its number. */
const place = async (w: World, of: Id<"CASE">, body: EntryBody, facts: EntryFacts): Promise<number> =>
  placeEntry(publishing(w), await ann(w), nextEntry(publishing(w), of, body), facts);

/** Places an order that seals parts of a case. */
export async function seal(w: World, of: Id<"CASE">, parts: readonly [OrderedPart, ...OrderedPart[]]): Promise<void> {
  const { body, facts } = sealing(parts);
  await place(w, of, body, facts);
}

/** Deletes a case's first edition, for an order that names it whole. */
export async function deleteEdition(w: World, of: Id<"CASE">): Promise<void> {
  const parts = [{ part: "edition" }] as const;
  const { body, facts } = sealing(parts);
  const entry = await place(w, of, { ...body, order: { effect: "delete", parts } } as EntryBody, facts);
  const ground = { is: "court_order", order: { case: of, entry } } as const;
  const reason = "A judge ordered it deleted.";
  await place(w, of, { kind: "deletion", shelf: "listed", ground, reason }, { brings: null });
}
