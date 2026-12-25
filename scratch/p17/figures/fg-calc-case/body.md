Meets what `docs/engineering/slices/port/owed/fg-calc.md` asks of the packages of a published case (harvest map §6 item 714), and what item 606 asks of their words. What is owed after it is in `docs/engineering/slices/port/owed/fg-calc-case.md`.

## What it does

- **`slice/case-facts`**: a calculation may be of any version in `methodVersions` (`bio-calc/1` or `bio-calc/2`). One field of a table may hold the rows' own periods (`role`). A step that grouped over a period says how many rows it left out and why (`leftOut`). The settings hold the day a week begins on and each body's fiscal year (`weekBegins`, `fiscalYears`). All of these are left out where the recipe doesn't use them, so an older case keeps its bytes and its key. `calculationMalformedAt` holds them to the recipe both ways.
- **`slice/case-document`**: the format takes both versions. The page prints the week's first day, the fiscal years and the rows left out, and a sentence may rest on the last (`caseEvidence`). A deleted edition has one ground, a court order that names the whole of it.
- **`tool/case-checker`**: it holds both versions and makes both again. Its specification tells of the later one: what a period's cell may be, which rows are left out or set aside and with which code, and the form of the answer. Where a file is missing it sends the reader to the docket, since one document of an edition may have been destroyed.
- **`edge/words`**: the words of the missing file; the ground that no longer arises is gone.
- **`slice/publication`**: two lines, without which its table doesn't compile. The name of a fiscal year's body is judged as words that an order may reach, as an office is.

## How it was checked

- `pnpm check` passed for `slice/case-facts`, `slice/case-document`, `tool/case-checker` and `edge/words`, with the code of #728 merged in. The last merge of main brought one line of a document and nothing else, so nothing was run again.
- `pnpm check` passed for `slice/publication` as it was built. It was not run again after #728 was merged in; `ci` runs it.
- A second reader's findings are settled, two of them with new tests: a fiscal year that begins on 29 February; a body whose year isn't known, which was given every body's year; settings that don't fit the recipe; what the specification left untold; and the rows left out as evidence.
- `canon package-keys --check --since origin/main`: the five key lists are up to date.

## Contract changes and who must act

The merge raises one notice, by "Must act" in the unit's page:

- `slice/case-facts` `CalculationSettings`, `FiscalYearRead` (new): **`slice/case-preparation`** must state `weekBegins` and `fiscalYears`, each only where a step grouped over such a period. It has no code yet, so nothing prepares such a calculation wrongly meanwhile.

These ask nothing of anybody:

- `slice/case-facts`: `CalculationStep`; `evaluationOptions`, its comment alone.
- `slice/case-document`: `PreviousEdition`, `FixedLabel`, `FixedWordKey`; `caseEvidence`, its comment alone.
- `tool/case-checker`: `CaseCheck`, `CheckerVersion` and `checkCaseFile`, their comments alone.

## Technical decisions, as the text of a harvest map §6 item

> **How a published case carries a calculation of the later method version.** 25 December 2026, a session, under Bob's delegation; it follows items 606 and 714. (1) A case may hold a calculation of either version, and the checker makes each again by the version its recipe names. (2) No version of the checker, of the publication checks or of the case file's format is raised: version 1 of each is open until a first case is signed. `zsn27p` says so of the checks and the format; to say it of the checker is this session's reading. *Tradeoff:* until then two copies of checker 1 may answer differently. (3) The new fields are left out where a recipe reads none, and not `null` as the format's others are. *Tradeoff:* the format has two ways to say "none", and the specification tells which; older cases keep their bytes and keys. (4) A setting that doesn't fit the recipe makes the calculation malformed, not incomplete. *Tradeoff:* the whole case is refused, at that field's path, and isn't read as a case with a fault. (5) A body whose fiscal year isn't known is stated with none, and its rows are set aside; it is never given every body's year. (6) By which of its two calendar years a fiscal year is named isn't stated, since no result depends on it. *Tradeoff:* a reader isn't told. (7) How many rows were left out, and why, is evidence that a sentence may rest on. *Readings of the session:* all of it; none is in Bob's words.

## What is left open

- `slice/case-preparation` states the two settings when it is built.
- `found/civil-time`'s `fiscalPeriod` answers with every body's year for a body on which the profiles disagree. That is a flaw of that package, raised as `nkdyj18w9`. Nothing here rests on it: a case states such a body with no year, and `evaluationOptions` places none of its rows.
- Questions for Bob: none.

**Known faults:** none.

## Notices

**Met by this branch:**

- `slice/case-facts`: n8724tbtp, ngkdpc50m
- `slice/case-document`: nacsc5zn1, npm2gc6pc, nb51t1spd, nr3d1b2xr
- `tool/case-checker`: nq2hqr0zk, ncj63tqkg, n41j6byt7

**Not touched.** The others that `canon notices --below` names are each about the own code or contract of a package that this branch only uses, or whose words `edge/words` holds:

@@LIST@@

Of these, `substrate/analysis` n2wrjj1pq waits for this branch: `claude/fg-analysis` moves the composed totals to `bio-calc/2` once a case can hold it. `slice/import` nwyam7e8z is the same requirement as npm2gc6pc, in that package's own words and code.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5eo6uRf2uHgmdezUQLw
