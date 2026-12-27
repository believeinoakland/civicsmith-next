// The contract of `ui/home`: where a member begins, what waits for them, and where to look something up. Each screen is
// given to the shell as it is (`InterfaceParts.screens` of `ui/shell`), and is met at its address. None keeps anything
// once its member has left it.
//
// No screen here adds up, ranks or judges anything that the program doesn't answer, and what could not be read is said to
// be so, and never reads as "none". Another package leads to a screen here by its address as it stands below.

import type { AnyScreen } from "@civicsmith/ui-shell";
import { defineScreen } from "@civicsmith/ui-shell";
import { elsewhere as elsewhereImpl } from "./src/elsewhere.ts";
import { glossary as glossaryImpl } from "./src/glossary.ts";
import { recordsRequests as recordsRequestsImpl } from "./src/help-records-requests.ts";
import { spotChecks as spotChecksImpl } from "./src/help-spot-checks.ts";
import { home as homeImpl } from "./src/home.ts";
import { more as moreImpl } from "./src/more.ts";
import { queue as queueImpl } from "./src/queue.ts";

// ---- where a member begins ----

/** The team's home, at `/app/home`, where the rail's entry leads and `/` opens for a member: what can't wait; what needs
 *  the member, each with its act; what needs the team and whose move it is; each area at a glance; the projects; what is
 *  new since they last looked; and "What happened?", the door to a first step. A reading stands only where a package gives
 *  it, none at zero, and no block with nothing in it; one that could not be read says so. A new member's first visit, one
 *  who may start no project, one to whom none is open, and a new team are states of it. */
// canon:8mank3 — Your team's home
export const home: AnyScreen = defineScreen(homeImpl);

// ---- what waits ----

/** A member's own queue, at `/app/queue`, where the rail's entry leads: everything that waits for them, by the question
 *  or project it is under, or in another order or of one kind alone. To do, Noticed and Status are told apart by mark and
 *  word, never as degrees of urgency, and a date near at hand changes only how it looks. Each item says what it rests on,
 *  how it was found, whose it is, and what may be out of the member's sight. That nothing waits is said only once
 *  everything that could raise something has answered. What the member muted or put off is listed with its undo, and so,
 *  apart, is what they answered and what was lately resolved, by whom. */
// canon:6mjkke — Your queue
export const queue: AnyScreen = defineScreen(queueImpl);

// ---- finding one's way ----

/** The places of the rail that the phone's tabs don't hold, at `/app/more`, each with its icon, its name and a line that
 *  says what it holds. The frame leads here by its landmark `more`. */
// canon:y0z1yf — More
export const more: AnyScreen = defineScreen(moreImpl);

/** Where else to go, at `/app/elsewhere`: whom a person can turn to with a matter of their own, which is no work of
 *  Civicsmith's, by kind, as the places the team chose list them. Each says what it does, how to reach it, its hours and
 *  languages where they are given, where that came from and when it was read. A team that chose no place is told from one
 *  whose places list nobody. Opening it records nothing. */
// canon:6efjwz — Where else to go
export const elsewhere: AnyScreen = defineScreen(elsewhereImpl);

// ---- what things mean, and how they work ----

/** What the words and marks here mean, at `/app/glossary`: money terms, how the record is kept honest, every mark, and
 *  what each state of a document, a question and an action means and allows, by the words used wherever each is met. It
 *  says too how anything explains itself, by a finger as well. */
// canon:d61xqm — Glossary
export const glossary: AnyScreen = defineScreen(glossaryImpl);

/** How a spot-check works, in words that hold for every one, at `/app/help/spot-checks`. */
// canon:qpzh0r — Help: How spot-checks work
export const spotChecks: AnyScreen = defineScreen(spotChecksImpl);

/** How a records request works, at `/app/help/records-requests`: by the rules of the places the team chose, the laws one
 *  is made under, how long there is to answer, and what to do and what to expect; what else the law asks of the office,
 *  a request that is answered faster and the page that takes requests; and what Civicsmith does with one. Each stands with its source and when that was read, or with that this isn't told. What the
 *  places differ on is undetermined, with what each says, and what isn't given is said not to be known. */
// canon:kchttq — Help: How a records request works
export const recordsRequests: AnyScreen = defineScreen(recordsRequestsImpl);
