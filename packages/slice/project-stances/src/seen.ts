// How a thing that a project's work names stands to a call, and whether everybody may see it.
import type { Id } from "@civicsmith/kernel-grammar";
import type { Sight } from "@civicsmith/kernel-ops";
import { focusOf, heldAndVisible, purgedBundle, type RecordHold, wholeRestriction } from "@civicsmith/kernel-record";
import { questionInRaisedWords } from "@civicsmith/slice-inquiry";
import type * as C from "../contract.ts";
import type { Eyes } from "./gate.ts";
import { State } from "./state.ts";

/** Whether the record tells nothing of a thing: a purge cleared it; or the record holds neither it nor that it was
 *  removed, as of a row, and in a copy put back of what a purge had cleared, since what a project names was held when it
 *  was named. */
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
function isUntold(record: RecordHold, thing: Id<string>): boolean {
  if (purgedBundle(record, thing)) return true;
  const focus = focusOf(record, thing);
  return !focus.ok && focus.code === "bundle_unknown";
}

/** Whether a sight holds a thing that was limited to these projects, as the record applies a limit. */
const holds = ({ projects, keptAway = [] }: Sight, limitedTo: readonly Id<string>[]): boolean =>
  projects === "all" ||
  (limitedTo.some((one) => projects.includes(one)) && !limitedTo.some((one) => keptAway.includes(one)));

/** A hold that reaches the shared record: one that no project has opened reaches no bundle, and any project's reaches
 *  the team-wide ones alike. */
function sharedRecord(state: State): RecordHold {
  const [any] = state.given.everyProject();
  return any === undefined ? state.given.record : state.record(any);
}

export const thingsSeen: typeof C.thingsSeen = (stances, ctx, things) => {
  const state = State.of(stances);
  const record = sharedRecord(state);
  return things.map((thing) => {
    if (heldAndVisible(record, ctx, thing).ok) return "seen";
    if (heldAndVisible(record, state.given.whole(), thing).ok) return "withheld";
    if (isUntold(record, thing)) return "untold";
    const limitedTo = wholeRestriction(record, thing);
    return limitedTo === null || holds(ctx.sight, limitedTo) ? "gone" : "withheld";
  });
};

/** Whether a stance's question is told to a reader at all, and by what it is kept from them. */
export function questionSeen(state: State, eyes: Eyes, question: Id<string>): C.ThingSeen | "source" {
  const [seenAs = "untold"] = thingsSeen(state as unknown as C.ProjectStances, eyes.ctx, [question]);
  return seenAs !== "withheld" && eyes.tells(question) ? "source" : seenAs;
}

// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
export const openToAll: typeof C.openToAll = (stances, thing) => {
  const state = State.of(stances);
  const record = sharedRecord(state);
  if (wholeRestriction(record, thing) !== null) return false;
  // An AI's words may draw on what is limited, so not everybody may see a question that still stands in them.
  if (questionInRaisedWords(state.given.inquiries, thing)) return false;
  const held = heldAndVisible(record, state.given.whole(), thing);
  // Who may see a row its owner alone can say, and only of a caller.
  return held.ok ? held.value.held === "bundle" && held.value.project === null : !isUntold(record, thing);
};
