// How a response came (rule of that name in the contract's head): which arrivals of its document there are, which fit,
// and what is kept or asked, as data once. Two reads tell of arrivals: `intake/sources`, of those in which a person gave
// it or may have; and `intake/capture`, of those that no person gave, which count too.
import {
  type ArrivalId,
  type Arrived,
  arrivalsOf,
  arrivalsUntold,
  type InformationId,
} from "@civicsmith/intake-capture";
import { type ArrivalUnknown, arrivalsGiven } from "@civicsmith/intake-sources";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import { type Came, holdsDocument } from "./held.ts";
import { inSession, type State } from "./state.ts";
import { accept, refuse } from "./values.ts";

/** An arrival that a member can be told of. `fromCopy` is as `ArrivalGiven` of `intake/sources` has it, but for `true`,
 *  since one by which only the original of a copy came is none here. `givable` is false where no person can have given
 *  it. */
export type Tellable = C.ArrivalShown & {
  readonly arrival: ArrivalId;
  readonly fromCopy: false | null;
  readonly givable: boolean;
};

/** The ways in which a document's bytes come to the team by themselves; the others lead from another document. */
const BY_ITSELF: ReadonlySet<Arrived["came"]> = new Set([
  "fetched",
  "own_browser",
  "given",
  "in_person",
  "pulled",
  "imported",
]);
/** Of these, the ones by which a person may have given it. */
const GIVABLE: ReadonlySet<Arrived["came"]> = new Set(["given", "pulled"]);

/** By what a document lies between the one asked of and an arrival: by nothing, or by cuttings alone, so that the bytes
 *  came with it; by redacted copies alone, so that they didn't; or by both, so that it can't be told. */
type Way = "cut" | "copied" | "both";
const FROM_COPY = { cut: false, both: null, copied: true } as const;
/** The way that governs where an arrival is reached by two. */
const SURER: Readonly<Record<Way, number>> = { cut: 2, both: 1, copied: 0 };
type Reached = { readonly of: InformationId; readonly arrived: Arrived; readonly way: Way };

/** Every arrival by itself of a document and of what it was made from, as far as the call sees that. */
function reachedBy(state: State, ctx: CallContext, document: InformationId): readonly Reached[] {
  const { capturing } = state.given;
  const found = new Map<ArrivalId, Reached>();
  const passed = new Set<string>();
  const walk = (of: InformationId, way: Way | null): void => {
    if (passed.has(`${of} ${way}`)) return;
    passed.add(`${of} ${way}`);
    for (const arrived of arrivalsOf(capturing, of)) {
      const { arrival, came, from } = arrived;
      if (BY_ITSELF.has(came)) {
        const one = { of, arrived, way: way ?? "cut" };
        const before = found.get(arrival);
        if (before === undefined || SURER[one.way] > SURER[before.way]) found.set(arrival, one);
      } else if (from !== null && holdsDocument(state, ctx, from)) {
        const step = came === "redacted" ? "copied" : "cut";
        walk(from, way === null || way === step ? step : "both");
      }
    }
  };
  walk(document, null);
  for (const untold of arrivalsUntold(capturing, document)) if (holdsDocument(state, ctx, untold)) walk(untold, "cut");
  return [...found.values()];
}

/** The arrivals of a document that the call can be told of, by which a response may have come, the first first; and
 *  whether these are all there are. */
export function tellable(
  state: State,
  ctx: CallContext,
  document: InformationId,
): { readonly arrivals: readonly Tellable[]; readonly whole: boolean } {
  const told = arrivalsGiven(state.given.sources, ctx, document);
  // To whoever may see the document it answers; a call that may not was refused before.
  if (!told.ok) return { arrivals: [], whole: false };
  const { arrivals: given, whole } = told.value;
  const byPerson = given.flatMap(({ fromCopy, ...one }): readonly Tellable[] =>
    fromCopy === true ? [] : [{ ...one, fromCopy, givable: true }],
  );
  const names = new Set<string>(given.map(({ arrival }) => arrival));
  const others = reachedBy(state, ctx, document).flatMap(
    ({ of, arrived: { arrival, at, came, by }, way }): readonly Tellable[] => {
      const fromCopy = FROM_COPY[way];
      if (fromCopy === true || names.has(arrival)) return [];
      const givable = GIVABLE.has(came);
      return [
        {
          arrival,
          of,
          at,
          // Of one that a member says no person gave, it isn't known when it reached the team.
          reached: givable ? null : at,
          throughInbox: came === "pulled",
          own: by === ctx.caller,
          gave: "no_one",
          fromCopy,
          givable,
        },
      ];
    },
  );
  const arrivals = [...byPerson, ...others].sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0));
  return { arrivals, whole };
}
export const shownArrival = ({ of, at, reached, throughInbox, own, gave }: Tellable): C.ArrivalShown => ({
  of,
  at,
  reached,
  throughInbox,
  own,
  gave,
});

/** Whether the bytes of a document came to the team other than as its own redacted copy, or a file cut from one, as far
 *  as the call may be told. */
export function cameWhole(state: State, ctx: CallContext, document: InformationId): boolean {
  const { capturing } = state.given;
  const passed = new Set<string>();
  const whole = (one: InformationId): boolean => {
    if (passed.has(one)) return false;
    passed.add(one);
    const byArrival = arrivalsOf(capturing, one).some(({ came, from, fromCopy }) => {
      if (came === "unpacked") return fromCopy === false;
      if (came === "with_page" || came === "register_part") return from === null || whole(from);
      return BY_ITSELF.has(came);
    });
    return byArrival || arrivalsUntold(capturing, one).some((from) => holdsDocument(state, ctx, from) && whole(from));
  };
  return whole(document);
}
/** Whether the team made a redacted copy with the bytes of a document, so that of a response on it has to be known by
 *  which arrival it came. */
