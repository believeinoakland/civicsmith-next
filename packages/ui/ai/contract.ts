// The contract of `ui/ai`: the screens by which a team, a project and a member set up and use AI: whose accounts pay,
// which AIs there are and may be used, what binds them, and what was found of them. Each is given to the shell as it is
// (`InterfaceParts.screens` of `ui/shell`), and is met at its address. None keeps anything once its member has left it.
// No key, token or code is ever typed where the main program could be sent it, and no provider is named or recommended:
// what is said of one is the list's (`slice/ai-catalog`).
//
// Another package leads to a screen here by its address as it stands below.

import type { AnyScreen } from "@civicsmith/ui-shell";
import { defineScreen } from "@civicsmith/ui-shell";
import { back as backImpl } from "./src/back.ts";
import { connect as connectImpl } from "./src/connect.ts";
import { forProject as forProjectImpl } from "./src/project.ts";
import { providers as providersImpl } from "./src/providers.ts";
import { results as resultsImpl } from "./src/results.ts";
import { testing as testingImpl } from "./src/testing.ts";
import { yours as yoursImpl } from "./src/yours.ts";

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

// ---- connecting an AI ----

/** The steps by which an account is connected, at `/app/connect-ai/<plan>/<whose>`, `<whose>` being `team`, `mine` or a
 *  project's id; or, with an account's id in the plan's place, by which that one is connected again: who receives what is
 *  sent, with the provider's terms to read or not; signing up with the provider; each way the plan offers of giving its
 *  key or signing in, with the keyholder's limits told first; the warning to accept, where the provider may train on what
 *  is sent; and turning it on in its place. A key, a token or a code goes from the browser straight to the program that
 *  keeps it. Whoever may not set that owner's accounts is told who does, with no act. */
// canon:7gsw18 — Connect an AI
export const connectAi: AnyScreen = defineScreen(connectImpl);

/** Where the browser comes back to from the program that keeps keys and sign-ins, at `/app/ai-connected`, by the shell
 *  alone (`Screen.takesBrought` of `ui/shell`): it finishes what was begun, by its reader's press, or says why nothing
 *  came of it, with the way to begin again. A sign-in, or a key or token that the keyholder keeps, is finished by
 *  whoever began it, and refused to anybody else; a key in the gateway's store by anybody who sets the account that
 *  waits for it. */
// canon:7gsw18 — Connect an AI
export const aiConnected: AnyScreen = defineScreen(backImpl);

// ---- a member's own AI ----

/** A member's own page, at `/app/your-ai`: which accounts pay for their work and in what order, for work in no project or
 *  in one they have joined; which AI does each part of it, or why none does; choosing among the AIs the team allows;
 *  what is left of their budgets on others' accounts; their own accounts, with all that is set on them, their limits,
 *  and lending one to a project; the checks in force for them, those the team requires locked; suggestions; the search
 *  engine that serves them; their use and cost; and which providers they were told of. Where no account reaches them,
 *  one line says so, and of the rest only what is about accounts of their own stands. */
// canon:62q7rj — Your AI
export const yourAi: AnyScreen = defineScreen(yoursImpl);

// ---- AIs that aren't listed, and what teams' tests found ----

/** The AIs a team brings itself, at `/app/test-ai`, and one of them, at `/app/test-ai/<ai>`, for administrators: stating
 *  what it is, where it answers and what it costs; what the team's gateway knows of its address, with the step in
 *  Cloudflare's dashboard only where Civicsmith can't tell it; what a test of chosen parts would cost and the most it may
 *  spend, before it runs; the key for it, by a form that goes straight to the program that keeps it; how far it is, what
 *  it spent, and stopping it; the result, part by part; exactly what its sealed results hold, and then sending them or
 *  not; and removing the AI. Any other member is told whose this is, and is led to the results. */
// canon:jg6v82 — Test an AI that isn't listed
export const testAi: AnyScreen = defineScreen(testingImpl);

/** What teams' tests found of each AI, listed or not, at `/app/ai-results`, for every member: the parts it passed and
 *  without what, those it isn't suitable for, how fast it was and what it cost, and who tested it and when, with the
 *  grade; for one AI or for all. A team is named only as the results name it, and no test's conversation is ever here. */
// canon:npzxaq — Results other teams sent
export const aiResults: AnyScreen = defineScreen(resultsImpl);
