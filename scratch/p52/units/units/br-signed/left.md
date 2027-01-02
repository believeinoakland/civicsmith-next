# br-signed: for whoever lands it
Branch claude/br-signed, on the join of item 1392 (7016dce087), origin/main taken in (docs only). Read once, whole (read-1.md); head 5b730d0d6b. Only that last commit, the reader's mends, has been read by nobody else: read it as you land (some 15 lines of code in slice/docket-documents).

**Packages changed, and contracts (bytes):** slice/case-facts (99,999: no room left), slice/case-document, slice/case-judging (a comment), slice/case-words, slice/public-docket (73,466), slice/docket-documents, slice/public-read (a comment), tool/case-checker (the specification's text, no contract). Code alone: slice/case-checks, slice/docket, slice/docket-signing, ui/published, edge/words. New dependency: slice/docket-documents on found/formats (package.json, tsconfig.json, pnpm-lock.yaml by hand, `--frozen-lockfile` passes).

**Who must act**
- slice/public-docket `EntryCapture.kind`, `filedAs`, `FileKind`, `FILED_AS_CONTESTING`: whoever composes an entry (slice/docket-signing, done), compares one (slice/docket `filingsFitting`, done) or draws one (ui/published, done). ui/case `imported-docket.ts` draws another team's entries and wasn't opened: to be looked at whether it should say both too.
- slice/docket-documents `DocumentBar`: `kind_not_read`, said by `mayGo` alone; its words stand in edge/words.
- slice/case-facts `FigureTold`: `amountEntered`, `periodEntered`. slice/case-checks fills them from `factOf` of substrate/money. substrate/analysis isn't touched.

**The join with claude/br-case-links (b429c7dc6c), tried on the files alone:** one conflict, in ui/published src/docket.ts, `bodyOf`, the case `response`/`statement`. Keep both:
```
        body.filedAs === undefined ? null : paragraph(called(body.filedAs)),
        capturedAs(body.captured, isDeleted, isOut),
```
`kindSaid(kind)` in `capturedAs` stays without `isOut`: it is no link, and the owner signs the kind. I added no other link. entry-screens.ts and the lockfile join by themselves. After the join ui/published's `entry-to-come.test.ts` draws an entry that may now say a kind: read it then.

**Since the reading:** `kind_not_read` is said alone, and also where no file could be found as it was weighed; the page's sentence is "This entry doesn't say what kind of file it carries." New: slice/docket-documents test/kind-unread.test.ts, passed by `once`, as kind.test.ts did again on the changed code.

**Suites due:** the changed packages above, and edge/words `bound.test.ts` (a new type with codes). What rests on the changed contracts, by the gate.

**Not done here**
- A new notice, n7a00qeka, on found/recognisers `matchersOf` (weight 3, older than this branch): "Resolution 14 of December 2026" is read as a day. By the rule on known flaws, to be mended before a first case.
- The refusal of an outcome's words doesn't say which word it is of: no notice has it; to go with n8kzxc041 (ui/case).
- A money fact whose source is another money fact has no mark that its amount was entered (weight 4, substrate/money).
- `package-keys` says that the list of packages/slice/filings isn't what the canon says now; that package isn't of this unit.
- `n8myk6ymt` (substrate/analysis `InputRef`) changes the signed text and is left: **before a first case.** A figure typed into a workbook's input is told as written in its passage, though nobody held it against that. It needs a reader in app/plane and a package at its bound, which is on Port B's side.
- The requirements `nh6ewp` and `7tkt9r` would give a case new parts; Arch says when. Why, and the rest of the list: design.md §3.
- A reaction that was filed as contesting says nothing of it in public (41fn5w lists what one shows). For Arch to change if meant otherwise.

**To say on `nyjexs2q5` as it is closed:** its cause isn't the cause. Both lines were counted; the walked words were refused for the name "Harbour Office", which stands nowhere in the case, and rightly. What was broken beside it is the day in a form that no sentence's date is read from, and that is mended.

**`n3njz16vz` (ui/published) stays open for one thing:** its 3-6 also asks that the page say the file's size. The kind and the name are done. The size isn't in what slice/public-read answers of an entry.
