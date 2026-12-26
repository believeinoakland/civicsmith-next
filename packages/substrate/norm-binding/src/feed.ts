// The feed of what was done to adoptions, impositions and benchmark declarations: a row told in the transaction of each
// act, at a position of its own, and read back in order. It tells ids alone and applies no sight; a fact's kind is read
// from it by the fact's id, its body from the row that keeps it, and how the fact stands from neither.
import type { Instant } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { SeenBy } from "./seen-once.ts";
import { canonical, json, text } from "./shapes.ts";
import { appendRow, BindingState, runIn } from "./state.ts";
import { CHANGE, TABLE_OF } from "./tables.ts";

/** What a fact held here is. */
export type FactKind = C.BindingChanged["is"];

/** Tells what the act of this transaction did to a fact, with the norms it names, the one it is of first, at the
 *  instant the act keeps. Its position is the instant's milliseconds times 1,000, or the last position plus one where
 *  that is no later, so that positions only increase. */
export function tell(
  tx: Transaction,
  at: Instant,
  done: {
    readonly fact: string;
    readonly is: FactKind;
    readonly norms: readonly string[];
    readonly did: C.BindingChanged["did"];
    /** By what the events it names were seen. */
    readonly seenBy: SeenBy;
  },
): void {
  const [last] = runIn(tx, sql`SELECT MAX(position) AS position FROM ${CHANGE}`);
  appendRow(tx, CHANGE, {
    position: Math.max(Date.parse(at) * 1000, Number(last?.position ?? 0) + 1),
    subject: done.fact,
    fact_kind: done.is,
    norms: canonical([...new Set(done.norms)]),
    did: done.did,
    at,
    seen_by: Object.keys(done.seenBy).length === 0 ? null : canonical(done.seenBy),
  });
}

/** What the fact of the id is, or `null` where none held here has it. */
export function factKind(state: BindingState, id: string): FactKind | null {
  const [told] = state.rows(sql`SELECT fact_kind FROM ${CHANGE} WHERE subject = ${id} LIMIT 1`);
  return told === undefined ? null : (text(told.fact_kind) as FactKind);
}

/** The body a fact is about, by the row that is kept, a withdrawn one's too. */
function bodyOf(state: BindingState, is: FactKind, fact: string): C.BindingChanged["body"] {
  const [row] = state.rows(sql`SELECT body FROM ${TABLE_OF[is]} WHERE id = ${fact}`);
  if (row === undefined) throw new TypeError("norm-binding: a fact was told of that is kept nowhere");
  return text(row.body) as C.BindingChanged["body"];
}

/** The most changes one read answers. */
const CHANGES_MAX = 500;

export function bindingsChangedAfter(
  bindings: C.NormBindings,
  after: C.BindingPosition | null,
  limit: number,
): { readonly changes: readonly C.BindingChanged[]; readonly next: C.BindingPosition | null } {
  const state = BindingState.of(bindings).serve();
  const most = Math.min(Math.trunc(limit), CHANGES_MAX);
  if (!(most >= 1)) return { changes: [], next: after };
  const changes = state
    .rows(sql`SELECT * FROM ${CHANGE} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${most}`)
    .map((row): C.BindingChanged => {
      const [fact, is] = [text(row.subject) as C.BindingFactId, text(row.fact_kind) as FactKind];
      return {
        position: Number(row.position) as C.BindingPosition,
        at: text(row.at) as C.BindingChanged["at"],
        fact,
        is,
        norms: json(row.norms),
        body: bodyOf(state, is, fact),
        did: text(row.did) as C.BindingChanged["did"],
      };
    });
  return { changes, next: changes.at(-1)?.position ?? after };
}
