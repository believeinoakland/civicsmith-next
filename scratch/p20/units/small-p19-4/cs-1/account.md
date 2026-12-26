# cs-1: account

Finished and committed on claude/cs-1 in /home/user/cs-1, origin/main (d25289983) merged in without conflict. NOT pushed. Pull request 791 still shows 22601f0ff and its old description, which says "It must not merge yet"; whoever lands pushes and brings it up to date. Commits new since then:
2c8a17581 Merge remote-tracking branch 'origin/main' into claude/cs-1
f22127aeb slice/operations: a document is told of one change at its source once, whichever acts' looks find it
Page: /home/user/cs-1/docs/engineering/slices/port/owed/cs-1.md.

## For the coordinator to decide before landing
- `nsqcq09ne` (`intake/capture`, `SourceStatus`), raised 22:46 UTC for `slice/watches`: a second call of the same status moves the status' instant, so one removal reads as of the later day. NOT mended: the task says the instant stays as it is, and a mend changes a contract item that others use. This unit takes away the case of two acts of `slice/operations`, but for one written of otherwise in between; a watch and a follow still do it. It is on the page under "Owes".

## Done
- intake/capture (before this worker, unchanged now): each `recordSourceStatus` that says `modified` or `removed` flags what cites the document, whatever the status was. Its one case is brought to that.
- slice/operations, `nek537473`: a document is told of one change or removal once, whichever acts' looks of the address find it.
  - src/looks.ts `isDocumentTold`: looks up the same change (same version against or just after the document; for one that can't be told, any version) or removal among every act's looks of the address, and whether anything between made it a new one. "Between" goes by when the source served, since looks that waited settle in another order.
  - src/judging.ts `writeSource` asks it before telling; src/tables.ts `look` gains `told` and `told_before` by a second migration step; src/forget.ts clears `told_before` when a document is expunged; CLAUDE.md has one line on it.
  - `flagged`, news and items stay each act's own.
- Test: the one case the notice names, in test/workers/judging.cases.ts: two projects' watches, one change, one event on what cites it; another change, a second event. With the mend taken out it fails (2 events for 1).

## Contract
- intake/capture `recordSourceStatus`, its comment alone. Users: slice/operations, slice/following, slice/registers, edge/words, ui/document.
- slice/operations `Look`, its comment alone: `flagged` is the act's own, and what cites a document is flagged once for one change. 78787 bytes, limit 100,000. Users: edge/words, ui/document, ui/intake.
- None must act. `canon merged --dry-run`: the merge raises no contract notice. `package-keys --check`: in order.

## Notices
- 791 closes `ndjebgje8`, `nrnjhygqn`, `nek537473`.
- Stay open: `nfbztdag1`, `nsqcq09ne`; `nae866m3v` (791 lands past it by the coordinator's decision, claude/w9-registers replaces the code); `n40ecwjhq` (slice/following, closed by claude/w8-following); `ne2em9a9w` (slice/follow-readings, that branch's own).

## Run
- `pnpm check packages/slice/operations`: 5 ran, 0 failed, after the last change of code. biome clean on both packages. intake/capture and the callers passed before and weren't run again; main's merge touched neither changed package.
- No migration test was written for the two new columns, though h6t7f0 asks that a migration be tested against the previous shape: the task allows no other case. They are added empty, and nothing is installed.

## Decisions, technical
1. What a look told is kept in the look's row, and not worked out from `flagged`: a look can tell without flagging (its act saw no return, another did), and guessing would tell twice or not at all. Tradeoff: two columns and a migration.
2. A look whose document's status was changed to another word since (unchanged, unwatchable, removed) tells again, also where its own act flagged it before. Until now only "unchanged" did this, so a document stayed "unwatchable" or "removed" though the source served another version. Tradeoff: a page that goes from a changed version to a bare shell and back flags its citers again (`vv9nz7`).
3. The same address only: the same version found at two addresses counts as two changes, at two sources. Tradeoff: such a document is flagged at both.
4. The lookup reads all acts' looks of one address, as `lastOther` does already. No answer to a call shows it, so no act is given away.

## Questions for Bob
None.
