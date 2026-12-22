// The passages an act newly cites, judged by the record as they are cited: each document released for use, each passage
// inside it. The record's judgment is waited for, so an act is judged whole, waits, and is judged again in the one turn
// that writes it, each passage on its document's version live in that turn. A passage whose place cannot be told is admitted, and held beside the fact so that its reads say so.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible, readBundle, readPassage } from "@civicsmith/kernel-record";
import { append, sql, type Transaction } from "@civicsmith/kernel-store";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { canonical, json } from "./shapes.ts";
import type { NormsState } from "./state.ts";
import { PLACE_UNDETERMINED, PROPOSAL } from "./tables.ts";
import type { Taking } from "./uptake.ts";

/** What the record judged of each passage, by the passage: the version of its document judged, and whether that version
 *  holds it, `null` where it cannot tell. */
type Judged = Map<string, { readonly version: string; readonly holds: boolean | null }>;

/** The live version of a passage's document, or `null` where the call may not see it. */
function liveVersion(state: NormsState, ctx: CallContext, one: CitedPassage): string | null {
  const view = readBundle(state.record, ctx, one.document as Id<string>);
  return view.ok ? view.value.version : null;
}

/** Asks the record of each passage not yet judged on its document's live version, in the order given, and keeps what
 *  it answers; or the first refusal. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
async function ask(
  state: NormsState,
  ctx: CallContext,
  passages: readonly CitedPassage[],
  judged: Judged,
): Promise<Outcome<true, C.PassageUnknown | C.CitationRefused>> {
  for (const one of passages) {
    const known = judged.get(canonical(one));
    if (known !== undefined && known.version === liveVersion(state, ctx, one)) continue;
    const passage = { document: one.document as Id<string>, extent: one.extent as never };
    const read = await readPassage(state.record, ctx, passage, null);
    if (!read.ok) return refuse(read.code);
    if (read.value.holds === false) return refuse("passage_outside_document");
    judged.set(canonical(one), { version: read.value.version, holds: read.value.holds });
  }
  return accept(true);
}

/** The passages whose place cannot be told, once each is judged on its document's live version and each document is in
 *  use, since one may be revised or withdrawn while the others were waited for; `null` where one must be asked of. It
 *  waits for nothing, so its answer stands in the turn that asks it. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
function settled(
  state: NormsState,
  ctx: CallContext,
  passages: readonly CitedPassage[],
  judged: Judged,
): Outcome<C.PlaceUndetermined, C.CitationRefused> | null {
  const undetermined = new Map<string, CitedPassage>();
  for (const one of passages) {
    const known = judged.get(canonical(one));
    if (known === undefined || known.version !== liveVersion(state, ctx, one)) return null;
    if (known.holds === null) undetermined.set(canonical(one), one);
  }
  for (const document of new Set(passages.map((one) => one.document))) {
    const held = heldAndVisible(state.record, ctx, document as Id<string>);
    if (!held.ok || held.value.held !== "bundle" || !held.value.inUse) return refuse("document_not_in_use");
  }
  return accept([...undetermined.values()]);
}

/** Judges each passage, again where its document is revised meanwhile, and answers those whose place cannot be told, or
 *  the first refusal. */
export async function citedJudged(
  state: NormsState,
  ctx: CallContext,
  passages: readonly CitedPassage[],
): Promise<Outcome<C.PlaceUndetermined, C.PassageUnknown | C.CitationRefused>> {
  const judged: Judged = new Map();
  for (;;) {
    const answer = settled(state, ctx, passages, judged);
    if (answer !== null) return answer;
    const asked = await ask(state, ctx, passages, judged);
    if (!asked.ok) return asked;
  }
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
 *  between, so what changed during the wait (a norm superseded, a fact withdrawn, a document revised, the proposal
 *  taken up) is seen. A document revised meanwhile is asked of again, so what is written was judged on the version it
 *  is written from. */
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
  // A proposal another member took up in the wait is told as such, before what their act changed can refuse this one.
  // canon:dt3xpm — A proposal becomes a norm only by a member's adopting act, and at most once
  const judgeNow = (): Ready<T, Codes | C.ProposalAdopted, D> =>
    taking !== null && takenUp(state, taking.id)
      ? (refuse("proposal_adopted") as Outcome<never, C.ProposalAdopted, D>)
      : judge();
  const judged: Judged = new Map();
  for (;;) {
    const now = judgeNow();
    if (!now.ok) return now;
    const cited = settled(state, ctx, now.value.cites, judged);
    if (cited !== null)
      return cited.ok ? now.value.write(cited.value) : (refuse(cited.code) as Outcome<T, C.CitationRefused, D>);
    const asked = await ask(state, ctx, now.value.cites, judged);
    if (asked.ok) continue;
    const again = judgeNow();
    if (!again.ok) return again;
    // The act names an unseen document in its own code, so one that goes unseen during the wait is refused just above.
    if (asked.code === "passage_unknown")
      throw new TypeError("norms: the record does not know a passage whose document the call sees");
    return refuse(asked.code) as Outcome<T, C.CitationRefused, D>;
  }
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
