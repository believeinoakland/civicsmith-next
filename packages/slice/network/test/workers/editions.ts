// A sound case over records the cases hold, signed by an owner's throwaway key and taken through the published record's
// own steps.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import type { EditionRef } from "@civicsmith/slice-public-docket";
import { drawCaseId } from "@civicsmith/slice-publication";
import { type Publishing, paperOf, publishCase, type Signer, soundCase } from "@civicsmith/world-published/publishers";
import { actor, TEAM, value, type World } from "./support.ts";

/** What a case is about: its project, its one question, and the papers its finding rests on. */
export type About = {
  readonly project: Id<string>;
  readonly question: Id<string>;
  readonly papers: readonly Id<string>[];
};

const publishing = ({ docket, publication, given }: World): Publishing => ({
  docket,
  publication,
  clock: given.clock,
  team: TEAM,
});
const ana = (w: World): Signer => ({ ctx: w.ctx.ana, member: actor("ana"), key: w.key });

/** Publishes a case, or the next edition of the one given. */
export async function publish(w: World, about: About, of: Id<"CASE"> = value(drawCaseId(w.publication))) {
  const [first, ...rest] = about.papers;
  assert.ok(first !== undefined, "a case rests on a paper");
  const papers = [paperOf(first), ...rest.map(paperOf)] as const;
  const doc = soundCase(publishing(w), of, { ...about, papers });
  await publishCase(publishing(w), ana(w), doc);
  return { case: of, edition: doc.edition } satisfies EditionRef;
}
