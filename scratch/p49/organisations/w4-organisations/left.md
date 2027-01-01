# w4-organisations: account (25 December 2026)

Branch claude/w4-organisations, worktree /home/user/w4-organisations, one commit on claude/w4-people (78734dab9). Not pushed, no pull request: the task asked for neither.

**Size: the contract lands at 90,874 bytes, past 90,000 (984 over the paper's estimate), under 100,000.**

**Checked.** `pnpm check` over the 18 changed packages (201 tasks): all passed but one case each of substrate/analysis and substrate/interest-checks, which ended at the 30 seconds of one storage operation (load about 25 on four processors, other suites running). Both packages passed whole when run again alone. Organisations was run again after a comment and a format change, and passed. ui/settings, ui/entry, ui/subjects, slice/projects and slice/export type-check. Biome clean, key lists current, `canon merged --dry-run` raises no contract notice.

**Done**
- The contract is the paper word for word, bound; the paper is out of `splits/contracts/`, the family's last.
- `src/office-acts.ts` (table `office_act`), `src/removed.ts` (`linesRemovedOf`, `linesExpungedUnderHold`), `src/items.ts` (`TIE_ITEMS`, `registerTieItems`; table `tie_item`), all kinds in `EXPORT_CLASSES`, the `Asked` types, which no act reads.
- `contribute` is gone from the start, `organisationsOf` and 14 other packages' worlds (the contracts' page lists 12; `people` and `interest-checks` came since). app/plane had no line of its own: it spreads `...common`. It gives `registerTieItems` its hold.
- edge/words: the two acts, the item's four sentences, `screen.places.office-named` ("Named by a member"), and `BoundAsked`/`ValidityAsked` in the lists of types.

**Contract changes beyond the paper:** none. "Must act": none; the screens' jobs (ui/settings, ui/entry, ui/subjects) and slice/action stand under "Owed by others" in `docs/engineering/slices/port/owed/w4-organisations.md`.

**Faults mended on the way**
- `nv3n4x2k5`: every refusal tells its argument in `facts` (`field`), a hypothesis in `items`; before, `kernel/ops` dropped both.
- The matching of ties could have written a match of a tie expunged between its read and its write. It now writes none. Read in the code; no case of its own.

**Technical decisions, with tradeoffs**
- `linesRemovedOf` orders by the tombstone's instant, kept nowhere twice, so each page reads all that was removed from that entity.
- A document that is gone is judged by `wholeRestriction` as the record judges one held, `keptAway` too. The record offers no judge of a restriction for a context, so the rule stands here again.
- The feed under a hold leaves out a confidential expunging whose hold reads as not told: it can only be from before a copy was put back.
- The key in `tie_item` is deleted by a statement as the last tie is expunged, with no tombstone of its own: one would hold the key, and the tie's own tombstone tells of the removal.
- One item has one derivation code: `matched_subject` where the project concerns the entity, else `matched_vendor`; both count the figures that name it as paid. `kinds` goes as a value, codes joined by commas, and no sentence says it, since a value is not bound to words.
- The door is one `disclose_tie` for each tie not yet told, for its member alone.
- Correcting an office again to the same one writes nothing, as confirming twice does. An empty list of offices answers an empty list.

**Notices**
- To close by this pull request's number (`canon notices-done n210vpge2,n3vszsy56,nv3n4x2k5 --by <number>`). For n210vpge2, w4-people brings the other half.
- In the way, on packages beneath that this unit doesn't change: nxztk9rnq (substrate/entities), nppthsxwd (substrate/money). Others' jobs.

**To land**
- After claude/w4-interest-checks and claude/w4-people, and after both claude/p14-subjects-3 and claude/w3-member-sign-ins, since app/plane, edge/words and tools/world change: `git branch -r --merged origin/main` or the pull requests show it.
- Then merge main, `pnpm install`, `pnpm check` on what both sides changed, the key lists, the dry run, the notices. Expect conflicts in app/plane `compose.ts`, edge/words, and the start of organisations in the worlds. main was 20-odd commits ahead of this branch's base and is not merged here.
- A world that main gains meanwhile and that starts organisations by hand must drop `contribute`: its type check says so.
- For the coordinator's records: an item or read added to this contract next cuts it again sooner than the page of the contracts reckoned.

**Questions for Bob:** none.

Landed as pull request 611, open; main merged in; question q8275w0p9 raised. Left: ci, the merge, and notices-done n210vpge2,n3vszsy56,nv3n4x2k5 --by 611.
