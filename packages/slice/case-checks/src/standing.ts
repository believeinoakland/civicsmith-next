// Whether what an owner acknowledged still stands. The one function every act, check and part asks.

import type { Instant } from "@civicsmith/kernel-grammar";
import type { Actor, Row } from "@civicsmith/kernel-store";
import { sql } from "@civicsmith/kernel-store";
import type { Acknowledged } from "@civicsmith/slice-case-check-forms";
import { type How, keptUnder, type State } from "./state.ts";
import { ACKNOWLEDGED, ACKNOWLEDGED_SALT, ACKNOWLEDGED_WORDS, CLOSED } from "./tables.ts";

/** One thing an owner may acknowledge, in one draft: the conflict with its finding, the document, how the case is marked
 *  by the owner whose word it is, or, with an empty `thing`, the member's own matter or what may give a fact about a
 *  person. */
export type Thing = {
  readonly kind: "conflict" | "self_attested" | "own_matter" | "person_facts" | "marking";
  readonly thing: string;
  readonly finding: string;
};
export type AcknowledgedAct = Acknowledged & { readonly act: number; readonly reason: string | null };
export type Standing =
  { readonly is: "none" | "ended" | "expunged" | "moved" } | { readonly is: "stands"; readonly of: AcknowledgedAct };

/** How the acknowledgment of a thing stands (the first row of the table in `state.ts`), given how the thing stands. */
export function standingOf(state: State, project: string, draft: string, of: Thing, how: Pick<How, "stood">): Standing {
  const [row] = state.rows(
    project,
    sql`SELECT a.act, s.salt, a.stood, a.by_actor, a.at, a.gone, w.reason FROM ${ACKNOWLEDGED} a LEFT JOIN ${ACKNOWLEDGED_SALT} s ON s.project = a.project AND s.act = a.act LEFT JOIN ${ACKNOWLEDGED_WORDS} w ON w.project = a.project AND w.act = a.act WHERE a.project = ${project} AND a.draft = ${draft} AND a.kind = ${of.kind} AND a.thing = ${of.thing} AND a.finding = ${of.finding} ORDER BY a.act DESC LIMIT 1`,
  );
  if (row === undefined) return { is: "none" };
  const [closed] = state.rows(
    project,
    sql`SELECT 1 AS yes FROM ${CLOSED} WHERE project = ${project} AND draft = ${draft} LIMIT 1`,
  );
  if (closed !== undefined) return { is: "ended" };
  if (Number(row.gone) === 1) return { is: "expunged" };
  if (row.salt === null || row.stood !== keptUnder(String(row.salt), how)) return { is: "moved" };
  return { is: "stands", of: actOf(row) };
}
const actOf = ({ act, by_actor: by, at, reason }: Row): AcknowledgedAct => ({
  act: Number(act),
  by: String(by) as Actor,
  at: String(at) as Instant,
  reason: reason === null ? null : String(reason),
});

/** Of the acknowledgments that a prepared case quotes, that of a thing, where its words are held and no later one took
 *  its place; `null` otherwise. How the thing stands by now is not asked: what came since makes no case untrue. */
export function acknowledgedIn(
  state: State,
  project: string,
  acts: readonly number[],
  of: Thing,
): AcknowledgedAct | null {
  const row = acts
    .map((act) => actRow(state, project, act))
    .find((one) => one?.kind === of.kind && one.thing === of.thing && one.finding === of.finding);
  if (row == null || Number(row.gone) === 1) return null;
  const [later] = state.rows(
    project,
    sql`SELECT 1 AS yes FROM ${ACKNOWLEDGED} WHERE project = ${project} AND draft = ${String(row.draft)} AND kind = ${of.kind} AND thing = ${of.thing} AND finding = ${of.finding} AND act > ${Number(row.act)} LIMIT 1`,
  );
  return later === undefined ? actOf(row) : null;
}
/** One acknowledgment by its act, `null` for none held. */
export function acknowledgedAct(state: State, project: string, act: number): (AcknowledgedAct & Thing) | null {
  const row = actRow(state, project, act);
  return row === null
    ? null
    : { ...actOf(row), kind: row.kind as Thing["kind"], thing: String(row.thing), finding: String(row.finding) };
}
function actRow(state: State, project: string, act: number): Row | null {
  const [row] = state.rows(
    project,
    sql`SELECT a.act, a.draft, a.kind, a.thing, a.finding, a.by_actor, a.at, a.gone, w.reason FROM ${ACKNOWLEDGED} a LEFT JOIN ${ACKNOWLEDGED_WORDS} w ON w.project = a.project AND w.act = a.act WHERE a.project = ${project} AND a.act = ${act}`,
  );
  return row ?? null;
}
