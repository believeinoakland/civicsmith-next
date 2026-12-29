# Y (item 1204) as built, commits after 1c11f639e
Design: design.md. What differs from it: the new check is called `private_list_told`.
## Where it is decided
- `wasPublic` (slice/renditions, kinds.ts `isPublic`, `isRegisterPublic`): fetched, signedIn === false, address not cut; or cut from such an archive. An own browser, a stated address, an archive's copy made beside the capture: no. A register's kept file: kept as its publisher served it, or given with an address of publication.
- slice/case-evidence: `look` step 3 (`lists`, `public_at`). `lastLook`, `lookOf`, `saidBefore`, `coversNow` (said.ts) are the one reading; `coversOf` (look.ts) the one making. `coverMark` holds whether it was public, so a prepared case lapses when that changes.
- `Carried` and `Travels` have `private_list`. renditions keeps an archive here that holds one. The original's fingerprint is sealed by `isSealed`, as wherever a copy leaves something out.
- slice/case-checks: `namedOnly` (legs.ts) names the document whole, with no place and no word; `asCarried`, `standsCarried`, `isCovered`, `isKeptBack` give none of it elsewhere; `cannotCarry` keeps it out of what a rule is worked out from.
- slice/case-judging `private_list_told`: from the text alone, so the checker makes it too. No want was added: the fault tells the member.
- `coveredByForm`: nothing of a list, or of a document that wasn't public and that nobody looked through, is given in a review copy; calculations and the timeline are left out where they name one; words of members that may repeat it are cut by form as before.
- slice/docket `printedBar`: public, no bar; `private_list` a fourth answer and a bar.
## Flaws met on the way
- `publicElsewhere` counted an archive's copy, whose bytes nobody compared, as public. It stays for the notice it serves (what the page still shows) and is not what the rule goes by.
- In a review copy a search's reference was given of a document nobody had looked through: kept back now.
## Ran and passed
tables.test.ts and material.test.ts of slice/case-evidence (with a new case for the whole rule). Typechecks of app/plane, ui/published, tool/case-checker, case-evidence, case-checks, case-signing, success-records, docket passed after the last code change. No other suite was run.
