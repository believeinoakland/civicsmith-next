# `slice/inquiry`, written anew: the design before the code

24 December 2026, for the building session and its workers (harvest map §6 items 482, 496, 497, 517). Read: the contract whole, the canon it cites, `inquiry.md`, the reports and checks of the contract and the first build, and the items used of the main packages beneath (capture, sources, publication on their open branches). The earlier code and tests were not opened, but for their total size; nothing was run.

**In short.** One package, not two. Eleven facts need one holder each (§1), nine things need a table (§2). Twelve points of the contract are settled first (§5); one of them may be Bob's. At least 20 of the 32 faults found in the first build turned on one of these.

## 1. Facts asked for in more than one place

Everything else asks the function named. All are this package's, over the owners beneath that are named.

**F1. May this call see what a leg names, and that it is there?** `sightOf(ctx, leg) -> "seen" | "withheld"`.
- *Asked by:* every read that gives or counts legs, every act that names one, refusals with items, search, `citedReader`, items.
- *Form:* takes the whole held leg, never a bare target, since an occurrence is judged with the event that started it (`startedBy`), which the target doesn't name.
- *A removed thing:* its owner answers "unknown" to everybody, so nobody could tell "gone" from "withheld". For a document, `kernel/record`'s `wholeRestriction` still tells whom it was limited to; its `null` means open, released or not known. So each leg keeps how its target was limited when cited, renewed whenever the leg is written, and that decides where the record says `null`; a limit laid since is the record's to tell. Exported.
- *Never:* two answers in two reads; an id, kind, role, number or key of a withheld leg; `withheld` for everybody, for then nobody could withdraw the leg or divide the question.

**F2. May this call see this question, and to whom is it limited?** `questionFor(ctx, id) -> question | unknown`, the only door to a question. `kernel/record` holds the limit.
- *Three facts, set at birth and not worked out later:* limited to which projects (record); whether the project was then a member's **own private matter** (`ownMatter`, asked once; who joins later changes nothing here); which project it was asked in (table, never exported, told through `fence` alone).
- *Never:* the project's sight today in place of the question's own limit (`opens_to_team`).

**F3. Has a member asked it, and who is the asker?** `askerOf(question) -> member | nobody`.
- *Asked by:* `QuestionListed`, taking up, opening to the team, reopening, ageing, items, notices, `restingReader`.
- *Form:* one field written by the act that asks. *Never* worked out from the state or from `origin` (the first build's V5, V15).

**F4. What may a leg newly rest on?** `judgeTarget(ctx, question, target, knowingly)`, outside the transaction, then `stillCitable(tx, judged)` within, which awaits nothing.
- *Asked by:* every act that cites or carries a leg, `readyLegs` and `openFor` among them.
- *Form:* two answers from one body: `TargetRefused` for a leg cited now, `LegUncitable` for one carried. What the call can't see gives the code alone.
- *Never:* `limited` taken as said for a leg the member's own words didn't mark (V11).

**F5. What does a leg earn, and what became of what it names?** `factsOf(leg) -> { facts, conditions, origins, stood }`, read under `whole()`, so everybody gets the same letters. Holder of every bound, the rule of a stated letter, testimony, credit, a withheld source (`restsOf`; `isShownGenuine`, which now exists, so ruling 404 (d) no longer applies), and the table T4.
- *Asked by:* `chainOf`, and through it alone strength, reads, `HunchUnevidenced`, `EffectMalformed`, letters for a search, and `CitedReading` at the write.
- *Never:* a letter from the table of letters; a D kept where the record says the thing is gone or taken back; another version read in place of one that can't be read (V7); a condition that tells of what the call can't see.
- The depth is `slice/basis`' `DEPTH_BOUND`, which counts the question read.

**F6. What is shown of a chain to this caller?** `show(chain, eyes)`, the one filter over `chainOf`: the axis' answer from all, every part and count from what is seen.

**F7. Which leg is this?** `legKeyOf(target, role)`, over the target as `readLegTarget` returns it. Three likenesses, never mixed: the *same leg* (target and role, across the live basis and all versions); the *same thing* (target alone: the rule on hunches holds "in either role"); the *same document* (newer copies, flags). A change of role or passage changes the key, and all kept by key moves in the same write, by T3.

**F8. Is it held as a hunch, or withdrawn as one never cleared?** `hunchDebt(question, target)`, judged in the transaction (V13).

**F9. Is it a finding of a published case, not reopened since?** `publishedLock(question) -> never | locked | reopened`. Beneath: `editionsOfFinding`, which counts withdrawn and deleted ones.
- *Form:* reopening keeps which editions there were; it is locked again once there is another. No instants are compared.
- *Never:* "not published" since its only edition was deleted. `setQuestionAside` asks `never`, all others `locked`.

**F10. How does a version stand?** `versionRole(version)`, a row of T2. *Never* a test on `state` elsewhere.

**F11. What was removed here, and who may still say so?** `removedAt(question)`.
- *Form:* everything that points to a version, in this package's tables, holds its row number, and the name is looked up at reading. Then expunging clears one place (V9; the leftover in other questions' `cited.version` goes too).
- *Never:* a removed text answered as "none was given" (C7).

