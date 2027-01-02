# U1b, a second fresh reading (1e1adcf490, 5e3fe2a0cd, ef5d5b8125, 5032edfdb4; mended up to the head of claude/br-p1-u1, pushed)
No test was run. Types of determinations, success-records and filing-facts, and biome on the files changed, are clean. origin/main isn't merged in, so `canon package-keys --check` wasn't run.
SR, BE, DET, FF: slice/success-records, breach-effects, determinations, filing-facts. 1418: substrate/time of item 1418, read at c31c2ec608 (origin/claude/sm-b32-joint); this branch doesn't have it.
W: an event that a project withdrew. O: the one that it is joined to and that the project sees.

## 1. Who learns what, drawn from the diff and the contracts (the accounts were opened after it)
| | O's id kept | W's id kept |
|---|---|---|
| Time of this branch | W reads as O: the act counts again (the flaw nym3gzt75) | the same |
| 1418: `eventOf(W)`, `eventWithdrawn(W)` | unknown; what was withdrawn | O's; what was withdrawn, only with `beside` |
| 1418: `ActToCall` of a determination on W | `{ withdrawn }` | `unknown` |
| Case, a rule of W (`actIs`) | withdrawn, by `ActToCall` | withdrawn, by `isOtherSince` |
| Cure by a later act on W (`cureEventIs`, `later`) | withdrawn | withdrawn |
| Cure by a document whose writer W tells (`shownIn`, the id kept) | withdrawn, unless another event tells it | `isOwnStill` goes by what is withdrawn of the document's own attestation, so false too |
| Project that never knew W | goes by O, as before | the same |
| Member still seeing W by another paper | told that it was withdrawn for the project | the same |
| Letter, the act's day, to who withdrew W | **gave O's day: mended** | withheld |
| List of successes | both ids to who knew both; W's alone to who withdrew it | the same; on this branch's time not yet |
| When an act's papers went (`wentAt`) | a file that gave way counts from then: **mended where the document was removed later** | |

`CureLinked` is built at one place (BE above.ts `curesLinked`) and read by two files (SR withdrawn.ts, cures-beside.ts); by type, none else. Nobody is shown `later` or `event`. `OutcomeGone` likewise: withdrawn.ts makes it, over.ts, moved.ts and why-out.ts read it. Nothing untrue of an office follows from any of the four.

## 2. Findings
| | Weight | What | Mended |
|---|---|---|---|
| 1 | 2 | DET `wentAt` (ef5d5b8125): where a file gave way and the document was removed for good later, the later instant was taken. A determination or a cure made between the two, by who sees a hidden paper, would then be told as of the act. Its own comment says "never later than it was". Now the earlier of the two, as slice/norm-answers does | a5371aa000 |
| 2 | 2 | FF blanks.ts `actDay`: the whole record names the act by O, so after the joining the letter of a member who had withdrawn W gave O's day as the act's. Now "undetermined", as before the joining. Shows only with 1418 and O's id kept | 3e56983c10 |
| 3 | 3 | SR `isOtherSince` (1e1adcf490) compared counts of what reads now with what was known. One attestation of O's whose file gave way made W count again. Now told by what the event holds for each set of documents | a5371aa000 |
| 4 | 3, left | With W's id kept, `ActToCall` is `unknown`, so to who withdrew W the page changes from "withdrawn" to "withheld", and the case waits for them (for-cases.ts 628-636) though it leaves the act out as withdrawn. Nothing hidden is told but that something changed. It is DET's `actToCall`, and goes with 1418 (read-u1b names its ruling 10) | no |
5e3fe2a0cd and 5032edfdb4: nothing found.

