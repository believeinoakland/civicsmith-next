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
## The blind reading (29 December): found and mended
- `isPublic` took a document for public by one arrival's address though another arrival's was cut back (it asked of the document, not the arrival): `Arrived.addressCut` of intake/capture, each arrival alone.
- An address with a key or a signature, or of a file-sharing service, counted as public. It doesn't now; the member may say otherwise.
- A page's part wasn't public though its page was. It is now, where its page is and its own address is open.
- A register's file fetched or read signed in counted as public by having an address. Not now.
- `home_detail_told` held a case back for an address that a public document prints, which nobody could mend. What the case gives of a public document is left out of that check; its own words aren't.
- A leg on a list could state the address of a place in it, a fingerprint made of its words: `private_list_told` asks for the address of the whole document.
- slice/docket-signing refused the answer `private_list` as malformed.
- The docket's answer "none" didn't say that it is no such list either: its words do.
- ui/case put `held` where a line takes `starts`: it didn't typecheck.
## B
`WhereToGet`: an address, or an office that gives it to anybody who asks. Two lines on the screen, one note. Unanswered: the look isn't saved, so nobody has looked and nothing goes; saved with the list question alone it counts as not public. Owners see before they prepare and sign, as a notice (`public_by_word`): the document, who said it, and where.
