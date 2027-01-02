// The contract of `ui/ai`: the screens by which a team, a project and a member set up and use AI: whose accounts pay,
// which AIs there are and may be used, what binds them, and what was found of them. Each is given to the shell as it is
// (`InterfaceParts.screens` of `ui/shell`), and is met at its address. None keeps anything once its member has left it.
// The assistant's panel is given to it apart (`InterfaceParts.assistant`), since it stands beside every other screen.
// No key, token or code is ever typed where the main program could be sent it, and no provider is named or recommended:
// what is said of one is the list's (`slice/ai-catalog`).
//
// Another package leads to a screen here by its address as it stands below.

import type { AnyScreen, Panel } from "@civicsmith/ui-shell";
import { defineScreen } from "@civicsmith/ui-shell";
import { back as backImpl } from "./src/back.ts";
import { connect as connectImpl } from "./src/connect.ts";
import { assistant as assistantImpl } from "./src/panel.ts";
import { forProject as forProjectImpl } from "./src/project.ts";
import { providers as providersImpl } from "./src/providers.ts";
import { results as resultsImpl } from "./src/results.ts";
import { testing as testingImpl } from "./src/testing.ts";
import { yours as yoursImpl } from "./src/yours.ts";

// ---- the team's AI ----

/** The team's AI, at `/app/ai-providers`: how things stand, and what waits for whoever reads it; the team's accounts in
 *  the order they are used, each with its status, its health and how its plan is listed; and every AI there is, by
 *  provider and plan, with a way to connect each; and what binds them: limits and what was used, the checks required,
 *  which AIs members may use, the team's material kept away from AI, where the keys of its AIs are kept, the search
 *  engine, and every change. An
 *  administrator sets all of it here. Any other member reads what is theirs to read, with no act on it. Of each part that
 *  no AI in use passed the test for it says why, and which AIs can do it, those not allowed apart. */
// canon:a77h97 — AI providers
// canon:bw5c8w — A team whose AI isn't capable of a job is told which job and which AIs are, and nothing pushes it off its provider
export const aiProviders: AnyScreen = defineScreen(providersImpl);

// ---- a project's AI ----

/** A project's AI, at `/app/project-ai/<project>`: which of the team's AIs its work uses, fewer than the team's and never
 *  more; its limits, on its own accounts; the accounts that pay for its work, in order; the checks it requires beside the
 *  team's; and keeping what is its own away from AI. Any one of its owners sets all of it. Whoever has joined it reads the
 *  same, with who decides, and may add a team's account that is opened to projects. What the AIs on its list can't do is
 *  told as on the team's page. */
// canon:s8y8kv — AI for this project
// canon:bw5c8w — A team whose AI isn't capable of a job is told which job and which AIs are, and nothing pushes it off its provider
export const aiForProject: AnyScreen = defineScreen(forProjectImpl);

// ---- connecting an AI ----

/** The steps by which an account is connected, at `/app/connect-ai/<plan>/<whose>`, `<whose>` being `team`, `mine` or a
 *  project's id; or, with an account's id in the plan's place, by which that one is connected again: who receives what
 *  is sent, with the provider's terms to read or not; signing up with the provider; each way the plan offers of giving
 *  its key or signing in, with the keyholder's limits told first; the warning to accept, where the provider may train
 *  on what is sent; a harmless test of the connection, which may be left out; and turning it on in its place. A key, a
 *  token or a code goes from the browser straight to the program that keeps it. Where a key is to be given and the team
 *  has none to its own Cloudflare account, by which alone an AI's is kept, that one comes first: an administrator is told
 *  what it can do and led through making it there and sending it, and anybody else is told who can. Whoever may not set
 *  that owner's accounts is told who does, with no act. */
// canon:7gsw18 — Connect an AI
export const connectAi: AnyScreen = defineScreen(connectImpl);

/** Where the browser comes back to from the program that keeps keys and sign-ins, at `/app/ai-connected`, by the shell
 *  alone (`Screen.takesBrought` of `ui/shell`): it finishes what was begun, by its reader's press, or says why nothing
 *  came of it, with the way to begin again. A sign-in, or a key or token that the keyholder keeps, is finished by
 *  whoever began it, and refused to anybody else; a key in the gateway's store by anybody who sets the account that
 *  waits for it. Of the team's own key to its Cloudflare account it says that it is kept only where the program does. */
// canon:7gsw18 — Connect an AI
export const aiConnected: AnyScreen = defineScreen(backImpl);

// ---- a member's own AI ----

