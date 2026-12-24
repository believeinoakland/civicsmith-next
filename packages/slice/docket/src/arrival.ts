// By which arrival a filing's document came to the team, and whether whoever gave it has withdrawn it. Nothing else
// chooses the one, reads the other, or keeps either: `FILING.came` alone holds what is chosen here.
import { type ArrivalId, arrivalsOf, heldDocuments, type InformationId } from "@civicsmith/intake-capture";
import { type ArrivalGiven, arrivalsGiven, type Withdrawn, withdrawnOf } from "@civicsmith/intake-sources";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { EntryDay } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { dayOf, firstReached } from "./record.ts";
import type { State } from "./state.ts";
import { accept, refuse } from "./values.ts";

/** The arrival a filing's document came by, for good, though somebody states since that a person gave it, or that none
 *  did: that is asked of `intake/sources` each time (`withdrawnBySender`), and never kept here. `broughtAt` is when a member brought it in, `null` for what came
 *  through the inbox, whose instant `intake/sources` knows but in a team's copy put back; `not_told`, that it isn't known
 *  which arrival it was. */
export type Came = { readonly arrival: ArrivalId; readonly broughtAt: Instant | null } | "not_told";

/** An arrival by which a response may have come. `isNobodys` is that no person gave it and none can be said to have, as
 *  when it was fetched: which of several such it was makes no difference, and none is kept (`null`). */
type Arrival = Omit<ArrivalGiven, "gave"> & {
  readonly gave: C.ArrivalShown["gave"];
  readonly isNobodys: boolean;
};
/** Every arrival of a document that the call may be told of, and of what it was made from, the first first: those that
 *  `intake/sources` says a person gave, or may have; and beside them each other. `whole` is false where there may be
 *  more. */
export function arrivalsHere(
  state: State,
  ctx: CallContext,
  document: Id<string>,
): Outcome<{ readonly arrivals: readonly Arrival[]; readonly whole: boolean }, C.DocumentUnknown> {
  const { capturing, sources } = state.given;
  const given = arrivalsGiven(sources, ctx, document);
  if (!given.ok) return refuse("document_unknown");
  const found = new Map<string, Arrival>(
    given.value.arrivals.map((one) => [one.arrival, { ...one, isNobodys: false }]),
  );
  const looked = new Set<string>();
  const look = (of: InformationId): void => {
    if (looked.has(of) || heldDocuments(capturing, ctx, [of])[0] === null) return;
    looked.add(of);
    for (const { arrival, at, by, came, from } of arrivalsOf(capturing, of)) {
      if (from !== null) look(from);
      else if (!found.has(arrival)) {
        // Of these a member said that no one gave them, and may say otherwise yet.
        const isNobodys = came !== "given" && came !== "pulled";
        const throughInbox = came === "pulled";
        // `intake/sources` tells of none that is no one's, so when one of them came to the inbox isn't known here.
        const reached = throughInbox ? null : at;
        const own = by === ctx.caller;
        found.set(arrival, { arrival, of, at, reached, throughInbox, own, gave: "no_one", isNobodys });
      }
    }
  };
  look(document as InformationId);
  const arrivals = [...found.values()].sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
  return accept({ arrivals, whole: given.value.whole });
}
const cameBy = ({ arrival, at, throughInbox, isNobodys }: Arrival): Came | null =>
  isNobodys ? null : { arrival, broughtAt: throughInbox ? null : at };

/** The arrival by which a response came that a member files from its document: the one they name; else the only one that
 *  may fit its day and that none of `taken` came by, though there be but one; `null` where no person can have given it.
 *  One of which it isn't known when it reached the team may fit any day up to the one it entered the record on, and
 *  since it may as well have come before the response did, it is never taken for the only one. Nor is any where others
 *  may stand unseen behind the document. */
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
  const here = arrivalsHere(state, ctx, document);
  if (!here.ok) return here;
  const { arrivals, whole } = here.value;
  if (named === "not_told") return accept("not_told");
  if (named !== null) {
    const its = arrivals.find(({ of, at }) => of === named.of && at === named.at);
    return its === undefined ? refuse("arrival_unknown") : accept(cameBy(its));
  }
  if (!whole) return arrivals.length === 0 ? accept("not_told") : refuse("arrival_unclear");
  const passed = new Set(taken.flatMap((one) => (one === null || one === "not_told" ? [] : one.arrival)));
  const fits = arrivals.filter(
    ({ arrival, at, reached }) => dayOf(state, reached ?? at) >= received && !passed.has(arrival),
  );
  const [first, ...more] = fits;
  if (first === undefined) return refuse("arrival_unclear");
  const isCertain = (more.length === 0 && first.reached !== null) || fits.every((one) => one.isNobodys);
  return isCertain ? accept(cameBy(first)) : refuse("arrival_unclear");
}

/** A response as its sender's withdrawal is asked of. */
type Sent = {
  readonly kind: C.FilingKind;
  readonly filedOn: Id<string> | null;
  readonly came: Came | null;
  readonly received: EntryDay | null;
};
/** Whether whoever sent a response has withdrawn it, asked of the arrival it came by alone; `not_asked` of what is no
 *  response, or of one that no person can have given; `refused` where `intake/sources` can't be asked. `unstated` is said of one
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
