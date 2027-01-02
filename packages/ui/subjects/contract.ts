// The contract of `ui/subjects`: the screens of what the record follows. Each is given to the shell as it is
// (`InterfaceParts.screens` of `ui/shell`), and is met at its address. None keeps anything once its member has left it.

import type { AnyScreen } from "@civicsmith/ui-shell";
import { defineScreen } from "@civicsmith/ui-shell";
import { calculation as calculationImpl } from "./src/calculation.ts";
import { dueDate as dueDateImpl } from "./src/due-date.ts";
import { moneyTrail as moneyTrailImpl } from "./src/money.ts";
import { people as peopleImpl } from "./src/people.ts";
import { person as personImpl } from "./src/person.ts";
import { power as powerImpl } from "./src/power.ts";
import { proceeding as proceedingImpl } from "./src/proceeding.ts";
import { standard as standardImpl } from "./src/standard.ts";
import { timeline as timelineImpl } from "./src/timeline.ts";

/** People, at `/app/people`: the directory of the people and organizations the record follows, and of the offices, laws,
 *  contracts, funds and sources it follows too, which `/app/people/offices` and the like open on. Each row says who they
 *  are today and in how many documents they are named. Somebody or something is entered here. Of an office it
 *  says where it came from. The team's own members are never among them. */
// canon:3j471j — People
export const people: AnyScreen = defineScreen(peopleImpl);

/** One person, organization, office or other thing the record follows, at `/app/person/<id>`: what is joined to it, its
 *  positions and other dated statements, what it did and said, the names it goes by, the documents that name it or may,
 *  and whether another record is the same person; with the acts that add to these, withdraw one, or remove one where the
 *  law requires it; and what was removed so, by its kind and its ground, never by what it said. Of an office it says where
 *  it came from; and of an office or a body, its powers and what is asked of it, each entered there by what a rule
 *  says; nobody is asked whether it was done. Of each it has the published numbers, with the passage each was read from or
 *  that no document that the reader can see is cited for it, and the acts that add one and take one back. It opens what a
 *  view names as an `entity`. */
// canon:27322k — Person
export const person: AnyScreen = defineScreen(personImpl);

/** What happened to somebody or something, at `/app/timeline/<id>`, the id being an entity's or an event's, or several
 *  with a comma between them: what they did and what the team did, in two lanes that are never one, each in order. Where
 *  the dates of two events that stand next to each other leave open which came first, it says so and how that could be
 *  settled; what has no date is listed apart, and so are the dates that documents state. A member records an event there,
 *  who took part, how two are linked and a further source for one. `/app/timeline/<id>/<progression>` follows the first
 *  thing named through a declared flow: what stands in each step, what it finds and what was decided of that; and
 *  `/app/timeline/<progression>` shows the flow alone. It opens what a view names as an `event` or a `progression`. */
// canon:e9kx2j — Timeline
export const timeline: AnyScreen = defineScreen(timelineImpl);

/** How a due date was worked out: what sets it, the day it is counted from, the days counted, passed over and moved,
 *  and, where that leaves the day open, each day it may be. `/app/due-date/<obligation>/<occurrence>` is of one time a
 *  duty falls due, and `/app/due-date/<obligation>` lists each; `/app/due-date`, or `/app/due-date/<event>` with the
 *  event it is counted from, works one out as the member asks, and records nothing. A member says there which event
 *  met a duty, of which it says who said so, when and why, and withdraws a duty; whether it was in time is worked out,
 *  and nobody is asked. Of a duty that an event sets off they make a table there of the acts of the days they name. It lists the holidays, hours and zones that a live due date is counted on and somebody has to
 *  confirm. Of one time it tells each event against a rule behind the duty that counts no more, all that the reader could see
 *  of it having been withdrawn. It opens what a view names as an `obligation`. */
// canon:43wr4h — How this date was worked out
export const dueDate: AnyScreen = defineScreen(dueDateImpl);

/** What a law or a policy lets one office decide, at `/app/power/<obligation>`, the id being the obligation's that holds
 *  the power: the acts that used it, each with what documents say the office decided and why, whose document says so, or
 *  that somebody read one that states none, or that nobody has looked yet. A member states there what a document says or
 *  that it says nothing, takes a statement back, says that an act used the power or didn't, makes a table of all these acts, and withdraws the power. They ask there for what one document says of acts that they tick,
 *  and take up, change or set aside what is proposed, which stands apart from what is stated, and take up all the same
 *  what was set aside, at its foot. It says nothing of whether an
 *  act was within the power. It opens what a view names as a `power`; How this date was worked out leads to it too, and so
 *  does the page of the office. */
