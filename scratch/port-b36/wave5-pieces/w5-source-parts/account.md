# w5-source-parts: account

Branch `claude/w5-source-parts` (worktree /home/user/w5-source-parts), one commit on `origin/main` 87e427662. Not pushed, no pull request. No branch is waited for.

**Done.** `intake/source-parts` is written from its paper, which is now its `contract.ts` and left `splits/contracts/`. `app/plane` starts it after people and registers the inbox, sources and people, in that order; it stands in the lists of packages and readings. `edge/words` has its two acts, four refusals, two items and the kind of a copy. `slice/docket`: `seen` of its two kinds of inbox item answers for a member away. `slice/case-drafts` did so already (`PositionReader` answers for one away), so only a case was added. The unit's page: `docs/engineering/slices/port/owed/w5-source-parts.md`; `splits/README.md` and `sources.md` in step.
**Where.** Both tables of states: `src/states.ts`, every move a function there. The making: `src/making.ts` (contexts first, all rows in one turn, pages sealed and written one by one). The part's form: `src/form.ts`.
**Tests.** `pnpm check` on the five packages passed (the edge/words tests among them, for the new codes); biome clean on the changed folders; the five key lists agree with the canon. Seven cases in workerd: the walk of each table of states, who is told what, length, a making stopped or crossed by an expunging, a reduced copy, and one with the three real owners. That one stands in this package over `tools/world`, since neither `app/plane` (reached only by its door) nor `tools/world-sources` (without people) can hold it.

**Contract against the paper** (no user but `app/plane`; "Must act": none; `merged --dry-run` raises no notice)
1. "On paper alone" is gone. `PartLock`, `PartLocks` and `ActiveMembersReader` are imported from `found/part-locks` and `kernel/members`. `TeamCopyKind` is declared here: `kernel/store` has none, and `slice/export` has its own.
2. `part_page` is `never`: said at `SOURCE_PARTS_PACKAGE` and in the states of a part. The paper's sentences are kept on the page.
3. State "made": an expunging has the parts made anew once every page of the making was given out, no longer at once. The paper contradicted itself: chance comes only with the last page, so a making that ended before it told of an expunging. See question A.
4. "Who is told what": a row holding nothing beside its own key (the inbox's and sources' marks of an expunging) makes nobody one who may see something, and isn't told of as left out. Otherwise a member who sees nothing of a source would have been told of the copy.
5. `startSourceParts`: its consumer also writes chance over an opened part.

**Notices taken:** none; the package has none. Those open on `slice/docket` and `slice/case-drafts` belong to waves 9 and 10 and weren't touched. `ndgrh5hw6` on case-drafts (`j69h1r`, from the fold of item 556) looked to me as if it asks nothing of the code, but I didn't check its sites: whoever lands this reads it.

**Decisions, each with its tradeoff**
- What stayed out is told by a row's columns, not by its key alone, since a part may hold a row without what only another member is told. Tradeoff: a value that another's part holds in a coarser form (a day for an instant) counts as held, and isn't told of.
- A page is 1 MiB sealed, so a part is exactly 4 MiB, or a fourfold of it. Tradeoff: four pages or more for each member.
- "The last page first given out" is read as: no page is left that never was, whatever order they are taken in. Tradeoff: a byte kept for each page.
- `openMyPart` is `terminal`, never undone, and asks for no password; `lockMyPart` is `reversible`. Tradeoff: the full dialog for an act that only gives back.
- `openMyPart` for a part already open answers when it was, whatever well-formed opener is given: its pages are gone, so none can be tried.
- The instant a part was opened is that of the call that completed it, not of one that broke off, so that a consent recorded between the two is still put in doubt. Tradeoff: owners may hold different instants for one part.
- `askForParts` and `partPage` await nothing, so they arm no alarm. By `app/plane`'s code it heals its alarm after each request, and the watchdog covers the rest; `lockMyPart` and `openMyPart` arm it. Tradeoff: the parts may be made some minutes after their instant.
- `partsAsked` and `lockMyPart` look at what the caller sees whether or not a copy is asked for; the producer of items does so only while one is. Tradeoff: a feed read may take a little longer during those days, which says nothing by itself.
- An error in a making (a defect) holds the consumer until the next arming or start, as the scheduler does with every consumer.

**For whoever writes `slice/export`:** call `partsMade` once more in the call that completes the copy; call none of these within a transaction. Other needs are on the page, by item.

**Possible question for Bob** (not raised; no open question on `m99y27` asks it)
A. On `m99y27`: "When something a source gave is removed for good while a complete copy is being taken, may whoever takes the copy notice?"
Context: a complete copy carries each member's part, sealed, in pages fetched over minutes or days. If something is removed for good meanwhile, all parts are made again and fetched again, so the finished copy never holds it. The contract promises that nobody can tell from this that something was removed: half of all copies are fetched twice by chance, at the last page.
Options: (1) Make the parts again at once. No sealed page that holds the removed thing goes out any more. Cost: a break before the last page can only mean a removal, so whoever takes the copy learns that there was one. (2) Go on to the last page, then make them again. Nothing is learned. Cost: until then sealed pages that hold the removed thing still go out, and stay with whoever keeps the discarded pages; only the member whose part it is could open them, with their passphrase. (3) Break by chance at any page. Cost: the removal is only blurred, and more is fetched twice.
Chosen, while he is away: (2). The earlier pages have gone out in any case, and the finished copy never holds what was removed. To undo it: one condition in one package; no complete copy can be made yet. "Do you agree, Bob?"
`qk9pwfqd5` (the marks in every part) is still open: if he answers it otherwise, change 4 above needs no change.
