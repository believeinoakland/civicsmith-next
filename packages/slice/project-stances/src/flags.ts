// The record's flags on what this package keeps: what stands under one, and a member's look at it. The bar cites
// nothing, so only a stance is ever flagged.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type RecordHold, recordReevaluation, type VersionKey } from "@civicsmith/kernel-record";
import type { Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type StanceHeld, stanceRead, stancesHeld, targetOf, viewOf, type Written, writeAct } from "./documents.ts";
import { flagEventsSeen, flagHeld } from "./flag-events.ts";
import { actingIn, eyesOf } from "./gate.ts";
import { pageAfter } from "./pages.ts";
import { questionSeen, thingsSeen } from "./seen.ts";
import { isAllShown, stampOf } from "./stamps.ts";
import { type Stance, settledIn } from "./stance-table.ts";
import { Joining, type State } from "./state.ts";
import { accept, must, refuse, textOf } from "./values.ts";
import { TEXT_MAX } from "./words.ts";

/** The record keeps this for good, so it is the same for every look and holds no word of the member's. */
const LOOKED = "A member looked at what moved; what they found is kept with the project's own work.";
const UNSEEN = "Nobody can be told any more of what moved, so nobody can look at it.";

type OnStance = {
  /** What the call is told of and nobody looked at yet, oldest first. */
  readonly open: readonly C.FlagEventSeen[];
  /** Whether the flag can go once these names are settled too: every event under it was, or can be told to nobody. */
  readonly isDoneWith: (settled: readonly string[]) => boolean;
};
/** The flag on a stance as it stands for a call that may see its question; `null` where the record has none. */
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
export function flagOnStance(state: State, ctx: CallContext, project: Id<string>, stance: Stance): OnStance | null {
  const flag = flagHeld(state, project, stance.bundle);
  if (flag === null) return null;
  const settled = settledIn(stance);
  const left = flagEventsSeen(state as unknown as C.ProjectStances, ctx, project, flag).filter(
    ({ name, seen }) => seen !== "nobody" && !settled.has(name),
  );
  return {
    open: left.filter(({ seen }) => seen !== "withheld"),
    isDoneWith: (names) => left.every(({ name }) => names.includes(name)),
  };
}

/** The last instant among events that a call is told of. */
export const lastOf = (open: readonly C.FlagEventSeen[]): Instant | null => open.at(-1)?.at ?? null;
/** What stands under a stance's flag for a call that may see its question, or see that it is gone; `null` for nothing. A
 *  stance cites its question alone. So an event of any other source came of a replay that could not tell what an
 *  expunged version had cited: it is told as one that can't be, never by what moved. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:m3nb22 — A count is a disclosure
function flagStands(open: readonly C.FlagEventSeen[], question: Id<string>, seenAs: C.ThingSeen): C.FlagStands | null {
  const last = lastOf(open);
  if (last === null) return null;
  const told = open.filter(({ event }) => event.source === question && (seenAs === "seen" || seenAs === "gone"));
  // Two cascades replayed at one instant read alike.
  const moved = new Map(
    told.map(({ at, event }) => [`${at} ${event.cause}`, { source: event.source, cause: event.cause, at }]),
  );
  const stamp = stampOf(open.map(({ name }) => name));
  return { moved: [...moved.values()], last, untold: open.length > told.length, withheld: false, stamp };
}

export const stanceFlags: typeof C.stanceFlags = (joining, ctx, project, after, limit) => {
  const state = Joining.of(joining);
  const eyes = eyesOf(state, ctx, project);
  if (!eyes.ok) return { flags: [], next: null, withheld: false, sourceWithheld: false };
  let withheld = false;
  let sourceWithheld = false;
  const found: { readonly n: number; readonly flag: C.FlagStands & { readonly on: C.StanceId } }[] = [];
  for (const held of stancesHeld(state, project)) {
    const stance = stanceRead(state, project, held);
    if (stance.state === "concluded") continue;
    const flag = flagOnStance(state, ctx, project, stance);
    if (flag === null || flag.isDoneWith([])) continue;
    const seenAs = questionSeen(state, eyes.value, held.question);
    if (seenAs === "source") sourceWithheld = true;
    else if (seenAs === "withheld") withheld = true;
    else {
      const stands = flagStands(flag.open, held.question, seenAs);
      if (stands !== null) found.push({ n: stance.drawn.n, flag: { on: held.bundle, ...stands } });
    }
  }
  // One left and drawn on again has the place of its last drawing, and not of its first.
  const asDrawn = found.toSorted((a, b) => a.n - b.n);
  const { items, next } = pageAfter(state, project, asDrawn, "rising", { after, limit });
  return { flags: items.map(({ flag }) => flag), next, withheld, sourceWithheld };
};

type Cleared = { readonly bundle: Id<string>; readonly version: VersionKey };
const clear = (hold: RecordHold, tx: Transaction, ctx: CallContext, { bundle, version }: Cleared, why: string): void =>
  void must(recordReevaluation(hold, tx, ctx, bundle, version, why), "the clearing of a flag");
/** Clears the record's flag on a stance in the transaction that wrote why. */
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
export const clearFlag = (hold: RecordHold, tx: Transaction, ctx: CallContext, { promoted }: Written): void =>
  clear(hold, tx, ctx, promoted, LOOKED);
/** Clears, as the scheduler, a flag under which nothing is left that anybody can be told of: no member could, since none
 *  is shown it, and it would age into a finding that nobody can answer. */
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
// canon:92rbqw — A flag older than the policy age is a surfaced finding
export function clearUnseen(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  project: Id<string>,
  on: StanceHeld,
): void {
  if (flagOnStance(state, ctx, project, stanceRead(state, project, on))?.isDoneWith([]) !== true) return;
  const hold = state.record(project);
  const { version } = viewOf(state, hold, on.bundle);
  clear(hold, tx, ctx, { bundle: on.bundle, version }, UNSEEN);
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
    const stance: Stance = stanceRead(state, project, held);
    const flag = flagOnStance(state, ctx, project, stance);
    // A flag on something withheld was never shown them, and is told of as one that isn't there.
    if (flag === null || flag.open.length === 0 || seenAs === "withheld") return refuse("not_flagged_here");
    if (stance.state === "concluded") return refuse("stance_concluded");
    const settled = flag.open.map(({ name }) => name);
    // By name and never by an instant, since an event may be told to them only now that came before the last they saw.
    if (!isAllShown(stampOf(settled), seen)) return refuse("moved");
    const words = textOf(note.words, TEXT_MAX.reason, "note");
    if (!words.ok) return words;
    const wrote = writeAct(state, tx, ctx, project, targetOf(held), {
      did: "flag_looked_at",
      note: { words: words.value, drafted: note.drafted },
      settled,
    });
    // It stands on for whoever is told of more, which this member isn't told.
    if (flag.isDoneWith(settled)) clearFlag(state.record(project), tx, ctx, wrote);
    return accept({ cleared: true });
  });
};
