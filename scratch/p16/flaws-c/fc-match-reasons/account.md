fc-match-reasons: done and committed on claude/fc-match-reasons, in /home/user/fc-match-reasons. Not pushed, no pull request. Built on origin/main at fbf554bca, which has 664 and 667. main has moved on since; no conflict looked for.

FOR WHOEVER LANDS IT, FIRST
- I raised two flaws on kernel/record: `n07n6945f` (cutEdgeNotes) and `n0bhe129h` (changeState). intake/capture uses both items, so `canon notices --below` now names them as in the way of this merge, among 114 open ones over the six packages and what they use (I left those to their own jobs: `nfbztdag1`, the tests' clock; `n95s96ker`, suggestHeldCapture, raised while I worked; those of kernel/provenance, on exports; and those of slice/registers). Mending my two means changing kernel/record, which my task didn't name. The coordinator decides: a small unit on kernel/record first, or this lands with them open.
- Close `n41zqmz2g` with this pull request (its remainder is `n07n6945f`). Raise the question below for Bob.

DONE
- intake/capture `cutEdgeWords` (new), beside `withdrawLinks`: hold, transaction, context, kind of edge, document, the function to the shorter words, the hold's answer. It passes on to `cutEdgeNotes` of kernel/record.
- intake/review `cutReviewed` cuts a match's reason for each document cut that the call sees, on either side of the match, judged by `isSameAddress`. `corroborateCopy` no longer refuses an address.
- The refusal of the other reasons is narrowed to an address and nothing more: weighing, release, retirement, limiting, opening, handing on, removing, a register's row or words.
- Comments and the refusals' words in edge/words are in step; the row on `n41zqmz2g` in w4-capture-family.md is gone. Page: /home/user/fc-match-reasons/docs/engineering/slices/port/owed/fc-match-reasons.md.
- (d) This call reaches none of the words fc-edge-notes.md names: `n0bhe129h` has them. Its text says no package calls the last three items; slice/inquiry does call `recordReevaluation`, for its own questions, never for a captured document. `n8texng9k` is no longer among the open notices, and I couldn't read it.

PACKAGES CHANGED BEYOND THE TASK'S TWO
- kernel/provenance, slice/registers, intake/withholding, edge/words: the coordinator's narrowing needs them, since the one rule stands in kernel/provenance and those use it. intake/withholding also has the case (e), as `cutPaidAddress` is there.

TESTS
- One case through `cutPaidAddress`: another's match, in a document its cutter doesn't see, with a later version. It also has a reason typed without its scheme. In review's `said.cases.ts` the assertion that a match's address is refused went, since that behaviour is gone; the case of the rule in kernel/provenance follows the narrowed rule.
- `pnpm check` of the six packages: passed on its second run, 161 tasks; biome clean. In the first run one case of slice/registers (reaching, "more rows than one kept file holds...") failed: "Durable Object storage operation exceeded timeout", with memory at about 90%. I changed nothing for it, and it passed when run again.
- By a mistaken file name I also ran the whole test folder of slice/registers once, needlessly (4 minutes).

CONTRACT CHANGES (Must act: none for each; the dry run raises no notice)
- intake/capture: `cutEdgeWords` new; comments of `withdrawLinks` (shortened) and `WordsMalformed`. The contract is 90,763 bytes, past 90,000, taken uncut as was decided.
- intake/review `cutReviewed`, `corroborateCopy`; intake/withholding `cutPaidAddress`; slice/registers `removeRow`, `expungeRegisterWords`: comments.
- kernel/provenance: `beginsWithAddress` is now `isAddressAlone`, narrower.
- Key lists are current. Notices taken: n41zqmz2g.

TECHNICAL DECISIONS
- The record takes only a shorter note and throws on any other, which would have stopped the whole cut for a reason typed without "https://". Such a reason keeps its own spelling, cut where it says no more than the shorter address. Tradeoff: that one reason reads without its scheme.
- "An address and nothing more" is one with no space between two words. Tradeoff: in the question below.
- A document cut that the caller doesn't see is passed over, since the record refuses it and the whole cut would have thrown. What stays by that is a fault, raised as `n07n6945f`, and no tradeoff.

QUESTION FOR BOB, on `pv4be6` (decided by the recommendation; `qy0j95h3k`, open on the same entry, asks of signed accounts only, so raise with --also)
Title: May a member give a web address, and nothing else, as the reason for releasing, retiring, weighing, limiting, opening, handing on or removing a document, or for removing a register's row or words?
Context: an address from a paid service can hold the words a member searched for, and your rule takes those out of every place where the address is all that stands there. These reasons are kept for good, and nothing can cut them yet. So such an act is refused when its reason is an address alone, and the member is asked to add why in words.
Options:
1. Refuse a reason that is an address alone, and take one with any other words (chosen, recommended). Cost: a member who pastes only a link must add a word or two. An address typed with a space among the searched words passes as a sentence, and would stay whole.
2. Refuse any reason that begins with an address (as 667 had it). Cost: honest sentences that start with a link are refused. It leaves no such gap.
3. Refuse none, and build a way to cut these reasons too (`n0bhe129h`). Cost: work in the record and in four packages; until then a searched word could stay in a reason for good.
To undo: the rule is one function; option 3 can still be built later, and the refusal then goes. Do you agree, Bob?
