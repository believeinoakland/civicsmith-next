# Findings A to F of read-found.md (claude/sm-b32-joint, code head 2b1e1b0cb1, the owed page after it; pushed)
"B" is the event that Bo withdrew, somebody else reads it still by a paper closed to him, and A, which he reads, is joined into it. The calculation says "met" by the duty's own rule, and the duty is past its day, unless said otherwise.

## What Bo reads
| The calculation | Before the joining | After it | Had nothing been joined | Differs |
|---|---|---|---|---|
| Made before; B is a row of its table (then withheld) | undetermined, event withdrawn; names the calculation and B | undetermined, event withdrawn; names neither | as before | neither is named any more |
| Made before; its table only rests on B, or its rule goes by B (not withheld) | the same | undetermined, event withdrawn; names the calculation, not B (until now: B, which the door told as A) | as before | B isn't named |
| Made after, over a table frozen before; B is a row | - | undetermined, event withdrawn; names neither (until now: "met") | undetermined; names both | neither is named |
| Made after, over a table frozen before that only rests on B, or by a rule recorded before (where he may see that calculation) | - | undetermined; names the calculation, not B (until now: "met") | undetermined; names both | B isn't named |
| Made after, over a table frozen only after | - | met: the row is A to him, as of a match made since | undetermined | yes, and true: a later act, of an event that he reads |
| Not judged by the duty's own rule, withheld | undetermined, not judged | undetermined, event withdrawn | undetermined, not judged | the reason (ruling 50's tradeoff) |
| The same, not withheld | undetermined, not judged | the same | the same | no |
| Says that the rule wasn't met | overdue | overdue | overdue | no |
| Withheld, marked stale by figures that read as made again, the pass still to come (E) | undetermined | overdue until that pass | undetermined | yes, left ("Not built") |
| Any, the duty not yet due | pending | pending | pending | no |
| B's papers gone, not withdrawn | - | as without the calculation | - | told in ruling 50 |
| B joined into A, B's id given up | undetermined; names both | the same | the same | no |

**Who lost nothing:** no state, reason or named calculation changes. `eventLost` is null for them, no listed event can be read by them, and none of their calculations is withheld by this. `standsOn` asks the evidence sources once more for each occurrence, and gets what the occurrence had.

## The findings
- **A** mended (`evidenceTold`, obligations src/occurrences.ts). Not by `isLost` with no instant, as drawn, but by whether the call reads the event: after three joinings in a row an event can be lost that wasn't known before the first, and `isLost` without an instant misses it.
- **B** mended: `SeenThrough.at` (datasets), `restsOnWithdrawn` (analysis src/withdrawn.ts), and a withheld calculation never says "met". Every declaration of a table is asked, not the latest first: a table frozen again with the same bytes after the joining stays undetermined, as had nothing been joined. The same hole stood for a rule that goes by B, for a calculation made since: its events are asked as of before any joining too.
- **C** moot: a workbook is never evidence of a duty (`keepEvidence` is called by `createCalculation` alone), nor an input (its value is always undetermined, so `bindInput` refuses it). "For a workbook" is out of ruling 50, and the unused `lost` of `workbookSeen` and `bindingSeen` out of the code.
- **D** mended: `standsOn` takes the lost events whatever the duty reads, by the same loop as A needed.
- **E** true by reading (`marksRead`), left; in "Not built". **F** left.

## By reading alone, no case
- A calculation made after the joining whose rule goes by B, or whose table only rests on B.
- A table frozen only after the joining.
- Left open, very rare: a calculation made after the last of three joinings, by a rule that goes by an event that Bo first saw after the first of them, still says "met". And a rule recorded after the joining at the event that stands reads undetermined by a calculation, where it could say "met".

## Ran
`pnpm once`: obligations met-lost (3 cases), analysis event-row-lost (1, longer); both passed the first time. Needless: none. No suite.
To run at the joint: the suites of datasets, analysis, obligation-forms, obligations and what due.mjs adds (the texts of `SeenThrough` and `MeasuredEvidence` changed, `countedThrough` with them).
