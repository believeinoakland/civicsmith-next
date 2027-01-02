# B2's judge, fourth reader (efc89aa830). One commit of mine: a25e28a1d5, pushed on claude/br-b2-judge. NO TEST WAS RUN
efc89aa830 is read and holds. Mine was read by nobody but me. Types of analysis (with its tests) and edge/words pass, biome clean. ui/subjects wasn't type checked again: only the text of a word changed there. Not in claude/br-b2-joint.

## 1. Every way from one kind to another, by the types (from the code)
"Seen" is what decides whether a call is shown the thing. A table is a frozen table of acts unless it says otherwise.

| From | To | By | Ends by |
|---|---|---|---|
| duty, seen | norm, papers, clause, money facts, matter | `restsOnSeen`, `seenBy` (obligations held.ts), every version | none of these leads to a calculation or a frozen table (a money fact comes from a captured table: below) |
| duty, its state | calculation | `evidenceFor` -> `occurrenceEvidence` | the calculation |
| duty, its state | other duties | norm in force -> bindings -> `commitmentsReader` | asks only whether those are seen, never their state |
| duty, its state | match | `matchSeen`, `matchDate` | events and money facts |
| match | event, money fact | `event`, `payment` | goes no further |
| calculation, seen | calculation | `inputsHeld` -> `calculationRow(seen)` | its `seen` set; each input is older than it |
| calculation, seen | table, set, draw | `countedSeen`, `countedLost`, `bindingSeen` | `Asking`, in `isReadSeen` |
| calculation, seen | norm, events, lines, papers | `measureSeen`, `binding` | holds no key and no calculation: obligations' `standsOn` is asked by datasets alone |
| table, seen | duty, events, papers, calculation, "doesn't see" (`!`), key | `restsSeen` over `rests` | `Asking` |
| key | duty -> that one calculation (`only`) | `isStaleTo` | the calculation's own table, by `Asking` |
| set, draw | ANY held id, a case, aspiration or calculation among them; a hypothesis is refused | `freezeSet`, `state.sees` | the set is older than what counts it; a table on the way ends by `Asking` |
| aspiration, goal | nothing | `aspirationSeen`: its project alone; `goalHeld`: any member | at once |
| understanding (hypothesis) | anything held but HYP, CTD, ASP, GOAL | `heldIn` -> `look.sees` | NOTHING leads back to one: world facts and sets refuse it, and `NEVER_NAMED` its own kind |
| understanding, to whom a thing is limited | calculation, duty, table | `#rowLimit`, `restingOn` -> `stands` | `Once` |
| case, published | nothing | `CASE_KIND`: that it exists | at once |
| case, as made | duty, calculation | `dutyBehind`, `calculationIn` | as above; neither leads to a case |
| step, matter, conflict, hold, entry | question, project, papers, norm, money fact, action | each row kind's own sight | none names a calculation or a duty |
| as a document is limited: calculation <-> table | `Outside` of both | | `Once` of analysis |
| documents behind (`Behind`), what goes with a document (`Beneath`), who could see it (`couldSee`), what was withdrawn, limits | | | `Once`; a set gone through; `Once` (mine); a set; a set |

**So only a frozen table gains, after it is made, something that rests on it, and every round passes one.** All of those pass `isReadSeen`, or `Once` in analysis.

**The same answer whoever is asked first:** yes for all that is told by seeing things. By "doesn't see" (`!`) two cases are left, both made up by me and neither mended:
- Two duties, each overdue beside a calculation that counts the OTHER duty's table. Each table, asked by itself, is always shown; asked within the other it may not be. Each page still says the same each time.
- A table shown only to who doesn't see a calculation that counts it. Nobody is shown either, which is the safe answer, but the list of what goes as a document is limited may say that the table stays.
**Work:** freezing again adds a statement only where what it rests on changed, and the earliest is asked first and kept, so it doesn't multiply as read-judge-3 feared.

