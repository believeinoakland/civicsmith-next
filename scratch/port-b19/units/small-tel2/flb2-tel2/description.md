Closes the flaw notices `nft64y7cd` (`found/recognisers` `Reading`) and `nk34awmqs` (`intake/interpretation` `Named`).

A telephone number written just as a figure is ("612 345 678", "5550142") that only its column's heading or its field's name tells was kept in the team's own data: in a staff directory's entries, and in what is read, compared or proposed of a document (`vkn739`). It is left out now, or what is proposed with it is refused.

**What it does**
- `found/recognisers`: a staff directory's cells are searched with the headings over them, a number written over several cells too, and its lines lose every number of seven digits or more. E-mail addresses, links, dates, hours, years, amounts, postal codes and rising lists of short numbers stay. The recognizer's version goes up to 3.
- `intake/interpretation`: `src/beside.ts` gives what names a number (a table's headings by `tableDown` of `found/redaction`, a register's own field names, the words quoted, a proposed fact's name or a thing's kind, a proposed table's row), for things, facts, `leftOut`, the changes of two documents, and what is proposed or stated. `src/numbers.ts` says which digits are one number. A told number is cut only where it stands whole: "25-83301" keeps its key though 83301 is an extension.
- Where the text tells no columns (a PDF's page, a slide, a Word table's cells, a web row over several columns), any heading shortly above a number may be its own, for seven digits or more.
- `LEAVES` (`src/contacts.ts`) is the version of what is left out, kept with each reading: `kindReadersNewer` answers `true` for every document read before it, so older readings are made again.

**How it was checked:** a blind check of the first commit found 13 things, all mended. The mends themselves had no blind check; the worker who landed the branch read those of `intake/interpretation` and mended one remainder (a register's field name with other lines before its number, in a proposal). `pnpm check` of both packages; `intake/interpretation` again after that last change; biome. Cases added in the tests of both. Tried in a throwaway script alone: the cost of long tables (40,000 uneven rows 1.4 s, about 10 MB; the peak in workerd not measured), a table's names beside its numbers in slides and Word cells, a proposed table's sums. The detail of a comparison has no test.

**Contract changes, comments alone, and who must act:** nobody (`docs/engineering/slices/port/owed/flb2-tel2.md`; `canon merged --dry-run` raises no notice).
- `found/recognisers` `Reading`: which long numbers go and which stay. `intake/interpretation` is in step here.
- `intake/interpretation` `Named`, `NamesRefused`, `kindReadersNewer`: what names a number; a fact's name, a thing's kind and a row's words; older leavings count. `edge/words`, `ui/document`, `ui/find`, `slice/find`: no code or shape is new. `intake/acquisition` reads again what is answered `true`, as it does now.

**Decisions, as the text of a §6 item** (technical, by a session under Bob's delegation, items 208 and 243; readings, none of it Bob's words)

> **A number that only a name beside it tells is left out of what is kept of a document** (26 December 2026). For `vkn739`, after pull requests 945 and 951. (1) In a staff directory every number of seven digits or more goes, whatever its heading. *Tradeoff:* an employee's number of that length is lost; "214 94612" reads as a room and a postal code, and stays. (2) A told number goes wherever the document's kept texts have it whole. *Tradeoff:* equal digits elsewhere in it go too. (3) *Reading:* where a page tells no columns, "a word beside it that says what it is" is any heading shortly above; dates, hours, amounts and numbers in a docket's or parcel's shape stay. *Tradeoff:* a figure near a "Phone" heading may go; an extension of five or six digits, or a number more than twelve lines without one after its heading, stays. (4) What is proposed is judged by the name it is given under. *Tradeoff:* a docket's number given under "call" is refused; the document loses nothing. (5) In a proposed table a run-together figure is a sum unless its column's heading says otherwise, so "Phone, 612345678" in a row passes. (6) What is left out has one version for all kinds. *Tradeoff:* a change of it has every document read again.

**Left open:** nothing in what this changes that lets a promise of these contracts fail, as far as is known.

**Open notices passed by, none touched here** (FILL IN AGAIN from `canon notices --below found/recognisers,intake/interpretation` once 951 is on main)
- `n990hegzh` (`intake/interpretation`) and `nkjg7pywc` (`found/readers-civic`), the changed words of `vkn739` on what is published: they ask nothing of the code here; left to their own job.
- `nnnrew9xp` (`found/jurisdictions`): closed days of offices, another subject.
- `nzyzy66w2` (`intake/text`): copies of a text kept inside the team, another subject.
- `nfrv3a7h8` (`kernel/store`): the keys in a team's copy, another subject.

No question for Bob.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
