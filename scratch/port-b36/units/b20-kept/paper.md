# What a hold kept of an AI's words goes once it has ended: the paper (31 December 2026)

Read in `/home/user/sm-b20-kept` at 7df5dde727, by the code; nothing was run but the cache's own reckoning of suites on a scratch copy. No line of code written.

**In short.** Six packages have the flaw, and `standing-acts` doesn't: what stays of its acts lies in `sweeps`. It only gains a small reader. No package gets a consumer, a table of what is left, or a clock. Each registers one function with `kernel/work` ("take what is left, by the team's hold"). `slice/litigation-holds`, which alone knows when a hold ended, asks them all: once, a day after the last hold's end, and otherwise at most daily on a firing that comes anyway. What is left is found from the rows themselves. About 460 lines with cases; one migration.

**One go-ahead is needed:** `slice/litigation-holds` isn't on the list of ours to change (nor on Port's). About 65 lines there. If it may not be touched, see "The other way" (D1).

## 1. Where the flaw is, by the code
"PART" = a member told only part of an AI's words; "ALL" = one who may be told all. Under a hold elsewhere ALL is refused, so only PART's confidential act leaves anything.

| Package | What stays, and by which act | Who is told it meanwhile | What takes it today |
|---|---|---|---|
| action-dates | `PROPOSED` with `is_left = 1`: the AI's words, and another's reason. By `expungeFromAction` of the proposal, or of the act or entry it stood with (`resting.ts:77` marks in silence, `:90` puts the rest back) | ALL alone | its run's reading expunged; ALL by name; the same act again |
| guides | another member's reason for setting an AI's proposal aside (`ASIDE_REASON`), once PART removed a text that a member had taken whole. Never the AI's own text: who isn't told it gets `proposal_unknown` | ALL | the same |
| question-keeping | lines of the history that hold a run's words, or why they were set aside (`ACT_WORDS` where `madeIn` names a run), and the digest `same_as`. By any removal on the question (`emptyActs`, `expunge.ts:121`; `:314`) | ALL; `same_as` nobody | the next removal on that question with no hold; the run's reading (but `same_as`) |
| citing | `SUGGESTED` with `isLeft`: notes, claim, another's reason. By `expungeFromQuestion` of the account, its version or a note (`goesBut`, `leaveSuggested`) | ALL | the next removal on that question; the run's reading |
| sweeps | `PROPOSAL`: the AI's words and another's reason, (a) by PART's removal of the proposal (`runsAlone`, `kinds.ts`), (b) **untouched, with no mark at all,** when PART removes the words of the act that came of it (`to_others` in standing-acts `expungeAct`) | ALL | ALL by name; the run's reading. The same act again doesn't |
| steps | `PROPOSAL_WORDS` where `PROPOSAL.gone = 1`: why, and another's reason. By `expungeFromStep` (`leave`) | nobody | the next removal of words on that step; the run's reading |
| **standing-acts: no flaw** | It holds no AI's words. What it can't take is `sweeps`'. `operations`' "declined" source never says `rests`, so it goes by its project's hold alone | | |

A stop midway leaves something in `sweeps` alone, whose acts take two commits; the other five write once. That is (a) or (b) again, with no hold, and is taken the same way.

## 2. Which model needs the least
| Model | What it would cost here |
|---|---|
| docket-inbox, understanding: a table of what is left | 6 tables, 6 migrations, and rows from before the change are missed |
| plans, counsel-packets: found from the words, and only the time of trying kept | no table, but six clocks. Guides has no consumer, no table for such a thing and no scheduler in `GuidesStart`: its start changes, which opens 6 more suites |
| **Proposed: found from the words; one clock, where the holds are** | no clock in the six, nothing new in any start |

The mark that something was left is there already in five of six. The ground is always `{ ground: "confidential" }`, since nothing else leaves anything. Only the member's name is missing in two places (action-dates, citing), and is then kept.

## 3. The design
**kernel/work** (new items only, none changed; contract 45,616 bytes):
```ts
/** Takes for good what a hold kept, where none stands now; answers whether some of it still stands. */
export type LeftWordsTaker = () => Promise<boolean>;
export const registerLeftWords: (hold: WorkHold, take: LeftWordsTaker) => Outcome<true, LeftWordsRegistered>;
export const leftWordsTakers: (work: WorkKernel) => readonly { owner; take }[];
```
and one maker, `takingLeft({ store, left, take, commit })`, that all six use: `left(1)` empty → `false`, with no hold asked; else `askHold` of the whole team; `stands !== false` → `true`, nothing written; else in one transaction `left(20)` is read **again** and each is taken by that answer; and so on, asking the hold anew for each batch, until none is left → `false`. A batch that leaves the same rows standing is a defect and throws, so it can't turn for ever. The registry is as that of the forgetters (`kernel.ts:135`).

