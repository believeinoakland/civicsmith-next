// What of the actions resting on a line of determinations the call may see: when something was first sent under each,
// and which of its dates passed.
import {
  type ActionBrief,
  type ActionId,
  type ActionPage,
  actionsHeld,
  type EntryShown,
} from "@civicsmith/slice-action";
import { courseOf } from "@civicsmith/slice-action-dates";
import type { DeterminationHeld } from "@civicsmith/slice-determinations";
import type { OpeningFacts } from "../contract.ts";
import { actionSeen, type Reader, tells } from "./eyes.ts";
import type { State } from "./state.ts";
import { must } from "./values.ts";

/** The letters and dates of an action, each in its order; `null` where the call may not see it. */
export function courseSeen(state: State, reader: Reader, action: string) {
  const course = courseOf(state.given.dates, reader.ctx, action);
  return course.ok ? course.value : null;
}
/** Whether an entry is something sent that stands. */
export const wasSent = ({ is, stands }: EntryShown): boolean => is === "sent" && stands;

/** The actions that rest on a determination of the line and that the call may see, each once. */
export function actionsResting(state: State, reader: Reader, line: readonly DeterminationHeld[]): readonly ActionId[] {
  const by = { project: null, kind: null, state: null, move: null, to: null, basisMoved: false } as const;
  const found = new Set<ActionId>();
  for (const { determination } of line)
    for (let after: string | null = null; ; ) {
      const asked = { ...by, restsOn: determination };
      const page: ActionPage<ActionBrief> = must(
        actionsHeld(state.given.actions, reader.ctx, asked, after, 200),
        "a page of actions",
      );
      for (const { action } of page.items) if (actionSeen(state, reader, action)) found.add(action);
      after = page.next;
      if (after === null) break;
    }
  return [...found];
}
/** What a reason to escalate may draw on of them; `withheld` where a letter or a date of one that the call sees is kept
 *  from it. */
export function actionsOn(state: State, reader: Reader, line: readonly DeterminationHeld[]) {
  let withheld = false;
  const shown = (id: string): boolean => {
    const kept = tells(state, reader, id);
    withheld ||= kept;
    return !kept;
  };
  const actions = actionsResting(state, reader, line).flatMap((action): OpeningFacts["actions"] => {
    const course = courseSeen(state, reader, action);
    if (course === null) return [];
    const sent = course.entries.find(wasSent)?.entry ?? null;
    const passed = course.dates.filter(({ stands }) => stands === "overdue").map(({ clock }) => clock);
    return [{ action, sent: sent !== null && shown(sent) ? sent : null, passed: passed.filter(shown) }];
  });
  return { actions, withheld };
}
