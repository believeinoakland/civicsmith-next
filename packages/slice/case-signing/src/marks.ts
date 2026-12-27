// The marks by which what a case withholds the source of is known again. The record's own digest of it is never kept,
// since whoever has the file could test that against the team's copy once the document is expunged; what is kept is that
// digest keyed by a secret of the project's, and everything that is compared is compared as such.
import { type Branded, type Id, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { runIn, type State } from "./state.ts";
import { MARK_KEY } from "./tables.ts";
import { accept } from "./values.ts";

export type Mark = Branded<string, "Mark">;

const secretHeld = (state: State, project: Id<string>): string | null => {
  const [row] = state.rows(project, sql`SELECT secret FROM ${MARK_KEY} WHERE project = ${project}`);
  return row === undefined ? null : String(row.secret);
};
const under = (secret: string, digests: readonly Sha256Hex[]): readonly Mark[] =>
  digests.map((digest) => sha256(`${secret}\nwithheld\n${digest}`) as string as Mark);

/** The marks of these digests, to be compared with those kept and never to be kept: where no secret is held no mark is
 *  either, or none that can be read, and any secret serves. It writes nothing, so a look may ask it. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export const marksOf = (state: State, project: Id<string>, digests: readonly Sha256Hex[]): readonly Mark[] =>
  under(secretHeld(state, project) ?? "", digests);

/** The marks of these digests, to be kept. The secret is drawn at the first of them, in a commit of its own, and never
 *  before, since a copy is put back only where nothing is written. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function marksToKeep(
  state: State,
  ctx: CallContext,
  project: Id<string>,
  digests: readonly Sha256Hex[],
): readonly Mark[] {
  if (digests.length === 0) return [];
  const held = secretHeld(state, project);
  if (held !== null) return under(held, digests);
  const bytes = new Uint8Array(32);
  state.given.randomness.fill(bytes);
  const secret = sha256(bytes);
  state.transact(project, ctx, (tx) => {
    runIn(tx, sql`INSERT INTO ${MARK_KEY} (project, secret) VALUES (${project}, ${secret})`);
    return accept(true);
  });
  return under(secret, digests);
}
