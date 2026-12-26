dk-2: known fault 3 of pull request 850 is mended. Branch claude/dk-2, commit 2f93a4b1b, over ecbb34738; committed, not pushed. Design: /tmp/claude-0/s/095118760139/scratchpad/p19/small-p20-12/dk-2/design.md.

WHAT WAS DONE
- Two packages: slice/contradiction and slice/docket-signing. Nothing could say that a conflict went unread: a purge leaves no tombstone, the feed skips it, and purgesSoFar of kernel/store counts any purge of anything, so one purge would have left every disclosed conflict unsure for good.
- slice/contradiction: in the commit that removes a conflict, for a purge or an expunging, its new table `lost` keeps when it was raised, when it went, and the position of its last change in the feed. It keeps no id and no side, and never leaves in a copy. `conflictsGone` answers those whose last change the caller hasn't read, and also those that are answered to nobody but wait to be removed (a litigation hold, or the consumer's next firing).
- slice/docket-signing (src/conflicts.ts): each such conflict that was there as a disclosure was acknowledged counts as one the disclosure may be of. So it makes no other certain, and the other is told with mayBeDisclosed.
- A copy put back: a disclosure acknowledged up to putBackAt may be of a conflict that nobody here knows. How a conflict raised before then stood until its first change heard here is unknown (`null`), where it counted as not standing. These conflicts were told before too, but with mayBeDisclosed false.
- The like of it, mended with it: a conflict read as a lead that became a duty unread and was then purged; and, in a copy, one that stood as a later edition was signed and was settled after.
- Where nothing was purged or expunged and no copy was put back, both sources are empty and the answers are as they were.
- The unit's page never had fault 3: it stands only in the description of pull request 850, from which the coordinator takes it out. The new page is docs/engineering/slices/port/owed/dk-2.md.

CHECKED
- `pnpm check` of the two packages: 110 tasks, 11 run, 0 failed; biome clean. slice/contradiction-acts, slice/case-checks, slice/reevaluation and app/plane type-check.
- One new case in owed.cases.ts of slice/docket-signing: a conflict raised and purged with nothing fired between, asked before and after the purge and after its removal, and of editions acknowledged before it and after it. Assertions added to two standing cases of slice/contradiction (leaving.cases.ts); the list of tables that never travel (declared.test.ts) has `lost`.
- NOT tested, only read: everything on a copy put back; one read in part before it was purged; and an unread one that was expunged, not purged, as slice/docket-signing answers it.
- No blind checker has read this commit.

CONTRACT CHANGES
- slice/contradiction (93,200 bytes): `conflictsGone` and `ConflictGone` are new, used by slice/docket-signing alone. `ContradictionChanged` has `raised`; nobody must act (`canon merged --dry-run` names edge/words, ui/document and slice/docket beside it).
- slice/docket-signing (80,337 bytes): the comment of `Owed` says when a purged conflict, or a copy put back, leaves one unsure.
- Tables: `lost` is new; `conflicts` has `raised`, changed in place, since slice/docket-signing isn't on main.

NOTICES: none was open on slice/docket-signing, and `canon notices` lists none on slice/contradiction. None taken, none raised.

TECHNICAL DECISIONS
1. What went is kept without its id or sides, since a test of slice/contradiction holds that a purge leaves nothing naming the conflict. Tradeoff: a conflict that went unread may be of any finding, and may have been a mere lead, so an owner can be told of one as unsure that a named record would have cleared.
2. The caller gives the positions it has read, and is told only of what it missed. Tradeoff: slice/docket-signing reads all positions it keeps, once for each finding with a disclosure.
3. slice/contradiction no longer puts a change in its feed for a conflict whose side is already purged or expunged. The feed never answered such a change, and it would have made every conflict that went look unread. Tradeoff: none seen; no reader could see those changes.
4. In a copy put back no disclosure acknowledged before then makes a conflict certain. Tradeoff: owners there are told of conflicts their editions did disclose, as they were already, and now that this can't be told.

POSSIBLE QUESTIONS FOR BOB: none.
