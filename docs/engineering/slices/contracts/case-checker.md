# Contract of `tool/case-checker`

Written 22 December 2026 (harvest map §6 items 200-202, 309, 311, 313; survey E §2.11, §3, §4.3, §5). Contract only: type-checked, no implementation, no test. "Old" is the read-only repository's `case-checker`.

## What a member or a stranger meets that the canon does not state

In plain words, for `SUMMARY.md`. None stops an act; each decides what a check says.

1. **One fault of the case as a whole counts against every finding:** a bad signature on the case, a sentence that fails its check, a listed file nothing explains, a complete edition that is not the one the signed case gives. A fault of one finding counts only against it and those that rest on it. The canon asks that "the case passes the same publication checks" for each finding, which read strictly would fail every finding for one's fault and make a result per finding pointless.
2. **A finding resting on one that did not recreate does not recreate either.** The same for "in part".
3. **A signature by a key the team's public page does not list makes the case "Did not recreate",** where the reader gave those keys. If they gave none, the check says the keys were not compared. A revoked key is said and fails nothing, since the file cannot show when it was used. *This needs the page to keep listing past keys (below); if it lists only today's, every case fails once its signer stops being an owner.*
4. **A damaged download does not count against a case** once a good copy of the file is given. Extra files in an archive are named and ignored.
5. **"Recreated" can still leave something unchecked, and it is said each time:** words quoted from a photo, a cleaned document or a document not included; a workbook; a calculation over material that may not travel; the timestamp authority's own signature (`openssl` checks it); a public archive's copy; another edition the case rests on; the checks that need the team's record.
6. **A document not included, once fetched and supplied, completes its finding** (`q6r1jt`), though its quoted words are still unchecked unless its extracted text is supplied too: a stranger's program holds no PDF reader.
7. **What this computer could not check counts as missing, never as wrong:** a file too large to hold, a picture that does not decode, no signature support. A case in a newer format or method than the checker holds is refused as "needs a newer checker", with no result about it.
8. **A lens that names a statement, finding or leg the case does not have is refused whole.** The old one skipped it and listed it, which reads as "made no difference".
9. **A lens cannot re-weigh** a leg that rests on another edition's strength, or a bias statement applied to a claim's wording. Both are listed.
10. **The check cannot say a case still stands.** It points to the docket.

## Choices, with tradeoffs

1. **Opening is apart from checking.** `openCaseFile` is the one reader; import takes from it the files it keeps. *Cost:* supplied files are read whole at each opening.
2. **A check can pause between files and resume** (`CheckProgress`), because an edition may hold about 5,000 files and an invocation of a Worker is bounded. The caller owns the clock. *Cost:* one very large file is never split.
3. **Archives are read through `found/formats-container`,** by ranges, never held whole, with ambiguous archives refused. The old checker had its own reader and held every part.
4. **The case's own faults are listed once,** not copied into each finding as before. *Cost:* a reader of one finding must read the case's list too; the doc comment gives the rule.
5. **Unreadable is a refusal, not a result.** The old one answered "did not recreate" for findings it could only guess from file names.
6. **`reweigh` takes the case document alone,** is synchronous, and gives no bar but the case's; import puts `under` to `againstBar` with its own.
7. **"Which statements made the difference"** is tested by changing each alone and by leaving each alone unchanged, so two statements that each hold a grade down are both named. *Cost:* two gradings per application.
8. **The program is given its words** (`CheckerWords`), so `19f91f` needs no second exception and the program carries only these. The old one was 6.7 MB because it carried the whole word table. *Cost:* its entry and its build belong to an edge.
9. **Exit status 1** where any finding is not wholly recreated, 2 where nothing could be checked. The old one gave 0 for both of the first two.
10. **The specification text is here** (`caseFileSpecification`), as `basis-case-document.md` asked, versioned with the format.

## What the old surface became

| Old | Now |
|---|---|
| `checkCaseFile`, `readCaseFile`, `reweigh`, `runProgram`, `caseFileSpec` | the same five, split and typed as above |
| `checkAccount` | `slice/case-document`'s `checkSentences` |
| `checkStandardsUse` | not carried: see question 2 |
| Older formats `/1` to `/4`, "CivicOS" renders, `grading_facts` and `passages` files, PROV-O | not carried: no case is published in them |
| `program.mjs`, 6.7 MB, committed | built by the edge, never committed |
| The two public reads it registered | `slice/public-read` serves the program and the specification |