**Whose words are these?** follows the leg (`by`, `drafted`), by T3. **Who is told?** is T9. **Who draws on it?** is `drawings`, one read without sight and one through `fence`; `DrawnOn` uses the second alone.

## 2. What goes through several states

**T1. A question.** *Asks* means: sets F3, after the warning of persons.

| From | Act | To | With it |
|---|---|---|---|
| none | `openQuestion`, `openFor` by a member | open | asks |
| none | `surfaceQuestion`, `openFor` by the machine | surfaced | item; 30 days begin |
| surfaced, deferred or dismissed, nobody having asked | `takeUpQuestion`, `takeUpForTeam`, `reopenQuestion` | open | asks; item ends |
| surfaced | ageing | deferred | the system's; reason; item ends |
| surfaced, open | `setQuestionAside` | deferred, dismissed | waits end |
| deferred, dismissed | `setQuestionAside`; `reopenQuestion` | the other; open | |
| surfaced, open | `concludeQuestion`, `concludeFor` | concluded | asks if nobody has (C1); version accepted; waits end |
| concluded | `reopenQuestion` | open | conclusion stands no longer; what rests on it is flagged |
| surfaced, open, concluded | `divideQuestion` | divided | asks if nobody has (C1); conclusion stands no longer; waits end |
| open or concluded, and in a published case | `reopenQuestion` | open | F9 is `reopened` |

- Nothing leads out of `divided` but expunging. `published` is never entered.
- *Limited or not* is a second column that moves once, by `makeTeamQuestion` or `takeUpForTeam`, in any state but, for the latter, concluded and divided.
- *The 30 days* count from the surfacing or the last member's act of any kind on the question. Instances added don't restart them.
- *Ended waits* don't start again on reopening. A wait may be set in any state but divided.

**T2. A version.**

| State | Moved by | Edge of its legs | Circle | Cited, notices | `basesHeld`, `live` |
|---|---|---|---|---|---|
| suggested (table, not in the document) | taken up: accepted; set aside: rejected, final | none | no | no | no |
| considering | `moveVersion` | severed | yes | yes | no |
| accepted | `moveVersion`, concluding, `acceptOwnVersion`, taking up | confirmed | yes | yes | yes |
| rejected | `moveVersion`, legs judged anew | severed | no | no | no |
| expunged | none | removed | no | no | no |

- `hidden` is apart from the state: it stops notices alone and changes nothing else.
- Concluded on: can't be moved, hidden is allowed, can't be expunged until reopened.

**T3. What a leg carries when it is written again.** One function, `carry(leg, act)` (V3, V4, V12, V14, V28).

| Act | Key | Set of reasons | Letters | Hunch | Note and its draft mark | By | Statements |
|---|---|---|---|---|---|---|---|
| `restoreLeg` | by the role given | none | as withdrawn, judged | kept | kept | this member | kept if still in force |
| `changeLeg` | new if the role changes | as at the write; none if it now cuts against | as given | as given | as given | this member | kept |
| `clearHunch`, evidenced | same | as at the write | none | off | kept | this member | kept |
| `narrowLeg`, `adoptNewerCopy` | new | as at the write | off | kept | kept | this member | kept |
| into a version | same | as asked | kept | kept, or by F8 | kept | the author, or this member if the machine's | kept |
| taking up, as proposed | same | none | none | by F8 | marked a draft | the machine | none |
| dividing | same | none | kept | kept | kept | the author | kept |
| opening to the team | same | same | same | same | same | same | a project's come off; beside a version it is said |

A statement stays through a narrowing or adoption, since a leg must not read stronger by being moved; a member takes it off. A hunch cleared `holds_without` is no withdrawn leg: `restoreLeg` answers `leg_unknown`, and the same thing may be cited anew as an ordinary leg.

