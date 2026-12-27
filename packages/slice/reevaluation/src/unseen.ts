// What a cause is known by to whoever sees one side of a conflict alone. When such a conflict began, or its side was found
// wrong, says something of the other side, so no such instant is told, and none may be found by trying: an id made of
// one, or of a count, would be. So each beginning has a name drawn at random, as it is first asked for, whoever asks.
import { type Instant, sha256 } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { causeId } from "./causes.ts";
import { runIn, type State } from "./state.ts";
import { BEGUN } from "./tables.ts";
import { accept } from "./values.ts";

export type UnseenCode = Extract<C.CauseCode, `${string}_unseen`>;
/** One time that a conflict began, or its side was found wrong. */
export type Beginning = { readonly thing: string; readonly since: Instant };

function nameHeld(state: State, question: string, { thing, since }: Beginning): string | null {
  const [row] = state.rows(
    sql`SELECT name FROM ${BEGUN} WHERE question = ${question} AND thing = ${thing} AND since = ${since}`,
  );
  return row === undefined ? null : String(row.name);
}
/** The id of such a cause, or `null` where nobody was ever told of it, so that nobody closed it either. */
export function unseenIdHeld(state: State, question: string, code: UnseenCode, beginning: Beginning): C.CauseId | null {
  const name = nameHeld(state, question, beginning);
  return name === null ? null : causeId(question, code, beginning.thing, name);
}
/** What the id of such a cause is made of, as its move: the name of the beginning, drawn where it has none. */
// canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
export function unseenMove(state: State, question: string, beginning: Beginning): string {
  const held = nameHeld(state, question, beginning);
  if (held !== null) return held;
  const bytes = new Uint8Array(32);
  state.given.randomness.fill(bytes);
  const name = sha256(bytes);
  const { thing, since } = beginning;
  state.transact(null, (tx) => {
    runIn(
      tx,
      sql`INSERT INTO ${BEGUN} (question, thing, since, name) VALUES (${question}, ${thing}, ${since}, ${name})`,
    );
    return accept(true);
  });
  return name;
}
