# Second reading of claude/sm-b19-versions (1610588452), mended to 1dddd7d6d0

## Verdict
norms, norm-binding and norm-answers: SOUND after the mend. The branch isn't to be merged before slice/case-checks (left.md, 1) and item 1304.

## The grid: can hidden papers make an answer firm falsely?
Seen, against hidden; what the code answers after the mend.
| Seen | Hidden | Answer |
|---|---|---|
| the norm, its own first day | the paper of that day | norms: firm by itself; norm-answers doesn't take it (`aloneCounts`), so not recorded. case-checks takes it: notice-7.md |
| the norm | its stated end's paper | as none; undetermined, or in force by a known-through record |
| the norm, its end at an event | the event's day | undetermined |
| a repeal's letter | part of the repealing law's text | WAS "binds". Now ended (finding 1) |
| a repeal's letter, its event | the event's day | undetermined |
| a repeal at an event nobody dates | the repealing law, and so its start | `ended` "no" by that start, once the letter counts alone. Now not known (finding 2) |
| a repeal's letter; a reversal of a vote | the repealing law, which alone says that this vote enacted it | open by the hidden law, once the letter counts alone. Now ended (finding 2) |
| a repeal and a move | the move's letter | ended by the repeal: the project's papers say so |
| a version | its day | undetermined |
| a later version of one that is hidden | that one | by the key a version still; with no key nothing links it |
| a correction after a hidden one | the one between | by the key, and surely no later; else a version that may be later |
| the stated end's vote, its reversal | the version that the reversing vote enacted | undetermined |
| the same, and a reversal of the reversal | the version between (and the last letter) | 1610588452: undetermined (and ended, by the letter that counts) |
| an override's letter | part of the overriding law's text | WAS in force. Now not known (finding 3) |
| the same, and a later version of the overriding law | the overriding law | WOULD end the override by the hidden law's key. Now not known |
| an override until an event | the event's day; the override's own paper | undetermined; as none |
| an adoption | its act, or its event's day | undetermined |

## Findings, all mended in 1dddd7d6d0
1. **Relation by its own letter** (read-1.md, 2). may-end.ts `actedOn`, the contract's words.
2. **The one line alone would have let the hidden law speak on two other ways.** Its id is now named by itself; `startOfActing` (inforce.ts) takes no day from it, and `endTakenBack` (taken-back.ts) no vote.
3. **An override wants the same, and it is right; it is about ten lines, not one.** norms: only its own id leaves it out; by a norm left out its force and its later versions are not known. norm-answers: `standingOver` goes by the letter; `displacedOn` doesn't name the hidden norm, which `NormThen` would have shown.
Leaks: nothing new but that a law which the project's own paper names exists.

## 1610588452, line by line
Right. `others` without those left out: a hidden version neither links nor is found first beside a visible one. `beside(one, norm)` skips the one asked of; `named` is shared over the norms asked and loses nothing, since each version is named with all of its own. Its two cases walked by hand: right.

## left.md, item 1
Still exact. `mayEndBy` has the same shape; the filter needs no change. Case (e) added.

## Runs
norms uncounted-versions, norm-binding uncounted-ends, norm-answers uncounted: once each, passed at the first run. Types of the three pass. No whole suite. Needless: none.
In old files, by search: no other case leaves out an overriding or a repealing norm whose letter counts. One old assertion of the branch's own turned round (norms: the order hidden, its override not: "in_force" to "undetermined").
norm-answers' `NormThen` not naming the hidden norm has no case of its own: walked by hand only.