**T4. A leg's conditions.** One table in code with the contract's 18 codes: from which owner, since when, which `move`, what it counts for. Several may hold: all are said, and the most severe decides (undetermined or nothing, over counted). Of the codes that take the count away, a stated D survives `out_of_use` alone. A question already set aside when cited has no condition.

**T5. A hunch:** held; withdrawn, still owed; cleared by evidence; cleared without. From "withdrawn" only back to "held".

**T6. A wait:** `waiting`, `due` from the day's start, `looked`, `ended`. A look before the day is kept and leaves it `waiting`; a new day makes it `waiting` again and tells once more on that day. `due` is read from the clock. Every way to `ended` takes the reminders with it, in one function (V17).

**T7. A pairing of a leg and a newer copy:** not yet compared; unaffected; told; answered. One row for each leg and document, whatever versions hold it. *Can't be compared now* is told as undetermined and compared again. A pairing whose only versions are hidden or rejected waits, and is told when one is back. Adopting or keeping answers it for good, for later versions too. Rows and answers are exported.

**T8. The record's flag:** none; standing, with its events; settled by its stamp. An edition's move: read, set off, marked, in that order in one transaction (`cascade` makes a new event at each call); a corpus cascade by `replayCascade`, which may repeat.

**T9. What each act sets off.** One table, `effects(act)`, read by the writer; no act tells by itself. For each act: the history's code; the feed's values (taking up in other words tells `words` and `state`; a division of a concluded question `state` and `conclusion`); whether what rests on the question is flagged (reworded, subjects, reopened, set aside, conclusion, live basis where the question has no conclusion of its own); items begun and ended; interpretation asked for; letters made stale; whether it counts as the newest act on the live basis (the nine acts on live legs and their grouping, never a statement on the claim).

**What a copy put back knows.** Kept: the document, versions, waits, history, pairings and answers, how a question then read, F3, the private matter, F1's row. Lost: the project asked in, reminders, drawings, letters. A suggestion or `why` held to a hidden project whose name didn't travel is told to nobody. Until `slice/projects` tells its drawings again, a question that a project draws on can be set aside (C8).

## 3. One spelling

- **A leg's target:** as `readLegTarget` returns it; the portion of a law, and of a requirement, by its parsed path (V26). An imported finding's id stays letter for letter.
- **A derived connection:** its id is made again from its five values and must agree. Asked of `kernel/dimension`'s reader, never of `connectionFrom`, which knows only the latest derivation's id and would call an older leg `underived`.
- **A passage:** document **and** address. The same bytes may be held open and limited.
- **Surfaced words:** compared as they were surfaced, not as later reworded, after one function for spaces and Unicode form; expunged with the words.
- **Labels and names that members choose:** letter for letter, as keys of a `Map`, never of a plain object (V21).
- **One function each** for a text's length and form (with `frontMatterCarries`), for days in the team's zone, and for the positions of all feeds (C8).

## 4. Where two acts meet

Every act: read and judge, then in the transaction read again, judge by F4, F8, F9 and `Seen`, then write.

| Pair | Must come of it |
|---|---|
| citing X in A, citing A in X | one lands; the other `circle_found`, judged at the write |
| any single-leg act, and a grouping | the leg takes its set as at the write; the grouper is told `question_moved` |
| two changes of one leg | the second `leg_moved` (C10) |
| citing as a hunch, taking up a suggestion on the same thing | the version's leg is a hunch |
| citing X, and X dismissed or divided | citing first: the other `rested_on`. The other first: `target_retired` |
| concluding on a version, and moving or expunging it | the first wins; the other `version_concluded_on` or `version_unknown` |
| opening to the team, and citing a limited question | whichever is second is refused `rests_on_limited` |
| opening to the team, and a project's statement applied | none of the project's is left on it |
| ageing, and taking up | the member's act wins; the consumer reads the state again in its transaction |
| reopening a published finding, and a new edition | locked again if the edition landed after |
| pairing a newer copy, and the leg withdrawn | no notice; a leg put back is told |
| expunging, and any act | `question_moved` for one that takes `seen`; none writes back a text it read before |

`Seen` covers words, state, limit, live basis, subjects, versions and how they stand, conclusion, F9. It leaves out waits, drawings, suggestions, surfaced instances and the flag, which would otherwise tell of a hidden project or make a member judge again for nothing. It is salted.

## 5. What the contract contradicts

**Settle before code.** C1 to C10 are technical; C11 may be Bob's; C12 is small. "Users" are from `canon uses`; `edge/words` has every new code.

