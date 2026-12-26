What a complete copy of a team's record does with words that may name who gave something: they leave locked, with the source part, and come back when a member who may read them opens their part. This is Bob's answer to `qs50tj6m6` (item 753: "As recommended.", option 1).

**Paper alone.** The page is `docs/engineering/slices/port/owed/tc-names-contracts.md`, and one row of `OWED.md` follows it. No contract, code or key list changes.

- **What is locked:** `givers` of `kernel/provenance`, `note` of `intake/capture`, `account_words` of `intake/review` and `genuine_words` of `intake/sources` go from `never` to `leaves_locked`.
- **What a document says meanwhile:** that such words exist and aren't here (`GiverNotCarried`, `InHandNotCarried`, and the new `NoteNotHere`).
- **The page has** every item of nine contracts that changes, before and after, and what each unit builds.

## Who builds it

Both have something to build, one after the other, before `claude/tc-program`:

1. `claude/tc-names-beneath`: `kernel/store`, `kernel/provenance`, `intake/source-parts`, `app/plane`. It closes the notices `n317q9hgw` and `nzc2vycb5`.
2. `claude/tc-names-intake`: `intake/capture`, `intake/review`, `intake/sources`, `intake/withholding`, `app/plane`, `ui/document`, `edge/words`.

`claude/tc-program` then changes the words of `slice/export`, `slice/restore` and `edge/words`.

## How it was checked

- An independent reading against the contracts and the code found seven faults; all are mended on the page.
- A script matched each of the 43 passages quoted as "before" with the contracts, after main was merged in: each stands exactly once.
- The new items were not type-checked, and the sizes given are estimates. No test was run, since no code changes.

## Contract changes, and who must act

None: `canon merged --dry-run` raises no contract notice. Once built, the changed type of a note asks `ui/document` to act in the same merge.

## Technical decisions, for harvest map §6

> **Words that may name who gave something, in a complete copy: how they are locked** (technical, 25 December 2026, on item 753; the readings are the session's, not Bob's). No new class: four tables take `leaves_locked`, and `kernel/provenance`, `intake/capture` and `intake/review` each become an owner of locked rows, as `intake/sources` is. A row is whole or absent, and names what it belongs to by something never given twice. One whose receipt, arrival, account or statement isn't here is passed over and counts as read, so what was expunged doesn't come back. An address cut here stays cut: a giver's row says only whether the name is that address. The receipt of a file cut from an archive keeps the number of the receipt whose giver it repeats (`giver_receipt`), so its giver comes back though the archive is gone. That a stranger sent a note travels open (`noted`), in a reduced copy too, and never what it says. A purge of one bundle makes the parts anew, as an expunging does. Opening a limited document names a giver, custody or note that isn't here. *Main tradeoff:* nearly every member is asked for a passphrase when a complete copy is taken, since nearly every member reads such words. Whose words a member's own account relays stays open (`q8mcrynqk`). Page: `owed/tc-names-contracts.md`.

What else it costs:

- Parts may grow from 4 to 16 MiB for a large archive with long notes (estimated).
- After a reduced copy, opening a limited document names a giver or a note though they never come.
- Any purge of a bundle in the corpus costs one more making of the parts, whether or not it took such words.
- Counting expungings reads all of a scope's tombstones, but only as parts are made and settled.

## Question for Bob

- `q8mcrynqk`: a member writes down what somebody told them, and names that person. Does the name leave open or locked? Decided meanwhile: open, as today.

## Left open

- The code, by the units above. Until then these words stay behind in both kinds of copy, and no complete copy can be taken.
- One sentence on `m99y27`, for the architecture role to fold; its text is on the page.

## Known faults

None known in what the page promises.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emo7ZpmN9Vde1ZVC14
