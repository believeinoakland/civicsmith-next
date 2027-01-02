# P2, unit L1: left
**For J (`app/plane`):**
1. `startHeldCopies`: `copies` is `nameLockedReader(bound.store, HELD_COPIES_PACKAGE.name, HELD_COPIES_READS)`; `givers` are `givenBy` of `inboxLocked` and `sourcesLocked`; `holdFor(member, hold)` is `litigationHoldOf` under the context of `awayCredentials(member)`, admitted as for `mayBeAsked`; `files` reads the captured files and then the imported, by digest, rejecting where the store can't be reached; `zone` is the view's `time_zone`; `custody`, `activeMember`, `actions`, `stances`, `litigation`. `HELD_COPIES_ITEMS`, `HELD_COPIES_READINGS` and `heldCopiesRebuild` bound as every package's.
2. The door: `lawyersFile(held, ctx, { taking, part })`, then `writeLawyersFile(shell, { taking, part }, (bound, page) => locks.seal(lock, bound, page), { ...about, team }, entries)`. Nothing of `about`, `entries` or an error's cause is logged. The entries throw where it was stopped: the response then breaks off.
   The comment of `awayCredentials` (`kernel/credentials`) names who uses it, the root among them; L3 needs it for every member.

**To agree with L2 (`found/lawyer-file`), whose types mine fit but for these:**
1. `LawyersAbout.reason` must take `null`: a hold's reason can have been removed.
2. `LawyersAbout` needs `making` and `from` (until: `agreed.on`), and the page to show them: "Parts belong together only if they have the same mark", and the day from which copies are taken, which after a copy was put back isn't the hold's. Without `making` a lawyer can't see that a copy fell between two parts. Weight 2.
3. Its contract now says that the giver of a file's bytes has made sure of their digest, and that the page shows nothing at all where one differs. I don't check it: to hash up to 200 MB before giving it means reading each file twice. One altered file in storage would make the whole lawyer's file unreadable, at every try. **Recommended: the page says it of that one file and shows the rest.** Weight 2.

**For A:** `openTakings`, `takingsOf` with `may`; the lock is `lockFrom(passphrase, taking, "lawyer")`; an asking warns that every administrator reads the reason. How many parts there are is told in the sealed page alone: the screen offers the next part until `file_part_unknown`, or J says "part 1 of 3" in the file's name, by `about.parts`. That tells the asker no more than the file's size does.

**For L3:** `expunge_from_taking` (the reason's words, table `reason`); who sees what stayed out, and their own file. The walk is `goesIn` (src/goes-in.ts); what stays out is known by id in its `Tally`. The telling of a source's members needs a consumer, so a scheduler in the start. Until then notices `nb4yxa8kq`, `ncaq32crs`, `njrqkf8hk` stay open, and half of `nknjmz76v`.

**Known and not mended:** each part is worked out twice over all that is locked, and asks the size of every file up to it; a Worker may ask its storage some thousands of times in one request. A dispute under which several thousand files were removed can't be given out. To mend: sizes kept with the locked files in `kernel/store`. Weight 1.

**Due by this unit:** `slice/held-copies` (new), `edge/words`, and by its contract whatever rests on it.

**After the reading (read-l1.md):** the door isn't opened before L3 is in (item 1366). `l1-l2.md` takes the place of "To agree with L2". "Known and not mended" is wrong: the plane allows 50,000 requests to storage in one call, so thousands of files can go out; only the time isn't known. J fills `team` and members' names in `about`.

**After the second reading (read-l1-2.md):** for J: `part.download` goes to `gaveWhole(held, { download, fingerprint })` before the last bytes are sent; a refusal breaks the file off. For A: `Taking.downloads[].part` and `.fingerprint` (`null`: not finished). For L3: its own file needs a download row and `gaveWhole` too; today `gaveWhole` knows the rows of `deed` alone. Open: a fresh reading of the fingerprint's commit (and of the small mend before it); then the package's first run: two-members, goes-in, fingerprint, shapes. Arch may look once at this: the number of a downloaded part tells an administrator that more than 200 MB are locked.