- **C1. A question nobody asked can be concluded or divided, and then never opened to the team.** `INQUIRY_TYPES`: "From `surfaced` or `open` it goes to `deferred`, `dismissed`, `concluded` or `divided`". `makeTeamQuestion`: "to nobody while nobody has asked it". `not_surfaced` stops `takeUpForTeam` for the parts of a division, whose asker is "the asker of that one", nobody. Concluding also warns of no person (`q7x94s`). *Should stand,* on `QuestionListed`: "or whoever concluded, divided or reopened it while nobody had asked it, but where its project was a member's own private matter, that member". `concludeQuestion` and `concludeFor` take `acknowledged` and refuse `PersonUnacknowledged`, as `reopenQuestion` does. *Users:* `slice/contradiction`.
- **C2. A question whose conflict was expunged can't be concluded** (`OWED.md`). `ConcludedElsewhere` has no end, though `slice/contradiction` removes the candidate. *Add* `handBack(opener, tx, question) -> Outcome<true, QuestionUnknown>`: "Hands back a question the package opened to conclude itself, once what it kept of it is gone: from then on `concludeQuestion` concludes it. It says nothing of why." Contradiction's consumer calls it as it removes the candidate. *Users:* contradiction.
- **C3. A question a package surfaces shows nothing of the machine.** `QuestionOrigin`'s arm `package` has only `package` and `of`, while `openFor` "is surfaced as `surfaceQuestion` does", "adding its instances". Who took it up, from what and why can't be read (`0m0wv0`, `b386fv`). *Should stand:* the arm gains `raised: { run, instances, more, why, takenUp } | null`, as in the arm `machine`.
- **C4. A hunch passes for evidence by an older version.** `writeVersion`: "Each leg comes as it stands there, a hunch as a hunch". A leg cited plainly, kept in a version and then held as a hunch comes out of that version as an ordinary leg that counts; `acceptSuggestedVersion` forbids just this (`crekvg`, `trfjmv`). *Add:* "One on what the question holds as a hunch, or withdrew as one never cleared, is written as a hunch." The same for the version that `LegIn` writes beside another.
- **C5. Carried legs and limits.** `LegUncitable` names no limit, so a version whose document was limited meanwhile (its edges are severed, so the record allows that) is accepted with no word, while `openFor` refuses `target_limited`. *Should stand:* `LegUncitable` gains `TargetLimited`, and `writeVersion`, `moveVersion`, `concludeQuestion`, `divideQuestion` and `LegIn` take `limited: boolean` as `citeLeg` does; `acceptOwnVersion` and `concludeFor` likewise. *Users:* projects, contradiction.
- **C6. A requirement whose question was divided can never be asked again.** `RequirementHeld`: "A question the member may see already asks about that requirement". A divided one is closed for good and its parts name no requirement. *Should stand:* "A question the member may see, and that wasn't divided, already asks …".
- **C7. A removed reason reads as none given.** `QuestionAct`: "why, `null` where the act asks for no reason"; but expunging empties the reasons of all past acts (ruling 404 (a)). `expungeFromQuestion` "leaves a tombstone that says which act, on what ground", and no read gives the ground (`d5kpaf`, `2fvj3r`; the like of findings 4 and 5 in `contract-findings.md`). `HunchClearedShown.reason` is a `string` that 404 (a) takes. `CitedReading.version` is "`null` for its live basis", which an expunged one is not. *Should stand:* `QuestionAct` gains `removed: boolean` ("words, a reason or a name that stood here were expunged") and `ground`, for `expunged` alone; `HunchClearedShown.reason: string | null`, `null` once expunged; `CitedReading` gains `versionExpunged: boolean`; `why` is said to be removed to whoever may learn of the project. *Users:* understanding, by words.
- **C8. No rebuild is offered.** `slice/restore` registers one for every package "that must start again what it keeps in a table whose rows never leave". Drawings never leave, so `drawingsMovedAfter` would begin below the positions its readers kept, and contradictions go unseen, though "Positions only increase". *Add* `inquiryRebuild(inquiries) -> OwnerRebuild`: "It starts its feeds past the last position they gave, and has the letters a search reads worked out again." The last position is kept in a row that leaves. *Users:* the root. Open: whether `slice/projects` tells its drawings again there.
- **C9. An account can keep a private question shut for good.** `RestsOnLimited`: "The question, or a version of it, rests on another that is limited to a project". A version is frozen, so one careless account can't be undone. *Should stand:* "or a version of it that isn't rejected"; and "limited to a project that this one isn't limited to", which also says what holds between two limited questions.
- **C10. `LegMoved` rests on an instant.** Two changes within what the document's instant can tell pass as none. *Should stand:* "or was changed within the same instant"; the code refuses where the leg's instant is that of the write.
- **C11. Possibly Bob's: taking up an account suggested in a run over a hidden project shows it to the whole team for good, and nothing says so.** `acceptSuggestedVersion`: "the version is the team's from then on … Rung: reversible". `3b8zze` keeps "an account of support suggested there" to the project, and opens a question "by one act, which says that it is for good and asks for a reason"; `jzwjqt` has every act that can't be undone say so. I hold that the canon settles it. *Should stand:* it refuses `opens_to_team` where the question is the team's and the suggestion isn't, and a new `acceptSuggestedForTeam` takes a reason, as `takeUpForTeam` does. If `3b8zze` is read as naming questions alone, it is Bob's, since it says what members see.
- **C12. Deferring what another question rests on.** `setQuestionAside` lists `RestedOn` for both; `gse9ge` protects against retirement, `deferred` isn't retired, and `set_aside` tells of it. *Should stand:* "On dismissing or dividing: …".