## 3. Cases traced, act by act
Refusals read, and why each act passes:
| Act | Refusals at | Passes, since |
|---|---|---|
| `holdEventFound` | time event-found.ts 34-46, 74-79, 85; event-acts.ts 263-280 | a member; the paper was brought by the caller; kind `award`, status `scheduled`; a date of the same document |
| `holdEvent` | event-acts.ts 210-212, 263-280 | the same; in gone-unseen by `{ datedFact, passage: null }` of a paper that ann sees |
| `askForDate` | dated-facts.ts 257-269 | ann brought the paper, and is in DUES |
| `attest` | event-acts.ts 326-332 | ann sees the event, after the papers went by the hidden one |
| `chooseGoverning` | event-acts.ts 483-492 | the attestation id is read back from the event itself |
| `mergeEvents` | event-acts.ts 719-725 | ann sees both; two ids; a reason |
| `withdrawEvent` | withdrawn.ts 46-55 | bo sees the testimony; no source row |
| `expungeDocument` | intake/withholding removing.ts 199-205, 216 | seen; ground whole; no hold |
| `limitToProjects` | limiting.ts 54-56, 101-141 | ann brought it, it came by hand and not by a capture, not limited yet; what rests on it: outcome-removed limits a laid contract alike |
| `lay` | norm-answers laying.ts 37-42, 107-112, 212-229; named.ts 28-36 | kinds and pieces of the list (`signed`, either wording); each paper once for a question |
| `beginDetermination`, `supersede`, `reevaluate` | DET determining.ts 197-201, 213-218, 266-271, 353-370; judging.ts 49, 64-67, 100-121, 194-200, 310-322 | a paper shows the act; an edition that is the newest and not withdrawn; the same act, which ann sees; bo's `seen` is his own read |
| `recordConsequence`, `stateAddressed` | BE recording.ts 352-356, 433-438; line.ts 129-149 | the breach reads not followed; the minutes show it |
| `linkCure`, `endCure` | BE curing.ts 62-70, 86-95, 104-116, 168, 187-188 | later by its days, same office, no other cure stands; bo sees the cure, which nobody ended, and has joined |
| `carryOutcome` | SR outcomes.ts 241-249, 403-450, 479-486 | the case is the project's; it stands; not carried yet |
| `recordSuccess` | SR successes.ts 361-372, 464 | ann sees the event; something shows it |

| Case | Traced | Result |
|---|---|---|
| BE act-gone, both | the act's papers are the one brought and the contract laid for it. Both go a second after the last note, by which the rule read not followed: `wasTold` takes only notes from before. The two loops end on one act or the other | as expected |
| SR gone-unseen 1, 2 | both cut to an act without event: one rule with `none`, same reasons, no id or digest of a paper of their own; `supersede` by ann is told to no project (`isLost`, not in `acts`), so nothing moved | as expected |
| SR gone-unseen 3 | `unknown` to bo before and after; `isPartKept` holds the case; nothing else says anything | as expected |
| SR gone-unseen 4 | the acts; the answers rest on read-u1b | as expected |
| SR gone-unseen 5 | `over` in the order act, rule, harm; after P went the harm gives nothing and the rule `undetermined`; the new open paper counts for both, since no joining stands before it | as expected |
| SR borne-out-again | the last statement is read first; `said_otherwise`, then again `stands` | as expected |
| SR told-until, listed-joined | the acts, and every id. bo's list by W is 1 before and after, with either time | as expected |
| DET gone-since, both | the To-do goes on since the second determination isn't told to all; `fell` is over for ann by it; bo's look ends it; after the joining `gone` still | as expected |
| FF gone-letter 1 | `opened` is no op and refuses nothing; the finding's account is held under `first`, so nothing is kept; bo's read and the judged one are equal, so `whole` is true; the day is `not_recorded`; the two minutes differ by "The clerk", which no sentence speaks of | as expected |
| FF gone-letter 2 | £72,000 stands in the piece laid; of £61,000 one fact is missing, and it is what `lacks` names | as expected |
| ui/matter act-gone | with drawn.ts and matter-seen.ts: the rule is withheld, and what is `act_gone` is drawn all the same; nothing else says `event-withdrawn` | as expected |
Also read whole: slice/plans, slice/action and the screens of matter in the diff; slice/action-keeping `isUntold` and slice/escalation exit.ts take `act_gone` rightly.

## 4. Not traced
- The refusals inside the helpers that older passing cases share (`bring`, `capture`, `published`, `placed`, `concluded`, `ruleOf`, `canceled`) were not read, nor the words' checks of each text. SR gone-unseen 5 publishes an edition with two acts of one day and kind in the record; the publishing steps weren't read for that.
- Of slice/case-judging `stated.ts` only `allNotHeld` and `countsSaid` were read, not how a figure or a name is found in a sentence. Least sure: that "£61,000" gives one fault and "£72,000" none.
- slice/filings and slice/counsel-packets: only where they ask for a withdrawn event.
- Neither of findings 1 to 3 has a case. Of 1 it needs a file that gives way; 2 and 3 show only with 1418.
- `knewPair` and `wasTold` of slice/norm-answers: not touched (another reader's).

## 5. Left
1. With 1418 in: a case for nym3gzt75 (a case, a letter's day, both ids kept), finding 4, and the line in listed-joined (bo by the other event, 0).
2. What read-u1b.md §5 names, but for its point 3 as above.

## 6. Commits that nobody but me has read
a5371aa000 and 3e56983c10 (slice/filing-facts, the act's day). The four named at the head have now been read by two.
