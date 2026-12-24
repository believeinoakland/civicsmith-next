// Who signed what, for members alone.
import type { Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type { DraftMark } from "@civicsmith/kernel-work";
import { DOCKET_PAGE_MAX, filingFor } from "@civicsmith/slice-docket";
import type { EntryRef } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { destroyed } from "./deleting.ts";
import { letInOf } from "./letting-in.ts";
import { caseOf } from "./record.ts";
import { isSession, maybe, orderAfter, positionAt, type Run, type State, saw } from "./state.ts";
import { PLACED, UNDER_WAY } from "./tables.ts";
import { addressLeft, type Keeps, type Place } from "./underway.ts";
import { accept, limitOf, refuse } from "./values.ts";

/** A row, and how it stands; `keeps` is what a placing not yet public holds, nothing once it stopped. */
type One = { readonly row: Row; readonly stands: C.PlacingShown["stands"]; readonly keeps: Partial<Keeps> | null };

function* allOf(state: State, of: C.PlacingShown["case"]): Generator<One> {
  for (const row of state.rows(sql`SELECT *, at AS signed_at FROM ${UNDER_WAY} WHERE case_id = ${of}`)) {
    const why = maybe(row.stopped) as Extract<C.PlacingShown["stands"], { is: "stopped" }>["why"] | null;
    const stands: One["stands"] =
      why === null ? { is: "going_on" } : { is: "stopped", why, at: row.stopped_at as Instant };
    yield { row, stands, keeps: JSON.parse(maybe(row.keeps) ?? "{}") };
  }
  for (const row of state.rows(sql`SELECT * FROM ${PLACED} WHERE case_id = ${of}`)) {
    const gone = row.place === "deletion" ? destroyed(state, { case: of, entry: Number(row.entry) }) : null;
    yield { row, stands: { is: "placed", at: row.at as Instant, destroyed: gone }, keeps: null };
  }
}

function printedOf(state: State, ctx: CallContext, { row, keeps }: One): C.PlacingShown["printed"] {
  const is = keeps === null ? maybe(row.printed) : (keeps.printed?.is ?? null);
  if (is !== "left_visible") return is === null ? null : { is: is as "none" | "covered" };
  const left = addressLeft(state, String(row.placing));
  return { is, reason: left !== null && saw(state, ctx, left.document) ? left.reason : null };
}
function unlawfulOf(state: State, { row, keeps }: One, by: EntryRef): C.PlacingShown["unlawful"] {
  const cause = keeps === null ? (JSON.parse(maybe(row.cause) ?? "null") as Sha256Hex[] | null) : keeps.cause;
  return cause?.map((file) => ({ file, letIn: letInOf(state, by, file) })) ?? null;
}

// canon:2dg6xp — The record states both the signer and the session that delivered an attested act
export const placingsRun: Run<typeof C.placings> = async (state, ctx, { case: asked, after, limit }) => {
  if (!isSession(ctx)) return refuse("not_a_session");
  const of = caseOf(state, asked);
  if (of === null) return refuse("case_unknown");
  const list = `placings\n${of.case}`;
  const from = orderAfter(state, list, after, Number.MAX_SAFE_INTEGER);
  if (!from.ok) return from;
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  const shownFiling = ({ filing }: Row) => {
    const its = filing === null ? null : filingFor(state.given.docket, ctx, String(filing));
    return its?.ok ? its.value.filing : null;
  };
  const rows = [...allOf(state, of.case)]
    .map((one) => ({ ...one, n: Date.parse(String(one.row.signed_at)), filing: shownFiling(one.row) }))
    .filter(({ row, filing, stands }) => stands.is === "placed" || row.filing === null || filing !== null)
    .filter(({ n }) => n < from.value)
    .sort((a, b) => b.n - a.n);
  const page = rows.slice(0, limitOf(limit, DOCKET_PAGE_MAX));
  const items = page.map((one): C.PlacingShown => {
    const { row, stands, filing } = one;
    const drafted = maybe(row.drafted);
    const entry = Number(row.entry);
    return {
      placing: String(row.placing) as C.PlacingId,
      case: of.case,
      entry,
      place: row.place as Place,
      filing,
      drafted: drafted === null ? null : (JSON.parse(drafted) as DraftMark),
      printed: printedOf(state, ctx, one),
      unlawful: unlawfulOf(state, one, { case: of.case, entry }),
      by: String(row.signer) as Actor,
      signedAt: row.signed_at as Instant,
      stands,
    };
  });
  const last = page.at(-1);
  return accept({
    items,
    next: last === undefined || page.length === rows.length ? null : positionAt(state, list, last.n),
  });
};