/** A member's own page, at `/app/your-ai`: which accounts pay for their work and in what order, for work in no project or
 *  in one they have joined; which AI does each part of it, or why none does and which AIs can; choosing among the AIs the team allows;
 *  what is left of their budgets on others' accounts; their own accounts, with all that is set on them, their limits,
 *  and lending one to a project; the checks in force for them, those the team requires locked; suggestions; the search
 *  engine that serves them; their use and cost; and which providers they were told of. Where no account reaches them,
 *  one line says so, and of the rest only what is about accounts of their own stands. */
// canon:62q7rj — Your AI
// canon:bw5c8w — A team whose AI isn't capable of a job is told which job and which AIs are, and nothing pushes it off its provider
export const yourAi: AnyScreen = defineScreen(yoursImpl);

// ---- AIs that aren't listed, and what teams' tests found ----

/** The AIs a team brings itself, at `/app/test-ai`, and one of them, at `/app/test-ai/<ai>`, for administrators: stating
 *  what it is, where it answers and what it costs; what the team's gateway knows of its address, with the step in
 *  Cloudflare's dashboard only where Civicsmith can't tell it, which takes the team's own key to its account, asked for
 *  before an AI that takes a key is added; what a test of chosen parts would cost and the most it may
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

// ---- the assistant ----

/** The assistant's panel, docked beside the screen it serves, for a member whose work an account pays for and who is
 *  offered the assistant's acts; for anybody else there is no button, no panel and no word of it. With the assistant's
 *  worker absent or off it says that, and offers nothing.
 *
 *  It says which account serves the member and what is left of it. What a member asks there is over the question or the
 *  project beside it, a document, a rule or a duty being asked about for whichever of the two it was opened from, else
 *  over the team's record. Before anything is sent it shows what the work would take, as `quoteRun` of
 *  `slice/assistant` answers it, over what, what of the conversation goes along, with asking without it, and what
 *  searches the web for it, with what that keeps; and begins it by the member's own act alone, beside the thing it is
 *  over; anything shown that is another by then is shown anew. While the work goes on it shows what was understood,
 *  each step in words and how much was looked at, with stopping it; and says to the program that the member is there,
 *  only while its page is the one in front of them. An answer is shown once Civicsmith's check has let it through, each
 *  sentence with what it rests on, with what was left out and why; under it, what Civicsmith itself states of each
 *  determination that bears on it, as that reads then, and never a word of the assistant's on whether a rule was
 *  followed; work that gave none is said to have given none; what was proposed, with the way to where it is held, where that is known, or that no page
 *  takes it up yet, since nothing here takes up, concludes or sends anything; where it looked, with a way to make a search that brought
 *  nothing in one's own browser; and what it cost, by who paid. Whether an answer was right may be said, and is never
 *  asked.
 *
 *  When the AI can't go on it says so at once, one moment at a time: whose account it is and what stopped it, who could
 *  change that, by name, and each way on. Of work that waits or ended it names the one account that stopped it, or says
 *  that its owner isn't named to them; and of a limit that the provider sets itself, that nobody here can change it.
 *  Where no AI of theirs may do the work it names those that can. Where no account serves the member's asking at all, it
 *  names who sets each that may pay. Another owner's account
 *  that would pay, whoever is still to be told of, and going to another account while a provider is down are each the
 *  member's own choice, with what it would add; once they have waited, by itself only where nothing more is
 *  to be asked of them: to an account of their own, or of an owner who may pay already; a move among
 *  one owner's accounts is shown as it happens, and can be stopped. A source that asks for a sign-in is told of with
 *  its address, and how to go on without one.
 *
 *  Of teammates' work over the same thing it shows at whose request it was done, how it stands and what it proposed;
 *  and of a question what exploring found, each with a signal and no grade.
 *
 *  What was said is kept on the member's own device for 30 days, or until the project it was over next publishes a
 *  case, and the team's copy is told to delete its own only once the device truly keeps it. Every tab of the browser
 *  shows what the device keeps, and none takes away or makes poorer what another kept. Of a project that a
 *  litigation hold covers, or of which that can't be told, the device deletes nothing. On a shared device nothing is
 *  kept, and the team's copy goes when it would have gone. */
// canon:jyarfw — The assistant panel
// canon:7h7gk4 — When the AI can't go on
// canon:bw5c8w — A team whose AI isn't capable of a job is told which job and which AIs are, and nothing pushes it off its provider
// canon:avjdqm — When an account's limit or a member's budget on it is used up, the member's work goes on with the next account available to them
// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
// canon:7z23py — Transcripts are internal notes, never in the record
// canon:78xxc3 — Where no account reaches a member, the assistant is absent, and settings say "not connected"
export const assistant: Panel = assistantImpl;
