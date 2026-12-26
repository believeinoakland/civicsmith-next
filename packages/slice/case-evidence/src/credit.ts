// How one contribution is credited in one edition: the one reading of it, by the table in `standing.ts`. It applies no
// sight, and whose a contribution is goes to nobody but its own member.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { type Actor, sql, type Transaction } from "@civicsmith/kernel-store";
import type { CreditLevel } from "@civicsmith/slice-basis";
import type { Credit } from "@civicsmith/slice-case-facts";
import type * as C from "../contract.ts";
import { type CreditStands, creditStands } from "./standing.ts";
import { runIn, type State } from "./state.ts";
import { CREDIT, CREDIT_ASK, CREDIT_SHOWN, CREDIT_WORDS, WHOSE } from "./tables.ts";

/** Which edition of which case a draft would be, as a row keeps it. A choice made for another begins again. */
export const stoodOf = (stands: C.DraftHere["stands"]): string =>
  stands.as === "new_case" ? "new_case" : `${stands.case} ${stands.edition}`;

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

/** How one contribution stands, with what its rows say: the act that chose it, what the last edition showed of it, and
 *  when its member was asked. */
export type Standing = {
  readonly stands: CreditStands;
  readonly act: number | null;
  readonly level: CreditLevel | null;
  readonly name: string | null;
  readonly at: Instant | null;
  readonly kept: number | null;
  readonly last: CreditLevel | null;
  readonly asked: Instant | null;
};
const orNull = (value: unknown) => (value === null || value === undefined ? null : String(value));

// canon:g7jv8z — A member's contribution to a published case is credited at one of four levels, chosen by the member at the act
// canon:9xr2xx — Choose how I am named for my observation in a case
export function standingOf(state: State, draft: C.DraftHere, { kind, thing, member }: Named): Standing {
  const { project, stands } = draft;
  const stood = stoodOf(stands);
  const [chose] = state.rows(
    project,
    sql`SELECT c.act, c.level, c.gone, c.at, w.name, w.act AS worded FROM ${CREDIT} c LEFT JOIN ${CREDIT_WORDS} w ON w.project = c.project AND w.act = c.act WHERE c.project = ${project} AND c.draft = ${draft.draft} AND c.stood = ${stood} AND c.kind = ${kind} AND c.thing = ${thing} AND c.member = ${member} ORDER BY c.act DESC LIMIT 1`,
  );
  const [shown] =
    stands.as === "new_case"
      ? []
      : state.rows(
          project,
          sql`SELECT level, name, at, edition FROM ${CREDIT_SHOWN} WHERE project = ${project} AND case_id = ${stands.case} AND edition = ${stands.edition - 1} AND kind = ${kind} AND thing = ${thing} AND member = ${member}`,
        );
  const [asked] = state.rows(
    project,
    sql`SELECT at FROM ${CREDIT_ASK} WHERE project = ${project} AND draft = ${draft.draft} AND stood = ${stood} AND kind = ${kind} AND thing = ${thing} AND member = ${member} ORDER BY at LIMIT 1`,
  );
  // One whose name or cover was expunged from the edition's own row can be kept no more.
  const whole = shown !== undefined && (shown.name !== null || shown.level === "team" || shown.level === "project");
  const at = creditStands({
    chose: chose === undefined ? null : Number(chose.gone) === 1 ? "gone" : "chosen",
    shownBefore: whole && (kind === "observation" || kind === "attested"),
    asked: asked !== undefined,
  });
  const row = at === "chosen" ? chose : at === "none" ? undefined : shown;
  return {
    stands: at,
    act: chose === undefined ? null : Number(chose.act),
    level: orNull(row?.level) as CreditLevel | null,
    name: orNull(row?.name),
    at: orNull(row?.at) as Instant | null,
    kept: at === "kept" || at === "kept_asked" ? Number(shown?.edition) : null,
    last: orNull(shown?.level) as CreditLevel | null,
    asked: orNull(asked?.at) as Instant | null,
  };
}
export const creditOfLevel = (level: CreditLevel, name: string | null): Credit =>
  level === "team" || level === "project" ? { level } : { level, name: name ?? "" };

/** How a contribution is credited, for the packages that compose and judge it. */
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
