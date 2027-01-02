# P2, unit L2: second account (claude/br-p2-l2, ec5b3436ad to c4448a6285, 2 January 2027)
**No test was run, and the new cases neither.** Type checks of found/lawyer-file and edge/words, biome and Node's reader of `src` pass (the last wording of two sentences came after the type check; they are texts). Nothing was opened in a browser.
**Read by nobody but me: e78b1f8b6b, c4448a6285.**

## 1. The versions: e78b1f8b6b
All three at 2.4.0, 27 August 2026; noble.md has why, the sources, and what an audit covers: X25519 as audited, AES-GCM and SHA-256 nearly line for line, the outer loops of PBKDF2 and HKDF newer than any audit, **and no audit of 2.4.0 itself.** No flaw is known in them by npm's list; GitHub's and osv.dev's couldn't be reached. Only these packages changed in the lockfile; it is kept. `opening.ts` needed no change.

## 2. What L1 asked: c4448a6285
| | Judged | Built |
|---|---|---|
| `reason` null | right, and `dispute` as well: one sentence for both, since L1 can't tell the causes apart | `hold.unsaid`; for a member's own file a missing dispute is still passed over |
| `from` | right | the copies' first day; a sentence where it is later than the hold's |
| `making` | right, but it belongs to every file and not to `of: "hold"` alone: a member's own file can have parts too | in `LawyersAbout` for both; shown where there is more than one part |
| a damaged file told alone | **right, and it weakens nothing.** The digests are looked at only after every page opened in its own place and writing, and the last page's counts fitted. Whoever lacks the lock can't get a changed byte so far; whoever has the lock could always write digests that fit, so the old refusal never stopped them. What is lost: a defect of our own writer that cut files wrongly would now show as "damaged" and not as "not whole" | `damaged` in `Opened`; it can still be saved, with a warning beside it. A digest given twice is still `not_whole` |
| files named alone | fits | a heading and a sentence in place of the bare `files`; the contract says that `table` is `files` and the row empty. No table of ours has that name: theirs are `<owner>/<table>` |

Once saved, a damaged file has its ordinary name, and nothing in it says that it is damaged. Only the page does.

## 3. The fingerprint
- **Contract:** a rule of its own; `fingerprintGroups` (sixteen groups of four; throws at anything but 64 lower-case hexadecimal characters). The package doesn't take the digest itself: it has no hash in the program's half, and `app/plane` does.
- **The page,** between what it can't protect against and the passphrase: to be handed the file is safest; else the fingerprint, read by a member called at a number the lawyer had before; the commands for Windows and Mac; don't type the passphrase if one character differs. And **that these steps may be changed too, so that the member's word goes before the page's.** It shows no fingerprint of itself and says that one shown proves nothing.
- **What that can't do:** a changed page would leave the whole section out, and a lawyer who wasn't told on the telephone wouldn't miss it. So the check really rests on the member's side: fingerprint.md has them give the passphrase only after the characters fit.
- The section's sentences are protected words (`edge/words` `list.ts`).

## 4. test/opens.test.ts, traced by hand
| Call | What it refuses | Why this passes, or what comes |
|---|---|---|
| `written` in the two cases before | as in read-l2-2.md | `ABOUT` has `making`, `from` 15 December after `placed` 1 December, `reason: null`; each is of its type in `aboutOf`, so that `about` comes back equal |
| `written(NAMED, mixed())`, new | a digest twice; no `left` last | two digests; `left` last |
| reading it | other bytes than the digest's no longer | three pages (what it is, one between, the end); runs: copy, 4 bytes, copy, 3 bytes; two lines, `copies` 2 |
| `damaged` | | the digest of 04 05 06, whose bytes came as 04 05 07 08; the other file whole |
| its texts | | one each of `altered.pdf`, `file.damaged`, `files_alone`, `good.pdf`, in that order; `hold.unsaid` once, since the dispute is told; `hold.copies_later ` with its blank, as the words are cut at the placeholder; the mark, as `parts` is 2 |
| page 2 with byte 100 changed | | past version and half (33 bytes), so in what is locked: the proof fails, `not_whole` |
| `fingerprintGroups` | what isn't 64 of `0-9a-f` | the digest of `abc` from FIPS 180; `BA78` throws |
| `asking(WORDS, null)` | nothing | `check.fingerprint` stands before the label `passphrase` |
- In the older cases: still 4 pages, 6 `<script`, the hostile text 3 times; `damaged` is empty there.
- **edge/words:** `say.test.ts` has the placeholders of `part.making` and `hold.copies_later`. The new sentences were held by eye against the avoided words; one ("for instance") was met and changed.
