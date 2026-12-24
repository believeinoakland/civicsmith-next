// The contract of `ui/find`: the screens by which a member finds what the record holds. Each is given to the shell as it
// is (`InterfaceParts.screens` of `ui/shell`), and is met at its address. None keeps anything once its member has left
// it, and none tells anybody what a member looked for: words to begin with stand after the `#` of an address
// (`Address.secret` of `ui/shell`), which no browser sends and no server's log holds.
//
// Another package leads to a screen here by its address as it stands below.

import type { AnyScreen } from "@civicsmith/ui-shell";
import { defineScreen } from "@civicsmith/ui-shell";
import { ask as askImpl } from "./src/ask.ts";
import { explore as exploreImpl } from "./src/explore.ts";
import { find as findImpl } from "./src/find.ts";
import { findIn as findInImpl } from "./src/find-in.ts";
import { registers as registersImpl } from "./src/registers.ts";

// ---- what the record holds ----

/** Finding what the record holds, at `/app/find`, where the rail's entry and the head's search lead, or at
 *  `/app/find/<project>`, which begins with what that project is focused on; with words to look for after the `#`. With
 *  words it says what each part of the record answers, each counted apart, what it looked in and what it did not; with
 *  none it lists all that is held. What is found can be held together for a while and acted on, and where nobody has
 *  looked is shown. */
// canon:crnvxr — Find
export const find: AnyScreen = defineScreen(findImpl);

/** Looking through one document, what a member holds together, or a project's documents, at `/app/find-in/<which>`,
 *  `<which>` being the document's, the held set's or the project's id, and `/app/find-in/<which>/<from>` where it was
 *  opened from a project or a question. Every result shows its passage, and is a fact only once a member records it from
 *  there. */
// canon:zdr2jj — Find in this
export const findIn: AnyScreen = defineScreen(findInImpl);

// ---- asking, and following ----

/** Asking the record, at `/app/ask`, or at `/app/ask/<question>` over one of the team's questions; with words to ask after
 *  the `#`. It answers by search, with counts that show how they were made, and lists what a member keeps asking, with
 *  what turned up. */
// canon:m8aegh — Ask
export const ask: AnyScreen = defineScreen(askImpl);

/** Following connections from one thing to another, at `/app/explore`, or at `/app/explore/<which>` from a document, a
 *  subject or a question by its id: chains whose every step is cited and graded, and which can be checked again. */
// canon:7yvajn — Explore connections
export const explore: AnyScreen = defineScreen(exploreImpl);

// ---- the public registers ----

/** The public registers, at `/app/registers`; at `/app/registers/<register>` with one chosen to bring in; and at
 *  `/app/registers/<project>`, or `/app/registers/<register>/<project>`, where what is brought in and watched is for that
 *  project, whose question fills in which rows; with a name to look for among the rows held after the `#`. It says which
 *  there are and which the team holds; brings one in, searches what is held, cites a row, and follows what changes in
 *  one. */
// canon:6w0wxd — Public registers
export const registers: AnyScreen = defineScreen(registersImpl);
