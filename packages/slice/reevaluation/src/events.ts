// The record's flag on a question. Each event under it is one of the causes there are, or a cause of its own. Pure.
//
//   an event                                              is
//   that an act answered                                  closed
//   that nobody may be told of any more, everything it    nothing: it is told to nobody, and holds no flag back
//     happened to having been purged
//   that tells of what a condition of a leg tells, or     that cause: it says it, standing or closed
//     that a question beneath reads weaker
//   of a thing a leg still names, by its own kind         `source_moved`, `annotated`, `date_moved`,
//                                                         `participant_corrected`, `event_withdrawn`; closed where
//                                                         that cause was
//   none of these, as where a question beneath stands     `record_flagged`
//     again as it did when it was cited
//   the newest that somebody may be told of, where every  `record_flagged` again, since nothing else could clear it
//     one is closed and the flag stands all the same
import type { FlagEvent } from "@civicsmith/slice-question-reading";
import type * as C from "../contract.ts";
import { type HeldCause, held, idsOf, type LegHeld } from "./found.ts";
import { apart, digestOf, isAfter } from "./values.ts";

/** What a question beneath may have come to by the act that flagged this one: how it stands, or how it reads. */
const OF_A_QUESTION: readonly C.CauseCode[] = ["set_aside", "reopened", "concluded_anew", "rests_on_weaker"];
/** The causes by which an event of each kind may already be told. */
const TELLS: Readonly<Record<FlagEvent["cause"], readonly C.CauseCode[]>> = {
  gated_deletion: ["gone"],
  source_status: ["out_of_use", "account_withdrawn", "gone", ...OF_A_QUESTION],
  upstream_retraction: ["later_edition", "edition_withdrawn", ...OF_A_QUESTION],
  substantive_annotation: OF_A_QUESTION,
  date_moved: [],
  participant_corrected: [],
  event_withdrawn: [],
};
/** The cause an event is by itself, where no condition tells of it and a leg still names what it happened to. */
const ITSELF: Readonly<Partial<Record<FlagEvent["cause"], C.CauseCode>>> = {
  source_status: "source_moved",
  substantive_annotation: "annotated",
  date_moved: "date_moved",
  participant_corrected: "participant_corrected",
  event_withdrawn: "event_withdrawn",
};
/** What kind of event a cause tells of by itself; `null` for a cause that tells of none so. */
export const eventTold = (code: C.CauseCode): FlagEvent["cause"] | null =>
  (Object.keys(ITSELF) as FlagEvent["cause"][]).find((cause) => ITSELF[cause] === code) ?? null;
/** A document goes out of use and its publisher changes it by events of one kind, and an event says no more of which. Its
 *  going out of use is told by one event, once, in the hour after it: so it answers the first that comes then, and
 *  every other is told as `source_moved`. Where both came in that hour, both are told, whichever came first. */
const ONE_RUN_MILLISECONDS = 60 * 60_000;

export type EventKey = string;
export const eventKey = ({ cause, source, at, edition }: FlagEvent): EventKey =>
  digestOf("event", cause, source, at, edition?.became ?? null, edition?.at.edition ?? null);

/** What is known of the causes that were closed, as the flag needs it. */
export type Closings = {
  readonly has: (cause: C.CauseId) => boolean;
  /** The events that acts have answered. */
  readonly answered: ReadonlySet<EventKey>;
  /** The causes by whose closing an event was answered. */
  readonly answering: ReadonlySet<C.CauseId>;
  /** How many times an event was told as `record_flagged` and closed. */
  readonly flaggedBefore: (thing: string) => number;
};

/** What the consumer, which sees everything, met an event as: one that reaches no leg, where a call that may not see
 *  what the event happened to is given none either way; or one that nobody may be told of any more. */
type MetAs = {
  readonly isFlaggedAlone: (thing: EventKey) => boolean;
  readonly isSeenByNobody: (event: FlagEvent, key: EventKey) => boolean;
};

