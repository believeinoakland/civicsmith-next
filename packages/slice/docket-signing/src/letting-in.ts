// What was deleted as unlawful to hold, let in again.
import { holdersOf } from "@civicsmith/intake-capture";
import type { Id, Instant, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import { type EntryRef, letInAgain, unlawfulOver } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { caseOf, entryAt } from "./record.ts";
import { addTo, isSession, maybe, ownerRefused, type Run, type State, sees } from "./state.ts";
import { LET_IN, LET_IN_REASON, PLACED, SESSION } from "./tables.ts";
import { accept, must, refuse } from "./values.ts";

/** That a file was let in again: who, when and why, `null` once the reason was expunged; or `null`. */
export function letInOf(
  state: State,
  { case: of, entry }: EntryRef,
  cause: string,
): NonNullable<C.PlacingShown["unlawful"]>[number]["letIn"] {
  const [row] = state.rows(
    sql`SELECT by_actor, at FROM ${LET_IN} WHERE case_id = ${of} AND entry = ${entry} AND cause = ${cause}`,
  );
  if (row === undefined) return null;
  return { reason: reasonOf(state, of, entry, cause)?.words ?? null, by: row.by_actor as Actor, at: row.at as Instant };
}
/** Why a file was let in, with the document it is of, `null` where that isn't known. */
export function reasonOf(state: State, of: string, entry: number, cause: string) {
  const [row] = state.rows(
    sql`SELECT document, words FROM ${LET_IN_REASON} WHERE case_id = ${of} AND entry = ${entry} AND cause = ${cause}`,
  );
  return row === undefined ? null : { document: maybe(row.document) as Id<string> | null, words: String(row.words) };
}

type Material = Parameters<Run<typeof C.letMaterialIn>>[2]["material"];
type Lifted = { readonly by: EntryRef; readonly cause: Sha256Hex; readonly document: Id<string> | null };
type Refusals =
  | "not_a_session"
  | "not_an_owner"
  | "case_unknown"
  | "entry_unknown"
  | "cause_unknown"
  | "document_unknown"
  | "not_refused";
/** Which deletion, by which file, is lifted. Whoever owns no project of its case isn't told what its cause was. */
function lifted(state: State, ctx: CallContext, material: Material): Outcome<Lifted, Refusals> {
  if (!isSession(ctx)) return refuse("not_a_session");
  const mayLift = (of: string) => {
    const held = caseOf(state, of);
    return held === null ? "case_unknown" : ownerRefused(state, ctx, held.project);
  };
  if ("document" in material) {
    const document = material.document as Id<string>;
    if (!sees(state, ctx, document)) return refuse("document_unknown");
    const over = unlawfulOver(state.given.publication, document);
    if (over === null) return refuse("not_refused");
    const refused = mayLift(over.by.case);
    return refused === null ? accept({ ...over, document }) : refuse(refused);
  }
  const { entry } = material;
  const by = { case: material.case as Id<"CASE">, entry };
  const cause = material.cause as Sha256Hex;
  const refused = mayLift(by.case);
  if (refused !== null) return refuse(refused);
  const kind = entryAt(state, by.case, entry)?.kind;
  if (kind !== "deletion" && kind !== "copy_deletion") return refuse("entry_unknown");
  const [row] = state.rows(sql`SELECT cause FROM ${PLACED} WHERE case_id = ${by.case} AND entry = ${entry}`);
  const causes: readonly string[] | null = JSON.parse(maybe(row?.cause) ?? "null");
  if (causes?.includes(cause) !== true) return refuse("cause_unknown");
  return accept({ by, cause, document: documentOf(state, by, cause) });
}
/** The document that a deletion's cause is a file of, where the record still tells. */
function documentOf(state: State, by: EntryRef, cause: Sha256Hex): Id<string> | null {
  const isIts = (document: Id<string>) => {
    const over = unlawfulOver(state.given.publication, document);
    return over?.cause === cause && over.by.case === by.case && over.by.entry === by.entry;
  };
  const carried = state
    .rows(sql`SELECT DISTINCT document FROM ${PLACED} WHERE carried = ${cause} AND document IS NOT NULL`)
    .map(({ document }) => String(document) as Id<string>);
  return [...holdersOf(state.given.capturing, cause).map(({ document }) => document), ...carried].find(isIts) ?? null;
}

// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
// canon:xx89t3 — Every authored act is attributed
export const letMaterialInRun: Run<typeof C.letMaterialIn> = async (state, ctx, { material, reason: written }) => {
  const its = lifted(state, ctx, material);
  if (!its.ok) return its;
  const { by, cause, document } = its.value;
  const { case: case_id, entry } = by;
  const reason = state.words(written, "reason");
  if (reason === null) return refuse("text_malformed");
  // The reason is committed before anything is let in, so that a stop between lets nothing in without one.
  if (letInOf(state, by, cause) === null)
    state.transact(ctx, (tx) => {
      const at = state.instant();
      addTo(tx, LET_IN, { case_id, entry, cause, by_actor: ctx.caller, at });
      addTo(tx, LET_IN_REASON, { case_id, entry, cause, document, words: reason });
      if (ctx.session !== null) addTo(tx, SESSION, { act: `${case_id}#${entry}#${cause}`, session: ctx.session });
      return accept(true);
    });
  must(letInAgain(state.given.publication, by, cause, ctx.caller), "letting in a deletion's own cause, by an owner");
  const kept = letInOf(state, by, cause);
  if (kept === null) throw new TypeError("docket signing: what was let in is not held");
  return accept({ by, cause, at: kept.at });
};
