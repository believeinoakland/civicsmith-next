## `intake/withholding`: the digest after a taking back, more of the same document, and what a machine read

Mends `n5tc2hjyh` and `nast1mwzd` inside 935. Nothing on `main` or in this pull request calls the new items; `slice/filings` does. `app/plane` still doesn't call `registerSentLetters`, and while nobody does `removePassage` refuses every document (its case stays).

- **Nothing was sent after all.** `forgetAsItCame` takes the plain digest of the file that came, its size, its list of parts and its attestations away, from `intake/capture`, `kernel/provenance`, `intake/attestations` and the head and receipt of the copy. A mark under a secret of the team's copy stands in its place, by which the same bytes brought in again are this letter's and not kept, in a copy put back too. How it came is told as before.
- **More of a document that a passage went of** goes where it is named `again`, and has a note with its own day; the first keeps its day.
- **Words that a machine read** are given as `{ machineRead }`, stand in the copy between two notes, and `intake/text` tells them as machine-read, in the index too.

### Technical decisions, for harvest map §6

> **What stays of a letter's file once nothing was sent, and what goes of it a second time** (`qx9bnd`, `xr88q9`, `0xnnfv`; items 905, 925, 930, 936). (1) A taking back is told by an act of its own, not by the reader of the letters sent, which goes on saying that the document holds one. *Tradeoff:* until `slice/filings` calls it the digest stays. (2) The digest is replaced by a mark, not dropped, since a sending may be recorded anew, and the file that somebody shows must be known then. *Tradeoff:* no plain digest comes back; whether a file is the one that came is told by bringing it in. (3) The copy is made anew, as its head states the digest. *Tradeoff:* what was read in it is read again, and what cites it is flagged. (4) A hold stops it only where every passage went as confidential. (5) The secret is `intake/capture`'s own and goes along in a team's copy for administrators alone (item 936). (6) While another document holds that very file, its digest is noted for that one and goes within a day of it; a file cut from the letter, or a redacted copy of it, says in its own receipt what it came of until it goes itself. *Tradeoff:* the digest of an archive stays as long as a file cut from it is held. (7) `again` is said by the caller and not guessed from differing words, since a hold may stop one document's act and not another's. *Tradeoff:* without it words left out of what is given vanish under no note. (8) The notes of what a machine read stand in the copy's own text, so that they are seen in the file too; none is taken from the words given.

### Contract changes, and who must act

- `intake/withholding` `PassageGoing.words` -> `slice/filings`: a part may be `{ of, again: true }` or `{ machineRead }`; the parts of before mean what they did.
- `intake/withholding` `forgetAsItCame`, `NothingWent` -> `slice/filings`: new.
- `intake/withholding` `MACHINE_BEGINS`, `MACHINE_ENDS` -> `slice/filings`: new.
- `intake/withholding` `PassageRemoved` -> `slice/filings`: `came` may be `null`, after `forgetAsItCame` alone.
- `intake/withholding` `asItCame` -> `slice/filings`, `app/plane`: `came` and `bytes` may be `null`, after `forgetAsItCame` alone; a new field, `head`.
- `intake/text` `ReadingHeld`, `UnitShown`, `PassageText` -> none: `machineRead` is true for such words.
- `intake/capture` `coverCame`, `cameAs`, `capturesOf` -> none: for `intake/withholding` alone.
- `kernel/provenance` `coverFile`, `intake/attestations` `forgetAttested` -> none: new.

### How it was checked

`pnpm check` passed (189 tasks, 0 failed) for `kernel/provenance`, `intake/attestations`, `capture`, `withholding`, `text`, and for `slice/sweeps`, `slice/watches` and `app/plane`, which use what changed. New cases: three in `intake/withholding` (no row of any package holds the digest after a taking back, nor after the bytes come again, nor in a copy put back; another holder; more of one document, with what a machine read), one in `intake/text` (machine-read words across batches, in the text and in the index). Not run: `slice/filings`, which isn't on this branch; `slice/content` and `slice/find`, which read `machineRead` as they did.

To close once merged: `n5tc2hjyh`, `nast1mwzd`.