**A money fact never comes from a frozen table of acts:** the ingest needs a column with the role "amount" (ingest.ts `REQUIRED`, `rolesOf`), and a table of acts declares none.

## Mended (a25e28a1d5)
1. **Somebody was told of a paper they may not see** (older than B2). `restsOn` of a calculation names the documents behind a table by ALL its statements. `Behind.#calculation` doesn't ask whether the call sees a calculation, so Bo, who sees the table by one statement, was given the id of a limited letter behind a calculation in another. The contract says no such document is named. Who reads `restsOn`: case-checks, case-evidence, filing-facts, question-reading, success-records, app/plane. A calculation, and a money fact of a table's row, are now asked of first.
2. **A removal passed in silence.** `couldSee` answered "no" within itself, where the table and the calculation are now seen by all else. Whoever saw a calculation only by the second statement wasn't told that it went. It uses `Once` now.
3. **`limit-help`** (2 below).
4. counts-itself has one act more, for 1.

## 2. The sentence `screen.calculation.limit-help`
- That no form changes a duty's source: TRUE. `reviseObligation` is called in four places: due-limits.ts twice (`trigger` alone), due-date.ts twice (`reported` alone). The op itself would take a new source.
- **But its first half sent a member to a form that can't do it.** The form that enters a rule, or takes up a proposed one, sends no target at all (standard-forms.ts `declared`, and ui/find recording.ts). A correction made there loses the target. The words now say that no form takes a target's limit yet. Flaw notice raised on `standard` of ui/subjects (raise-no-target.md). Nobody has approved the new wording.

## 3. How a case prints an "undetermined" duty
It prints no state of a duty, in any wording, "undetermined" neither. It prints: the day it was due; else "No day is given on which it was due: none could be determined, or it never fell due"; that its law ended before; or that a member says an exception excused it. Each stays true where the state is undetermined. One thing changes: a duty "met" before, whose law ended before it was due, is now told as ended, "so it was no longer owed", which is true.

## 4. The cases, act by act (read, none run)
| Case | Held against | |
|---|---|---|
| counts-itself | `declareObligation` and its fields, `freezeOccurrences`, `createCalculation`, `acceptCalculation`, `readTable` parsers and refusals; its duty is word for word that of event-row-lost, which is on main | sound. The key is the same again: the bytes hold cells, the question, `asOf` and the version, not when it was made |
| unfound | `createCalculation`, `meetsRule`, `isUnfound`; 0.25 meets 0.1 and 0.15, not 0.3 and 0.35 | sound |
| support | `registerLimitReader` is refused, not thrown, where a case has its own | sound (norms named.ts) |
| limit-in-text | the screen and its three keys | sound; the help stands once |
| seen-with (obligations), after the four lines went | its made-up evidence ignores `only`, which `isStaleTo` allows | sound |
Not looked up in src: that the event kind "award" and a "dependency" source are taken (older cases use both).

The four traps: what was removed is in no answer from which ids are gathered here; `isObject` refuses null; **a guard beneath:** obligations' key rests on `Asking` of datasets, and datasets alone asks that key; no answer here turns on a missing time.

## The assistant (not ours, nothing changed)
It is given read_obligation, occurrences_of, read_calculation, read_table and trial_evaluation, each under its own sight, so by the same guards. slice/assistant itself reads no duty, calculation, aspiration or hypothesis. read_calculation tells it what to say where the limit wasn't found or can't be told. By one search, the description of obligations' tools says nothing of why a duty is undetermined; it gets the code `measure_not_judged` alone.

## Left, in order
1. A reader for a25e28a1d5 (documents.ts `#stating`, behind.ts `couldSee`, the words).
2. Join efc89aa830 and a25e28a1d5 into claude/br-b2-joint, and change its limit-unfound.cases.ts as read-judge-2 says. Not tried.
3. Runs due when the coordinator says: as in read-judge-3, with nothing added.
4. `canon package-keys` was not run.
