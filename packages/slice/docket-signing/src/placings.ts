// What was signed for a case's docket and by whom, as members see it.
import type { NotASession } from "@civicsmith/kernel-authority";
import { compareInstants, type Id, type Instant, parseId, parseInstant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type { DraftId, DraftMark } from "@civicsmith/kernel-work";
import { DOCKET_PAGE_MAX, type DocketPageOf, type FilingId, filingFor } from "@civicsmith/slice-docket";
import type { HomeDetailsPrinted } from "@civicsmith/slice-docket-documents";
import { CASE_KIND, destroyedAt, editionsOf } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { PLACING_ID } from "./declare.ts";
import { isSession, type State } from "./state.ts";
import { LET_IN, PLACED, REASONS, UNDER_WAY } from "./tables.ts";
import { accept, refuse } from "./values.ts";

/** How many placings are read at a time until a page is full. */
const BATCH = 50;

/** A position names the last placing a page gave and when it was signed, both of which that page showed; by the time
 *  it is still found where the placing was refused since, and is kept no more. */
const positionOf = (one: C.PlacingShown): string => `${one.placing}~${one.signedAt}`;
/** The place in the order they were signed before which a page begins, or `null` for a text that is no position. */
function placeBefore(state: State, of: Id<"CASE">, after: string | null): number | null {
  if (after === null) return Number.MAX_SAFE_INTEGER;
  const [placing = "", signed = "", ...more] = after.split("~");
  const at = parseInstant(signed);
  if (more.length > 0 || !at.ok || !parseId(PLACING_ID, placing).ok) return null;
  const every = [UNDER_WAY, PLACED].flatMap((from) =>
    state.rows(sql`SELECT placing, n, signed_at FROM ${from} WHERE case_id = ${of}`),
  );
  const named = every.find((row) => row.placing === placing);
  if (named !== undefined) return Number(named.n);
  const before = every.filter((row) => compareInstants(String(row.signed_at) as Instant, at.value) <= 0);
  return 1 + Math.max(0, ...before.map((row) => Number(row.n)));
}

/** That an owner has let in again what an entry deleted, with why, or `null` where none has. One that a stopped call left
 *  `said` is shown, since its reason is kept to be read. */
// canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
function letInOf(state: State, of: string, entry: number): C.PlacingShown["letIn"] {
  const [row] = state.rows(
    sql`SELECT l.by_actor, l.at, r.words FROM ${LET_IN} l LEFT JOIN ${REASONS} r ON r.kind = 'let_in' AND r.which = l.case_id || '#' || l.entry WHERE l.case_id = ${of} AND l.entry = ${entry}`,
  );
  if (row === undefined) return null;
  const reason = row.words === null ? null : String(row.words);
  return { reason, by: String(row.by_actor) as Actor, at: String(row.at) as Instant };
}

/** A placing as a call may see it, or `null` where it isn't told of it: one whose filing it may not see, until that is
 *  public. */
// canon:2dg6xp — The record states both the signer and the session that delivered an attested act
function shown(state: State, ctx: CallContext, row: Row): C.PlacingShown | null {
  const filing = row.filing === null ? null : String(row.filing);
  const seen = filing !== null && filingFor(state.given.docket, ctx, filing).ok ? (filing as FilingId) : null;
  const isPublic = row.state === "placed";
  if (filing !== null && seen === null && !isPublic) return null;
  const [of, entry] = [String(row.case_id) as Id<"CASE">, Number(row.entry)];
  const isDeletion = row.place === "deletion";
  const stands = (): C.PlacingShown["stands"] => {
    if (row.state === "going_on") return { is: "going_on" };
    const at = String(row.ended_at) as Instant;
    if (!isPublic) return { is: "stopped", why: String(row.why) as C.PlaceRefused, at };
    const destroyed = isDeletion ? destroyedAt(state.given.publication, { case: of, entry }) : null;
    return { is: "placed", at, destroyed };
  };
  // canon:711200 — A published case says, from the record, which of its parts the assistant drafted
  const drafted: DraftMark | null =
    row.draft === null ? null : { draft: String(row.draft) as DraftId, edited: Boolean(row.edited) };
  return {
    placing: String(row.placing) as C.PlacingId,
    case: of,
    entry,
    place: String(row.place) as C.EntryAsked["place"],
    filing: seen,
    drafted,
    printed: row.printed === null ? null : { is: String(row.printed) as HomeDetailsPrinted["is"] },
    letIn: isDeletion && isPublic ? letInOf(state, of, entry) : null,
    by: String(row.by_actor) as Actor,
    signedAt: String(row.signed_at) as Instant,
    stands: stands(),
  };
}

export async function placingsRun(
  state: State,
  ctx: CallContext,
  args: { readonly case: string; readonly after: string | null; readonly limit: number },
) {
  if (!isSession(ctx)) return refuse("not_a_session" satisfies NotASession);
  const of = parseId(CASE_KIND, args.case);
  if (!of.ok || editionsOf(state.given.publication, of.value).length === 0) return refuse("case_unknown");
  let before = placeBefore(state, of.value, args.after);
  if (before === null) return refuse("position_malformed");
  const limit = Number.isSafeInteger(args.limit) ? Math.min(Math.max(args.limit, 1), DOCKET_PAGE_MAX) : 1;
  const items: C.PlacingShown[] = [];
  // One more than a page holds, so that whether another follows is told of what the call may see alone.
  while (items.length <= limit) {
    const rows = state.rows(
      sql`SELECT placing, n, case_id, entry, place, filing, draft, edited, printed, by_actor, signed_at, state, why, ended_at FROM ${UNDER_WAY} WHERE case_id = ${of.value} AND n < ${before} UNION ALL SELECT placing, n, case_id, entry, place, filing, draft, edited, printed, by_actor, signed_at, 'placed' AS state, NULL AS why, placed_at AS ended_at FROM ${PLACED} WHERE case_id = ${of.value} AND n < ${before} ORDER BY n DESC LIMIT ${BATCH}`,
    );
    items.push(...rows.flatMap((row) => shown(state, ctx, row) ?? []));
    if (rows.length < BATCH) break;
    before = Number(rows.at(-1)?.n);
  }
  const page = items.slice(0, limit);
  const last = page.at(-1);
  const next = items.length > limit && last !== undefined ? positionOf(last) : null;
  return accept<DocketPageOf<C.PlacingShown>>({ items: page, next });
}
