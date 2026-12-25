# w5-sources, after writer 2 of 3

Branch claude/w5-sources: main + origin/claude/w4-capture-family (merged in; the landing waits for it) + 406's patch + intake/inbox whole (writer 1) + part 2 of intake/sources (writer 2).

## State
- `intake/inbox` 70,092 bytes; `intake/sources` 89,433 (contract from the paper, "On paper alone" gone; words on `genuine_words` mended as the task says). Both type-check, tests too; biome clean.
- sources: every case file passes (consent, history, copies, through-inbox, told, removing, refusals, declared) but `arrivals.cases.ts`, which doesn't load until `withdrawnOf` is bound. test/workers/time.ts is gone (tools/clock).
- Bound also, though of part 3, as the code was there and my cases call it: `mayBeShown`, `attributionOf`, `restsOf`, `sameGiver`, `withdrawalsWaiting`, `arrivalsGiven`, `attributionsChanged`, `markPaidResult`, `paidMarks`, `paidReader`, `SERVICE_MAX`, `expungeDetail`, `detailsExpungedUnderHold`, `WITHDRAWAL_ITEMS` (done). Still declared: `sourcesLocked`, `withdrawnOf`.

## Writer 3: what those don't promise yet
- `withdrawnOf`: answer `WithdrawnTold`. Day: `state.given.localDay` of CONSENT.`first` (or `given`, where the arrival was given after `first`). Count each of `Behind.beside`, and senders of the `same` secret, as well as the giver. `Consents.withdrawn` (history.ts) already goes by doubts and `stood`; it judges one source. Settle what a consent of X that a member said holds against S's withdrawal means where S stands beside X. arrivals.cases reads `.withdrawn` already.
- `sameGiver`: untold arrivals (`originOf(…, {untold: true})`), `beside`, `Sender.same`. `withdrawalsWaiting`: untold arrivals ("one that came so frees none"); `beside` and `same` are in (`waitingSince`, `isHeld`).
- `shownOf`: a public citation put back opens only what `DETAIL.stood` lists (as `opened` in history.ts does for `CONSENT.stood`).
- `sourcesLocked`, `putBack`: call `judgeDoubts(state, tx)` (doubts.ts) last, once all rows are in; it can be run again. `tell` the documents of each source touched (`changing` of disclose.ts); after `putBack` nobody arms the alarm here. `expungings`: REMOVED + sum of CUT.times. Cut evidence, citations and reasons from parts by CUT, as `cutAsHere` of the inbox does.
- `ConsentDoubt`, `ConsentEntry.doubts` of a part: the DOUBT row holds the day alone, since the withdrawal may be closed still.

## How rows from a part are marked (tables.ts)
- `opened`: GIVER, CONSENT: when the part was opened; `null` = written here. CONSENT withdrawals recorded here that waited in a part carry it too: `judgeDoubts` goes by `gives='withdrawal' AND opened IS NOT NULL` against consents with `opened IS NULL AND recorded <= opened`. So every consent put back must have `opened` set.
- `stood`: JSON list of "team"/"public"/"confirm"; `null` only for what was recorded here. "[]" opened nothing.
- ENTRY, DETAIL, GIVER, CONSENT_EVIDENCE, DOUBT, REMOVED are mutable (own `seq`/key), so two parts' rows can be put together; READER, LEARNED_FROM, KNOWING, ASKED, CONSENT, READING are append-only.
- DETAIL.evidence may be `null`; evidence kept may say `cites: "not_seen"` or `"gone"` as its part's reader was told it (`evidenceRead` passes it on). An item id in evidence or LEARNED_FROM that the inbox doesn't hold reads as cleared: so never put one there that its part's member couldn't see.
- Everything is ordered by its own instant, then by row order.

## Then, what joins them (none of it touched)
app/plane, edge/words, tools/world-sources, tools/world, ui/intake (hand-made `ConsentEntry`, `InboxItem`), comments of intake/capture, both papers and their folder entry, docs/engineering/slices/port/owed/w5-sources.md. `SourcesStart` has lost `waiting`, `forgetWaiting`, `provenance`, `gathering`, `secretKey`, `owners`, and has `inbox`, `localDay`. test support shows the start of both, `moved`, `inboxPart`, `putInboxBack`.
On the page, "Owed by others": tables that wait for `qs50tj6m6`: `genuine_words`, `never` meanwhile; lost of it in a copy put back: who, how and the reason, so a case asks for the statement again.

