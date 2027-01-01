// The record's flag on a question: what came under it, which legs each thing reaches the question through, and its end by a
// member's re-evaluation.
import { type Id, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { LegTarget } from "@civicsmith/slice-basis";
import {
  type HeldFlagEvent,
  type HeldLeg,
  type HeldQuestion,
  heldFlag,
  movesOn as heldMovesOn,
  movesSeen as heldMovesSeen,
  heldQuestion,
  INQUIRY_ID,
  settleHeldFlag,
  targetsSeen,
  versionRole,
} from "@civicsmith/slice-question-keeping";
import { eventMovesSeen } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { namedBy } from "./now.ts";
import { legsSeen } from "./show.ts";
import { State } from "./state.ts";
import { accept, digestOf, refuse } from "./values.ts";

/** A flag as it stands, by its events, under a key that nobody is told, so that no stamp tells what a call may not see
 *  is under it. */
const stampOf = (key: string, question: string, events: readonly HeldFlagEvent[]): C.FlagStamp =>
  digestOf(
    key,
    question,
    JSON.stringify(events.map(({ cause, source, at, edition }) => [cause, source, at, edition])),
  ) as C.FlagStamp;

/** Whether an event reaches a leg: it names the thing it happened to, or its grade was read through that; and where an
 *  edition moved, it names that edition, or for one superseded that or an earlier one. */
// canon:t5sg25 — A citation names an edition, and is never silently redirected
function isReached({ source, edition }: HeldFlagEvent, { target, stood }: HeldLeg): boolean {
  if (edition !== null && target.kind === "published_case" && target.case === edition.at.case)
    return edition.became === "superseded"
      ? target.edition <= edition.at.edition
      : target.edition === edition.at.edition;
  return namedBy(target).includes(source) || stood?.through.includes(source) === true;
}
type Placed = { readonly held: HeldLeg } & Omit<C.RestingLeg, "question">;
/** Every leg the question has or had, but one cleared as holding without it. One withdrawn still hears of what it named,
 *  and rests on it no longer. */
// canon:75741y — Severing an edge discharges support, never connection
const legsOf = ({ live, withdrawn, versions }: HeldQuestion): readonly Placed[] => {
  const placed = (version: string | null, stands: boolean) => (held: HeldLeg) =>
    ({ held, version, leg: held.leg, role: held.role, live: stands }) as const;
  return [
    ...live.legs.map(placed(null, true)),
    ...withdrawn.map((one) => one.leg).map(placed(null, false)),
    ...versions.flatMap((one) => one.legs.map(placed(one.name, versionRole(one).stands))),
  ];
};

/** Whether the call may see the thing an event happened to: by itself, or as a leg that names it alone is seen, which
 *  still tells of a row held no longer. */
function sourceSeen(state: State, ctx: CallContext, source: Id<string>, reached: readonly Placed[]): boolean {
  // A connection is judged by both its ends alone, so one from the thing to itself is judged by the thing.
  const itself: LegTarget = {
    kind: "derived_connection",
    id: source,
    relationship: "itself",
    from: source,
    to: source,
    method: "itself",
    asOf: "",
  };
  const naming = reached.filter(({ held }) => namedBy(held.target).join() === source);
  return targetsSeen(state.given.held, ctx, [
    { target: itself, stood: null },
    ...naming.map(({ held: { target, stood } }) => ({ target, stood })),
  ]).includes("seen");
}

// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
// canon:m3nb22 — A count is a disclosure
export const movesSeen: typeof C.movesSeen = (reading, ctx, question, instants) =>
  heldMovesSeen(State.of(reading).given.held, ctx, question, instants);
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
export const movesOn: typeof C.movesOn = (reading, question, instants) =>
  heldMovesOn(State.of(reading).given.held, question, instants);

/** Which causes of an event are told to whoever sees what it happened to, but for an act on a question; of any other
 *  `substrate/time`, which set it off, says who is told. One that stands in no row is asked of it too, and so told to
 *  nobody that it doesn't name. */
const TOLD_BY_SOURCE: Readonly<Record<HeldFlagEvent["cause"], boolean>> = {
  gated_deletion: true,
  source_status: true,
  upstream_retraction: true,
  substantive_annotation: true,
  date_moved: false,
  participant_corrected: false,
  event_withdrawn: false,
};
/** Whether the call may not be told of an event though it sees what that happened to: an act on another question, where
 *  what that was on is withheld from it; or what time set off, as a day that moved, a participant corrected or an event withdrawn, by a
 *  paper that it may not see. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function isUntoldMove(
  reading: C.QuestionReading,
  ctx: CallContext,
  { cause, source, at }: Pick<HeldFlagEvent, "cause" | "source" | "at">,
): boolean {
  if (TOLD_BY_SOURCE[cause] !== true)
    return eventMovesSeen(State.of(reading).given.time, ctx, [{ source, at, cause }])[0] !== "seen";
  const isAct = cause === "source_status" && parseId(INQUIRY_ID, source).ok;
  return isAct && movesSeen(reading, ctx, source, [at])[0] !== "seen";
}
export const isFlagEventTold: typeof C.isFlagEventTold = (reading, ctx, event) => !isUntoldMove(reading, ctx, event);

// canon:cqpe2q — A cascade flags every direct dependent
// canon:evhzgm — A withdrawal raises re-evaluation notices on everything that rests on the withdrawn edition
export const flagOf: typeof C.flagOf = (reading, ctx, asked) => {
  const state = State.of(reading);
  const known = heldQuestion(state.given.held, ctx, asked);
  if (!known.ok) return known;
  const question = known.value;
  const events = heldFlag(state.given.held, question.id);
  if (events.length === 0) return accept(null);
  const legs = legsOf(question);
  const seen = legsSeen(
    state,
    ctx,
    legs.map((one) => one.held),
  );
  return accept({
    stamp: stampOf(state.secret(), question.id, events),
    events: events.map((event) => {
      if (isUntoldMove(reading, ctx, event)) return { ...event, through: [], seen: false };
      const reached = legs
        .map((one, place) => ({ one, seen: seen[place] }))
        .filter(({ one }) => isReached(event, one.held));
      const shown = reached.filter((one) => one.seen).map(({ one }) => one);
      return {
        ...event,
        through: shown.map(({ held: _, ...leg }) => leg),
        // An event that reaches only legs the call may not see would say that there are some, so it isn't told either.
        seen: (reached.length === 0 || shown.length > 0) && sourceSeen(state, ctx, event.source, shown),
      };
    }),
  });
};

// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
// canon:8a5cd8 — A member closes a cause by recording a re-evaluation, and it stays closed until the target moves
export const settleFlag: typeof C.settleFlag = (reading, tx, ctx, asked, stamp, reevaluation) => {
  const state = State.of(reading);
  if (ctx.class !== "interface" || ctx.session === null) return refuse("not_a_session");
  const known = heldQuestion(state.given.held, ctx, asked);
  if (!known.ok) return known;
  if (!state.given.contribute(ctx)) return refuse("capability_missing");
  const { id } = known.value;
  const events = heldFlag(state.given.held, id);
  // A stamp was made under the key, so while none is held no stamp is of this flag; none is drawn in a transaction.
  const key = state.kept("secret");
  if (events.length === 0 || key === null || stampOf(key, id, events) !== stamp) return refuse("flag_moved");
  settleHeldFlag(state.given.held, tx, ctx, id, reevaluation);
  return accept(true);
};
