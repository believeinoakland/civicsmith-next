// Members' words: judged before anything is written, and read back by the act that wrote them. A text that was expunged
// is told as one that was there; whoever shows words asks `writtenIn`, and no other reads them.

import type { Instant } from "@civicsmith/kernel-grammar";
import type { Actor } from "@civicsmith/kernel-store";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { DraftMark } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import type { Look, Named } from "./named.ts";
import type { Did, Kept, Part, State } from "./state.ts";
import { ACT, WORDS } from "./tables.ts";
import { accept, textJudged, textOrNull } from "./values.ts";

/** A text with its mark, judged fit to keep; `null` where none was given. */
export function wordingJudged(given: C.Wording | null, most: number, field: string) {
  if (given === null) return accept<Kept | null>(null);
  const judged = textJudged(given.words, most, field);
  return judged.ok ? accept<Kept | null>({ words: judged.value, drafted: given.drafted }) : judged;
}

/** An act as it is held: what it did, and which texts it wrote. */
export type ActHeld = {
  readonly n: number;
  readonly act: C.ActId;
  readonly did: Did;
  readonly hypothesis: string | null;
  readonly kind: C.HypothesisKind | null;
  readonly by: Actor;
  readonly at: Instant;
  readonly wrote: Readonly<Partial<Record<Part, DraftMark | null>>>;
};
export const actIn = (row: Row): ActHeld => ({
  n: Number(row.n),
  act: String(row.act) as C.ActId,
  did: String(row.did) as Did,
  hypothesis: textOrNull(row.hypothesis),
  kind: textOrNull(row.kind) as C.HypothesisKind | null,
  by: String(row.by_actor) as Actor,
  at: String(row.at) as Instant,
  wrote: JSON.parse(String(row.wrote)) as ActHeld["wrote"],
});
export function actHeld(state: State, act: string): ActHeld | null {
  const [row] = state.rows(sql`SELECT * FROM ${ACT} WHERE act = ${act}`);
  return row === undefined ? null : actIn(row);
}

/** A text of an act, as it may be shown: `null` where the act wrote none; without its words once they were expunged,
 *  and from the moment a document is gone that what they are of names (`of`). */
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
export function writtenIn(look: Look, act: ActHeld, part: Part, of: readonly Named[]): C.Written | null {
  const drafted = act.wrote[part];
  if (drafted === undefined) return null;
  const [row] = look.withholds(act.at, of)
    ? []
    : look.state.rows(sql`SELECT words FROM ${WORDS} WHERE owner = ${act.act} AND part = ${part}`);
  return { act: act.act, words: row === undefined ? null : String(row.words), drafted };
}
