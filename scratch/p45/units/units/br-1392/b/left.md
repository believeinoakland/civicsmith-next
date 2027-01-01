# br-1392-b: left. Head 099c3545f6, after the fourth reading (read-4.md); main 57d97c42b2 taken in
**Read by nobody but its writer:** 5b76d79cb8 and 099c3545f6 (the fourth reader's mends). 52a62ac191 is read (read-3.md), task g's five commits are read (read-4.md).
**Passed by `once` on 7a0aea01b7:** the eight files of task g, named below. Nothing failed.
**Changed after they had passed (due in their suites, not by `once` again):** slice/case-words (`cameOf` takes the determinations, two fixed words more), slice/case-document rules.ts, slice/determinations findings.ts and test/workers/support.ts (`publish` takes a claim), edge/words, ui/published: so the older passes of case-document not-counted, determinations prepared-anew and ui/published not-counted no longer count.

## Notices to file (texts)
1. **kernel/store, kind flaw, weight 2; waits, court orders being on hold (items 727, 731):** "A text that was locked for more than one reason keeps its words after one of the things it quotes was destroyed on a court's order or a listed demand. Nobody is told of that destruction: `removedWhileHeld` tells only of what proved unlawful to hold. It concerns two ways: a locked copy destroyed by `destroyLockedCopy` (src/locks.ts, `destroyLocked`), and a question or an import destroyed outright after the text was locked for something else (src/locks.ts, `settleGoing`). Until the last hold ends, the prepared case's text stays in its locked copy. Nobody reads it there, and an owner can destroy that copy by its preparation's id. To mend: tell of both, on any ground but confidential, which widens what `HeldRemoval` promises; `destroyedOf` in slice/case-preparation then takes every such ground, and slice/litigation-holds reads its words against it." The lines are in read-3.md and below under "kernel/store".
2. **slice/determinations, kind gap, weight 3:** "Matter says that a case has a newer edition, and not whether that edition states the finding that the outcome rests on, states it otherwise, or leaves it out. A member learns it only by opening the edition. To mend: `newer_edition` of `Stirred` in three, by `findingAt` at the newest edition that stands and its claim. The contract has 7 bytes left, so it has to be shortened or split first."

(What follows is older; where it differs, the above holds.)
Of 52a62ac191: `once` on it: case-preparation locked-text (two cases more), case-document not-counted.
**Open after it**
- A document that was locked and is then destroyed on a COURT'S ORDER or a LISTED DEMAND (`destroyLockedCopy`) isn't told by kernel/store (`removedWhileHeld` tells of unlawful to hold alone): a text locked with ANOTHER document keeps its words until the last hold ends. An owner can destroy the text's own copy by its preparation's id. To mend: kernel/store tells of every `destroyLocked`, some 5 lines, but then every suite above it falls due: for main to say when. Weight 2.
- Between a destroying and the daily look a void text, or its locked copy, stands up to a day, given to nobody. As before. Weight 4.
- Where the words of the project alone were locked and something else in the same project was destroyed since the case was prepared, the text is destroyed: which of the two it was can't be told. Weight 4.
- slice/review-copies `clearGone` (d/left.md): `removedWhileHeld` serves there too, once the documents quoted are remembered.

Built, on 01d38abdf4 (claude/sm-b25-single); main taken in at 7a0aea01b7

## The first reading (read-1.md) and what it changed
The builder's seven commits (61d0231c33 to a1e14b5113) are read. The second reader has read these three:
- `216962ec4f` mends of the reading: "as things stand, it doesn't settle the question" (signed text and public page); what to ask the office for only while the question isn't known; a held finding of a later edition isn't "first published" with a new case; `check_void` in items.ts (the lander's line 3 below is done).
- `4864f9335d` finding 4-11 (`n2zjcwr20`): slice/case-checks `src/went.ts` (`whatWent`, new in the contract; `feeds.ts` gives ground and member of a document that went), slice/case-preparation `goAsWent` (voiding.ts), the consumer, the release. moved.ts is untouched.
- the last one: that case file's second document made ready.
`once`, by the reader: case-preparation locked-text failed on `4864f9335d` (its first case hadn't made the second document ready), passed on the last commit; case-document not-counted, ui/matter day-lacking and ui/case rule-waits passed again on `4864f9335d`, each because what it covers was changed.
Still due by 4-11: the suites of slice/case-checks and slice/case-preparation (held-now is among the latter).

**Judged of the builder's choices:** the table in case-words, `lacks.last`, the codes of days, `day_unsettled` set aside, `check_unread` by the newer check, the notice at the act: good. The recipe's number not raised: agreed for now, no edition was ever published by /1; Arch to say.

**Left open by the reader**
- ui/case `isFirstHere`: of two drafts of NEW cases that both hold one finding, the draft's reading doesn't tell which prepared case is its own, so the page may say "first published with this edition" of the other's. Weight 5.
- 4-11's rest (words of the project alone, questions, imports) is mended by the second reader, as said above.
- **A notice to file, the like in slice/review-copies** (item `reviewCopies`, kind flaw, weight 3): "The evidence drawn into a draft's review copy is destroyed, with no locked copy, once a document that it quotes was removed by a removal that only locks while a litigation hold stands. `clearGone` (src/drawing.ts) runs in the consumer's plain commit (`dealWith`, src/consumer.ts). By `5qbxm3` what is removed because a document was goes the way that the document went, as `slice/case-evidence` (src/consumer.ts) and `slice/case-preparation` (`goAsWent`) do by `askHoldOf(..., { follows })`. It is drawn by the program and can be drawn anew, but what a reader outside was shown can't be told afterwards. Its feed `gone` counts removals and names no document: `readOn` must give them, and `dealWith` becomes a commit within the asking. Found by reading, not seen on a screen." Not mended here: it turns the consumer round. Branch d has review-copies open.
- Looked at and clean: slice/case-drafts (earlier versions are never cleared for a document that went), slice/docket-signing (clears nothing for it), slice/norm-answers and slice/case-evidence (follow already).

## The builder's account
Every new test file passed once; no suite ran. Types are green in all packages opened and in the users I tried; **app/plane is red until the lander's lines are in.**

## Lines for the lander: app/plane (two files)
1. `packages/app/plane/src/prepared.ts`: import `heldNow` beside `heldMovedAfter`, and in `heldCasesOf`, after `stands`:
   `now: (project, pinned) => heldNow(preparing, project, pinned),`
2. `packages/app/plane/src/compose.ts`, `heldCases` (line 2372), after `stands`: `now: later(() => heldNow()?.now),` (that `heldNow` is the local function at 2371).
No op is new; no `ops.ts` needs a line. Nothing for acts.ts or refusals.ts.
3. (done by the reader) `edge/words` src/words/items.ts:794, `check_void`: "It reads undetermined until a member looks again." isn't the whole of it now. Better: "It reads undetermined until the case is prepared again with that finding, or a member looks again."

## Decided, to be held against the design
- The sorting of `NotReadCode` stands in `slice/case-words` (`notCountedAs`, total) and not in `slice/case-document`: ui/published takes only types of the latter, and a value of it would bring the whole format into a public page. So ui/published has a new dependency on slice/case-words, and slice/case-words one on found/text-chain, for a type (pnpm-lock.yaml by hand, checked by a frozen install).
- `record_incomplete` and `only_by_then` count among the codes of days.
- **The number of the recipe was NOT raised** (`civicsmith-outcome/1`), though §5 says it should: the contract's rule "versions" says that what could move an outcome is a new version, but the last seven changes of a keeper's writing (item 1348 and after) were made in /1, and a second version means keeping the first runnable. Arch to say.
- §5: `day_unsettled` is set aside as well as `other_day` (the codes of `keptFor`, as designed). A paper whose own day is missing isn't.
- `lacks` has `last` besides `from` and `to`, since the page must know whether to say what to ask for. It stands in `worked.reads[].gave[]`, so in the signed case's data too, where the form takes it; it follows from words given there. A copy with unseen papers (case-checks cut-rules.ts) drops it. The page doesn't tell it.
- §6: where the newer preparation can't be told, the finding reads `check_unread` by that one, not void. Between a new check and the daily round the page reads live at once; only what the consumer tells onward may come up to a day later, since `heldMovedAfter` tells of ends alone. Publication reaches it at once.
- §7, 1-7: "first published with this edition" is said only where every held finding that the act rests on is among the draft's own and nothing is withheld; else a sentence that tells no more than that it waits. Under "What it still needs" the words are true of both.
- The sentence of `waits_for_publication` stands at the act's box, not at each rule: the notice names no rule.

## Contracts near the limit
slice/determinations 99,997 bytes; slice/case-facts 99,995. Nothing more goes into either.

## Open
- To be folded by Arch: a paper of fewer days is set aside (§17).
- `ncxmcpcwh` stays open (older parts). `nwaka3m63`: the link is there; the page it leads to is branch a's.

## Passed already by `once`, on this code (not to be run again unless the code changes)
case-document not-counted; ui/published not-counted; success-records why-no-words; rule-questions two-certificates; case-preparation held-now; determinations prepared-anew; ui/matter others-read, day-lacking; ui/case rule-waits. (determinations' contract.ts changed after in comments alone.)

## Suites due, lowest first
found/rule-questions; slice/case-facts; slice/case-words; slice/case-document; slice/case-judging; slice/norm-answers; slice/case-checks; slice/case-preparation; slice/determinations; slice/success-records; tool/case-checker; edge/words; ui/published; ui/matter; ui/case; then whatever the record calls due above (tools/world-determinations changed: breach-effects, escalation, action, action-keeping, action-dates, counsel-packets and others rest on it); app/plane after its two lines.
Older cases mended: case-document rules.test.ts (the key); edge/words unmet-types.ts; success-records given.ts (`sold`); determinations world.ts.

# Task g (builder of the undoing's words)
## kernel/store `destroyLocked`: NOT mended, since it changes the contract's promise
`HeldRemoval` promises: a commit that locked something, "or rested on its being unlawful to hold". A locked copy destroyed on a court's order or a listed demand is neither, so telling of it widens that promise:
- contract.ts, the comment of `HeldRemoval`: "...; or that destroyed a locked copy, on any ground but confidential."; `destroyLocked`'s comment: "... and is told by `removedWhileHeld`". src/locks.ts: the condition on `ground.ground === "unlawful_to_hold"` in `destroyLocked` goes.
- Who reads it: app/plane `removedFrom` gives each line to slice/litigation-holds, which tells whoever keeps a hold: they'd newly be told that a locked copy was destroyed on an order or a demand, by whom (`RemovedUnderHold.ground` takes every ground already; its words in edge/words are to be read against it). slice/case-preparation `destroyedOf` (voiding.ts) then asks `each.ground !== "confidential" && each.ground !== null` in place of `=== "unlawful_to_hold"`.
- One case in kernel/store test/workers/locks.cases.ts, one in case-preparation locked-text. "Must act": slice/litigation-holds, slice/case-preparation.
## Built by task g, on 52a62ac191; head b328f8fe9a; read since by the fourth reader (read-4.md)
adb613b556 2-9 · e06c98aa9a 2-10 with 3-1 · 6c5545771c 2-14 · 7e053b66a0 2-13 · b328f8fe9a 2-12. Types green in every package changed (app/plane red only by its two lines above); biome, parse.mjs and package-keys run. **The fourth reader ran them: all eight passed.**
**New files for `once`, lowest first:** slice/case-document test/undone; slice/determinations test/editions; ui/published test/undone, newer-editions, withdrawn-files; ui/matter test/cure-fell; ui/case test/withdrawn; ui/projects test/withdrawn.
**Older cases mended, unrun:** ui/published published.test.ts (its dockets have `editions`), slice/projects stage.cases.ts (a withdrawal at its end).
**Suites due besides those listed above:** slice/case-drafts, slice/projects, ui/projects, and what the record calls due over the contracts of slice/case-words, case-document, determinations, case-drafts, projects.
### Decided, to be judged
- **2-9, the signed text too.** It said "What came of it is not stated." and "Effect: not stated" at the act and in the finding, beside an outcome that states the undoing. So both it and the page go by one judge, `cameOf` of slice/case-words, and say the same sentence; an addressed harm and a later act that followed the rule are told there as well, each by its rule. An undoing is of the whole act, whichever rule it was carried for. In /1, as the branch's other words: no edition was published by it.
- Of a draft's review copy without its outcomes drawn nothing is said, not "not stated".
- **2-14, against the letter of Arch's word:** an outcome moves to the newest edition by itself only once its own edition is withdrawn, and else at a member's next look; until then "The case has a newer edition" stirs, as before. To move at each publication would change the mark of every prepared case and letter that states the outcome, and void or stop them, though nothing they say moved. If Arch wants it: `standingIn` in slice/determinations src/findings.ts, without its condition.
- (fourth reader) It moves by itself only to an edition in which the finding claims the same, word for word; else at a look.
- 2-14: older editions count too (edition 3 withdrawn alone: by edition 2). After each was withdrawn, a new edition with the finding makes it stand again (yq38zd); so the consumer's round now wakes at a publication too.
- `findingStands`, by which a letter or a packet cites an edition itself, falls with that edition as before (t5sg25).
- 2-13: beside the link, since the manifest holds the complete edition's digest. The note says that the file itself doesn't say so.
### Open
- **A cure ended since** (2-15, not in this cut): a standing edition goes on saying that the office undid the act, "by the team's word", as it was signed; nobody is told that it does. Weight 3.
- The links of ui/case to an edition (`publicCase`, 2-3) lead nowhere still, as ruled for the landing after.
- The list "Who agreed" of the ceremony (ceremony-sign.ts) names editions with no mark of a withdrawal; the head of its page says it.
- slice/determinations' contract: 99,993 bytes.
