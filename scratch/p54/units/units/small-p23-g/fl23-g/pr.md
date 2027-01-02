**Not to be merged yet: two known faults are open, named below (items 481 and 525).** It is a draft for that reason.

## What it does

Civicsmith can fill a passage of a document into a letter. When that document is expunged, the passage must also go from the team's own copy of a letter already sent (`xr88q9`, `ej45e4`, item 905). `removePassage` of `intake/withholding` does that: the document that holds the letter keeps its id, and its file gives way to a plain text of its words, with a note and the day where the passage stood. The act goes by the ground and the member of the other document's expunging, and asks the litigation hold of the letter. `asItCame` tells whether the bytes held are those that came, and the digest of those. The answer names what else may still hold the passage.

Below it:
- `kernel/record`: `replaceOriginal`, and `bundleHistory` tells which versions went and the day.
- `intake/capture`: `replaceFile`, `cameAs`, `capturesOf`.
- `intake/review`, `intake/gathering`: `forgetReviewed` and `forgetGathered` take the file's part alone, so that a set-aside, a declaration or a signed account stays with the document, and a capture request goes on naming it.
- `intake/captured-files`: the row of an upload finished or given up no longer keeps the last bytes of the file.
- `slice/sweeps`: its runs go on naming the document, and what the old file said goes.

Nothing on `main` calls `removePassage` until `slice/filings` does.

## Known faults

- **`kernel/provenance` (`nzqt6b68z`).** The register still names the letter as a home of the bytes that gave way, so the audit would call them absent, an error for each such letter. No program runs the audit yet. `removedElsewhere` and `removalHolders` name it too; withholding leaves it out of what it tells.
- **`kernel/passages` (`nyvvgkc2t`).** `whenExpunged` follows documents that are expunged, and not one whose file gave way. So what a package of another scope read out of the letter before the passage went stays with that package, the passage's own facts among it.

## How it was checked

`pnpm check` passed for `intake/withholding`, `intake/captured-files`, `intake/review`, `intake/gathering` and `slice/sweeps` with the last changes; for `intake/capture` and `kernel/record` before the last merge of `main`, which didn't touch them; and for `edge/words` and `app/plane` after it. A blind check was made before its findings were mended, and the mends since, those in review, gathering, captured files and sweeps included, have had no second one. Not run: a letter through the whole program, with file safety, reading, the index and content together.

## Contract changes, and who must act

The unit's page says it in full: `docs/engineering/slices/port/owed/fl23-g.md`.
- `slice/filings`: call `removePassage` from its consumer `filings-expunged`.
- `slice/action`: say on the entry of a sending, by `asItCame`, that a passage was removed (`n4fh9ga3g`).
- Nobody else: `forgetReviewed`, `forgetGathered` and `DocumentForgetter` take one argument more, and their users are brought into step here.

## Technical decisions, for harvest map §6

> **A passage of an expunged document goes from a letter that stays** (`fl23-g`; `xr88q9`, `ej45e4`, item 905). (1) The copy is a plain text for a file of any kind, so that no part of the old file can be left in it. *Tradeoff:* the look of a letter sent as a PDF or a Word file is lost. (2) The caller gives the letter's words whole each time, since no package beneath reads a file's text. *Tradeoff:* withholding can't check that they hold nothing of the passage. (3) *Reading* of `xr88q9`: the day in the note is the day the passage went from this letter, by UTC; under a hold that is later than the other document's own. (4) All that was read or made of the old file goes, quotations of other sentences and machine suggestions too; what members did with the document stays. *Tradeoff:* a quotation is made again from the copy. (5) Passages named in one call go together or not at all. (6) *Reading* of `3d7khy`: the letter's history and receipt tell that a version went and the day, and neither the ground nor the member. (7) The bytes that were sent, brought in again, are answered as that letter's and not kept, until Bob answers `qqwqxsgwr`. *Tradeoff:* they can't be filed beside it. (8) The note's own sentences stand in withholding, in English, as the text of a file that never changes (*reading* of `19f91f`).

## Left open

- For Bob: `qqwqxsgwr`, on `xr88q9`. Built meanwhile as recommended there; his answer governs.
- `slice/filings` and `slice/action`, as above.

## Notices

- Met: `nesz30c95`, `nd40xjwgh`, `npcgem4bx`, `nrpkym3q3`.
- Ask nothing of the code as it is, since none of these packages finds a telephone number: `n66ak3ejb`, `njc48gssz`, `n46eb42qz`.
- Landed past, not touched here: `n07h8sw8j` (sweeps gives the assistant words of a kept standard; it needs the index's handle at sweeps' start) and `nskt0cra0` (the program registers three expunging consumers of the dimensions). The rest of `canon notices --below` is on packages this doesn't change.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
