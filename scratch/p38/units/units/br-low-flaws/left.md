# Left of br-low-flaws
Branch claude/br-low-flaws, on claude/br-joint-39 at 9c0906bb6d, pushed; no pull request. **No test was run, `once` neither.** Biome and package-keys passed; typecheck of the three packages and of all that stands on them passed (222 tasks). All commits up to 4046e21864 were read by another than their writer (findings.md). The second reader's own two, 0f1cc58c6c (redaction compact.ts: `Items`, step counts) and 260566328d (law addresses.ts: `farther`, `isTaken`, `anothersAmong`, `isOfAsked`; one case), nobody else has read. Typecheck of law and redaction, biome and package-keys passed on them. Ready to be joined: origin/main (30 December) is already in it.

## Runs, lowest first (new file by `pnpm -w once` first, then the one check)
1. found/redaction: test/pdf-compact-names.test.ts, then `pnpm check`
2. substrate/law: test/portions.test.ts, then the check
3. substrate/judgments: test/portions.test.ts, then the check
4. By ci: edge/words (one word, one sentence), and what stands on these

## At landing
- Raise notice-type1.md: `canon notice found/redaction RedactDetail notice-type1.md --kind flaw` only after nv6zyxj29 is closed (else the command joins it to that one).
- Close ids-final.txt. nrmexe8ck is a requirement of the canon (`pegwa2`), taken here with its new title in the cites.

## To be read with care
- substrate/law src/addresses.ts: `movedOf`, `heldAfter`, `isDoubtful`, `isTaken`, `anothersAmong`, `isTold`; what can't be told waits in `unsure` until all else is reached.
- substrate/law src/provision.ts: `isOwn`; `standing` asks `asRule`, so a whole law's exception is limited once a part of that law was repealed.
- found/redaction src/pdf/compact.ts: `packNamedGlyphs`; what it reads apart is `opened`, taken out of `packCompactGlyphs` without a change of what that writes. compact-names.ts is the format's own list (391 names, the standard encoding), taken from pdf.js's and compared with the format's order.
- font-table.ts `encodingOf` "for a program": every code left is listed, whatever base there was. A program that lacks a letter's glyph goes the old way (null), which hangs on the letters left alone.
- The written compact program was not shown by a reader's program, only read against the format: whoever may, looks at one covered InDesign page once.