**slice/litigation-holds**: `registerLeftWords(holds, takers: () => readonly …)`, a slot like `registerRemovedUnderHold`, and a second consumer `left-words`, phase 8. It keeps one value, `KEPT["left looked"]`, the instant of the last whole pass:

| State | `wake` | `due` |
|---|---|---|
| any hold stands (`anyStands`) | none | none |
| none stands, the last release is later than the last pass | release + 24 h | release + 24 h: no pass was made while the hold stood, so by the daily look it would go within minutes of the release |
| none stands, no release since the last pass | none | last pass + 24 h; now where there was none |

A run asks each taker in turn. One that throws stops no other, and is thrown at the end. The pass is noted **last**, and only where none threw and none answered that some still stands.
**app/plane**: one import and one line after the hold check (`compose.ts:2845`): `kept(registerLeftWords(litigation, () => leftWordsTakers(bound.work)))`.

**What each package gives** (`left`, then `take`, by the function its forgetter uses already where there is one):
- **action-dates**: rows with `is_left = 1`. The whole row goes; where `made` is not null (ALL took it up since), what they made theirs is put back without the mark. New column `left_by` (step 4), set at both places in `resting.ts`.
- **guides**: rows of `ASIDE_REASON` whose proposal is a machine's and has no `PROPOSAL_TEXT`. The member: from the last tombstone of `PROPOSAL_TEXT` for it (`tombstonesFor`).
- **question-keeping**: a row of `ACT_WORDS` whose line has no `proposal`, for which `madeIn` names a run, and after which (by `place`) stands a line `expunged` with no `proposal` on the confidential ground; that line has the member. Exact: with no hold that removal takes every such row. It goes by `{ place }`, `ACT.worded` stays 1, so it reads as removed, as with no hold. `same_as` is set to null by the same line, where it isn't the digest of the present words, the words aren't a member's and no `reworded` line came after.
- **citing**: rows with `isLeft`; as `forgetVersionWords` does of one left (`expunge`, `forgetSaidOf`, `suggestionGone`), with no line. `leftBy` goes into the JSON of `account`: no migration.
- **sweeps**: a machine's rows, taken up or set aside, for which `withoutRuns(row) !== row`, and either (a) a confidential tombstone of `PROPOSAL { id }` no older than when it was set aside, or (b) its act's history has `words_expunged`, confidential, after it was taken up. (b) needs a reader of **standing-acts**, `wordsExpungedBy(acts, act, since)`: the member of the last such entry since an instant, or `null`. The op `actHistory` says it too, but admits only members and the assistant (`declare.ts:114`), so a call by the scheduler would be refused. `take` is `removeProposal` with `stays: withoutRuns(row)`.
- **steps**: `gone = 1` with a row in `PROPOSAL_WORDS`; the member from that row's last tombstone. `clear`, nothing put back.

## 4. Held against each demand
| Demand | Answer |
|---|---|
| No firing for nothing, or for ever under a hold | Under a hold neither wake nor due. After the last release one wake. The daily look adds no firing; it is six small reads on one that comes anyway |
| A release is noticed | `releaseRun` arms the alarm already (`acts.ts:125`), and this consumer is of the same package; and wake is read afresh at every start |
| A stop midway | Each taker is one commit. The pass is noted last, so the next firing goes over all again and finds only what stands |
| Two holds; a hold begun anew before the try | `anyStands` is of all. The next release counts from itself. A hold placed between `due` and the taking: `askHold` answers it, nothing goes |
| The check answers "unknown" | The taker answers `true`, the pass isn't noted, and the run says `endedRows: false`: the scheduler then holds a wake that doesn't advance, till the next start or release, and nothing spins. Words left because the check couldn't tell, with no hold ever, go by the daily look |
| More than 20 | All in the same run, 20 to a commit |
| A copy put back | `KEPT` doesn't leave with a copy: one pass at the first firing with no hold standing. Holds stand in the copy as they stood. Proposals of action-dates, sweeps and steps don't leave with it; in the others marks, lines and tombstones do, in tables of the same class |
| The ground | Only the confidential one waits. The other three took all at the act |
| A repeated act by PART | As today: accepted or nothing there, by the package. Once taken, it answers as where no hold had stood |
| History and lists | No line, no reason, no word in a feed under holds: none stood. ALL's list loses the row or the reason, as at a removal with no hold; nobody else's changes |
| The day tells nobody that a hold ended | PART sees nothing go. ALL sees it, a day or more after the release. They were refused `hold_in_place` while it stood and may ask again at any time, so it tells them no more than that |
| Words from before this change | Found by the same marks, lines and tombstones. Only action-dates and citing lack the member's name for some: then the package's own name stands in the tombstone (`ITSELF`), which is true, and no member's is guessed |
| Contracts' room | Of the six, guides alone changes, by a few words (57,474 bytes); standing-acts has 83,042. Citing's 99,995 stay as they are |

