Mends three flaws found on `main` (notices `np7wpnqy5`, `nw709wcjr`, `nrwqxkb0h`).

**What it does**
- `found/jurisdictions` `contactFinder`: "555-0100-12" and "555-0100-123" are found whole as telephone numbers. Digits of a parcel's shape (3-4-2, 3-4-3 or 3-4-3-2 by one sign) are let go only where the first is 0 or 1, or where the text calls them a parcel's: a word such as "APN" or "parcel no." right before them, or before the first of their list, on that line. Those words are a new kind of a language's words, `parcel_words`. This settles what harvest map §6 items 833 and 840 left unsettled.
- The like of it, looked for in the same finder: "100-555-0100" is found whole, and the seven digits of "Suite 100 555 0100"; a house number is found after `;`, a hard blank or any dash that follows a digit. A profile's word with an escape, or with a group named as another word's is, no longer makes the finder throw.
- `found/jurisdictions` `validate`: a language's word that refers back to a group (`\1`, `\k<name>`) is refused as `pattern_invalid`, phrases apart. Composed into a reader's pattern it would name another group, and what it names, a street among it, would be missed without a sign.
- `found/jurisdictions` `combine`: where the profiles disagree on a kind's `initial` template, `template` is withheld too (`0qst79`); it kept the first profile's.
- Two contracts say the forms that others read: `needsLawyerReview` what a kind of action and a template of a view hold, and `SeededOffice` of `substrate/organisations` that `rule.entry` is `counterparties/<role>/<body>`.

**How it was checked.** `pnpm check packages/found/jurisdictions` passed on the last commit that changes code, and that of `substrate/organisations` on the first, since when that package is unchanged. The branch stands on today's `main`, so there was nothing to merge. A blind check read the first commit; its five findings are mended in the second. The second commit and the third (the refusal of words that refer back) were not read blind. No assertion was taken out or weakened. No user's tests were run here: a search found no such run of digits in them, and `ci` runs them.

**Contract changes, and who must act**
- `found/jurisdictions` `contactFinder` -> none: more is found, by the one rule that `contactCutter` and every user go by already.
- `found/jurisdictions` `languageWordKinds`, `LanguageWordKind`, `LanguageWords` -> none: one kind more, which `contactFinder` alone reads.
- `found/jurisdictions` `LanguageWord`, `ProfileFaultCode` -> none: no shipped profile has a word that refers back, and the code is as it was.
- `found/jurisdictions` `needsLawyerReview`, `substrate/organisations` `SeededOffice` -> none: comments alone.

`canon merged --dry-run` raises no notice.

**Decisions, as the text of a §6 item**

> **Digits that may be a telephone number are found unless the text calls them a parcel's** (26 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words).
>
> For `vkn739` and item 756. It ends what items 833 and 840 left unsettled.
>
> (1) *Reading* of `vkn739`: in doubt it is a number. *Tradeoff:* a parcel's number beginning 2 to 9 that nothing names is marked, one under a column's heading too, unless a member's word keeps the column; so is an identifier written 3-3-4. (2) A first digit 0 or 1 lets a parcel's shape go unnamed, since no North American number begins so. *Tradeoff:* another country's number written so, with no country code, isn't found, as before. (3) The parcel's word stands right before the digits or their list, on one line, and a range is no list. *Tradeoff:* a list that wraps has its later numbers marked, and a range its second end. (4) What the text names a parcel's is set aside before numbers and streets are looked for. (5) Any dash before a house number counts as a hyphen did. *Tradeoff:* a date with dashes before a street's name is marked. (6) A language's word that refers back to a group is refused, not rewritten. *Tradeoff:* its writer spells its forms out. (7) What a template holds is said in a comment, not a type. *Tradeoff:* a reader writes its own type.

Nothing to fold.

**Left open.** Nothing. What the unit leaves is in `docs/engineering/slices/port/owed/fl22-g1.md`.

**Known faults.** None.

**Notices.** Closes `np7wpnqy5`, `nw709wcjr` (`found/jurisdictions`) and `nrwqxkb0h` (`substrate/organisations`), each met whole.

Landed past (item 533): each is on what a package keeps of an expunged document, which needs an expunging of its own and which nothing here touches.
- `nr991nqsq` (`substrate/organisations`, `Line`): this branch changes one comment of that package, at another item;
- `nnkv475yw` (`substrate/entities`) and `nbpt7z43f` (`substrate/money`): packages that this branch doesn't change.

Questions for Bob: none.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
