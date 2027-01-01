// How one contribution is credited in one edition: the one reading of it, by the table in `standing.ts`. It applies no
// sight, and whose a contribution is goes to nobody but its own member.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { CreditLevel } from "@civicsmith/slice-basis";
import type { Credit } from "@civicsmith/slice-case-facts";
import type * as C from "../contract.ts";
import { type CreditStands, creditStands } from "./standing.ts";
import { runIn, type State } from "./state.ts";
import { CREDIT, CREDIT_ASK, CREDIT_SHOWN, WHOSE } from "./tables.ts";

/** Which edition of which case a draft would be, or became, as a row keeps it: the first of a case has no id until the
 *  case is prepared. A choice made for another begins again. */
export const stoodOf = (stands: C.DraftHere["stands"]): string =>
  stands.as === "new_case" || stands.edition === 1 ? "new_case" : `${stands.case} ${stands.edition}`;

/** A contribution as the rows name it: a word for a document by the document and its member, so that it is the very
 *  same one in a team's copy put back, where its id is another. */
export type Named = {
  readonly kind: "observation" | "attested" | "publishing" | "everything_else";
  readonly thing: string;
  readonly member: Actor;
};
/** The id of a member's word for a document: made under the project's secret, so that it tells neither. */
// canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
export const wordId = (state: State, project: string, document: string, member: Actor): Id<string> =>
  `WORD-${state.sealed(project, "word", [document, member]).slice(0, 32)}` as Id<string>;
/** Keeps whose a contribution reached is, so that it can be asked by its id alone. */
export function remember(
  state: State,
  project: string,
  found: readonly { readonly id: string; readonly document: string | null; readonly member: Actor }[],
): void {
  const fresh = found.filter(({ id }) => whose(state, project, id) === null);
  if (fresh.length === 0) return;
  state.transact(null, project, (tx: Transaction) => {
    for (const { id, document, member } of fresh)
      runIn(
        tx,
        sql`INSERT INTO ${WHOSE} (project, id, document, member) VALUES (${project}, ${id}, ${document}, ${member}) ON CONFLICT (project, id) DO NOTHING`,
      );
    return { ok: true, value: true } as const;
  });
}
export function whose(state: State, project: string, id: string) {
  const [row] = state.rows(
    project,
    sql`SELECT document, member FROM ${WHOSE} WHERE project = ${project} AND id = ${id}`,
  );
  if (row === undefined) return null;
  return { document: row.document === null ? null : String(row.document), member: String(row.member) as Actor };
}
/** Whether it is still held here whose a contribution is: one that was expunged as a case was read is not. */
export const isHeld = (state: State, project: string, of: C.ContributionIn): boolean =>
  "observation" in of || "attested" in of
    ? whose(state, project, "observation" in of ? of.observation : of.attested) !== null
    : true;
export function namedIn(state: State, project: string, of: C.ContributionIn): Named {
  if ("publishing" in of) return { kind: "publishing", thing: "", member: of.publishing };
  if ("everythingElse" in of) return { kind: "everything_else", thing: "", member: of.everythingElse };
  const id = "observation" in of ? of.observation : of.attested;
  const held = whose(state, project, id);
  if (held === null) throw new TypeError("case-evidence: a contribution is asked about that no case here reached");
  return held.document === null
    ? { kind: "observation", thing: id, member: held.member }
    : { kind: "attested", thing: held.document, member: held.member };
}

/** How one contribution stands, with what its rows say: the member's act by which the level in force was chosen; their
 *  last act for this edition, which an expunging is one of; the edition a level is kept from; what they chose for the
 *  last one; and when they were asked. */
export type Standing = {
  readonly stands: CreditStands;
  readonly act: number | null;
  readonly newest: number | null;
  readonly level: CreditLevel | null;
  readonly name: string | null;
  readonly at: Instant | null;
  readonly kept: number | null;
  readonly last: CreditLevel | null;
  readonly asked: Instant | null;
};
const orNull = (value: unknown) => (value === null || value === undefined ? null : String(value));
/** The name a level shows, chosen at an instant: the handle the record has, or the cover the roster had of the member then;
 *  `null` for a level that names nobody, and `undefined` for a cover that isn't held here, as in a team's copy put back
 *  without the covers. */
