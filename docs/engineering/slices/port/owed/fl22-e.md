# The docket of a copy put back, and a response withdrawn once (`nf4ymd91k`)

In a team's copy put back, an entry that became public after the tables of `slice/docket-signing` were read into it is looked for among the filings of its case, by what it carries. One filing alone that fits it, and no other such entry, then says that it is listed, with nobody named as its signer. Where that can't be told, `docketOwes`, the To-do and `prepareEntry` name the entries that may list it. A disclosure on the docket is never matched so, since an owner may have written it in a member's words to answer something else: the member's filing is told as one that may be listed, and what was owed as one that may be disclosed: each conflict raised by then, on whichever edition of the case the disclosure is, and every late disclosure, since whoever tells of one may give it a later day than it first had. A conflict raised after it is owed as ever. The same is said where an entry may be public that the copy itself lacks: of each conflict there was as the copy was put back and of every late disclosure, until an owner has compared the case's numbers, and after where they found such an entry; and of a filing that waited by then, which names those entries. And wherever an owner or a member is told that a withdrawal couldn't be seen, they are told beside it that the same document was sent as a response to the same case and withdrawn once.

## Met

- `slice/docket`: "A response that its sender withdrew can be filed again from another arrival".
- `slice/docket-signing`: "After a copy of the team is put back, a response that was listed can stand as owed", and flaw `nf4ymd91k`.
- `slice/docket-signing`: flaw `nqc19yxcy`. Which document an entry brings is asked of `slice/public-docket` (`documentBroughtBy`), which keeps it with the entry, and the table `brought` is gone; so a deletion of the copy that a disclosure carries says which document of the record it was made from, whatever else a copy put back lacks.

## Owed by others

Nothing.

## Must act

- `slice/docket` `FilingShown`, `FilingAct`, `MayPublish`, `EntryDid`, `entryMoved`, `readFiling`, `filings`, `mayPublish` -> none: `withdrawnOnce` is added beside what was there, and who did an act may be `null`, which no package reads; `slice/docket-signing` is brought into step here.
- `slice/docket` * -> none: `FilingFits` and `filingsFitting` are new, for `slice/docket-signing` alone.
- `slice/docket-signing` `Owed`, `docketOwes`, `EntryTold`, `prepareEntry`, `DocketOwesCode`, `DOCKET_SIGNING_ITEMS`, `undisclosedOf` -> none: fields and two codes are added; `edge/words` has their words here. `mayBeDisclosed` means what it did, and is `true` of more in a copy put back: of what was there when an entry of the case was published of which the copy doesn't tell what it answered, or, where the copy may lack an entry, when it was put back; and of every `late` then. `mayBeListedAs` may name an entry that isn't held here.
- `slice/docket-signing` `LateDisclosure`, `LateDisclosures`, `registerLateDisclosures` -> none: a comment alone says that `since` may move under one key. `slice/case-checks`, which will give them, has no code yet and promises no more of it.
- `slice/public-docket` * -> none: `documentBroughtBy` is new; `slice/docket` and `slice/docket-signing` use it here.
- `slice/docket-signing` * -> none: comments alone.
