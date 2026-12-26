# What pull request 935's description must say of `flb2-p1`

For whoever writes the description: this stands beside `small-k/flb2-k/pr.md`. Where that text says that unit P is still to come, for `substrate/judgments`, `calendar` and `contracts` it is here; `substrate/norms`, `substrate/time` and the ten of 940 still owe it. In K's "Contract changes", strike `judgments`, `calendar` and `contracts` from every "Must act". Branch `claude/sm-b3-p1` at its head, which holds `claude/sm-b3-p1w` at 9c22ecefd, `claude/sm-b3-k` at b8b6a2671 and `main` at 68810bbc9.

## What judgments, calendar and contracts read in a letter's old file is hidden at once and goes, once a passage of the letter went (`flb2-p1`)

- `substrate/judgments`, `calendar`, `contracts` follow a letter whose file gave way (`files: true`): what each read in the old file is hidden from that moment and removed by the act it followed, or once a hold lets it; what is read in the copy stays. In `contracts` it goes from the bundle and its history too. An event's day in `calendar` waits for `substrate/time`.
- Whoever may see the letter is told, on what may lack it, that something read there was removed, and the day, by `removedNotes` alone: a proceeding; a progression's basis; a body's expected meetings; a version of a contract's terms, a clause, a period's bound, its joins. On a body, which is an organisation, what went as confidential is told only to whoever could see the removed document. Nobody else is told anything.
- A period's bound whose clause went goes on saying so when a member sets the period anew, until a later clause that the caller may see has stated it; from then on that note is gone for good. A contract with no record of its own says what went from its joins, with `record_absent`.
- `contracts`: a text can be held again from the copy, as a new version that names no amending document.
- `ui/subjects`, `edge/words`: Proceeding, its list, and a flow's basis on the Timeline say it in one sentence, which leads to the letter. The assistant is told to say it.
- A proceeding's number and description are no longer shown to a member who may not see the document they were read in (`n36ptdmte`, a flaw on `main` until now): they read empty, and are left out of the label, as the caption already was. One that was stated with no caption stays, and so does one that the facet gave in the same words before, for whoever may see where that was read. A member who corrects a facet replaces what they aren't given too, by what they state; every version is kept.
- A search finds a contract or a progression by what is left, and tells nothing.
- An act that waits while a passage is judged compares the version judged with the live one as it writes, and judges again where that moved.

## What a watched body's meetings and a check's share say of what went (`flb2-p1w`)

- **`slice/watches`** says beside a watched body's next meeting that something read in a letter was removed, and the day (`MeetingsNamed.removed`, in `meetingsNamed` and `nameMeetings`, for members and the assistant). It is what `substrate/calendar` answers in the caller's own sight, handed on as it is; whoever isn't told reads what they would have read had it never been held. The next meeting is now worked out at each reading: it used to be read from what was kept for the day, and so outlived what it was read from. No To-do, notice or screen on `main` shows a body's coming meetings.
- **`ui/subjects`**: an amount check whose share lost its source says that the source is no longer held and that the share may be stated again, in place of "nobody has stated the share" (`shareSourceGone`; takes notice `nf9a21q4d`). Its words are `screen.money.share-source-gone` in `edge/words`.
- Must act: nobody (`docs/engineering/slices/port/owed/flb2-p1w.md`).

## Known faults

None of these can happen on `main` while `removePassage` refuses every document, which it does until `app/plane` calls `registerSentLetters`. No code enforces that order. By items 481 and 525 they are faults all the same.

- **`substrate/obligations`:** an obligation adopted from a clause that went vanishes for everybody, with its occurrences, its overdue state and its deadlines, and nobody is told (`te0cnm`, `tnxf4b`). `contracts` now says what is needed to mend it; the mend is in `obligations`.
- **`substrate/time`:** an event's day read in the old file, and what was raised by it, stays shown. If a file gives way before `time` follows files, that day stays for good.
- **`substrate/organisations`:** where a contract's party went, `readContract` may say `none_recorded`, with nothing told.

## How it was checked

