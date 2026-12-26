// A sound case over records the cases hold, signed by an owner's throwaway key and taken through the published record's
// own steps; and the deletion of a document of it.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import type { EditionRef } from "@civicsmith/slice-public-docket";
import { drawCaseId } from "@civicsmith/slice-publication";
import {
  held,
  nextEntry,
  type Publishing,
  paperOf,
  placeEntry,
  publishCase,
  type Signer,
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

/** Deletes a document from a case's first edition, as unlawful to hold. */
export async function deleteDocument(w: World, of: Id<"CASE">, document: Id<string>): Promise<void> {
  const body = {
    kind: "document_deletion",
    shelf: "listed",
    material: held(paperOf(document).file),
    ground: { is: "unlawful_to_hold" },
    reason: "Nobody may hold it.",
  } as const;
  await placeEntry(publishing(w), await ann(w), nextEntry(publishing(w), of, body), { brings: null });
}
