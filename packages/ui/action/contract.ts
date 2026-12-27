// The contract of `ui/action`: the screens by which members act on what their work has shown. Each is given to the shell
// as it is (`InterfaceParts.screens` of `ui/shell`), and is met at its address. None keeps anything once its member has
// left it.
//
// The team's Civicsmith sends nothing. A member sends by the venue's own means and records that they did, and every
// screen here that comes near to sending says so. None addresses a private person, none turns an action away for how well
// its evidence is graded, and none fills in a value that nobody gave: what isn't known is said to be not known, with why.
//
// Another package leads to a screen here by its address as it stands below.

import type { AnyScreen } from "@civicsmith/ui-shell";
import { defineScreen } from "@civicsmith/ui-shell";
import { actions as actionsImpl } from "./src/actions.ts";
import { startAction as startActionImpl } from "./src/start-action.ts";

// ---- every action ----

/** Every action the reader may see, at `/app/actions`, or one project's at `/app/actions/<project>`: how many dates are
 *  still to come and whose move it is; then what needs the reader; then each action, with whose move it is and its next
 *  date as a sentence that says where the date comes from. What couldn't be read is said, and never counted as none. */
// canon:9egx2d — The Action dashboard
export const actions: AnyScreen = defineScreen(actionsImpl);

// ---- starting one ----

/** Starting an action of any kind but a records request, which has steps of its own, at `/app/start-action`, or at
 *  `/app/start-action/<project>` in a project: its kind, whom it speaks to or why that isn't known yet, what it asks, what
 *  it rests on and what each of that is worth. What starting it would be refused for stands there before anything is
 *  written, with the ways on. Once it is started, the same page takes how careful to be with it, the laws it goes under
 *  and the dates it is due with, each where it comes from, and leads to the action. */
// canon:hm51ea — Start an action
export const startAction: AnyScreen = defineScreen(startActionImpl);
