# w4-withholding: account (whole; pushed at 8ef801231)

**Done.** `intake/withholding` is written whole: every item bound, `src/later.ts` gone. Part 1: start, tables, expunging, feeds, consumer, cut of a paid address. Part 2: limiting, opening, handing on, who may open, the list and what opening tells, resting readers, flagged places, copies made here or brought, approval, `giveWayToCopy`, `WITHHOLDING_ITEMS`, `WITHHOLDING_READINGS`.

**Last step.** Merged origin/claude/w4-review (bc45d1d54), whose expunging and cutting now join the caller's transaction; `cutReviewed` is given `ctx` after `tx` (src/cutting.ts), as review's page asks, so its "Must act" row for this package is met. Merged origin/claude/w4-gathering (1a3ba0148) too; nothing newer stood on w4-capture. `pnpm check packages/intake/withholding` passes whole (41 tasks, 0 failed), once after each of the two merges, since each changed code beneath; biome passes; the key list is up to date. The row on intake/review is off the page. Nothing is left to do here. The whole package has had no blind check yet. origin/main was not merged in, as the run's rule says.

**For whoever lands it.** 18cadf935 is one commit made of several, a merge of gathering among them, so it held gathering's files at c3a77ce09 without its history, and later merges conflicted there. I compared: every file that c3a77ce09 changed was the same here. I recorded it as merged (`git merge -s ours`, no file changed), and the newer gathering then merged cleanly; its package here is what its branch has. No history was rewritten.

**Contract changes.** One comment: `BytesHeldCode` names the value that comes with each code, `on` (owed by every package that raises items). Must act: none. New dependencies: `intake/addresses`; for the tests, `found/signatures`.

**Notices of h3rj9m**, none asking anything of the code, to close with the pull request's number: `neq1dy5wh`, `nz76n9gkq`, `nqhxxws2v`, `n0fq2eh69`.

**Decisions, each with its tradeoff**
- Expunging is terminal, never undone, and asks the password; its reason stands only in the record's word of the deletion, so a reader of the feeds isn't told it.
- What holds removed bytes yet is judged at each reading and tidied once a day: some reads per removal, nothing stale.
- Expunging a copy removes its redaction from the original's list, which then doesn't say that a copy was made.
- A cut with nothing to cut is refused under a hold too, as the contract says, though it would destroy nothing.
- Opening and handing on judge all documents as they stood, then write once; a file named beside its archive is answered as if alone.
- Opening and approving are never undone and ask no password (item 462). An opened document can be limited again, though "never undone" is what members are told, as the words already say.
- An act takes 1 to 200 documents, none twice, and 1 to 1,000 places; more is `arguments_malformed`, which the contract doesn't state.
- Limiting tells first that a document is public, by its arrivals; `limitDocuments` still judges it whole. The rule so stands in two places, the first only to choose which true refusal is said.
- Another bringer the caller may not know of is refused as `rests_elsewhere`: the member isn't told that another brought it.
- A place is flagged once while it stands, and a machine doesn't flag again what a member took or passed over; so a changed reason at that place isn't taken from it.
- A redaction whose copy the call may not see is left out whole, so that reader isn't told a copy was made.
- A member's own copy takes the original's name and type only where it is of the same format; else it has none.
- An approved copy to the team of limited material has no name; one that gave way has none either, since the document's goes with it. A register's part so has no name to show but what `slice/registers` keeps.
- `giveWayToCopy` throws for a demand that no profile lists, words that can't be kept, or the document's own bytes, since its codes have none: `slice/registers` must refuse them first.
- An item's key is document, ground and day: two removals on one ground on one day are one item. It is raised as of the day's start, so that no hour is told.

**Gaps in contracts, all technical, on the unit's page with recommendations:** `Arrived` has no address (`pv4be6`); the comments on `DocumentExpunged.underHold` (`5qbxm3`), `remains.waits` (`3d7khy`), `Redaction.approved` and `BroughtByAnother` (`72kdx3`), `giveWayToCopy` (`9vk4q9`), `flagForRedaction` (`jxjkb9`).

**Known from below:** `setDocumentEdge` of `intake/capture` throws for a page that the call doesn't see until the last unit mends it; `fitLinks` passes such a page over today.

**Questions for Bob:** none.

**Files read beyond the rule.** Of this run's new code: part 1's writer read `declare.ts`, `state.ts`, `start.ts`, `values.ts` and the tests' world of `intake/review`, and five lines of the new `intake/capture`. I read `fitting.ts` and parts of `declare.ts`, `state.ts`, `values.ts` and the world of review; `items.ts` and parts of `state.ts` of gathering; and lines of `filing.ts` of capture that a search printed. Nothing of the old capture was opened.