## 5. Lines, cases, suites
| Package | Source | Contract | Cases | Migration |
|---|---|---|---|---|
| kernel/work | 35 | 28 | 25, in a new file: nothing left, no hold asked; held, nothing written; ended, all gone; more than a batch | |
| litigation-holds | 45 | 18 | 40, in a new file: the table of section 3, with a taker of the test's own: two holds, one begun anew, a taker that throws | |
| action-dates | 32 | | 12 | step 4, `left_by TEXT` |
| guides | 20 | 1 | 12 | |
| question-keeping | 34 | | 18 | |
| citing | 22 | | 10 | |
| sweeps | 38 | | 20, (a) and (b) | |
| standing-acts | 10 | 9 | by the case (b) of sweeps | |
| steps | 16 | | 10 | |
| app/plane | 3 | | | |
| **Together** | **about 255** | **56** | **about 147** | **1** |

**The case in each of the six** is one shape, in a small file of its own: PART removes under a hold elsewhere; the taker, had from `leftWordsTakers(work)`, answers `true` and all stands; the hold ends; it answers `false`, the text is nowhere in the store, a member's own work stands, and PART's history and lists read as before, to the letter.
**Old cases made untrue: none found.** No old world registers a caller of the takers, so nothing goes that stood; no case lists the consumers by name (searched for `action-holds`).

**Suites,** by `beneathOf` on a copy with each contract changed:
| Change | Suites above it |
|---|---|
| a new item in kernel/work | **0** |
| `WordsForgetter` changed instead | 39 |
| `withoutFreeWords` changed | 25 |
| a new item in litigation-holds | 3: edge/words, ui/action, ui/ai |
| a new item in standing-acts | 3: edge/words, ui/home, ui/intake |
| a new field in `LitigationHoldsStart` instead | 10 |
| the scheduler in `GuidesStart` (the plans model) | 6 |

So 10 whose code changes (the table above) and 5 above them: **15**. Without (b) of sweeps it would be 12, but those words would then stay for good.

## 6. What is decided, each with its price
- **D1. One clock, at the holds, and not one in each package.** Gained: no consumer fires under a hold, guides needs no scheduler, and Port's four (following, filings, case-drafts, review-copies) each need only their `left`, `take` and one line. Price: litigation-holds learns that words may wait on it. **The other way,** if that package is barred: `takingLeft` as here, and in each of the six a consumer with a kept time, as counsel-packets: about 130 lines more, a table and a start changed in guides, 6 suites more there, and a firing each day while a hold stands.
- **D2. A day after the release, and not at once.** At once would remove all of it in the minute of the release. Price: a day longer.
- **D3. No line in any history.** A line would tell of words that PART was never told. Price: ALL finds them gone with no word why; the tombstone keeps who, when and the ground.
- **D4. In the name of the member whose act left them,** not of whoever released the hold, who removed nothing.
- **D5. In question-keeping `same_as` is emptied without a tombstone.** It is a digest, no words. Price: the same question raised by an AI later is taken for a new one, as after a removal with no hold.
- **D6. The one shared judge of reading 5 is not in this unit.** Taking what is left needs no judging of parts but in sweeps, which has it. Its smallest useful piece is the four lines that say "without what a member made theirs", written three times (action-dates `withoutTheirs`, sweeps `runsAlone`, citing `ofTheAi`). As a new item in kernel/work it would open no suite that isn't open already. Worth a commit of its own right after, if wanted: some 20 lines fewer, no change in what happens.
- **D7. docket-inbox, understanding, plans and counsel-packets stay as they are.** They work. They could move to this later.

## 7. Seen on the way, not part of this
- action-dates `expunging.ts:296`: when its run's reading is expunged, a row with `is_left` goes whole, though ALL may have taken it up since; the words stand on the action, but "as it was taken up" is lost from the list. The `take` of section 3 does it rightly; the forgetter should call the same function. Two lines, in this unit.
- The sentences "it stays and nothing says so" in the contracts of standing-acts and guides gain "until no hold stands": both suites are open anyway.

## 8. Two workers
**First, by A, in one commit pushed before B builds:** kernel/work whole, with its cases (about 88 lines).
- **A**, then: litigation-holds, app/plane, action-dates, guides.
- **B**: question-keeping, citing, standing-acts, sweeps, steps. B can write each `left` and `take` from the types of section 3 while A's commit is on its way.

No file is in both. question-keeping and citing are with one worker, since citing's row and the history's line go by the two on one question. Each runs types and its own new files; the 15 suites run once, by the reader. Conflict to expect: Port's `br-6c`, if it adds takers of its own; and `compose.ts`, one line.
