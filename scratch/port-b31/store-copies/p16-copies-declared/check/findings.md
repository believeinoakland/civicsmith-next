Probes: check/probe.cases.ts, output check/out.txt.

V1 defect, packages/substrate/people/src/locked.ts:81 (seenLocked, `own`), contract.ts peopleLocked. An expunging is told only in the part of the member who made it. Bo's part of a further copy says nothing of Ann's, so once he opened it and then his unopened part of the earlier copy, which travels along, the expunged link comes back, readable again; for good where Ann has left the team or chose no passphrase. The tombstone travels in no copy. Breaks: w5-sources-contracts.md ("a part nobody has opened may hold it still, sealed, and won't bring it back"); intake-source-parts.ts, the states of a copy's parts (a closed part opens once its member's part of the further copy was, "so that what was expunged here meanwhile is known by then"); d5kpaf, 9vk4q9.

V2 defect, locked.ts:201 (ON CONFLICT DO NOTHING). Two parts that say the same id was expunged at two instants: only the first is kept. Told T1 and then T5, a link of T3 put back afterwards is read again (probe: annReads ["v"]); told T5 then T1 it is not. The later member's word is lost from their next part. `expungings` stays 1 while the T5 word deletes a row held (probe `stale`), so a caller doesn't know to read anew. Both words also have one key and different rows. Breaks OwnerLocked ("nothing comes back ... that another part says was expunged"; `expungings`; the key) and peopleLocked's own comment.

V3 defect, locked.ts:81-83 with expunge.ts:105-116. A pair with a link here and one put back under another id that never named the caller: expunging leaves two tombstones and the caller's part then holds two removals of one instant (probe), so it tells them of a link they could not see. Breaks 3jyfzs, m99y27 ("nothing more"), contract ("answered exactly as if none were held"), CLAUDE.md rule 4.

V4 defect, locked.ts:85 with people.ts:248. A pair's id is kept by later links and carries the year it was first made. Ann links in 2028 a pair that Bo linked, hidden from her, in 2026: her part's row and key say PRK-2026-... with made_at 2028 (probe), beside PRK-2028-... for a fresh pair. It tells her that an earlier link was held. Until now the id was answered to nobody. Breaks 3jyfzs and SourceLink's promise.

V5 defect, locked.ts:203-204. Order of opening decides: X governing and Y (another id of the pair) replaced under it, then a part says X was expunged: X goes and Y stays replaced under nothing, read by nobody, and beyond expungeOfPerson, which finds a pair by its governing link. Removal first, then X, then Y: Y governs and Bo reads it (probe `order`). Breaks OwnerLocked ("what two parts say of one row is put together") and 9vk4q9 (it can't be expunged).

V6 gap, locked.ts:192-195. A link expunged here comes back under its earlier id: the pair linked anew before a part is opened, expunged, then the part opened: the old link governs and is read (probe). expungeOfPerson takes the link by source and person; nothing in the contract says that one may return.

V7 gap, locked.ts:171 (putGoverning insert). A row whose id is held for another pair throws SQLITE_CONSTRAINT_UNIQUE (probe) and the whole part is refused at each try, where the contract has putBack count what it can't read. `seen` makes no such row; only a damaged or foreign part would.

V8 standard, contract.ts, the comments of PEOPLE_EXPORT_CLASSES and peopleLocked: edited and not rewrapped, lines past 120.

After the builder's account and page: no further fault. The account's first open point (only the part of the member who expunged says so) is V1. It and the page name intake-source-parts' rule, but not w5-sources-contracts' "won't bring it back", nor the case of a member who left.
