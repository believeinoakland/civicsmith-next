# Blind check of flb2-p1 (at 346e6fa6b), by reading; no package test run

V1 defect. packages/substrate/contracts/src/reads.ts:148 (clauseAt), felt in packages/substrate/obligations/src/held.ts:114 and :72.
Once a letter's file gives way, clauseAt refuses a clause read in it with clause_unknown. restsOnSeen of obligations then lets the obligation
stay only where the clause's document is held no more (textsGone asks !bundleHeld), and the letter is still held. So every obligation a member
adopted from that clause, its occurrences, its overdue and its live deadlines vanish for everybody, whoever sees the letter included, with no
word; clauseAt hands `removed` with the refusal, and obligations drops it. Once the letter itself is expunged the obligation comes back.
Breaks te0cnm (an obligation adopted from a contract's clause stays) and tnxf4b.

V2 gap. packages/substrate/contracts/src/period.ts:96 with src/removed.ts:52 (boundRemoved) and src/acts.ts:276 (setPeriod).
The note on a withheld bound is told only while the bound still cites the clause that went. setPeriod sets all three bounds at once and
refuses that clause, so a member who only states the end again must give the start as null: the start then reads "not stated" to everybody
and the note is gone, though no later reading filled it. A member who can't see the letter wipes it the same way for those who can.
Breaks tnxf4b, dwgb6w ("not stated" is for what the text doesn't state) and the task's "the note goes once a later reading fills it".

V3 gap. packages/substrate/contracts/src/acts.ts:161, :170 (holdTerms), :224 (holdClause).
What went can't be read again from the copy as what it is: a clause can't be held in the version whose text went (clause_not_in_text), and
a new version is refused unless it names a document that amends the text (arguments_malformed), so the same text read again has to be recorded
as an amendment that never was. Against 76z2ny and 1feb1y, and against what flb2-k rests on (members read it again from the copy).

V4 gap. packages/substrate/judgments/src/model-uses.ts:23 (proceedings_held) and :43 (read_judgment).
Both answer facets with `removed`, and neither tells the assistant what it is or to say so, as read_proceeding and the ops of contracts and
calendar do; a number and description are then merely empty to an assistant that lists proceedings or reads a judgment. tnxf4b.

# From the account and the page

A1 gap. flb2-p1.md, "Owed by others" (kernel/dimension); packages/substrate/contracts/src/reads.ts:63 and src/subcontracts.ts:101.
A join needs no record at either end, and readContract answers record_absent without joinsRemoved. So where neither contract has a record a join
read in the letter goes from the walk and nobody is told. The page says so and leaves it: it stands under Owed, not under Must act, so no notice is raised.
clauseAt carries the note with its refusal; readContract's record_absent could too. tnxf4b; BUILDERS.md rules 6 and 7.

A2 gap. flb2-p1.md, "Must act" for substrate/obligations.
It asks obligations only to hand `removed` on. By te0cnm the obligation itself must stay as it was adopted, for whoever may see the letter (V1);
a builder who does what the page asks leaves the obligation hidden.

A3 gap. flb2-p1.md, "Owed by others" (substrate/time); packages/substrate/calendar/contract.ts:178, src/observed.ts:260 (withoutDays).
startCalendar's comment promises that every read leaves out at once what was read in the old file, but an event's day and what was raised by it stay
until time hides them. If a file gives way before that, withoutDays stamps the old day `read: now` and the mark goes, so the day is
never taken out, not even once time follows files. It harms only if removePassage can run before the time unit is in, and nothing in code prevents that.