## What other packages must change

**`slice/case-document`** (being written in another worktree). The first two block this package's build.

- **How a calculation's input is written in the case file, and what its results are.** `CaseCalculation.results` is any JSON, and nothing says how a carried input's bytes become the table or figure the engine takes. It needs a writer and a reader of an input (its fields and rows, or a figure), a writer of results from an evaluation, and an input digest that is of those bytes: `substrate/analysis` fingerprints a figure, money facts and another calculation otherwise. The threshold is an input too.
- **What an evaluation also reads:** the jurisdiction and office for business days, the identifier space of a join, and which inputs are people (`EvaluateOptions`). Without them a stranger cannot recompute such a recipe.
- **A refusal for a method version not held.** `readCaseDocument` would call a case under a later grading, checks or calculation version `case_malformed`, a negative finding. The same for the manifest is `case_format_unknown` already.
- **Which statement each signature is over,** in the doc comments: `caseRatifyStatement`, `ratifyStatement` with the question's id, `captureAccountStatement`; and that `Manifest.keys` includes attesting members' keys.
- **What a part is:** a ZIP archive with the manifest at `MANIFEST_PATH`. This contract says it meanwhile.
- **Earlier versions of the publication checks stay runnable,** as grading versions do, once there is a second.
- **A workbook's bindings** (each rectangle, its source, whether it agreed), which `r1qrnb` has the checker recompute. The document says nothing of them, so a workbook is answered "not recomputed" whole.
- **The timestamp token's file:** say whether it is the authority's whole response or the token alone.

**`found/signatures`**: read a timestamp token by itself and give its digest and time. `parseTimestampResponse` takes a whole response, finds the digest anywhere in its bytes and gives no time, so `timestamp_differs` with `other_time` cannot be answered. *Blocks that one code.*

**`slice/public-read`**: list owners' signing keys that were ever used to sign, past and revoked ones marked; serve them one a line in the form `--keys` reads; serve the program by digest and the specification.

**`slice/publication`**: pack parts as above, and split them so that none passes the archive reader's 10,000 members.

**`slice/import`**: opens and checks through this package, keeps `CheckProgress` between runs, stores `CaseCheck` as it is, and gives its own lens as `Lens`.

**`edge/words`**: words for every `CheckerWordKey`. **`dist/bundler`**: the program's entry (its files, its output, its exit status) and its build as one file, tested to import nothing but Node's own file reading.

**To be added at the build:** dependencies on `found/images` (a photo's pixels), and on `found/id-spaces` and `found/jurisdictions` if the evaluation facts above are added.

## Provisional

A withheld source at grade D (`qbvmsv`) is `slice/basis`' rule; this contract only recomputes it. The other two open rulings do not touch it.

## Questions

1. **Does a fault of one finding count against the others?** (`k90vzg`, technical.) *Recommend:* no, as item 1 above; the contract does so.
2. **How does a relied-on finding rest on a standard whose text may not be published?** `5cajqx` keeps a paywalled standard's text inside the team and `z2ae71` lets a case quote only the passages relied on; `rjqgja` has every document a relied-on finding rests on travel whole. As the case document stands, such a case either publishes the text or is refused. *Recommend:* the specific rule governs: the standard travels as its fingerprint, citation and quoted passages, labeled so, with a form of its own in `Travels`, and the checker answers its passages as unconfirmed. Technical, as both rules are settled; a line to Bob, since it narrows "travels whole". It is `slice/case-document`'s to change.
3. **Does a case call a benchmark a violation?** The old checker refused it (`fn3v54`, `v1158f` hold it for determinations and calculations); the publication checks have nothing. *Recommend:* a check in `slice/case-document`, before the first version is published.
4. **`xp0ddz`, whether the checker replaces the skill file** (open): nothing here depends on it. *Recommend:* leave open.
5. **`q2dre3`, what the checker becomes once the spreadsheet engine passes its measure** (open): workbooks stay "not recomputed". *Recommend:* leave open.
