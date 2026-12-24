// By which arrival a filing's document came to the team, and whether whoever gave it has withdrawn it. Nothing else
// chooses the one, reads the other, or keeps either: `FILING.came` alone holds what is chosen here.
import type { ArrivalId } from "@civicsmith/intake-capture";
import { type ArrivalGiven, arrivalsGiven, type Withdrawn, withdrawnOf } from "@civicsmith/intake-sources";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { EntryDay } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { dayOf, firstReached } from "./record.ts";
import type { State } from "./state.ts";
import { accept, refuse } from "./values.ts";

/** The arrival a filing's document came by, for good. `broughtAt` is when a member brought it in, `null` for what came
 *  through the inbox, whose instant `intake/sources` knows but in a team's copy put back; `not_told`, that it isn't known
 *  which arrival it was. */
export type Came = { readonly arrival: ArrivalId; readonly broughtAt: Instant | null } | "not_told";

const cameBy = ({ arrival, at, throughInbox }: ArrivalGiven): Came => ({
  arrival,
  broughtAt: throughInbox ? null : at,
});

/** The arrival by which a response came that a member files from its document: the one they name; else the only one there
 *  is, or the only one that may fit its day and that none of `taken` came by; `null` where no person gave the document.
 *  One of which it isn't known when it reached the team may fit any day. Where others may stand unseen behind the
 *  document, none is taken for the only one. */
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
export function arrivalChosen(
  state: State,
  ctx: CallContext,
  {
    document,
    received,
    named,
    taken,
  }: {
    readonly document: Id<string>;
    readonly received: EntryDay;
    readonly named: C.CameNamed | null;
    readonly taken: readonly (Came | null)[];
  },
): Outcome<Came | null, C.DocumentUnknown | C.ArrivalUnclear | "arrival_unknown"> {
  const given = arrivalsGiven(state.given.sources, ctx, document);
  if (!given.ok) return refuse("document_unknown");
  const { arrivals, whole } = given.value;
  if (named === "not_told") return accept(arrivals.length === 0 && whole ? null : "not_told");
  if (named !== null) {
    const its = arrivals.find(({ of, at }) => of === named.of && at === named.at);
    return its === undefined ? refuse("arrival_unknown") : accept(cameBy(its));
  }
  const [first, ...others] = arrivals;
  if (first === undefined) return accept(whole ? null : "not_told");
  if (!whole) return refuse("arrival_unclear");
  if (others.length === 0) return accept(cameBy(first));
  const passed = new Set(taken.flatMap((one) => (one === null || one === "not_told" ? [] : one.arrival)));
  const fits = arrivals.filter(
    ({ arrival, reached }) => (reached === null || dayOf(state, reached) >= received) && !passed.has(arrival),
  );
  const [only, ...more] = fits;
  return only === undefined || more.length > 0 ? refuse("arrival_unclear") : accept(cameBy(only));
}

/** A response as its sender's withdrawal is asked of. */
type Sent = {
  readonly kind: C.FilingKind;
  readonly filedOn: Id<string> | null;
  readonly came: Came | null;
  readonly received: EntryDay | null;
};
/** Whether whoever sent a response has withdrawn it, asked of the arrival it came by alone; `not_asked` of what is no
 *  response, or of one that no person gave; `refused` where `intake/sources` can't be asked. `unstated` is said of one
 *  whose arrival isn't known too. */
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
export function withdrawnBySender(
  state: State,
  ctx: CallContext,
  { kind, filedOn, came, received }: Sent,
): Withdrawn | "not_asked" | "refused" {
  if (kind !== "response" || filedOn === null || came === null) return "not_asked";
  if (came === "not_told") return "unstated";
  const { arrival, broughtAt } = came;
  const given = received === null ? broughtAt : firstReached(state, broughtAt, received);
  const found = withdrawnOf(state.given.sources, ctx, { document: filedOn, arrival, given }, "public");
  return found.ok ? found.value : "refused";
}
