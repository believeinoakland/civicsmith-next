// The record's flags on what this package keeps: what stands under one, and a member's look at it. The bar cites
// nothing, so only a stance is ever flagged.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type CascadeEvent,
  flagOn,
  type RecordHold,
  type ReevaluationFlag,
  recordReevaluation,
} from "@civicsmith/kernel-record";
import type { Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { stanceRead, stancesHeld, targetOf, type Written, writeAct } from "./documents.ts";
import { actingIn, type Eyes, eyesOf } from "./gate.ts";
import { pageAfter } from "./pages.ts";
import { thingsSeen } from "./seen.ts";
import type { Stance } from "./stance-table.ts";
import { Joining, type State } from "./state.ts";
import { accept, must, refuse, textOf } from "./values.ts";
import { TEXT_MAX } from "./words.ts";

/** The record keeps this for good, so it is the same for every look and holds no word of the member's. */
const LOOKED = "A member looked at what moved; what they found is kept with the project's own work.";

type Event = { readonly at: Instant; readonly event: CascadeEvent };
const eventsOf = ({ setAt, event, later }: ReevaluationFlag): readonly Event[] => [{ at: setAt, event }, ...later];

/** The flag on a stance's document, or `null`. */
export const flagHeld = (state: State, project: Id<string>, bundle: Id<string>): ReevaluationFlag | null =>
  must(flagOn(state.record(project), state.given.whole(), bundle), "the flag on a document of the project's");

/** What stands under a stance's flag for a call that may see its question, or see that it is gone. A stance cites its
 *  question alone. So an event of any other source came of a replay that could not tell what an expunged version had
 *  cited: it is told to everybody as one that can't be, never by what moved, and keeps nobody from clearing it. */
// canon:tnxf4b — The removal of cited material is never silent
export function flagStands(flag: ReevaluationFlag, question: Id<string>, seenAs: C.ThingSeen): C.FlagStands {
  const events = eventsOf(flag);
  const told = events.filter(({ event }) => event.source === question && (seenAs === "seen" || seenAs === "gone"));
  const isWithheld = seenAs === "withheld" && events.some(({ event }) => event.source === question);
  const shown = isWithheld ? events.filter(({ event }) => event.source !== question) : events;
  return {
    moved: told.map(({ at, event }) => ({ source: event.source, cause: event.cause, at })),
    last: (shown.at(-1) ?? { at: flag.setAt }).at,
    untold: shown.length > told.length,
    withheld: isWithheld,
  };
}

/** Whether a stance's question is told to a reader at all, and by what it is kept from them. */
export function questionSeen(state: State, eyes: Eyes, question: Id<string>): C.ThingSeen | "source" {
  const [seenAs = "untold"] = thingsSeen(state as unknown as C.ProjectStances, eyes.ctx, [question]);
  return seenAs !== "withheld" && eyes.tells(question) ? "source" : seenAs;
}

export const stanceFlags: typeof C.stanceFlags = (joining, ctx, project, after, limit) => {
  const state = Joining.of(joining);
  const eyes = eyesOf(state, ctx, project);
  if (!eyes.ok) return { flags: [], next: null, withheld: false };
  let withheld = false;
  const found: { readonly n: number; readonly flag: C.FlagStands & { readonly on: C.StanceId } }[] = [];
  for (const held of stancesHeld(state, project)) {
    const flag = flagHeld(state, project, held.bundle);
    if (flag === null) continue;
    const stance = stanceRead(state, project, held);
    if (stance.state === "concluded") continue;
    const seenAs = questionSeen(state, eyes.value, held.question);
    if (seenAs === "withheld" || seenAs === "source") withheld = true;
    else found.push({ n: stance.drawn.n, flag: { on: held.bundle, ...flagStands(flag, held.question, seenAs) } });
  }
  const { items, next } = pageAfter(state, project, found, "rising", { after, limit });
  return { flags: items.map(({ flag }) => flag), next, withheld };
};

/** Clears the record's flag on a stance in the transaction that wrote why. */
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
export function clearFlag(hold: RecordHold, tx: Transaction, ctx: CallContext, { promoted }: Written): void {
  must(recordReevaluation(hold, tx, ctx, promoted.bundle, promoted.version, LOOKED), "the clearing of a flag");
}

export const lookAtStanceFlag: typeof C.lookAtStanceFlag = (joining, ctx, project, on, note, seen) => {
  const state = Joining.of(joining);
  const first = actingIn(state, ctx, project, "member");
  if (!first.ok) return first;
  return state.transact(ctx, project, (tx): ReturnType<typeof C.lookAtStanceFlag> => {
    const acting = actingIn(state, ctx, project, "member");
    if (!acting.ok) return acting;
    const held = stancesHeld(state, project).find(({ bundle }) => bundle === on);
    if (held === undefined) return refuse("not_flagged_here");
    const [seenAs = "untold"] = thingsSeen(state as unknown as C.ProjectStances, ctx, [held.question]);
    const flag = flagHeld(state, project, held.bundle);
    // A flag on something withheld was never shown them, and is told of as one that isn't there.
    if (flag === null || seenAs === "withheld") return refuse("not_flagged_here");
    const stance: Stance = stanceRead(state, project, held);
    if (stance.state === "concluded") return refuse("stance_concluded");
    const stands = flagStands(flag, held.question, seenAs);
    if (stands.last !== seen) return refuse("moved");
    const words = textOf(note.words, TEXT_MAX.reason, "note");
    if (!words.ok) return words;
    const wrote = writeAct(state, tx, ctx, project, targetOf(held), {
      did: "flag_looked_at",
      note: { words: words.value, drafted: note.drafted },
    });
    clearFlag(state.record(project), tx, ctx, wrote);
    return accept({ cleared: true });
  });
};