export type FlagRead = {
  /** The causes that events are by themselves, closed ones among them. */
  readonly causes: readonly HeldCause[];
  /** Each event, and the cause that tells of it: closing that answers it. `null` where an act has answered it, or
   *  nobody may be told of it. */
  readonly events: readonly { readonly key: EventKey; readonly by: C.CauseId | null }[];
};

/** Whether a cause that a leg tells of is about the very thing an event happened to, moving in the same way. A move of an edition
 *  is told by a leg on that edition; one superseded, by a leg on it or on any before it. */
function isToldBy(one: HeldCause, event: FlagEvent): boolean {
  if (!TELLS[event.cause].includes(one.code)) return false;
  const { edition } = event;
  if (edition !== null) {
    const became = one.code === "later_edition" ? "superseded" : one.code === "edition_withdrawn" ? "withdrawn" : null;
    return edition.became === became && one.legs.some(({ target }) => isOnEdition(target, edition));
  }
  if (!one.legs.some(({ target }) => idsOf(target).includes(event.source))) return false;
  if (one.code !== "out_of_use" || one.since === null) return true;
  return !isAfter(one.since, event.at) && apart(one.since, event.at) <= ONE_RUN_MILLISECONDS;
}
const isOnEdition = (target: LegHeld["target"], { at, became }: NonNullable<FlagEvent["edition"]>): boolean =>
  target.kind === "published_case" &&
  target.case === at.case &&
  (became === "superseded" ? target.edition <= at.edition : target.edition === at.edition);

export function flagRead(
  question: string,
  events: readonly FlagEvent[],
  told: readonly HeldCause[],
  legs: readonly LegHeld[],
  closed: Closings & MetAs,
): FlagRead {
  const causes: HeldCause[] = [];
  const spent = new Set(closed.answering);
  const isNobodys = (event: FlagEvent): boolean => !event.seen && closed.isSeenByNobody(event, eventKey(event));
  const recordFlagged = (event: FlagEvent, move: string): HeldCause => {
    const { cause, source, edition } = event;
    const says = { event: { cause, source, edition } };
    const one = held(question, "record_flagged", {
      thing: eventKey(event),
      move,
      since: event.at,
      says,
      told: event.seen,
    });
    causes.push(one);
    return one;
  };
  const tells = (event: FlagEvent): C.CauseId | null => {
    const key = eventKey(event);
    if (closed.answered.has(key) || isNobodys(event)) return null;
    const known = told.filter((one) => isToldBy(one, event) && (one.code !== "out_of_use" || !spent.has(one.cause)));
    const teller = known.find((one) => !closed.has(one.cause)) ?? known[0];
    if (teller !== undefined) {
      spent.add(teller.cause);
      return teller.cause;
    }
    const through = new Set(event.through.map(({ leg, version }) => `${version ?? ""}\n${leg}`));
    const reached = legs.filter(({ leg, version }) => through.has(`${version ?? ""}\n${leg}`));
    const code = ITSELF[event.cause];
    // A question it rests on that no condition speaks of stands again as it did. And of an event that the call may not be
    // told of, no leg is given, whether or not it reaches one.
    const isBack = reached.some(({ target }) => target.kind === "inquiry" && target.inquiry === event.source);
    const isAlone = reached.length === 0 && (event.seen || closed.isFlaggedAlone(key));
    if (code === undefined || isBack || isAlone) return recordFlagged(event, "told").cause;
    const one = held(question, code, {
      thing: event.source,
      move: key,
      since: event.at,
      says: {} as never,
      legs: reached,
      told: event.seen,
    });
    causes.push(one);
    return one.cause;
  };
  const read = events.map((event) => ({ key: eventKey(event), by: tells(event) }));
  const at = events.findLastIndex((event) => !isNobodys(event));
  const newest = events[at];
  if (newest !== undefined && read.every(({ by }) => by === null || closed.has(by))) {
    const again = recordFlagged(newest, `again ${closed.flaggedBefore(eventKey(newest))}`);
    read[at] = { key: eventKey(newest), by: again.cause };
  }
  return { causes, events: read };
}
