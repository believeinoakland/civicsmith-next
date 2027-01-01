# fl22-u: what a copy put back can't tell of a docket (`nrbh5qnw7`)

Branch claude/sm-22-u in /home/user/sm-22-u, two commits, not pushed. `pnpm check` of the three packages passed (185 tasks, 0 failed), biome is clean, and app/plane, slice/reevaluation and slice/project-stances type-check. Nothing changed after that run but the page.

**Done**
- slice/docket-signing: `src/unnamed.ts` became `src/unsure.ts`. Its class `Unsure` is the one place that works out what can't be told: `listing`, `quoting`, `disclosing`, `takingBack`. What 876 built is in it. `docketOwes`, `undisclosedOf`, the To-dos, `prepareEntry` and `docket-placing` ask it. It asks `putBackAt` first; without a copy put back it reads nothing more. The contract has the same table as the rule "what a copy put back can't tell".
- slice/public-docket: `entriesLacking` (new) gives the numbers this copy lacks, in runs, each with an instant by which all were public: the first put-back known to lack it, or the last one before the next entry held. So a second copy that lacks nothing more brings no doubt. `take_back` of a lacking entry is accepted once the numbers were compared and within what was found.
- edge/words: three To-do sentences and one for the new code of `untold`.
- Test: one case in family.cases.ts walks the table. It replaces 876's case on disclosures and the ambiguous half of its case on listings; the half on what is followed stays.

**Contract changes, and who must act: nobody** (page docs/engineering/slices/port/owed/fl22-u.md; `canon merged --dry-run` raises no notice)
- `Owed`, `EntryTold`: `notAllNamed` beside `mayBeListedAs`; `new_edition` has both too. `docketOwes.untold`: `taken_back`. `DocketOwesCode`: `edition_unsure`, `listing_unsure_more`, `taken_back_unsure`. `ListingAsked`, `DOCKET_SIGNING_ITEMS`, `DOCKET_SIGNING_PACKAGE`: comments.
- slice/public-docket: `EntriesLacking`, `entriesLacking` new; `EntryUnknown`, `EntryBody`, `NumbersStand`: comments.
- Sizes: 86,562 and 69,496 bytes.

**Notice taken:** `nrbh5qnw7`, all its points. slice/public-docket had none open.

**Technical decisions, with the tradeoff of each**
1. A lacking entry that `placed` names with its filing counts as listing it, so the filing isn't owed (as `answered` already did for conflicts). That it may have been taken back since is told by `taken_back`.
2. A filing counts from when it was first filed (`readFiling`), not from `since`. One kept to the record until after the loss is told as one that may be listed, since the history doesn't say which statement was public. One look a filing, only where entries may be lacking.
3. The last hundred lacking entries are named, and `notAllNamed` says there are more. A number mistyped is corrected by saying it again, until another entry is placed after it: then the public chain itself has the gap.
4. The taking back of a lacking entry is on the newest edition, since on which one that entry is isn't known here. The contract says so, and the owner reads the text before signing. The alternative was to refuse it wherever a case has several editions, which leaves no way out there.
5. Its kind isn't known to slice/public-docket, so it is the signer's word; slice/docket-signing refuses one that `placed` shows to be final (`entry_final`).
6. A lacking entry that only slice/docket's own acts name (no row here) is told as one that may be of anything. To know better, every reading would have to go through all the filings of the case.

**To be judged by whoever checks this: a limit I could not close within the three packages.** slice/docket reads that an entry was taken back from the entry itself, so a filing that stands listed by a lacking entry would never be owed again once that is taken back. Such a taking back is therefore refused `entry_unknown` where a row here names the filing or the owner may see it. Not caught: the owner may not see the filing, and `placed` has no row of it. The filing then goes on standing as listed. The contract says which ones are refused. The mend is in slice/docket: `takenBackBy` should count a taking back held here though the entry it names is lacking; the refusal could then go. No notice was raised, since `main` doesn't have this yet: raise one on slice/docket `FilingStands` if it is judged a fault.

**Not shown by a test:** the corrected use of an earlier comparison beyond the last one (an overstated number carried into a second copy); a disclosure in `placed` without its row in `answered` that is lacking; the refusal `entry_final` for a final lacking entry. By reading only.

**A possible question for Bob** (built as recommended; look for a newer answer first)
- *Context.* A copy put back lacks some public entries. One of them may have taken an earlier entry back, and then what that one listed is owed again. Civicsmith can't know. The owner now has a To-do that says so.
- *Options.* (1) The To-do stays until no entry before the missing ones stands, as built: nothing is passed over in silence, but an owner who has looked and found nothing taken back can't make it go. (2) Say it only on the page of what the docket owes, with no To-do: quieter, and easily missed. (3) A way to say "I looked": an act that item 874 turned down for a like case.
- *Chosen:* 1. Do you agree, Bob?