## For all (from writer 1, still true)
- `inbox-clear` marks a cleared knock's sender `openly`; `sources-tell` lets them go (`letGo`, consumers.ts).
- `bindAnswers`' reader (`seesAnswer`) is also asked with "everything" for each sender. The inbox's part is put back first.
- After `putBack` neither owner arms the alarm: `intake/source-parts` does. `putBack` of a part's item can make its document known: `itemsChanged` names it.
- Neither package's contract changes an item for a user on main but the start: Must act none; `Inbox` is no longer `Sources`.

## Changes to the contracts against the papers
- inbox (writer 1), words alone: "so the inbox does not start"; the rule "a copy put back" (no complete copy yet; `slice/export` "is to" tell; pulled or recorded stays so; cleared doesn't come back); `INBOX_PACKAGE` (what became of an item leaves locked); `inboxLocked` (stated givers; throws while `answer` isn't bound; what `expungings` counts; its limit); `bindAnswers` (that it is asked so).
- sources (writer 2), words alone: `SOURCES_PACKAGE` (words of genuine stay behind; the addresses cut back never leave), the rule "a copy put back" and `GenuineKept`, as the task says.

## Technical decisions of writer 2, with tradeoffs (writer 1's in short after them)
1. Six tables mutable, though entries are never changed: two parts must be put together. Tradeoff: the engine no longer refuses an update; tables.ts says what may.
2. A table CUT here too; an address cut again takes the place of what the earlier cut left (a flaw mended in the inbox's `cutInReasons` as well: it kept "/search/rosa" once cut to "/search").
3. A withdrawal of another id's name reaches every consent to a name or the pseudonym, whatever the audience, as the rule reads. Tradeoff: a question more.
4. One whose entry is still closed is taken for a name. Tradeoff: the same.
5. A withdrawal sent again after its part was opened raises no doubt: it ends by day.
6. `settleConsent`: no doubt at all, or settled: `not_in_doubt`; a withdrawal no doubt names: `consent_unknown`.
7. A doubt's source is told only where the call sees both the source and the withdrawal.
8. What an item changes for a case is said by `sources-tell`: for its document, and for an answer of all its source gave.
Writer 1: `spared`, `answer_entry`, sender `at` gone; table `cleared`; `same` by digest and key mark; a removal's row in a part tells as much as its member may know (reason lost if the remover's part is never opened); put-back removals under a hold are told again; an address from a part becomes the shortest kept one it begins with; the feed keeps a cleared item's id; the gatekeeper compares by when knocks came.

## Refusals
No refusal of sources names or promises a detail in its contract, so none fills `facts`; what capture, withholding, the inbox and the store refuse is passed on whole.

## Notices (close by the pull request)
inbox: n9ks6g4d0, nqbtwf5qa, nvfwbefak, n10v7b8rm, ndsvsgqpd. sources: n4hm1vaqs, nrpr2h3xh, nttfhpd3y (met by the tables' classes and the contract), n26n7j3pj, n3zybwmx0, nr7txvtgv (a glance: keys regenerated), nfbztdag1's part.

## Possible question for Bob (none raised)
Writer 1's, on `2tmbhk`/`j3d8gp`, like `qe286610v`: an item expunged by itself after its document was limited isn't said to a member who no longer sees it, so an older copy's part of theirs, carried on closed through a second copy, brings its words back. Options: (1) as built, said in the contract, as `substrate/people` does; (2) a blind mark of every expunged item in every part: closes it, but tells everybody how many; (3) refuse older parts in a second move: closes it, and loses what only they hold. Chosen 1. "Do you agree, Bob?" `qe286610v` may cover it. Open still, unanswered: qkrdzdmzv, qmxtm1q7x, q945n7yqb, qs50tj6m6.

Every commit here is pushed by itself within a minute (my "wip", 2b87354e9, was, without the trailer): never commit what you'd amend, and never force.
`one2.sh <cases>…` runs case files of sources alone, `one.sh` of the inbox.
