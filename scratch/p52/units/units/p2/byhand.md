# P2: the lawyer's page opened by hand, 2 January 2027
**It works.** Built from claude/br-p2-j 18c65f38ef, then again with the mends, 7f8852bbe5. Chromium 159 (headless, Linux), from the disk, offline. No test suite was run; nothing was added to the repository's tests. Scripts, outputs and two pictures at scale 2 (asks.png, open.png) are in byhand/.

**READ BY NOBODY BUT THEIR WRITER: f24aa15dfb** (claude/br-p2-l2) **and its merge into claude/br-p2-j, 7f8852bbe5.** Both pushed; type checks of found/lawyer-file and edge/words pass in both worktrees, biome is clean.

## Found and mended (f24aa15dfb)
1. **A page whose script was changed said "Reading the file." for ever.** The policy refuses the script, rightly, and nothing else can speak then. That first line now says what it means if nothing follows: damaged or changed, or a browser that can't show it. On a whole large file it stands there for some 2 seconds. (edge/words `reading`)
2. **The save button could show a name that ends otherwise than the file saved.** `evil<U+202E>fdp.exe` is drawn as `evilexe.pdf`, and was saved as `evil fdp.exe`. The name now loses its unseen characters in `shown.ts` `fileOf`, before it is shown, not only in `page.ts` `save`. The lines "gone", "too large" and "in part" show it so too. A copy's own row stays as it was. By reading, test/opens.test.ts isn't touched by it: its made-up name has no such character.
3. **The words on a wrong passphrase spoke of "its capitals"**, and a drawn one has none. They now name hyphens, blanks and capitals. (edge/words `fails.passphrase`)

## What was seen
| Asked | Seen |
|---|---|
| The page's script | by `lawyersPage` itself; the three licences whole; by the bundler's own list, noble ciphers, curves and hashes 2.4.0 and no other outside package |
| Before the passphrase | everything of `asking`, in its order; the field last |
| Wrong, empty, in capitals, blanks for hyphens, no hyphens | each refused with the words; the field has the focus again. The contract allows no other spelling, and none was built. Blanks before and after are taken off |
| The right one, with hyphens | opens in 1.8 s (17 MB) |
| Shown | 5 copies under 3 days; text, numbers, a big whole number, bytes as hexadecimal, `null`, empty, 600 characters unbroken, lines, Arabic; the damaged file with its words, the one gone, too large, in part 2, alone; the three counts |
| Markup in the team's name, a table's, a column's and a value | stays text; no element made, no dialog, the title unchanged |
| The policy | no line in the console, no error, no request at all, until the end |
| Saving | all ten buttons: the exact bytes, an empty file and 9 MB among them (the damaged one: its bytes as they were given) |
| Cut in the middle, cut 40 bytes before the end, a byte changed in the second or the last page, no base64, two pages swapped | "isn't whole", nothing shown |
| Cut within the last 15 bytes (`</body></html>`) | opens whole, as the form says: every sealed page is there |
| A byte changed in the first page | told as a wrong passphrase, which its words allow for |
| The script changed | refused by the policy (1, above). Whoever changes the digest in the policy too isn't stopped, as the page itself says |
| Keyboard alone | field, "show", button; Enter opens; the files are saved by Enter; the focus is seen |
| 375 and 320 wide | nothing wider than the window |
| Printed to PDF | 6 pages, all of it readable; the buttons are printed as well. Nothing says it is made for printing |
| The fingerprint | `sha256sum` and `shasum -a 256` give the digest taken from the yielded bytes, twice; `sha256sum` alone for the large one |

## 200 MB (122 files, 400 copies; 285 MB as a file)
Measured here, one run with the mends; the run before them was alike.
| Step | Time | Memory of the page's process, most |
|---|---|---|
| written | 8.4 s | not measured |
| until it asks | 2.0 s | 886 MB |
| opened | 11.5 s, never more than 1.3 s without an answer | 734 MB |
| a file of 60 MB saved, exact | 0.3 s | 708 MB |
So a phone with little memory may fail; the page's words on a file that isn't whole name that, if the browser lives to say them. Not tried.

## Couldn't be tried here
`certutil` on Windows; a real Mac (the `shasum` here is the same program on Linux); Safari, Firefox, Edge, a real phone; a screen reader. Nor tried, since this was the page alone: the download through app/plane, its refusals as a page, a member's own file to its end, `@noble` in the interface's files (left-j.md 1).

## Noticed, not changed
- A passphrase that a messenger or a word processor made long dashes of doesn't open. The words say hyphens; no other dash is read as one.
- Large.html and the harmed files were deleted after the runs; `make.ts` and `large.ts` make them again.
