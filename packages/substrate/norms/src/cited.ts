// The passages an act newly cites, judged by the record as they are cited: each document released for use, each passage
// inside it. The record's judgment is waited for, so an act is judged whole, waits, and is judged again in the one turn
// that writes it, each passage on its document's version live in that turn. A passage whose place cannot be told is
// admitted, and held beside the fact so that its reads say so.
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type DocumentNotInUse, readPassage } from "@civicsmith/kernel-passages";
import { heldAndVisible, readBundle } from "@civicsmith/kernel-record";
import { append, sql, type Transaction } from "@civicsmith/kernel-store";
import type { CitedPassage, UncheckedBound } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import type { Limit } from "./named.ts";
import { accept, refuse } from "./outcome.ts";
import { canonical, json } from "./shapes.ts";
import type { NormsState } from "./state.ts";
import { PLACE_UNDETERMINED } from "./tables.ts";

/** What the record judged of each passage, by the passage: the version of its document judged, and the bound at which
 *  whether that version holds it went unchecked, or `null`. */
type Judged = Map<string, { readonly version: string; readonly unchecked: UncheckedBound | null }>;

/** The live version of a passage's document, or `null` where the call may not see it. */
function liveVersion(state: NormsState, ctx: CallContext, one: CitedPassage): string | null {
  const view = readBundle(state.record, ctx, one.document as Id<string>);
  return view.ok ? view.value.version : null;
}

/** The refusal of a document the call sees that is not released for use, with why it is held. */
// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
const notInUse = (document: Id<string>, heldFor: string | null) =>
  refuse<DocumentNotInUse, OffendingItems>("document_not_in_use", {
    items: [document],
    ...(heldFor === null ? {} : { heldFor }),
  });

/** Asks the record of each passage not yet judged on its document's live version, in the order given, and keeps what
 *  it answers; or the first refusal. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
async function ask(
  state: NormsState,
  ctx: CallContext,
  passages: readonly CitedPassage[],
  judged: Judged,
): Promise<Outcome<true, C.PassageUnknown | C.CitationRefused, OffendingItems>> {
  for (const one of passages) {
    const known = judged.get(canonical(one));
    if (known !== undefined && known.version === liveVersion(state, ctx, one)) continue;
    const passage = { document: one.document as Id<string>, extent: one.extent as never };
    const read = await readPassage(state.record, ctx, passage, null);
    if (!read.ok)
      return read.code === "document_not_in_use" ? notInUse(passage.document, read.heldFor ?? null) : refuse(read.code);
    const { bounds, version } = read.value;
    if (!bounds.ok) {
      const { ok: _, ...outside } = bounds;
      return refuse("passage_outside_document", { items: [passage.document], outside });
    }
    const unchecked =
      bounds.within === "inside" ? null : { within: bounds.within, level: bounds.level, why: bounds.why };
    judged.set(canonical(one), { version, unchecked });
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
): Outcome<C.PlaceUndetermined, C.CitationRefused, OffendingItems> | null {
  const undetermined = new Map<string, C.PlaceUndetermined[number]>();
  for (const one of passages) {
    const known = judged.get(canonical(one));
    if (known === undefined || known.version !== liveVersion(state, ctx, one)) return null;
    if (known.unchecked !== null) undetermined.set(canonical(one), { ...one, ...known.unchecked });
  }
  for (const document of new Set(passages.map((one) => one.document))) {
    const id = document as Id<string>;
    const held = heldAndVisible(state.record, ctx, id);
    if (!held.ok || held.value.held !== "bundle") return refuse("document_not_in_use");
    if (!held.value.inUse) return notInUse(id, held.value.heldFor);
  }
  return accept([...undetermined.values()]);
}

/** Judges each passage, again where its document is revised meanwhile, and answers those whose place cannot be told, or
 *  the first refusal, with why. */
export async function citedJudged(
  state: NormsState,
  ctx: CallContext,
  passages: readonly CitedPassage[],
): Promise<Outcome<C.PlaceUndetermined, C.PassageUnknown | C.CitationRefused, OffendingItems>> {
  const judged: Judged = new Map();
  for (;;) {
    const answer = settled(state, ctx, passages, judged);
    if (answer !== null) return answer;
    const asked = await ask(state, ctx, passages, judged);
    if (!asked.ok) return asked;
  }
}

/** An act judged and ready to be written: every passage it cites, the limit of a target that it declares, and its write,
 *  given those whose place could not be told, and whether the limit was found in the passage cited for it. */
