Unit dk-1: both faults are mended, in commit d5df059bf on claude/dk-1 (worktree /home/user/dk-1). Not pushed; no pull request.
`pnpm check` passed for slice/docket-signing (again after its last edit), edge/words and slice/case-document. Biome is clean. No notice stood on slice/docket-signing.
Nobody but me has read the change.

DONE
(a) `undisclosedOf`, `docketOwes` and an entry prepared (one function, `undisclosedPage`).
- As built, an edition's disclosure could be counted for another conflict in the same words in three ways: a two-sided one by words alone, even for a conflict found after the signing; by the count of settled ones; and where a claim and a leg's claim have the same words.
- New file packages/slice/docket-signing/src/meant.ts holds each disclosure against every conflict that it may be of, settled ones included.
- It uses what is surer than words: the edition's pins (question and version, passage address, norm portion), the claim a side is cited at (`CarriedSide.at`), and whether the conflict stood when the disclosure was acknowledged.
- A conflict counts as disclosed only where every one-to-one matching uses it. Any other that a disclosure may be of is told, with `mayBeDisclosed: true`.
- The like was looked for: entries answer by candidate id, late disclosures by key, placings by text with signature and signer, passages by document and address. None goes by the words of the sides.
(b) `EntryTold.persons` looks through every word of the team's own that goes public: says, reason, summary, holder, whom it is from, where it came from. For what a sender wrote, the member who files states `namesPrivatePerson`, which bars it, for responses, statements and reactions alike; that stays.
Tests: one new case each, in owed.cases.ts and preparing-filings.cases.ts; two older cases in owed.cases.ts now assert `mayBeDisclosed` too.
The page w10-docket-family.md is brought up to date and dk-1.md is written. The texts for A(3) and D(2) are in /tmp/claude-0/s/095118760139/scratchpad/p19/small-p20-11/dk-1/decisions.md.

CONTRACT CHANGES (slice/docket-signing is 79,838 bytes)
- `Owed` (contradiction) and `undisclosedOf`: new field `mayBeDisclosed`; comments. No user on this branch; slice/reevaluation reads or ignores it when it lands.
- `DocketOwesCode`: new `contradiction_unsure`, so that the item itself says it can't be told apart. Its words are in edge/words.
- `EntryTold.persons`: comment.
- slice/case-document `CarriedSide`: comment only. "By them alone" (the words) was no longer true; it now says that a claim is cited at the finding or leg whose claim it is. Must act: slice/case-checks, already named there on the w10 page, whose row now says this too.

DECISIONS
- Table `conflicts` has a new column `places` (digests of the documents and norms a side is in), for settled conflicts whose side the edition can't name: a sealed passage, an amount, a whole norm. Tradeoff: there any settled conflict in the same document counts as a possible match, so owners are told more often. No migration, as the table isn't on main.
- All of a finding's conflicts are read in the system's context when the edition discloses any. Tradeoff: a second read where the caller may not see a side, or there is more than one page.
- Of conflicts whose other side the owner may not see (shown as one), `mayBeDisclosed` is true only where it is so of all.
- Where a disclosure can be given no conflict of its own, nothing that it may be of counts as disclosed. Tradeoff: more is told.
- Whom an entry is from is looked through too. Tradeoff: an owner is told of a sender in no public role at each listing.

LIMITS, FOR WHOEVER CHECKS THIS
- Not tested: sealed passages, amounts, norms, a disclosure with no conflict of its own, and more than one page of conflicts.
- A conflict purged before `docket-late` read it, or purged before a copy was put back, isn't known here, so it is not counted as a possible match. A conflict could be hidden by that only if it stood when the disclosure was acknowledged and the case still didn't disclose it, which the check before signing refuses.

STILL TO DO: put decisions.md in place of A(3) and D(2) in the description of 850, and take its line on `EntryTold.persons` out of "Left open". That description isn't touched here.
Questions for Bob: none.
