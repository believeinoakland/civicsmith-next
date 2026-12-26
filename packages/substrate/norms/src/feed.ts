// The feed of what was done to norms and to the facts beside them: a row told in the transaction of each act, at a
// position of its own, and read back in order. It tells ids alone and applies no sight; how a norm or a fact stands is
// never taken from it.
import type { Instant } from "@civicsmith/kernel-grammar";
import { append, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { FactKind } from "./facts.ts";
import type { SeenBy } from "./seen-once.ts";
import { canonical, json, text, textOrNull } from "./shapes.ts";
import { NormsState, runIn } from "./state.ts";
import { CHANGE, OVERRIDE, RELATION } from "./tables.ts";

/** What was done: to a norm, or to a fact of the kind given, with the norms it names, the one it is about first. */
type Done =
  | { readonly norm: string; readonly did: "declared" | "superseded" | "released" | "expunged" }
  | {
      readonly fact: string;
      readonly is: FactKind;
      readonly norms: readonly string[];
      readonly did: "recorded" | "withdrawn";
      /** By what the events it names were seen. */
      readonly seenBy: SeenBy;
    };

/** Tells what the act of this transaction did, at the instant the act keeps. Its position is the instant's
 *  milliseconds times 1,000, or the last position plus one where that is no later, so that positions only increase. */
export function tell(tx: Transaction, at: Instant, done: Done): void {
  const [last] = runIn(tx, sql`SELECT MAX(position) AS position FROM ${CHANGE}`);
  const position = Math.max(Date.parse(at) * 1000, Number(last?.position ?? 0) + 1);
  const subject =
    "norm" in done
      ? { subject: done.norm, fact_kind: null, norms: null, seen_by: null }
      : {
          subject: done.fact,
          fact_kind: done.is,
          norms: canonical([...new Set(done.norms)]),
          seen_by: Object.keys(done.seenBy).length === 0 ? null : canonical(done.seenBy),
        };
  const appended = append(tx, CHANGE, { position, ...subject, did: done.did, at });
  if (!appended.ok) throw new TypeError(`norms: what was done was not told (${appended.code})`);
}

/** By what the events of a fact were seen as it was last told of. */
export function lastSeenBy(tx: Transaction, fact: string): SeenBy {
  const [row] = runIn(
    tx,
    sql`SELECT seen_by FROM ${CHANGE} WHERE subject = ${fact} AND seen_by IS NOT NULL ORDER BY position DESC LIMIT 1`,
  );
  return row === undefined ? {} : json(row.seen_by);
}

/** The most changes one read answers. */
const CHANGES_MAX = 500;

export function normsChangedAfter(
  norms: C.Norms,
  after: C.NormsPosition | null,
  limit: number,
): { readonly changes: readonly C.NormChanged[]; readonly next: C.NormsPosition | null } {
  const state = NormsState.of(norms).serve();
  const most = Math.min(Math.trunc(limit), CHANGES_MAX);
  if (!(most >= 1)) return { changes: [], next: after };
  // A relation's and an override's row stays once withdrawn, so it always tells what it acted on.
  const changes = state
    .rows(
      sql`SELECT c.*, r.set_name, r.kind AS relation_kind, COALESCE(r.to_norm, o.target_norm) AS on_norm, COALESCE(r.to_path, o.target_path) AS on_path FROM ${CHANGE} c LEFT JOIN ${RELATION} r ON r.id = c.subject LEFT JOIN ${OVERRIDE} o ON o.id = c.subject WHERE c.position > ${after ?? 0} ORDER BY c.position LIMIT ${most}`,
    )
    .map((row) => {
      const told = { position: Number(row.position), at: text(row.at), did: text(row.did) };
      if (row.fact_kind === null) return { ...told, norm: text(row.subject) } as C.NormChanged;
      const fact = { ...told, fact: text(row.subject), is: text(row.fact_kind), norms: json(row.norms) };
      if (row.on_norm === null) return fact as C.NormChanged;
      const on = { norm: text(row.on_norm), path: textOrNull(row.on_path) };
      const kind = row.set_name === null ? {} : { set: text(row.set_name), kind: text(row.relation_kind) };
      return { ...fact, on, ...kind } as C.NormChanged;
    });
  return { changes, next: changes.at(-1)?.position ?? after };
}
