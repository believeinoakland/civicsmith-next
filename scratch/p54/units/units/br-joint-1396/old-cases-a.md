# The older cases against the joint of 1396 and 1397, half A: packages/slice and packages/substrate
By reading; no test ran. Head read: 5b10c67f5f. What changed since 59800b3a81 less 1395 was taken as `git diff c2f46bccdc..HEAD` (c2f46bccdc is 1395 as it was joined into b6804f9ba9) and the two commits before it, which change comments.

## ea7f4aaf19: the shortened comments of slice/determinations' contract
Its contract was made again from both parents and held against the joint: the code is the same, every canon key stands as often as in both parents, and no promise and no rule of a code is lost. Two things are only said in another way:
- `determinationsExpungedUnderHold`'s comment says "By that feed's positions" in place of "takes a position to read after (`null` for the start) and a limit". The feed that it means stands right above it; whoever moves one of the two has to say it again.
- `Standing`: "(rule: how a determination stands)" is "by that rule" now, so a search for "(rule: " no longer finds that place.

## Sure failure, mended in the CODE: needs another reader
slice/determinations test/workers/cause.cases.ts, "a cause is stated while a norm wasn't followed, and what was said of it before can go for good", its last part. The purge takes the only paper that attests the act's event. `keepsAnswers` (src/reading.ts) has said since bbe8ae6ad3 that everything is withheld where the call doesn't see the act (`!isActSeen`). Nobody sees an event whose papers are all purged, so `causesSaid` read empty to everybody and `left.length > 0` fails. The case is right: what is gone for everybody is withheld from nobody, and by the new code nobody could have removed those words for good.
Mended: `isActKept` (src/standing.ts). The act is kept from a call that doesn't see it where the whole record does, or where the call never knew the event; so an event joined since stays hidden as before. Types of the package green, biome and parse.mjs clean. Traced through time's `limitsKept` for a purged paper: who knew the event still did. No test ran.

## Looked at, by each behavior
- **Only asked** (`asked`, `besideAsked`, `besideSought`, `scope`): every case of slice/case-judging that calls `checkSentences` or `checkCaseDocument`, slice/case-document's on `membersWords`, and each sentence on asking, looking or finding in the tests of slice and in tools/world*; of slice/filings bears-out, open-points and sentences. Made-up evidence without `asked` reads as before. The cases on long texts: no new pattern found that grows with their square.
- **Joined events:** the older cases that join events: determinations judging, named, told, event-withdrawn-joined; norm-answers removing, moved, misled, was-told; success-records successes; case-checks timeline-out; plans, plan-replies, projects, understanding (the last four reach nothing that changed).
- **Withdrawn and purged events:** determinations since-withdrawn and event-withdrawn; the purges of papers in determinations, success-records, norm-answers, filings, counsel-packets, action-dates.
- **New columns and feeds** (`of`, `events`): each case that reads these tables or `normAnswersChangedAfter`; none compares a row or a change whole, none writes a row of its own.
- **`numbersFrom`, `numbered`, the office's numbers:** each made-up act, each `says` compared with an office that has a number (filings stating and imported), the walkers of a case's texts, the fixed words.
- **`standsStill` (what was only judged counts too):** every `composer.stands` of slice/case-checks. None has an entry of `sources` on a document that was only judged.
- **`knownAs`:** the keepers and composers that tests make up. They lack it, and the id stays as given.
- **The divided filings:** each test world that starts slice/filing-facts; the moved cases; who reads `FILINGS_ITEMS` or a member's items (no older case has an approved letter with a rule told otherwise and compares the list). Each value import that a case file of slice and substrate reaches was resolved by a script as the suite's bundler does: none is missing, those of filing-facts, filings, counsel-packets, plans and plan-replies among them.
- **The hold at a deletion:** `underHold` of `DeletionTold` is asked by no case any more.
- **packages/substrate:** no source and no test of it changed but by 1395, and no test of it starts a package that changed.

## Less sure, left as they are
- slice/determinations `isActSeen` stays false to everybody once all papers of an event are purged, also for `seesAct` and `mayTell`. The users that I read (success-records `isKeptOf`, escalation `isActOf`) ask first whether the event is held, and elsewhere it was so before.
- success-records whole.cases.ts and successes.cases.ts ("nor does one that he makes once the event was found to be one with another"): only the lines on what changed, not their whole course.
- Found by search and not followed step by step: success-records choosing, outcomes, why-out; plans' deeds; litigation-holds; docket-signing but deleting and family.