**A trap, no change.** `asideActsOf` pages oldest first and the history newest first: read it whole, then merge.

**Known faults and how the design ends them.** `faults-on-main.md`: 14 by C2; V27 is settled by `3b8zze`; V32's feed values are in the contract; V22 stays as decided (a list shows no strength). The first build's check: V1, V2, V7, V25, V27 by F5 and T4; V3, V4, V12, V14, V28 by T3; V5, V15 by F3; V6, V10, V22 by F1 and F2; V8, V9 by F11 (no member's words in the record's own history); V11, V13 by F4 and F8; V16, V17 by T6; V18 to V20 by T7; V21, V26 by §3; V23, V24 by T9; V29 by one order of work for all consumers.

## 6. How it is divided for building

**One package.** The clean line would be "what a leg names, earns and has become" (F1, F4, F5, T4) beneath the question itself. But a leg may rest on a question, so the lower package would ask upward through a slot; some 35 KB of contract would move, and 14 contracts import from here. The contract can be held whole by one reader. So the line is drawn inside, as section 1.

| Section | Holds | Source, KB |
|---|---|---|
| 0. Spine | tables, document, writer, `effects`, `carry`, `versionRole`, `Seen`, positions, texts, the wrap of an act | 60 |
| 1. Legs | F1, F4, F5, F6, F8; `chainOf`, strength, "what if", origins | 110 |
| 2. Citing | acts on one leg, grouping, hunches, statements | 50 |
| 3. Asking | asking, taking up, opening to the team, words, subjects, persons; the opener; ageing | 60 |
| 4. Accounts | versions, suggestions, narrowing, newer copies | 75 |
| 5. Life | conclude, reopen, set aside, divide, expunge, waits; F9 | 60 |
| 6. Reads and feeds | reads, search, drawings, feeds, flags, other consumers, rebuild | 65 |
| 7. Joining | `edge/words`, `app/plane` | small |

**Shared, and changed only by the lead:** section 0, and the signatures of section 1. **Order:** the contract's changes, read against the whole contract (rule 13); 0; 1; then 2 to 5 side by side; 6 once 3 and 5 stand; 7. **Size:** about 480 KB of source and 300 KB of tests (before: 461 and 246). Section 1 may need a second worker, for origins and "what if". Each of the two whole readings (rule 14) in four parts: 0 with 1; 2 with 4; 3 with 5; 6.

**For the research workers first:** what `wholeRestriction` answers for an expunged document, and in a copy put back (F1); how each owner says when a thing moved (T4); which reads beneath must be waited for (F4).

## 7. The tests worth writing first

1. **T1 walked:** every state by every act, with F3, the limit, waits, items and the feed after each; and that every question nobody asked can still be asked.
2. **T3 walked,** each act over a leg that carries everything.
3. **F1 in every read:** for each of the eight kinds, one leg withheld, compared for a member who sees it and one who doesn't; again once the document is expunged, and in a copy put back.
4. **A hidden project changes nothing:** an outsider's answers equal field by field, with and without one that draws on, asked, surfaced or suggested.
5. **T4 walked,** each code with and without a stated D.
6. **T2 against its columns; F9:** published, reopened, published again, deleted.
7. **T6 and T7 walked,** with hidden and rejected versions and every way a wait ends.
8. **The pairs of §4,** each begun before the other's transaction.
9. **Expunging:** one word put everywhere it can stand, one act, then every table, feed and other question searched for it.
10. **Positions** after a copy is put back: never one given before.
