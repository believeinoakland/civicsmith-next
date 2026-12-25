`substrate/obligations` gains two reads that the approved designs ask of it, before the packages that use them are written (harvest map §6 items 208, 243, 528, 531 and 533; `ORDER.md`, "Not counted").

- **`startedBy(obligations, ctx, source, item, asOf)`**, internal, for `slice/action` (action-build.md, section 5, C8, third point). For one item of a trigger source it answers the occurrence that item started of each obligation the call may see, with the obligation and its version, and what could not be read.
- **`namesOfObligations`**, a look for members and the assistant. For up to 500 ids it answers what a short name is made of: modality, obligor, what is owed, the kind of source, and whether it was withdrawn. An id that names no obligation the call may see gets `null`, hidden and absent alike. This is this package's part of the row in `OWED.md`; the parts of `substrate/money` and `substrate/norms` are not here.

`startedBy` and `occurrenceAt` derive through one function, so they say the same of one occurrence. No table, migration, refusal code or word is added.

## How it was checked

The builder ran `pnpm check packages/substrate/obligations` whole, and it passed; each read has one new test case. `main` was then merged in without conflict. It had changed no code, so nothing was run again. The tests of `edge/words` were not run here: `ci` runs them.

## Contract changes, and who must act

- Added: `startedBy`, `StartedOccurrences`, `namesOfObligations`, `ObligationName`. Must act: none. `ui/find` can use the names when it wants them (`owed/obligations.md`).
- `TriggerAsk`, its comment alone: an item's reference is also given when `startedBy` reads it, and a source answers none where it holds no such item. Must act: none. `requestsSent` of `slice/action`, the one source, already promises to answer one item whatever its day. `canon merged --dry-run` says the merge raises no contract notice.

## Technical decisions (text for a harvest map §6 item)

**What one item of a trigger source started, and what an obligation's short name is made of.** 24 December 2026, decided by the session; Bob was asked nothing.
(1) A source that isn't registered is always told as unread, whatever obligations there are. A registered source is asked once for each obligation the call may see. Where there is none it isn't asked, since telling its refusal would show that a hidden obligation exists.
(2) What is unread is one list for the whole answer. Tradeoff: a caller can't tell which obligation went unread, only that the answer isn't complete.
(3) An obligation withdrawn after the item's date is still answered, as `occurrenceAt` does (a reading of the design's "left out"). So is one whose item has no date. Whoever wants a duty that still stands reads `obligationOf`.
(4) The obligations of a source are found by reading the trigger in each current version, with no column or index. Tradeoff: every call goes through all current versions; gained, no migration. An index can come later without a contract change.
(5) A short name is data, never a sentence: the obligor by its id, its name being `labelsOf`'s, and what is owed whole (up to 2,000 characters), since shortening it is the interface's.

## Left open

- The form of the short names of `substrate/money` was not compared with this one (`{ id, name | null }`), being another unit's.

## Known faults

None. No question was raised for Bob.

## Notices

- `nq7rqpe67` (`BindingBasis` of `substrate/norms`), the one notice below this package: not touched, since nothing here reads the basis of a rule. The job that moves `substrate/norms` mends it in wave 4.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhceeaP173JYcjbhbhiCz
