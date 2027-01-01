flb2-p: committed on claude/sm-b2-p in /home/user/sm-b2-p (three commits on 8e13adbf7, the last of the page's words alone). Not pushed, no pull request opened. Nothing is waited for.

DONE
- nwjgwyrq1 (flaw, contactFinder) mended, in packages/found/jurisdictions/src/languages/en.ts and src/phone-runs.ts:
  - before 7 digits or more: "mob", "cel", "tele", "teleph", "phn", "sms", "txt" with a point, a blank or a sign; "mob./tele. no.", "handphone".
  - after them, where the line or item ends: "mob", "cel", "ph"; and "(his mob)".
  - with a colon or in brackets: "cel", "tele", "teleph", "phn", "sms", "txt", "hm", "wk", "ofc", "hp", "res", "residence". With a colon alone: "contact", and "WA" (9 digits or more).
  - "cell", "ph.", "tel.", "t:" and "m:" were found already.
- nbcp6gg6e (requirement, vkn739 after item 881): read against the contract. Its list of what isn't found agrees with the entry; no code and no comment needed for it. The citations' title is current. fl22-t.md says that its "Known fault" is none any more.
- A fault met on main and mended: "Ph. 2 2025-26" and "Ph. 2 125000.00" (a phase) were marked. No more.
- Both notices are to be closed by whoever lands the unit; I closed none.

CONTRACT CHANGES (comments alone; no signature or type)
- contactFinder: the abbreviations, what tells their other meanings apart, the pH and phase exception of "ph" (the pH one existed unsaid), and the list of what isn't found: "mob. 612 345 678" is out of it; "work", "home" and "no." alone stay in. 15 packages use it; none must act.
- languageWordKinds: a word that is in both `phone_words` and `phone_side_words` is a slighter sign. No other package uses it.
- `canon merged --dry-run`: the merge would raise no contract notice.

CHECKED
- `pnpm check packages/found/jurisdictions` passed on the final code; biome clean. Only rows were added to the tables of localities.test.ts; "mob. 612 345 678" moved from not found to found.
- The finder before and after, over the repository's 9,880 text files (106 million characters): everything newly found is an example in this package's own files or on the pages fl22-t.md and flb2-p.md. No civic record is newly marked, so there was no user's test to run. About 14 s against 13 s before. On repeated text of up to 80,000 times 4 characters the time grows with the length and no faster.
- The scan shows no real text with such an abbreviation, so the false kinds rest on made-up examples (budget lines, resolutions, phases, sections, ZIP+4), not on records.
- Nobody but me has read the change.

DECISIONS, each with its tradeoff (technical, items 208 and 243)
1. No new kind of word. An abbreviation with another meaning stands in both kinds, and is a slighter sign, as "M" is. Tradeoff: the rule is told by where a word stands, so whoever adds a language has to know it; the contract says it.
2. "Mob." (a crowd, mobilization in a bid), "Tele." (a budget's line), "Res." (a reserve, a resolution) and the like are none beside digits written as an amount or that a year begins: 7 run together, 8 that end in 00 or that a year begins, "1 250 000", "1 1250000", two long sums, "5000 5000", "2023-0512". Tradeoff: a true number written so stays readable, "mob. 5512345"; "Mob: 5512345" is found, as before. The other way, "Mob. 100 200 300" in a table is marked, as "F 100 200 300" already is.
3. "Mob." counts on its own line only: "Mob.\n612 345 678" is none, for a table's heading reads so. Tradeoff: a number wrapped to the next line is missed there; with a colon it is found.
4. Left out: "MBL" (map, block, lot), "off" ("one-off:"), "CP" (capital project), "bus", "TTY" (an office's), and small letters with a point ("c. 1234567"). Tradeoff: a person's number beside one of these, with no other sign, stays readable.
5. "WA" takes a colon and 9 digits, being a state. Tradeoff: "WA: 9123 4567" is missed.
6. "M0612345678" stays not found: the task's rule gives no sign there but the letter, and identifiers are written so.

QUESTIONS FOR BOB: none. Decision 2 is a reading of vkn739 (a word that means two things, beside digits that look like a sum); the notice and the task leave it to the session.

LEFT: to push the branch, open the pull request, and close the two notices once it has merged.
Scratch: design.md, scan-b2.ts (run over the repository), try.ts with in.txt, time.ts, before.txt and after2.txt, in /tmp/claude-0/s/033419828868/scratchpad/p19/small-p/flb2-p. scan.ts was there before I began.
