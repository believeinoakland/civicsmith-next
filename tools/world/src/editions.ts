// A case published as an owner publishes one: a sound document over papers of the record, signed with the owner's
// throwaway key and taken through the published record's own steps; and entries placed on its public docket. The steps
// themselves are in `tools/world-published`.
import assert from "node:assert/strict";
import { readExtent } from "@civicsmith/found-passages";
import { type Id } from "@civicsmith/kernel-grammar";
import type { EditionRef, EntryBody } from "@civicsmith/slice-public-docket";
import { drawCaseId } from "@civicsmith/slice-publication";
import {
  type Paper as Cited,
  nextEntry,
  type Publishing,
  placeEntry,
  publishCase,
  type Signer,
  soundCase,
} from "@civicsmith/world-published/publishers";
import { keyOf } from "./keys.ts";
import { paragraph } from "./slice-content.ts";
import { publishedFamilyOf } from "./slice-publication.ts";
import { actor, SECOND, value, type World } from "./world.ts";

/** Keeps bytes for an edition or an entry to carry, and answers their digest. */
export { held as carried } from "@civicsmith/world-published/publishers";

/** A paper the case rests on: a document of the record with its bytes, as `bring` answers one; the paragraph the finding
 *  cites, the first 0; and the words quoted from it. */
export type Paper = {
  readonly document: Id<string>;
  readonly bytes: Uint8Array;
  readonly para?: number;
  readonly quoted?: string;
};
/** What a case is about: its project, its one question, and the papers its finding rests on. */
export type About = {
  readonly project: Id<string>;
  readonly question: string;
  readonly papers: readonly [Paper, ...Paper[]];
  readonly words?: string;
  readonly version?: string;
  readonly claim?: string;
};

function cited({ document, bytes, para = 0, quoted }: Paper): Cited {
  const read = readExtent(paragraph(para));
  if (!read.ok) assert.fail(`paragraph ${para} is no place`);
  const words = quoted ?? new TextDecoder().decode(bytes).split("\n\n")[para]?.trim() ?? "";
  return { document, file: bytes, place: read.extent, quoted: words };
}

const publishing = (w: World): Publishing => ({ ...publishedFamilyOf(w), clock: w.clock, team: w.team() });
const signer = async (w: World, by: string): Promise<Signer> => ({
  ctx: await w.as(by),
  member: actor(by),
  key: await keyOf(w, by),
});

/** Publishes a case, or the next edition of the one given, signed by an owner of its project; `over` puts some of its
 *  facts in place of the usual ones, as what it states of an act. */
export async function published(
  w: World,
  about: About,
  {
    of,
    by = "ann",
    over = {},
  }: { readonly of?: Id<"CASE">; readonly by?: string; readonly over?: Parameters<typeof soundCase>[3] } = {},
): Promise<EditionRef> {
  const all = publishing(w);
  // An edition is signed at a later second than the one before it.
  await w.pass(SECOND);
  const [first, ...rest] = about.papers;
  const its = { ...about, question: about.question as Id<string>, papers: [cited(first), ...rest.map(cited)] as const };
  const doc = soundCase(all, of ?? value(drawCaseId(all.publication)), its, over);
  await publishCase(all, await signer(w, by), doc);
  return { case: doc.case, edition: doc.edition };
}

/** Places an entry on a case's public docket, signed by an owner. A file its body names is kept first by `carried`;
 *  `brings` is the document whose captured copy the body states, `null` where it states none. */
export async function placed(
  w: World,
  { case: of, edition }: EditionRef,
  body: EntryBody,
  brings: Id<string> | null,
  by = "ann",
): Promise<void> {
  const all = publishing(w);
  await placeEntry(all, await signer(w, by), nextEntry(all, of, body, { edition }), { brings });
}
