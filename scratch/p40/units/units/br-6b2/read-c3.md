# C3 read by somebody else than its writer (29 December 2026, Port #30)
Read: 36c424f67 (no conflict to settle), c14650508, b172f776d, 7bc60f328, 308baf869; settling, compose, slots, pins, feeds, moved, notices, checks, copied, seen, now, judge, cited, timeline, unfree; D's for-cases, left-out, moved, act-told, stating beside them (9e921b5fe). View formed before account.md and left.md.

## Faults, all mended in slice/case-checks
1. 7a94dfdb6. A case whose documents may not be shown (three times moved) states nothing of its rules, but its owner was still shown the notices of them: "The case says that something that points the other way was left out", of a case that says nothing. `withoutMaterial` now clears `ofRules`.
2. 10fc3107d. Words read for a rule left out were noted as words that the case gives (`quoted`, `lookedIn`). So a review copy fell once such a paper read otherwise, though the copy has no word of it; and a stated document that holds a sold text only together with such a paper was left out of the ones the copy is watched by.
3. 426be29b0. A held case names rule L as left out; then L's paper is found to hold a text that is sold (a standard declared from it, a member's word). Put in, L could be stated no more, so it may be named no more, but nothing told of it: the mark of sold texts goes over carried documents alone. New pin `namedTexts`; it makes the case `untold`, so it is judged again, and never void by itself.
4. 3d8d0b505. `removed(ctx, project, named)` had no way to say of which rules, as `restsOn` before C3. An owner was told "Something that this rests on was read in a document that was removed since" because of another rule of the same determination, which the case doesn't state; and nothing of a rule named as left out. `rules` is a fourth argument now. D must go by it (c3/left.md).

## Looked for and not found
A chosen rule passed over in silence: the draft comes whole, `unseen` never stands in it, and each chosen rule that isn't in the case is `notGiven`. Papers of a rule left out in the text, files, days, wants, `brought_by_rules` or counts: the case is composed on from the round that reaches `brings` alone. Choice: `composedAgain` and every look go by the pins. The event's day: `dateGiven` in the team's zone, and a timeline's event only by a document that travels.

## Held to be right, though strict
- A paper of a rule left out that nobody looked through and that has a number like a telephone's, one that waits for a copy, and one of an unnamed source give `others`, not a name: nobody is asked to look, and it couldn't be stated as things are.
- One of them that can't be read just now leaves the whole part `determinations` unread, as the contract has it.
- One of them limited or removed ends a held case, though the case only says `others` (§15, 1 has that cost).

## Not mended
A paper only judged (how a rule stood; C2's, not C3's) that is deleted for cause from another published case after preparing is told by no feed, so only judging again holds it back. `foresee` asks of carried documents alone.

## What was run
`pnpm check packages/slice/case-checks` at 3d8d0b505 ended RED: four tests (in chosen, documents, judging and moved) hit the runtime's 30-second storage limit while the machine's load was 10 to 15; no assertion failed, and every other suite of the package passed in it. The four files run again directly, one at a time: see the lines below. Those runs leave no pass in the build cache, so the package has no green `pnpm check` yet: whoever joins next runs it once more, or ci does. The key lists agree with the canon; Biome is clean.
4
== chosen
exit 0
ℹ tests 7
ℹ pass 7
ℹ fail 0
== documents
exit 0
ℹ tests 19
ℹ pass 19
ℹ fail 0
== judging
exit 0
ℹ tests 16
ℹ pass 16
ℹ fail 0
== moved
exit 0
ℹ tests 13
ℹ pass 13
ℹ fail 0
 06:41:53 up  4:17,  0 user,  load average: 9.67, 9.99, 11.96

[exited with code 0]
