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
import { action as actionImpl } from "./src/action.ts";
import { actions as actionsImpl } from "./src/actions.ts";
import { briefCounsel as briefCounselImpl } from "./src/counsel.ts";
import { litigationHold as litigationHoldImpl } from "./src/hold.ts";
import { holdNotice as holdNoticeImpl } from "./src/hold-notice.ts";
import { requestRecords as requestRecordsImpl } from "./src/request.ts";
import { startAndSend as startAndSendImpl } from "./src/send.ts";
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

// ---- one action ----

/** One action, at `/app/action/<action>`: first what it says without anything established behind it, where that is so;
 *  whose move it is and its next date; what it says, of whom it asks and what it rests on; every letter that went out, came
 *  back or never came; its dates with how each was worked out, its laws, how careful to be, its promises and its history;
 *  and every act on it. What a reply would start is said before it is recorded, and what it started after. Somebody
 *  invited to its project who has not joined finds it in short form, with joining. */
// canon:xh9rrm — Action
export const action: AnyScreen = defineScreen(actionImpl);

// ---- what it sends ----

/** Preparing what an action sends, approving it, and recording that a member sent it, at `/app/start-and-send/<action>`;
 *  or, at `/app/start-and-send/<plan>/<option>`, starting the action of a plan's option, which leads there. What the action
 *  will say, and what would stop it with each way on, stands before anything runs. A letter begins from a template, from
 *  what the record says, or from the member's own words; each blank says what filled it or why nothing did, each sentence
 *  whether what it cites bears it out, and each exhibit its grade beside what is accepted where the letter goes. The advice
 *  to have it reviewed, the label of a template that no lawyer reviewed, and that it rests on nothing established stand
 *  first. Whoever sends it approves it, takes away the stamped file, sends it by the venue's own means and records that here:
 *  Civicsmith sends nothing. For an action that counsel files, nothing is prepared and no template is offered. */
// canon:xqks2a — Start and send
export const startAndSend: AnyScreen = defineScreen(startAndSendImpl);

// ---- a records request ----

/** Asking an office for records, in one page: at `/app/request-records`, or `/app/request-records/<project>` in a project,
 *  which office holds them, by its role with who holds it today, what is wanted, and what the places' rules say of such a
 *  request there; and at `/app/request-records/<action>`, once it is started, every law it goes under, how long each
 *  leaves, its letter, prepared and approved as Start and send does, how the office takes requests, and the record that a
 *  member sent it, from which the date the law gives is counted, with how. A request for something else is led to Start an
 *  action. What the rules don't say is said to be not known. */
// canon:ktjrgt — Request records
export const requestRecords: AnyScreen = defineScreen(requestRecordsImpl);

// ---- keeping what a dispute may reach ----

/** The litigation holds on one thing, at `/app/litigation-hold/<which>`: a hold's own id, an action's, a case's or a
 *  project's; or, with none, every hold the reader may see. Each says what it is on, why, by whom, what prompted it, the
 *  notices sent and how it was released; that there may be one the reader can't see is said whatever they see. Under them
 *  stand the legal threats that wait for an answer, wherever they came, each to place a hold for or to say, with a reason,
 *  that none is needed; placing one; and pressure recorded outside any action, with recording more, marking it otherwise and
 *  asking about it. Releasing a hold is offered only once what that lets go again was shown. The page of one hold shows that
 *  hold alone, and leads to the rest. With a hold stands how its locked copies are taken out for a lawyer: asking,
 *  an administrator's agreement with a passphrase that their browser draws, the day's wait, each download with its
 *  fingerprint, and the stop. What is under way of that and has the reader in it stands on the page of every hold, and one by
 *  itself at its own id, for who may not see the hold too. */
// canon:7vkb7r — Litigation hold
export const litigationHold: AnyScreen = defineScreen(litigationHoldImpl);

/** The notice that tells members what to keep outside Civicsmith, at `/app/hold-notice/<hold>`: words put together from what
 *  the record says of a hold that stands, which the member keeps or changes; the stamped file they take away, which is kept
 *  nowhere; and the record that they sent it, on which day, by a copy or their own account. No member it went to is named
 *  or asked for, and nobody's reading of it is recorded. Of a hold that was released it prepares none. */
// canon:c0p1qh — Hold notice
export const holdNotice: AnyScreen = defineScreen(holdNoticeImpl);

// ---- briefing a lawyer ----

/** Briefing the team's lawyer, for a claim or for a defense, at `/app/brief-counsel/<action>` or `/<project>`: the packets
 *  prepared on it, and putting another together; with neither, every packet the reader may see; and at
 *  `/app/brief-counsel/<packet>` one packet: each matter as it stands, whether anything was determined or not, the marks on
 *  every part and on the file, the statements challenged and the pressure, what happened, each exhibit beside what is
 *  accepted where it goes, the rules, the theories, each a candidate, and the deadlines, one whose day isn't known said to
 *  be so. The organizations that take such matters stand as facts. What this reader isn't shown is said, and what moved
 *  since. A next version is written after the last was read, and one read that was changed since is begun again. A packet
 *  is never published or sent from here: a member takes the file and hands it over. */
// canon:n7d7y9 — Brief counsel
export const briefCounsel: AnyScreen = defineScreen(briefCounselImpl);
