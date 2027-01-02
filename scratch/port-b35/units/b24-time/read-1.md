# First reading of "time" (1 January 2027): SOUND, with one mend
Read: every statement and consumer named below at c7f8a8db93, before pr.md, paper.md and paper-read.md. Run: types of substrate/time; link-withdrawn alone, once, passed.

## 1. `gradeRead` can't throw on a member's page
Its callers and what feeds each: dated-facts.ts `factOf` (three statements, each `f.*` with `i.in_text`); events.ts `attestedOf`, fed by `attestationsSeen` and by event-reads.ts `relationsOfEventsRun`, and by nothing else; relations.ts `governingGrade` (`attestationsSeen`) and `relationOf` (own statement); neighbours.ts, participations and relations (own statements; a concern by `governingGrade`); searched.ts, relations and facts (own statements). Each brings all three columns; with no fact they are `null`, which passes. Statements without them (searched.ts `#attestations` and `citations`, resting.ts, team-time.ts, removed.ts, moved.ts, import.ts, event-reads.ts `sequence`) read no grade. `eventGrade` and every other package read grades off an `Event`, a `RelationRead` or a `DatedFact`, and none reads time's tables.

## 2. Sight
- `documentsNamed`, `isOpen`: nothing else compares a form to tell who sees it. The comparisons with `dated_fact` that are left (events.ts datedInOrder, moved.ts, team-time.ts, ids-seen.ts) are of days and papers of an event, where a passage alone never stands, and an unknown form is passed over there, not opened. removed.ts's own SQL names the two open forms, so an unknown one rests on its documents or on its own id, which nobody sees. An unknown form hides.
- A link by a limited passage alone is withheld by: the list, compareEvents, `within`, `answers` of the team's reading, Explore, search and "recorded at", the feed, `attestationSeen`, what was added since a joining, the act of withdrawing. Expunging finds it by its passage and leaves the document's id. What went is told by `fact_from`. An export follows nothing of these rows (`TIME_READINGS`) and reads by the same acts.
- **MENDED, weighs (older than the unit):** neighbours.ts asked only for what a link rests on. A link by an open paper or a member's word gave away, in Explore, the id of an event that only a limited letter attests, and answered at that event's id too. Now both events must be seen. A case stands in link-withdrawn.
- **Not mended, a notice to raise:** `Event.within` does the same by a "within" link, and the contract says so: notice-within-sight.md.

## 3. C
- True where it reads so: the day was found in the words cited, a member read it once (gf8az9, s9p9w3).
- By itself it raises what is worked out on reading: an event, a link's ends, a step placed in a progression, a path's weakest hop, a search. Determinations and the checks of cases go by the day and the paper, never by the letter. A frozen table of acts keeps its grades.
- **pr.md had it the wrong way round for questions:** in question-reading's `textEarns` an undetermined trigger beside passages is passed over, so a part that rests on an occurrence can go from B to C. That is right (a step only weakens), and now told.
- Names: a handle is `^[a-z0-9][a-z0-9-]{1,40}$` or "admin" (kernel/members values.ts). Every caller comes from kernel/credentials resolver.ts: a member, `class:stranger|scheduler|operator`, or `ai:...`. "install" and "installer" hold no such character, and never call an operation. intake/interpretation draws dates as `class:scheduler`.

## 4. Links
- Whole document as a passage: left to the screen. A picture has no smaller place, `holdEventFound` takes one as well, and the citation shows as the whole.
- `mayAttest` judges the passage (in use, inside, asked again on another version); an unseen one goes on to `passage_unknown`. A proposed link still goes by a dated fact.
- One's own word with no day: a day typed in another form can't go along unseen, since opening a form numbers its fields anew.

## 5. Words and contract
- Each new sentence is true and said once. "This day wasn't found" can stand at an old link made by a day, which shows no day itself: left.
- 99,787 bytes; the shortened texts of `CascadeReach`, `CascadeLimit` and `AttestedBy` keep their duties.

pr.md corrected: ruling 1's tradeoff, rulings 4 and 5, Explore, commit 7.
