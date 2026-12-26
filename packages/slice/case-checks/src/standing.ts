// Whether what an owner acknowledged still stands. The one function every act, check and part asks.

import type { Instant } from "@civicsmith/kernel-grammar";
import type { Actor } from "@civicsmith/kernel-store";
import { sql } from "@civicsmith/kernel-store";
import type { AsShown } from "@civicsmith/slice-case-evidence";
import type * as C from "../contract.ts";
import type { State } from "./state.ts";
import { ACKNOWLEDGED, ACKNOWLEDGED_WORDS, CLOSED } from "./tables.ts";

/** One thing an owner may acknowledge, in one draft: the conflict with its finding, the document, or the member's own
 *  matter, whose `thing` is empty. */
export type Thing = {
  readonly kind: "conflict" | "self_attested" | "own_matter";
  readonly thing: string;
  readonly finding: string;
};
export type AcknowledgedAct = C.Acknowledged & { readonly act: number; readonly reason: string | null };
export type Standing =
  { readonly is: "none" | "ended" | "expunged" | "moved" } | { readonly is: "stands"; readonly of: AcknowledgedAct };

/** How the acknowledgment of a thing stands (the first row of the table in `state.ts`), given how the thing stands. */
export function standingOf(state: State, project: string, draft: string, of: Thing, shown: AsShown): Standing {
  const [row] = state.rows(
    project,
    sql`SELECT a.act, a.shown, a.by_actor, a.at, a.gone, w.reason FROM ${ACKNOWLEDGED} a LEFT JOIN ${ACKNOWLEDGED_WORDS} w ON w.project = a.project AND w.act = a.act WHERE a.project = ${project} AND a.draft = ${draft} AND a.kind = ${of.kind} AND a.thing = ${of.thing} AND a.finding = ${of.finding} ORDER BY a.act DESC LIMIT 1`,
  );
  if (row === undefined) return { is: "none" };
  const [closed] = state.rows(
    project,
    sql`SELECT 1 AS yes FROM ${CLOSED} WHERE project = ${project} AND draft = ${draft} LIMIT 1`,
  );
  if (closed !== undefined) return { is: "ended" };
  if (Number(row.gone) === 1) return { is: "expunged" };
  if (row.shown !== shown) return { is: "moved" };
  const { act, by_actor: by, at, reason } = row;
  return {
    is: "stands",
    of: {
      act: Number(act),
      by: String(by) as Actor,
      at: String(at) as Instant,
      reason: reason === null ? null : String(reason),
    },
  };
}
