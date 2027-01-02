# Reading of paper.md against the code (blind; nothing run). This page governs the build.

**Changed on the way (this head governs).** Port's claude/br-case-words (1b02025c41) mends `flagOf` and `toldNow` by the same rule, the closer's exception included, and exports `isFlagEventTold`. It is merged here, its side whole in `slice/question-reading` and `slice/reevaluation`. This branch keeps what is about projects: `slice/project-stances` (with `slice/project-journal` and `slice/projects`, which go by it) and `eventMovesOn` of `substrate/time`. Where the page says `flagMovesSeen`, read `isFlagEventTold`, with the kinds of cause it is asked of named in `src/flag-events.ts`. To ask `eventMovesOn`, `slice/project-stances` is given the handle of time at its start. What Port's code leaves open against the table is in for-port.md.

Ground of the paper: right. No main-chain package has to change (`determinations`, `success-records` already ask time).

## One rule
Who may be told that an event came under a flag is answered by whoever set the cascade off, by source, cause and the instant it was SET OFF: time for `date_moved` and `participant_corrected`, the question's keeper for an act on a question; any other cause is `not_asked`, and goes by sight of its source alone as now. One reader says it: `flagMovesSeen` of `slice/question-reading`. Every place below asks it beside what it asked before, never instead of it. What is withheld is left out unsaid and keeps the flag for whoever may be told. What nobody may be told holds no flag back.

## Every place ("in": sees the paper; "out": sees the event alone)
| place | before: in / out | after: in / out |
|---|---|---|
| standing causes, number, lists, items, `reachedFrom`, `causesOn`, `causesOnEach` (`flagOf`) | told / told | told / nothing |
| closed causes and notes, `reevaluationWords`, naming the note by its act to expunge it (`toldNow`) | told / told | told / nothing, but for whoever closed it |
| `record_flagged` closed over an act on a question | told / told where they see the question | told / nothing, but for whoever closed it |
| project's work, selection, milestones, accounts: flag, its instant, stamp, count, "flagged" on the page | told / told | told / nothing; `withheld` isn't said either |
| a stance's flag, one in `LookAgain` (a time event gets there only by a replay over an expunged version) | told untold / the same | told untold / nothing |
| a look's words at such a flag (work, journal, stance), kept before this change too | told / told | told / nothing; by its act `nothing there` to them |
| the scheduler's clearing | never, while the event is held | once nobody can be told (the paper purged, or no grounds kept) |
| removal of a look's words by the purged paper's id | not found (they stayed told) | found: else nobody could ever name them |
| `causesStanding`, `finding_moved`, `questionsChangedAfter`, `projectChangedAfter` | between packages, no sight, no move named | the same |
| `asOf` of the lists | by the daily turn | the same |

## Exports, table by table
An export is the whole record, taken by the operator, never by a member's sight: no row is left out for an outsider, and none has to be. What matters is that a copy put back judges alike.
| table | goes along | so in a copy |
|---|---|---|
| time `moved_for` | yes | the grounds are there; a copy from before them: told to nobody |
| reevaluation `reevaluation`, `note`, `closed`, `closed_thing`, `answered`, `met`, `fall` | yes | `closed.held` has source, cause and instant: judged as here |
| reevaluation `begun` | administrators | not of this |
| reevaluation `nobodys`, `listed`, `looked`, `told`, `rests`, `kept` | no | worked out anew, with sight of everything |
| project-stances `replayed` | yes | the set-off instant is there: judged as here |
| project-stances, project-journal, projects: `act` and the rest | no | read anew from the files, which have the names settled |
Nothing to change in any.

## Notifications and digests
Items of `slice/reevaluation` and `slice/project-stances` are made for each member by `isTold` / `flagOnStance`, so they follow. No package sends a flag of a project's otherwise. Journal reminders don't read flags.

## Accounts and history of a project
An account says its own words; that something under it moved is told only by `journalFlags`. The feed says `flag_looked_at` of a project between packages; acts shown as words go by `flagLookSeen`. Both follow.

## (b) Whoever closed it
They read the cause and their note still, after losing sight of the paper, or once it was purged: by `by === ctx.caller`, the one exception there is for calculations and duties. It lifts the question of the MOVE alone: where they no longer see the event itself, or any leg it reached, or another cause of the same act, the act is left out as today. So they can still name it to expunge it. It gives them no standing cause, no item, and nothing of a later move.

## Found besides the paper
1. A flag's event in a project with no row in `replayed` (kept before it): its set-off instant is unknown, so time can't be asked: nobody's, as for acts on questions.
2. A journal look keeps the source of a time event (`settled.source`): looks kept so before this change must be asked by name too, else they stay told.
3. Removal by the purged paper's id needs to know which papers a move is judged by. Time keeps them (`moved_for`) and answers them to nobody: one internal reader there (`eventMovesOn`), like `movesOn` of `slice/question-keeping`. `substrate/time` isn't a main-chain package.
4. `rests_on_weaker` above: as the contract says; unchanged.
