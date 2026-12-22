// The passages an act newly cites, judged by the record as they are cited: each document released for use, each passage
// inside it. The record's judgment is waited for, so an act is judged whole, waits, and is judged again in the one turn
// that writes it. A passage whose place cannot be told is admitted, and held beside the fact so that its reads say so.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible, readPassage } from "@civicsmith/kernel-record";
import { append, sql, type Transaction } from "@civicsmith/kernel-store";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { canonical, json } from "./shapes.ts";
import type { NormsState } from "./state.ts";
import { PLACE_UNDETERMINED, PROPOSAL } from "./tables.ts";
import type { Taking } from "./uptake.ts";

/** Judges each passage once, in the order given, and answers those whose place cannot be told, or the first refusal.
 *  A use is asked for again when the last is judged, since it may be withdrawn while the others were waited for. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
export async function citedJudged(
  state: NormsState,
  ctx: CallContext,
  passages: readonly CitedPassage[],
): Promise<Outcome<C.PlaceUndetermined, C.PassageUnknown | C.CitationRefused>> {
  const each = new Map(passages.map((one) => [canonical(one), one]));
  const undetermined: CitedPassage[] = [];
  for (const one of each.values()) {
    const document = one.document as Id<string>;
    const read = await readPassage(state.record, ctx, { document, extent: one.extent as never }, null);
    if (!read.ok) return refuse(read.code);
    if (read.value.holds === false) return refuse("passage_outside_document");
    if (read.value.holds === null) undetermined.push(one);
  }
  for (const document of new Set(passages.map((one) => one.document))) {
    const held = heldAndVisible(state.record, ctx, document as Id<string>);
    if (!held.ok || held.value.held !== "bundle") return refuse("passage_unknown");
    if (!held.value.inUse) return refuse("document_not_in_use");
  }
  return accept(undetermined);
}

/** An act judged and ready to be written: every passage it cites, and its write, given those whose place could not be
 *  told. */
export type Ready<T, Codes extends string, D extends object = Record<never, never>> = Outcome<
  {
    readonly cites: readonly CitedPassage[];
    readonly write: (undetermined: C.PlaceUndetermined) => Outcome<T, Codes, D>;
  },
  Codes,
  D
>;

/** Runs an act that cites: judges it, asks the record of its passages, then judges it again and writes it with nothing
 *  between, so what changed during the wait (a norm superseded, a fact withdrawn, the proposal taken up) is seen. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export async function acted<T, Codes extends string, D extends object>(
  state: NormsState,
  ctx: CallContext,
  taking: null,
  judge: () => Ready<T, Codes, D>,
): Promise<Outcome<T, Codes | C.CitationRefused, D>>;
export async function acted<T, Codes extends string, D extends object>(
  state: NormsState,
  ctx: CallContext,
  taking: Taking | null,
  judge: () => Ready<T, Codes, D>,
): Promise<Outcome<T, Codes | C.CitationRefused | C.ProposalAdopted, D>>;
export async function acted<T, Codes extends string, D extends object>(
  state: NormsState,
  ctx: CallContext,
  taking: Taking | null,
  judge: () => Ready<T, Codes, D>,
): Promise<Outcome<T, Codes | C.CitationRefused | C.ProposalAdopted, D>> {
  const first = judge();
  if (!first.ok) return first;
  const cited = await citedJudged(state, ctx, first.value.cites);
  const now = judge();
  if (!now.ok) return now;
  if (!cited.ok) {
    // The act names an unseen document in its own code, so one that goes unseen during the wait is refused just above.
    if (cited.code === "passage_unknown")
      throw new TypeError("norms: the record does not know a passage whose document the call sees");
    return refuse(cited.code) as Outcome<T, C.CitationRefused, D>;
  }
  // canon:dt3xpm — A proposal becomes a norm only by a member's adopting act, and at most once
  if (taking !== null && takenUp(state, taking.id))
    return refuse("proposal_adopted") as Outcome<T, C.ProposalAdopted, D>;
  return now.value.write(cited.value);
}

const takenUp = (state: NormsState, id: string): boolean =>
  state.rows(sql`SELECT id FROM ${PROPOSAL} WHERE id = ${id} AND adopted_as IS NOT NULL`).length > 0;

/** Holds the passages of a norm, a fact or a proposal whose place could not be told; nothing where there are none. */
export function holdUndetermined(tx: Transaction, subject: string, passages: C.PlaceUndetermined): void {
  if (passages.length === 0) return;
  const appended = append(tx, PLACE_UNDETERMINED, { subject, passages: canonical(passages) });
  if (!appended.ok) throw new TypeError(`norms: passages of no known place were refused (${appended.code})`);
}

/** Those passages as the call may read them: each in a document it may see. */
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function undeterminedOf(state: NormsState, ctx: CallContext, subject: string): C.PlaceUndetermined {
  const [row] = state.rows(sql`SELECT passages FROM ${PLACE_UNDETERMINED} WHERE subject = ${subject}`);
  if (row === undefined) return [];
  return json<C.PlaceUndetermined>(row.passages).filter((one) => state.sees(ctx, one.document));
}
