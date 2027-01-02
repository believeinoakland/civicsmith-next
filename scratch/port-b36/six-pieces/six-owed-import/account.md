# Account: six-owed-import (branch claude/six-owed-import, commit 9c8280828, not pushed)

Done: `slice/import` has the two items that `slice/filings` needs. `pnpm check packages/slice/import` passes (112 tasks, 0 failed), biome is clean, the key list is what the canon says, and there are no open notices on `slice/import`. `canon merged --dry-run`: no contract notice.

Contract (/home/user/six-owed-import/packages/slice/import/contract.ts, 61,936 bytes; was 58,382)
- New: `registerPublisherWordsCopied(importing, name, empty) => Outcome<true, ImportSlotFilled>`, with its type `PublisherWordsCopied`; `workNamed`. Users: `slice/filings`, no code yet.
- Comments alone: `ImportSlotFilled` (now also a package's own slot of copies), `expungeImported` (copies go first; one that a hold keeps stops the whole). Users: `edge/words`, `slice/import-arrivals`, `slice/import-lens`; nothing to do. No new code of refusal, so the tests of `edge/words` were not run.

Code
- src/expunge.ts: for an edition whole or `publisher_says`, `expungeRun` judges the act, asks whether a hold keeps it (confidential ground), has each package empty its copies, removes as before in one transaction, arms, and asks each once more. An act on an edition gone already asks again, then answers `edition_expunged`; for a publisher's words gone already, asks again, then `nothing_there`. The two throws for an empty slot (`registerWrittenOn`, `registerArrivals`) now come before any copy is emptied.
- src/acceptances.ts: `namesOf` is the one function that `workNamed` and `acceptedWork` read by.
- src/state.ts (`copied`, by package name), src/handle.ts (registers).
- Task (c): no act in `slice/import-keeping` or `slice/import-arrivals` is a member's removing of an edition or of `says`; both are `expungeImported`'s, so there is one slot, here.

Tests: one for each item. test/workers/expunging.cases.ts "copies of a publisher's words go first, ..."; test/workers/accepting.cases.ts "whose a finding is, and when it was last accepted, ...".

Technical decisions, with tradeoffs (also on the unit's page)
1. A slot filled twice under one name is `import_slot_filled`, no new code.
2. The hold on what is held here is asked before any copy is emptied, so no file goes for an act then refused. Tradeoff: asked twice for the confidential ground; and a repeated act under a hold placed since waits for its release though what it names is gone.
3. A refusal of the last asking comes once the edition is gone; the documents still filed, which nothing could tell again, are appended to its items after those it names. Tradeoff: one list holds two things, parted by the kind of their ids.
4. An edition brought in again has a new id, so each package is asked by the id of every edition of that number, those gone too. Tradeoff: extra askings for what is mostly gone.
5. Of an edition gone already, a malformed ground or reason is refused before `edition_expunged` is answered.
6. `workNamed` answers `null` for a finding held but never accepted too, since `acceptedAt` has no value then; the contract says so.

For whoever writes `slice/filings`: judge by `workNamed` in the transaction that makes an approved file; its registered function is given `edition: null` for what a publisher says of itself, and may be asked several times for the same thing.

Notices taken: none were open. Must act: none (page: /home/user/six-owed-import/docs/engineering/slices/port/owed/six-owed-import.md).
claude/w10-docket-family has no committed change in packages/slice/import as of today, so no conflict is expected there.
Questions for Bob: none.
Left: the blind check, the push and the pull request.
