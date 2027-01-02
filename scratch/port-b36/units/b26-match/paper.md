# A later paper opens no match made before it (nzt0a6de7, both reports)

**The rule.** A match, its reason and the id it names are read by whoever sees, or saw, a paper that the event already had when the match was made. Whoever knows the event only by a paper added later, or only by another event joined with it, reads no match until one is made since.
It holds for both events of a match: the one that met the duty (**E**), and the one that set it off (**T**). An exception names no E, so T alone decides there. `D0` is the limited paper, `D1` one added after the match. Read in the code at 618640dbcb; nothing was run.

## 1. Who reads the match, its reason and the id
"Nothing" means as if no match were there (8vc2p7). "Sees D0" covers whoever saw it then and whoever came into its project since: a paper's readers are today's, as everywhere (p80hn5).

| Case | Sees D0 | Sees only the later D1 | Sees only the joined event |
|---|---|---|---|
| D1 added later, open or limited to another project | all, as now | **nothing** (today: all) | – |
| E joined with an event that all see | all; `event` is the id that stands | **nothing** | **nothing** (today: all, with the old id) |
| Parted again | all, at the event it was made of | nothing | nothing; what was matched to their own event, as now |
| Match made after D1, or after the joining | all | all | all; `event` is the id that stands |
| What the reader saw was withdrawn | all; "undetermined", as now | **nothing** (else a withdrawal would open it) | nothing |
| D0 withdrawn, D1 stands | all, as now (ruling 24 of b25) | nothing | nothing |
| D0 expunged or its file gone | whoever it was limited to as it went, as the record tells | nothing | nothing |
| Exception (T known by D0, then by D1) | all | **nothing** (today: all) | nothing, as since np05e9esh |
| Payment dated by a joined event | whoever sees every money fact, as now: a later paper on the event opens no fact. The day is the one they read of the event that stands | same | same |

## 2. What each then reads of the duty
Whoever sees D0 reads it as today. Whoever doesn't reads it as if nobody had matched it: "Overdue", once it was due.

| Way | For | Against |
|---|---|---|
| **a. Left out (chosen)** | 6t0dsw says it: those who may see what met it are told that it was met, "and the others that it came overdue". Where D1 opens E, nobody is newly told "overdue": they read that before D1 and go on reading it | An office reads late to them though others know better, until somebody matches it again. Where D1 opens T, the duty is new to them, and may first appear as "overdue" |
| b. "Met", with no reason, author or id | No office reads late | A "met" that nothing explains exists in no other case, so it says that something is hidden. 6t0dsw: nothing "left out … says that something hidden is there". "Undetermined" needs a reason, which would tell the same |
| c. Whoever adds D1 is told beforehand that more people will read the matches | No office reads late; the least code | See below |

**8vc2p7 and 6t0dsw govern.** "Say of no office that it is late because something is hidden" holds only where it can be said otherwise without telling of the hidden. Here it can, by an act and not by the reading: whoever sees both matches it again, and then everybody reads "met".