export type Ready<T, Codes extends string, D extends object = Record<never, never>> = Outcome<
  {
    readonly cites: readonly CitedPassage[];
    readonly limit?: Limit | null;
    readonly write: (undetermined: C.PlaceUndetermined, inText: boolean | null) => Outcome<T, Codes, D>;
  },
  Codes,
  D
>;

/** Runs an act that cites: judges it, asks the record of its passages, then judges it again and writes it with nothing
 *  between, so what changed during the wait (a norm superseded, a fact withdrawn, a document revised, the proposal
 *  decided) is seen. A document revised meanwhile is asked of again, so what is written was judged on the version it
 *  is written from; so is the limit of a target, asked of last, so that nobody is asked of an act that is refused. Of a
 *  proposal being taken up, `open` is asked before each judging. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export async function acted<T, Codes extends string, D extends object, K extends string = never>(
  state: NormsState,
  ctx: CallContext,
  taking: Pick<C.NormTaking<K>, "open"> | null,
  judge: () => Ready<T, Codes | K, D>,
): Promise<Outcome<T, Codes | K | C.CitationRefused, D>> {
  // A proposal another member decided in the wait is told as such, before what their act changed can refuse this one.
  // canon:dt3xpm — A proposal becomes a norm only by a member's adopting act, and at most once
  const judgeNow = (): Ready<T, Codes | K, D> => {
    const already = taking?.open() ?? null;
    return already === null ? judge() : (refuse(already) as Outcome<never, K, object> as Outcome<never, K, D>);
  };
  const judged: Judged = new Map();
  const found = new Map<string, boolean | null>();
  for (;;) {
    const now = judgeNow();
    if (!now.ok) return now;
    const cited = settled(state, ctx, now.value.cites, judged);
    if (cited !== null) {
      if (!cited.ok) return cited as Outcome<never, C.CitationRefused, object> as Outcome<T, C.CitationRefused, D>;
      const limit = now.value.limit ?? null;
      if (limit === null || state.limits === null) return now.value.write(cited.value, null);
      const of = JSON.stringify([canonical(limit), liveVersion(state, ctx, limit.passage)]);
      const inText = found.get(of);
      if (inText !== undefined) return now.value.write(cited.value, inText);
      found.set(of, await state.limits(ctx, limit.passage, limit.figure));
      continue;
    }
    const asked = await ask(state, ctx, now.value.cites, judged);
    if (asked.ok) continue;
    const again = judgeNow();
    if (!again.ok) return again;
    // The act names an unseen document in its own code, so one that goes unseen during the wait is refused just above.
    if (asked.code === "passage_unknown")
      throw new TypeError("norms: the record does not know a passage whose document the call sees");
    return asked as Outcome<never, C.CitationRefused, object> as Outcome<T, C.CitationRefused, D>;
  }
}

/** Marks the proposal being taken up, where one is, with the id the act made, and answers what was made. It is run last
 *  in the act's own transaction, so its refusal, or its throw, undoes the act whole. */
// canon:dt3xpm — A proposal becomes a norm only by a member's adopting act, and at most once
export function marked<T, K extends string>(
  tx: Transaction,
  taking: C.NormTaking<K> | null,
  id: C.NormId | C.FactId,
  made: T,
): Outcome<T, K> {
  const mark = taking?.mark(tx, id) ?? null;
  return mark === null || mark.ok ? accept(made) : (refuse(mark.code) as Outcome<never, K>);
}

/** Holds the passages of a norm or a fact whose place could not be told; nothing where there are none. */
export function holdUndetermined(tx: Transaction, subject: string, passages: C.PlaceUndetermined): void {
  if (passages.length === 0) return;
  const appended = append(tx, PLACE_UNDETERMINED, { subject, passages: canonical(passages) });
  if (!appended.ok) throw new TypeError(`norms: passages of no known place were refused (${appended.code})`);
}

/** Those passages as the call may read them, held at that instant: each one it may see. */
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function undeterminedOf(state: NormsState, ctx: CallContext, subject: string, at: Instant): C.PlaceUndetermined {
  const [row] = state.rows(sql`SELECT passages FROM ${PLACE_UNDETERMINED} WHERE subject = ${subject}`);
  if (row === undefined) return [];
  return json<C.PlaceUndetermined>(row.passages).filter((one) => state.seesPassage(ctx, one, at));
}