// canon:a1s848 — Power
export const power: AnyScreen = defineScreen(powerImpl);

/** A court case or another proceeding, at `/app/proceeding/<id>`, the id being that of an entity of the kind
 *  `proceeding`: its court, number, kind and neutral label, which are entered there where they aren't yet, a kind that the
 *  team's places don't list as just that; its parties by role;
 *  the registers followed for it; its dates beside what the team did; its decisions; and what these, or a report,
 *  require of whom by when. `/app/proceeding` lists every one entered, and enters another. */
// canon:ss9p66 — Proceeding
export const proceeding: AnyScreen = defineScreen(proceedingImpl);

/** The money that one question needs, at `/app/money/<id>`. The id of a trail: its figures, as a picture and as a table,
 *  each with who paid whom, when it moved, how far it had gone, its period and its source, and why it is in the trail or
 *  left out; a member reads a figure in there, brings in one already held, compares two, and asks what authorized one.
 *  Beneath stands each figure that was proposed for the trail and set aside, for a member to include all the same.
 *  What a source doesn't state is said to be undetermined, with what would help, and nothing is ever added up. The id of
 *  one figure opens that one; of somebody or something the record follows, every figure of theirs, and of a contract also
 *  what was committed against what was paid; of a project, the trails begun in it. `/app/money` begins a trail, and says who
 *  will read it. One of a project that the reader hasn't joined is read with no act in it. It opens what a view names as
 *  `money` (a figure) or a `money_set`. */
// canon:ctghwy — Money trail
export const moneyTrail: AnyScreen = defineScreen(moneyTrailImpl);

/** A rule the record holds, at `/app/standard/<id>`: a law, a policy, a standard or a decision. What it asks and in what
 *  words, how its text may be read and what copy of it is held; whether it was in force on a day the member names, and
 *  why, or that this can't be told; whom it binds and by what, and for whom it is only a benchmark; how it stands to
 *  other rules; and the acts of offices that were set beside it, as far as the member may see them, each with the outcome in
 *  a word or two and the way to Matter (`ui/matter`), where Civicsmith's statement stands whole. A member records there what
 *  the documents show of the rule, and takes one back with a reason; nobody is asked whether it was followed.
 *  `/app/standard` lists every rule held, those proposed and, apart, those proposed that were set aside, for a member to
 *  take up, and enters one; `/app/standard/<project>` is the same, with what was proposed for that project. It opens what a view names as a `norm`. */
// canon:pex8b5 — Standard
export const standard: AnyScreen = defineScreen(standardImpl);

/** A figure worked out, at `/app/calculation/<id>`: what it came to and out of how many, each step of how, what went in
 *  and how good each is, and what could not be counted, told apart. A member has one worked out from a table's rows, from
 *  the figures of a trail or from what another was worked out from, and accepts it; hands in a spreadsheet of their own,
 *  reads which cells its results stand in, with the values that the file holds, ties its cells to the record, has it worked out again and accepts it, whatever that finds; and spot-checks a count, by
 *  a random sample anybody can draw again and what members saw. `/app/calculation/table-<key>` is a table read in, with
 *  the samples drawn from its rows, `/app/calculation/draw-<key>` a sample, with each thing drawn and every visit to it,
 *  and `/app/calculation/<id of a money trail>` works out a total of its figures and lists what was worked out from any
 *  of them; `/app/calculation` begins any of these, lists what was worked out, the newest first, the tables held and
 *  every sample drawn, and shows what is proposed in analysis, for the member to take up, as it
 *  is or changed, or to set aside, and at the foot what was set aside, for them to take up all the same. It opens what a
 *  view names as a `calculation`. The page of a table of what an office did says what it is of and what it leaves out and
 *  offers no sample of its acts, and there the member compares its acts; a comparison shows which acts count and which don't, and why,
 *  before what it came to. That of a table of the acts that one duty covers says how the duty stood to each, as its maker
 *  could see it at the minute that it names, offers to make it again as of now, and has no comparison; of a prohibition's it
 *  says only what it is. What is worked out from a trail, a comparison or another calculation of a project is made in that
 *  project by whoever has joined it, and in none by anybody else; and who will read a calculation is said before it is made. */
// canon:x6e7zq — Calculation
export const calculation: AnyScreen = defineScreen(calculationImpl);