// canon:31kwke — Attribution level
// canon:c8qt8r — A cover is a distinguishing label, never a legal name
// canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
const nameAt = (state: State, member: Actor, level: unknown, at: Instant): string | null | undefined =>
  level === "name" ? member : level === "cover" ? (state.given.cover(member, at) ?? undefined) : null;
/** The same of the act a row tells of. */
const nameIn = (state: State, member: Actor, row: Row | undefined): string | null | undefined =>
  row === undefined ? null : nameAt(state, member, row.level, String(row.at) as Instant);

// canon:g7jv8z — A member's contribution to a published case is credited at one of four levels, chosen by the member at the act
// canon:9xr2xx — Choose how I am named for my observation in a case
export function standingOf(state: State, draft: C.DraftHere, { kind, thing, member }: Named): Standing {
  const { project, stands } = draft;
  const stood = stoodOf(stands);
  const [chose] = state.rows(
    project,
    sql`SELECT act, level, gone, at FROM ${CREDIT} WHERE project = ${project} AND draft = ${draft.draft} AND stood = ${stood} AND kind = ${kind} AND thing = ${thing} AND member = ${member} ORDER BY act DESC LIMIT 1`,
  );
  const [shown] =
    stands.as === "new_case"
      ? []
      : state.rows(
          project,
          sql`SELECT act, level, gone, at, edition FROM ${CREDIT_SHOWN} WHERE project = ${project} AND case_id = ${stands.case} AND edition = ${stands.edition - 1} AND kind = ${kind} AND thing = ${thing} AND member = ${member}`,
        );
  const asked = askOf(state, draft, { kind, thing, member }, "first");
  // One whose words were expunged can be kept no more, nor one under a cover that isn't held here: of either its member is
  // asked anew.
  const isWhole = (row: Row) => Number(row.gone) === 0 && nameIn(state, member, row) !== undefined;
  const at = creditStands({
    chose: chose === undefined ? null : isWhole(chose) ? "chosen" : "gone",
    shownBefore: shown !== undefined && isWhole(shown) && (kind === "observation" || kind === "attested"),
    asked: asked !== null,
  });
  const row = at === "chosen" ? chose : at === "none" ? undefined : shown;
  return {
    stands: at,
    act: row === undefined ? null : Number(row.act),
    newest: chose === undefined ? null : Number(chose.act),
    level: orNull(row?.level) as CreditLevel | null,
    name: nameIn(state, member, row) ?? null,
    at: orNull(row?.at) as Instant | null,
    kept: at === "kept" || at === "kept_asked" ? Number(shown?.edition) : null,
    last: orNull(shown?.level) as CreditLevel | null,
    asked: asked?.at ?? null,
  };
}
/** The first or the last request put to a member for a contribution to the edition a draft would be. */
export function askOf(
  state: State,
  { project, draft, stands }: C.DraftHere,
  { kind, thing, member }: Named,
  which: "first" | "last",
) {
  const rows = state.rows(
    project,
    sql`SELECT ask, act, at FROM ${CREDIT_ASK} WHERE project = ${project} AND member = ${member} AND draft = ${draft} AND kind = ${kind} AND thing = ${thing} AND stood = ${stoodOf(stands)} ORDER BY act`,
  );
  const row = which === "first" ? rows[0] : rows.at(-1);
  return row === undefined ? null : { ask: String(row.ask), act: Number(row.act), at: String(row.at) as Instant };
}
export const creditOfLevel = (level: CreditLevel, name: string | null): Credit =>
  level === "team" || level === "project" ? { level } : { level, name: name ?? "" };

/** How a contribution is credited, for the packages that compose and judge it; one that `isHeld`. */
export function heldCredit(state: State, draft: C.DraftHere, of: C.ContributionIn): C.CreditHeld {
  const named = namedIn(state, draft.project, of);
  const { stands, level, name, kept, asked } = standingOf(state, draft, named);
  // Whoever chose nothing for everything else is credited to the team.
  const credit =
    level !== null
      ? creditOfLevel(level, name)
      : named.kind === "everything_else"
        ? ({ level: "team" } as const)
        : null;
  return { of, by: named.member, credit, chosen: stands === "chosen", kept, asked };
}
