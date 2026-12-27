// The contract of `ui/home`: where a member begins, what waits for them, and where to look something up. Each screen is
// given to the shell as it is (`InterfaceParts.screens` of `ui/shell`), and is met at its address. None keeps anything
// once its member has left it.
//
// No screen here adds up, ranks or judges anything that the program doesn't answer, and what could not be read is said to
// be so, and never reads as "none". Another package leads to a screen here by its address as it stands below.

import type { AnyScreen } from "@civicsmith/ui-shell";
import { defineScreen } from "@civicsmith/ui-shell";
import { queue as queueImpl } from "./src/queue.ts";

// ---- what waits ----

/** A member's own queue, at `/app/queue`, where the rail's entry leads: everything that waits for them, by the question
 *  or project it is under, or in another order or of one kind alone. To do, Noticed and Status are told apart by mark and
 *  word, never as degrees of urgency, and a date near at hand changes only how it looks. Each item says what it rests on,
 *  how it was found, whose it is, and what may be out of the member's sight. That nothing waits is said only once
 *  everything that could raise something has answered. What the member muted or put off is listed with its undo, and so,
 *  apart, is what they answered and what was lately resolved, by whom. */
// canon:6mjkke — Your queue
export const queue: AnyScreen = defineScreen(queueImpl);