export const isCopyToo = (state: State, ctx: CallContext, document: InformationId): boolean =>
  arrivalsOf(state.given.capturing, document).some(({ came }) => came === "redacted") ||
  !cameWhole(state, ctx, document);
/** Whether a document can't be what somebody sent: the team made it, and no arrival that the call can be told of may have
 *  brought it. Who gave one is answered to a member's session alone, so any other call goes by the arrivals. */
export const isCopyAlone = (state: State, ctx: CallContext, document: InformationId): boolean =>
  isCopyToo(state, ctx, document) &&
  (inSession(ctx)
    ? tellable(state, ctx, document).arrivals.length === 0
    : reachedBy(state, ctx, document).every(({ way }) => way === "copied"));

// ---- which arrival ----

/** What the other filings of the same document on the edition, that nobody has taken back, say of how they came. */
export type Taken = { readonly by: ReadonlySet<string>; readonly unsure: boolean };
export type Unclear = C.ArrivalUnclear | ArrivalUnknown | C.CopyNotFitting;

const localDay = (state: State, at: Instant): string => state.dayOf(at);
const byArrival = (state: State, { arrival, at, throughInbox, givable }: Tellable): Came => ({
  how: givable ? "arrival" : "no_one",
  arrival,
  throughInbox,
  arrivedOn: localDay(state, at),
});
const NOT_TOLD: Came = { how: "not_told", arrival: null, throughInbox: false, arrivedOn: null };
const NO_ONE: Came = { how: "no_one", arrival: null, throughInbox: false, arrivedOn: null };

/** What stands of the arrivals of a document as a response on it is filed. */
type Stand = {
  readonly told: readonly Tellable[];
  readonly fit: readonly Tellable[];
  readonly whole: boolean;
  readonly unsure: boolean;
};
/** The rows of the rule for a response that was not sent through the docket, in the order they are gone by: the first
 *  whose `where` holds says what is kept, and one that keeps nothing asks. */
// canon:37xj01 — Where a response may have come by several arrivals, the member who files it is asked which
const ROWS: readonly {
  readonly where: (stand: Stand) => boolean;
  readonly kept: ((state: State, stand: Stand) => Came) | "asks";
}[] = [
  {
    // One fits; when it reached the team is known; it is no copy's original; and there is no other.
    where: ({ fit: [one, more], whole, unsure }) =>
      one !== undefined && more === undefined && whole && !unsure && one.reached !== null && one.fromCopy === false,
    kept: (state, { fit: [one] }) => byArrival(state, one as Tellable),
  },
  // Several fit, there is no other, and no person can have given any.
  { where: ({ fit, whole }) => fit.length > 1 && whole && !fit.some(({ givable }) => givable), kept: () => NO_ONE },
  // There is nothing to choose from.
  { where: ({ told }) => told.length === 0, kept: () => NOT_TOLD },
  { where: () => true, kept: "asks" },
];

/** By which arrival a response came, that is no more changed once it is filed: the one it was sent by; the one that the
 *  same sending was filed by before, where that filing was taken back; the one the member names; or as the rule has it. */
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
export function cameBy(
  state: State,
  ctx: CallContext,
  of: {
    readonly document: InformationId;
    readonly received: string;
    readonly named: C.CameNamed | null;
    /** The name of the arrival it is known to have come by. */
    readonly known: ArrivalId | null;
    readonly taken: Taken;
  },
): Outcome<Came, Unclear> {
  if (isCopyAlone(state, ctx, of.document)) return refuse("copy_not_fitting");
  const { arrivals: told, whole } = tellable(state, ctx, of.document);
  const named = (is: (one: Tellable) => boolean) => told.find(is);
  if (of.named !== null && of.named !== "not_told") {
    const { of: from, at } = of.named;
    const one = named((it) => it.of === from && it.at === at);
    return one === undefined ? refuse("arrival_unknown") : accept(byArrival(state, one));
  }
  if (of.known !== null) {
    const one = named(({ arrival }) => arrival === of.known);
    if (one !== undefined) return accept(byArrival(state, one));
  }
  const fit = told.filter(
    ({ arrival, reached, at }) => !of.taken.by.has(arrival) && localDay(state, reached ?? at) >= of.received,
  );
  const stand: Stand = { told, fit, whole, unsure: of.taken.unsure };
  const row = ROWS.find(({ where }) => where(stand));
  const kept = row === undefined || row.kept === "asks" ? null : row.kept(state, stand);
  if (kept === null && of.named === null) return refuse("arrival_unclear");
  const came = kept ?? NOT_TOLD;
  return came.how === "not_told" && isCopyToo(state, ctx, of.document) ? refuse("copy_not_fitting") : accept(came);
}

/** The arrival of something sent to the docket, by the name that filing its item gave it. */
export function cameSent(state: State, document: InformationId, arrival: ArrivalId): Came {
  const one = arrivalsOf(state.given.capturing, document).find((it) => it.arrival === arrival);
  if (one === undefined) throw new Error(`docket: ${document} has no arrival ${arrival as Id<string>}`);
  return { how: "arrival", arrival, throughInbox: true, arrivedOn: localDay(state, one.at) };
}
