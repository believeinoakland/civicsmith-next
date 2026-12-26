A team's copy is read table by table while members act, so an act that writes in several tables could be in a copy in part, and nothing told so (flaw `nywcx5n3f`). Now a copy takes again what was written while it was read, and names the tables that still don't stand together.

## What it does

- **`kernel/store`** counts, by triggers, whether a table was written in since an export first read a page of it: `ExportedRows.writes`, and `exportWrites(exporter, scope)`, which tells the counts at one moment and writes nothing.
- **`slice/export`** keeps, with each page, the count it was last read at. `exportProgress` tells a table taken whole and written in since (`written`), at most twice. The manifest names those still so when it is made (`apart`); every check remarks on each (`table_apart`), and says of a copy made before this that it can't be told (`moment_unstated`). All other tables stand in the copy as they stood together when its manifest was made; `ExportManifest` says what that promises, and what not.
- **`tool/team-copy`** takes such tables again once pages, files and parts are had, up to four passes a round, then has the manifest made. **`slice/restore`** tells both, as it tells `table_unsettled`. **`edge/words`** has the words.

## How it was checked

- After main was merged in, with pull request 850, without conflicts: `pnpm check` passed for `edge/words`, the only package both sides changed (180 tasks, 109 run, 0 failed).
- Before it `pnpm check` passed for `slice/export`, `kernel/store` and `edge/words` (181 tasks, 0 failed), and, before the last fixes, for `slice/restore` and `tool/team-copy`, which those fixes didn't change. The rest is `ci`'s.
- `canon package-keys --check` finds every key list right, and `canon merged --dry-run` that the merge raises no contract notice.
- A blind checker read the unit and found three things, all mended. 29b8e6167, which mends them, was read by the coordinating session, not by a blind checker.
- New cases: the count (`kernel/store`); an act in two tables on either side of their reading, and a taking again broken off (`slice/export`); a fault in `slice/restore`'s list. A case of `tool/team-copy` now plays a Civicsmith that doesn't tell `written`, since otherwise the tear is mended before the check finds it. Not walked, and the cost of the count not measured.

## Contract changes, and who must act

Nobody must act; the lines are in `docs/engineering/slices/port/owed/fl21-2.md`.

- `kernel/store`: `ExportedRows` (`writes`); `ExportedWrites` and `exportWrites`, new.
- `slice/export`: `exportProgress` (`written`), `ExportManifest` (`apart`, optional), `RemarkCode`, `UncheckedCode`; the comments of `beginExport` and `ExportVerdict`. Its users `slice/restore`, `tool/team-copy` and `edge/words` are brought into step here; `ui/settings` uses none of it.
- `tool/team-copy`: the comments of `TeamCopyWordKey` and `runProgram`.

## Technical decisions, as a harvest map §6 item (its number from the discussion session)

**How a team's copy tells which tables don't stand at one moment** (26 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words). (1) No one moment is held for the whole copy: the store has no read that outlasts a request, and a second record would cost every member's write for up to 14 days. *Tradeoff:* a busy team's copy can still name tables, for whoever puts it back to look at. (2) The moment is the making of the manifest, and nothing written later unmakes it. *Tradeoff:* a table named that is taken again and found the same has it made anew. (3) The manifest doesn't wait for `written` tables, as it does for `moved` ones, since an older program, which doesn't know the field, would never finish; so a taking again broken off over moved rows is told as `moved`. (4) `written` is asked at most twice beside the two of `moved`. *Tradeoff:* one table may be taken five times. (5) A page taken before the upgrade, or of a full-text table, is asked again twice, then named. *Tradeoff:* a table may be named though nothing changed. (6) The triggers stay after an export ends. *Tradeoff:* a look-up for each row written from then on; a team that never exports has none. (7) An UPDATE that changes nothing counts as a write. *Tradeoff:* its table is taken again for nothing.

## Notices

Closes `nywcx5n3f`, met whole by the second of the two ways it names: a copy tells which tables don't stand at one moment.

Stay open, and why this lands past them (item 533):

- `kernel/store` n2qfkhbnv, ne7nsrbde, ntzaj0qr3: a court's order as a ground to destroy what was published. This branch touches nothing of expunging or of the removal of files.
- Those on packages that this branch doesn't change stay with their own jobs.

## Known faults

None of this branch's own. The known fault of pull request 850, in `slice/docket-signing`, is made rarer and is told, but not gone: where a copy still names the docket's tables as not standing together, a response put back from it can stand as owed, and be listed twice. That package can't lean on this in its code, since no package is told, as a copy is put back, which tables its manifest names; whoever puts the copy back is told. `w10-docket-family.md` and `fl21-2.md`, under what is owed, keep it.

## Left open

Nothing else.

Questions for Bob: none.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ejo7mHJp7qf4ztwgAs
