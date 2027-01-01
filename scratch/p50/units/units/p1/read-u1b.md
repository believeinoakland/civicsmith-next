# U1b, read by a fresh reader (4fef0d1554; mended up to 5032edfdb4 on claude/br-p1-u1, pushed)
No test was run. Types of breach-effects, determinations, success-records and filing-facts, and biome, are clean. origin/main isn't merged in, so `canon package-keys --check` wasn't run.
P: the papers by which a member knew an act. H: a paper out of their sight that attests it too. SR, BE, DET, FF: slice/success-records, breach-effects, determinations, filing-facts.

## 1. The table, drawn before the account was opened, against the code
| The later act that cured a breach | Knew it, P gone | Never knew it | Withdrew it | Sees H |
|---|---|---|---|---|
| Case | breach stated, told that the cure is shown no more; the same with H, without, and once H goes | waits, before and after | told that the event was withdrawn | as the first |
| Letter | told that a cure is left unsaid | nothing | told, or refused as `cure_withdrawn` | told |
| Page | cure stays, `act_gone` | none | `event_withdrawn` | read by H |
| Action, To-do | as the letter | nothing | as the letter | as the letter |
| Plan | can't be told whether it stands | nothing | the same | as read |
The code gives this, and the account's table agrees. The two questions asked:
- **Does the letter tell of an act somebody never knew?** No. `apart` takes only what `cureOf` answers to that very call (`seenAs`), and to who never knew the act `toldBefore` is `null`. It warns somewhat too widely: also of a cure whose days show that it came first, or whose act was found to be the breach itself (both `order_untold`). Untrue of nobody, and it stops nothing. Left, weight 3.
- **Is something untrue said of an office where the act's only day is one that its words don't give?** No. The case leaves the undoing out with `order_untold`, an edition's owners are told the same code, and the letter's reader is told that a cure is unsaid. None says that the act wasn't undone.
- **One hole, weight 2, mended (ef5d5b8125):** where P's file gave way and the document is held still, nobody was told of the cure, and a letter stated the breach without a word to anybody. DET `wentAt` now takes the instant from `originalsGone` of kernel/record, the first since the determination was made. **Left:** a purge, for which the record tells no instant. There the case waits and the letter warns nobody.

## 2. `eventIs` (nym3gzt75), mended in 1e1adcf490
An event A that a project had withdrawn is joined to B, which it sees. By item 1418:
- **B's id is kept:** A's own id still reads as withdrawn, but SR asked by the id that stands, so by B. A determination's act is now asked by what became of it (`ActToCall`, `actIs`). A document that shows an act undone is asked by the id it was linked under. `CureLinked` has a new field `later`, and its `event` is the kept id for a document: BE's contract changes, and only SR reads it.
- **A's id is kept:** it opens B. `isOtherSince` tells it by counting what was withdrawn against what the project knows B by.
**It works only with substrate/time of item 1418 (read on claude/sm-b32-joint).** With this branch's own time it changes nothing, by reading, so it has no case here. One is owed once the two are together. Two things stay even then: an owner's line on an edition whose act is A with A's id kept reads as withheld (ruling 10 there), and a later act judged in another project counts by B.

**`knewPair` of slice/norm-answers has the same form and needs a mend; I didn't touch it.** Asked about B, it asks `knownBy` by A's own id, which is rightly "yes" to who withdrew A. So what was laid and read under A before the joining is told to them on B's page. In src/known.ts:
- `knewPair`, `knewAct` and `knowsAll` take the event that the question is about; `knowsOf` and `rowsKnown` pass `pair`'s, and `hadOf` (src/reading.ts:314) `working.pair`'s.
- `knewPair` then looks for `held.event` in `eventIdsSeen(time, ctx, <that event>)` and not by itself. Not listed: not known. Listed with an empty `by`: known. Else known where some `by` has `since` `null`, or earlier than every instant in `joined`, or earlier than `at`: the rule of `knownThrough` in time's src/ids-seen.ts.
- It too works only with 1418. `wasTold` (src/before.ts) has nxm5d7z1r beside it.

## 3. The new cases
| Case | Found |
|---|---|
| SR listed-joined | **Would have failed, and so would the older joined-unknown.** Since 899e09aabe who knew both joined events no longer found the successes of one by the other (`eventKnownAs` answers each id as itself). Weight 2. Mended in 5e3fe2a0cd as DET's `eventTold` has it. Price: n2a95kbv7 is met only once 1418 is in. The case no longer asks bo by the other event after the joining; that line (0 expected) belongs back then |
| FF gone-letter | The office adopted one rule twice, by a resolution held twice under one citation, which may leave open whether the rule is in force. It now goes by the rule of `oneOfEach` (5032edfdb4) |
| BE act-gone, both | Nothing found. Papers go a second after the link, so "before" is strictly before |
| SR told-until, both | Nothing found. Ann, once H goes too, is told by her whole history (`wasTold`, second half) |
| SR gone-unseen | Nothing found in what U1b changed: the harm and the cure, and `over` of bo |
| SR borne-out-again; SR outcome-removed, changed line | Nothing found |
| DET gone-since | Nothing found. Its `determined` ties no further paper to the act |
| ui/matter act-gone | Nothing found: event-withdrawn with the other code |

## 4. NOT traced, or only in part
- **No case has each op's refusals written down by file and line**, as the task and worker.md ask before a first run. I held most ops against older cases that make the same call, and read the refusals only of `linkCure`, `endCure`, `supersede`, `reevaluate` and, in part, `limitToProjects`.
- FF gone-letter: the faults expected of the sentences, `opened` and `checked` weren't followed; they rest on read-u1.
- SR gone-unseen: the first three cases rest on read-u1, as does most of the fifth.
- SR borne-out-again and DET gone-since: followed quickly; the To-do's items and `looked` by bo not to their end.
- ui/matter act-gone: `drawn.ts` and `matter-seen.ts` weren't read.
- Source: slice/plans, edge/words and slice/action by the diff alone; slice/escalation, filings and counsel-packets searched only. My own four commits were held against older cases only where named here.
- **Least sure:** in BE act-gone that the rule is noted as not followed until the last expunging.

## 5. Left
1. The comments of `rulesToldOtherwise` in the contracts of slice/filing-facts (line 463) and slice/filings (981) say "not everyone in the project" and nothing of a cure that nothing shows any more. Weight 1; not mended, since a contract change makes the suites above run.
2. `knewPair`, as above: whoever has slice/norm-answers open.
3. With 1418 merged in: a case for nym3gzt75, the line in listed-joined, and `wentAt` by `knownByEach` (nmmpxp948).
4. No notice was raised or closed.

## 6. Commits that nobody but me has read
5e3fe2a0cd, 1e1adcf490, ef5d5b8125, 5032edfdb4. Read 1e1adcf490 first.