- `pnpm check` passed for `substrate/judgments`, `calendar`, `contracts`, `edge/words` and `kernel/passages` at 52cc74ad0 (188 tasks, 0 failed). Since then `substrate/contracts` changed, and passed again at 4d1dd6c70, with `calendar`; otherwise only pages did. `ui/subjects` passed at 346e6fa6b; its own code hasn't changed since, though the packages it uses have.
- `substrate/judgments` passed again with the mend of `n36ptdmte` (35 tasks, 0 failed).
- 14 packages above these type-checked at 346e6fa6b, `app/plane` among them, and not again: their tests are left to `ci`.
- One blind reader read the unit at 346e6fa6b and found seven things. Four are mended in code (5b4c854ae) and three stand on the page as what others must do. A second blind reader read it at f7515b214 and found three: a bound's note that came back is mended in code (4d1dd6c70), with a case; a sentence of calendar's page is mended; the third is `n36ptdmte`, mended here since. **No blind reader has seen the mend at 4d1dd6c70, nor that of `n36ptdmte`.** The one case that walks a file giving way in `contracts` covers three of the four.

## Contract changes, and who must act

In full in `docs/engineering/slices/port/owed/flb2-p1.md`, under "Must act". `canon merged --dry-run` raises the two notices marked here, and none that says who must act is not stated.

- `substrate/contracts` `clauseAt`, `TermsVersion`, `PeriodBound`, `ContractRead`. Must act: `substrate/obligations` (notice). Keep an obligation as adopted where `clauseAt` refuses `clause_unknown` with a `removed` that isn't empty; then hand `removed` on beside the clause and beside a bound.
- `substrate/contracts` `AmendmentWithheld`, `holdTerms`, `setPeriod`, `readContract`. Must act: nobody.
- `substrate/calendar` `startCalendar`. Must act: `substrate/time` (notice). Give nothing read in a file its document has no more, before `app/plane` calls `registerSentLetters`.
- `substrate/calendar` `DefinitionRead`, `readProgression`, `declareProgression`; `substrate/judgments` `ProceedingFacet`, `correctProceeding`. Must act: nobody; `ui/subjects` is done here, and draws nothing for an empty number or description.
- The rest are comments. Must act: nobody.

## Technical decisions, for harvest map §6 (the number comes from the discussion session)

> **What judgments, calendar and contracts read in a letter's old file goes, and each says so where it stood** (`flb2-p1`; `tnxf4b`, `xr88q9`, `3d7khy`, `1feb1y`, `dwgb6w`). (1) A proceeding's caption, number and description count as one reading, and a caption and a progression's basis are noted on their own version. *Tradeoff:* the next version says nothing of it. (2) A contract's text read again from the copy is a new version with no amending document (*reading* of `1feb1y` and `76z2ny`); whoever isn't told that something went reads its amendment as withheld. *Tradeoff:* the same text counts as two versions, and one that a later standing text amended can't be put back in its place. (3) A period's bound whose clause went keeps its note when the period is set anew, until a later clause that the reader may see has stated the bound; then the note is gone for good. *Tradeoff:* until then a member who is told can't make it read "not stated" to themselves, and two members may read an empty bound differently. (4) A progression's basis stated anew after it went is written though nothing else changed (*reading* of `eqp3bt`). *Tradeoff:* one version more. (5) That a body's recurrence went stands on an organisation, and in the whole team's sight nothing is told of it. *Tradeoff:* who shows it to a member asks in that member's sight. (6) Whoever may not see every document a contract rests on doesn't find it in a search. *Tradeoff:* they can't tell why. (7) A scan's first reading of an event's day is kept with the day, which tells the old file's from the copy's. *Tradeoff:* one more instant for each event in a row. (8) Whoever may not see the letter reads a fact that went as if it had never been entered, and is told nothing. A proceeding's number and description are withheld from them from the start, as its caption is, unless the facet gave the same words before from a source they may see. *Tradeoff:* an empty number tells that there is one they aren't given, or one that went.

Smaller tradeoffs: no facet of a proceeding can be read before `judgmentsFollowExpunged` is called, which `app/plane` does at its start.

## Left open

- No question for Bob from this unit. `qqwqxsgwr` is K's.
- No page draws a contract yet; one that does says `removed` and `joinsRemoved`.

## Notices

- Met: `n36ptdmte` (`substrate/judgments`, `ProceedingFacet`), and `nf9a21q4d` (`ui/subjects`, by `flb2-p1w`).
- Met: `nyqcncy6a` (`substrate/calendar`; the package did so already). K's text lists it as taken by nobody: strike it there.
- Met in part: `ndy655zg6`, in `substrate/contracts`; `nyvvgkc2t`, for the three packages but for an event's day. Neither is to be closed by this unit alone.
- Open on `ui/subjects`, which this unit changes, and not met: `n5y9wvbbf` (`vkn739`, a telephone number that looks like figures; not judged whether it asks anything of `ui/subjects`).
- `canon notices --below` for the unit's five packages named 54 open notices in all (`below.txt` beside this file), before `n36ptdmte` was raised on `substrate/judgments`. None was closed.