**Is c enough for the first report, and the smallest?** No:
- it opens words of somebody else, who isn't asked;
- it does nothing for the joining, nor for events that have a later paper already;
- the one who adds D1 may not see every match that it opens (a payment by another project's fact), and to tell them of it would tell of the hidden;
- D1 may come by a call with no form.

What is good in it is kept as one sentence, always shown in the form that adds a source, so it hints at nothing. Add to `screen.timeline.attest-says`: "Whoever sees only this source isn't told what was matched to a duty before. Match it again, and they are."

**This turns round something tested.** transitions.cases.ts, duty `opened`: Bo reads "overdue", a testimony opens the event, and Bo is told "met". After this Bo goes on reading "overdue".

## 3. What changes, all in one pull request
**`substrate/time`, src/ids-seen.ts (about +12, −8)**
1. Each paper counts from when it was added. In `by`, `base` is the latest of today's value and the paper's own moment; the first paper an id ever had, gone ones included, adds none (`null`). So `since` says for one event what it says for joined ones.
2. A paper's moment is its second, less a millisecond: a match made in the same second counts as made with it. Matches are kept to the second, so a match made just after a paper would else be hidden from its readers.
3. Which attestations are the reader's: `seenOrGoneOf(state, ctx, id, [])` takes the place of `own` and `papers`. It covers what was withdrawn, what gave way, and what was expunged.
4. An event is answered also where all that the call saw of it was withdrawn; today it gives none. Without this, row 5 of the table leaks.
5. An event with one id and one attestation answers as today (`since: null`, `by: []`).

**`substrate/obligations`**

| Place | Change |
|---|---|
| `matchSeen` (occurrences.ts) | Takes `at` where the caller has it. For an event, beside today's question: the entry of `eventIdsSeen` with the id that the match names has `since` `null`, or before `at`. About +7 |
| `governingFor`, `governingMatch`, `metBy`, overdue-now.ts, `limitsOfMatches` | None: they pass the whole `Match`, which has `at` |
| `rowsFor` | The early return stays for no rows and for a trigger that is no event; that nothing was joined is no longer enough. T follows from that. −1 |
| `ownIds` | "`since` is null" becomes "null, or before each joining of that id". Else whoever knew the event by D1 loses the old key once it is joined. +3 |
| `readBy` with `standsOn` | Names a paper for T and for E, each as of the match, also with no joining: a table of a duty's acts is shown to others by it. Of several papers the one limited the least, as now. About +12 |
| The answers `match` and `matchTakenBack.match` | `event` is the id that stands; the row keeps its own. Only in the answer: `matchRests`, `sameMatch` and `lateStands` go on comparing what is kept. +5 |

**No change, and why**
- **The recording pass.** It asks `matchSeen` and `rowsFor` by the sight of each reading, and `limitsOfEvent` names D0's project beside an open D1, so the readings are apart already. Whoever isn't in it has "overdue" as the last they were told: nothing new is recorded.
- **`Rests.match` gets no time.** The report asks for one. But who was told a recorded "met" stands in `Rests.told`, and the others don't get it when D1 comes. `metSeen` asks without `at`, in the pass and in the read alike.
- **analysis' evidence, money's `concerns`, calendar's scan.** The first two read no match; the third raises stages. `overdueNow` and the feeds ask through the places above.

**What was recorded before** stays. Where D1 opened an event already, its readers were told "met"; the next pass tells them "overdue" once. To spare them takes the match's time, looked up in `metSeen` (about 10 lines). Left out, unless a team has such data.
**Cost.** For each match that names an event, and each matched duty that an event sets off: three or four small indexed reads more; with several papers, one more for each. Nothing where nothing was matched. No table, migration or op.

## 4. Room
- **time** (99,976): `eventIdsSeen` says "of an event that the call never saw"; now "that the call didn't see then" (+6). "None for one it may not see" becomes "None for one it never saw" (−2), which change 4 makes necessary. That gives 99,980.
- **obligations** (99,973): only `standsOn`: "a paper of the event that it was matched to before a joining" becomes "a paper that each event had as it was matched" (shorter).
- **`Match`** is in `substrate/obligation-forms` (58,981), so nothing has to be cut. Its sentence "What was matched before is read by whoever sees something of the event that it was made of" becomes: "A match is read by whoever sees a paper that its events had as it was made; one added later opens none made before, and a joining neither." `Occurrence` needs nothing.

## 5. Not done
- **Explore's "met by"** still goes by each key and asks nothing of T, so the line stands for whoever sees only D1 of T: n2b587d4h, which should come next. For E this unit closes it.
- **A list, in that form, of the duties to match again**: a notice on ui/subjects; `startedByEvent` gives half of it.
- **A split.** If D0 is split off, D1 becomes the first paper of what stays, and opens the older matches as today. The other way, the duty would turn overdue for everybody.
- **A reason that somebody writes for all** and that quotes a limited paper: theirs to mind, as now.
- **Of Bob's: no question.** 6t0dsw says what the others read, and np05e9esh took the same way. Of Arch, a fold under nee22w: "A paper added later opens no match made before it."

## 6. Cases
New file obligations/test/workers/opened.cases.ts, on `town` of joined.cases.ts (moved to a file both use). Duty due 2 March, vote 5 March, read on 10 March. Ann is in A, Eve in B, Bo in neither, Ada sees all.

| | Case | Values |
|---|---|---|
| 1 | T in A; 16:00 Ada excuses it, "Of the kept."; 16:01 Ada attests it by testimony, with the council as decider; 16:03 Ada excuses it again, "For all." | 16:02: Ann `kept, discharged, "Of the kept."`; Eve and Bo `kept, overdue, null`. 16:04: all three `kept, discharged, "For all."` |
| 2 | T open to all; E a letter of 26 February in A; Ann matches it, "As I read it."; then E is joined into an open letter O | Ann `met`, `match.event` = O; Bo `overdue`, match `null`, and `standsOn` for Ann names D0. Bo matches O: all `met`, Bo's reason |
| 3 | As 2, but in place of the joining E gets a testimony, which Bo then withdraws | Bo `overdue`, match `null`, before and after, never `event_withdrawn`; Ann `met` throughout |
| 4 | time, ids-seen.cases.ts: one event, D0 in project 1, D1 in project 2 added at minute 2 | project 1: `null`; project 2: `18:01:59.999Z` of that file's day; both: `null` |

**Old cases to bring up to date first**
- transitions.cases.ts `opened`: in `last`, Bo's `"pom over 1"` becomes `passed` (`"po live 1"`); any count of what Bo is told, with it.
- ids-seen.cases.ts: `since(inProjects(4))` is `{ one: last, two: P, three: P }`, and after the parting `{ two: P, three: P }`, with P = minute 2 less 1 ms. `since(bo)` is minute 4 less 1 ms for all three. Its end, after `givesWay`, holds: change 4 adds only what was withdrawn.
- Sound as read: joined, matched (papers come before the match), event-withdrawn (same second, by change 2). Six files in slice/reevaluation, question-reading and case-evidence attest again after a match, but there the first source is a testimony or a paper that the file nowhere limits (by search, not by reading them whole).

**Size.** About 45 lines of code in 5 files, 4 sentences of contract or screen, 4 cases.
**Suites opened:** substrate/time, substrate/obligations, substrate/obligation-forms, edge/words. substrate/datasets, if an old case of its tables counts the papers that `standsOn` names.
