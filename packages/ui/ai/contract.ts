// The contract of `ui/ai`: the screens by which a team, a project and a member set up and use AI: whose accounts pay,
// which AIs there are and may be used, what binds them, and what was found of them. Each is given to the shell as it is
// (`InterfaceParts.screens` of `ui/shell`), and is met at its address. None keeps anything once its member has left it.
// No key, token or code is ever typed where the main program could be sent it, and no provider is named or recommended:
// what is said of one is the list's (`slice/ai-catalog`).
//
// Another package leads to a screen here by its address as it stands below.

import type { AnyScreen } from "@civicsmith/ui-shell";
import { defineScreen } from "@civicsmith/ui-shell";
import { forProject as forProjectImpl } from "./src/project.ts";
import { providers as providersImpl } from "./src/providers.ts";

// ---- the team's AI ----

/** The team's AI, at `/app/ai-providers`: how things stand, and what waits for whoever reads it; the team's accounts in
 *  the order they are used, each with its status, its health and how its plan is listed; and every AI there is, by
 *  provider and plan, with a way to connect each; and what binds them: limits and what was used, the checks required,
 *  which AIs members may use, the team's material kept away from AI, the search engine, and every change. An
 *  administrator sets all of it here. Any other member reads what is theirs to read, with no act on it. */
// canon:a77h97 — AI providers
export const aiProviders: AnyScreen = defineScreen(providersImpl);

// ---- a project's AI ----

/** A project's AI, at `/app/project-ai/<project>`: which of the team's AIs its work uses, fewer than the team's and never
 *  more; its limits, on its own accounts; the accounts that pay for its work, in order; the checks it requires beside the
 *  team's; and keeping what is its own away from AI. Any one of its owners sets all of it. Whoever has joined it reads the
 *  same, with who decides, and may add a team's account that is opened to projects. */
// canon:s8y8kv — AI for this project
export const aiForProject: AnyScreen = defineScreen(forProjectImpl);
