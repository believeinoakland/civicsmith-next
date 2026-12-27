What an outcome that Civicsmith states was worked out from goes into a case as evidence, whether or not a finding cites it (`vby91z`, harvest map §6 item 1017). This is unit 6b-1, in `slice/case-evidence`; nothing changes for a member until unit 6b-2 registers the reader.

**What it does**
- `registerRuleEvidence` takes one reader, which says which documents a case's determinations bring in. `reachOf` counts them as reached by `determination`, so they are looked through, credited and left out like any other.
- `ReachAsked.rules` lets whoever composes a case give only what the stated outcomes name, or leave out what is held back. A document held back is then in no part of the answer, and no day is kept for it.
- `cannotCarry` says why no outcome could be stated by a document: out of use, no copy that may leave, a withheld source that nothing shows genuine, or gone or out of sight. What a member can still do, or what passes, is no reason.
- `askForCredits` asks nobody about a document that only a determination brings while `cannotCarry` says why not. Otherwise a member outside the project would be told that a case may carry their word where none will.

**Where it departs from the contract page (`case-held-answers.md` §4), and why**
- The reader is asked twice, with the call's sight and with the record's. By the call's alone, a member who can't see a document from an unnamed source would have timestamps asked for on the day it came in, which could tell the hour (`tk2hrm`).
- An unconfirmed withheld source is said even where something else is only wanted or passing. Otherwise its giver would be asked for a credit of a document that can't go.
- An archive holding a file nobody looked through, and a file whose bytes weren't given just now, are waited for and not held back.
- What shows a breach or a cure that an outcome names comes in too, as item 1017 has it; the page said that it brings none.
- Determinations are asked only of findings that still have a version.

**Tests:** `test/rule-evidence.test.ts` and its workers' cases.

**Notices closed:** none. It needs neither pull request 1014 nor its files.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018Bhced4gYCXcEAFj7r1ePD
