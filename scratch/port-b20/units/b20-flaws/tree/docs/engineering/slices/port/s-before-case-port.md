# What a first signed case still needed below it

23 December 2026, branch `claude/s-before-case`. Three changes; the second was already in the code.

**The format of a case does not change:** no field, code or fixed word. What a stranger must do to compare a workbook's cells is now stated in full in the checker's specification, and one function decides it for the team and for the stranger. No case has been published, so none reads otherwise.

## What was done

1. **`intake/sources`: which member knows a source, and what shows a document genuine** (`c9t9tb`, `qbvmsv`, `dd0nv6`).
   - `sayKnowsSource`: a member's own word on whether they know who a source is; their latest governs. `attributionOf` gives everybody's (`SourceTold.said`), so whoever prepares a case sees who has not said. In the team it is shown to that member alone (`Source.known`).
   - `recordShownGenuine`, `shownGenuineStated`: the issuer, a public copy or something else, which one, how, and why the member says so; `null` takes it back. `attributionOf` gives it (`Attribution.genuine`) in the shape `slice/case-document` states it in; `isShownGenuine` tells only whether, to a call of any class.
   - `attributionsChanged` tells of both. What shows a document genuine goes when the document is expunged, and an address in it is cut with a paid result's. Neither is exported nor purged. Two new tables; no table's shape changed.
2. **`slice/inquiry` reads it.** Read as published, a withheld source's document shown to be genuine keeps its letter, is marked, and needs no member's word, as `slice/case-document`'s `chainFacts` has it.
3. **A clean copy that is the file itself: nothing to build.** It landed with commit `66a86577`: `nothingToClean`, on a document and on a workbook; `original_carried` and `original_listed`; `slice/publication` carries such a copy; the specification says so. Its cases stand in `checks.test.ts`, `case-file.test.ts`, `publish.cases.ts` and the checker's fixture. OWED.md was behind.
4. **`found/calc`'s `sameCell`.** (a) A cell of a field that is not of numbers, and a field's name, agree only as text, so `007` is not `7`. (b) A number is read with the marks of its field's locale, and one that two locales would read differently, with none stated, agrees only as its own text (`xn3q5q`).

## Contract changes

| Package | Item | Reason | Who uses it |
|---|---|---|---|
| `intake/sources` | new: `sayKnowsSource`, `ShownGenuine`, `GenuineStated`, `recordShownGenuine`, `shownGenuineStated`, `isShownGenuine` | 1 | inquiry (`isShownGenuine`) |
| `intake/sources` | gained a field: `Source.known`, `SourceTold.said`, `Attribution.genuine` | 1 | no code yet; `slice/case-preparation` will |
| `intake/sources` | words: `startSources`, `attributionsChanged`, `markPaidResult` | 1 | none is affected |
| `slice/inquiry` | words: `LegReadingShown.sourceWithheld` marks a letter whether or not it was lowered | it said "was lowered", which was never so of an account | the screens |
| `found/calc` | words: `CellSource`, `sameCell`; the types stand | 4 | `substrate/analysis`, `tool/case-checker` |

`slice/publication` was not changed.

## Tests

Each changed package run once, all passing: `intake/sources` 116, `found/calc` 69, `slice/inquiry` 103, `tool/case-checker` 120. The packages that use a changed item type-check, and Biome is clean. `substrate/analysis` was not changed, so its tests, which compare workbooks' cells, are left to `ci`; they were read against the new rule and none asserts otherwise.

- *Added:* `intake/sources` 3 cases (each member's word; what shows a document genuine; a source held by such a word alone), and 6 widened (every op's callers, unseen things, blank words, the feed, a document expunged, an address cut); `found/calc` 2; `slice/inquiry` 1.
- *Changed:* in `found/calc`, two assertions gave a table's cell with no field, which the contract keeps for a field's name; they now name the field, and assert the same or more.
- *Old tests:* a search of the old code found neither of the two facts kept, so nothing to port there. Of its comparison of cells one test bears (`bind.test.mjs`, R4): its rule stands and is proved here already; not ported.

## Notices taken, to be closed with the pull request

Each was read against the code; none asked for more than is there.

- `intake/sources`, all 14: `ndpxp3vx5` `ns2vpqckp` `n6pqy0wf9` `ns89sew0x` `n8048vgfj` `n6rhkx92z` `nvfg0x0hw` `n0emtdzcf` `nt2mez8rq` `n1sbn37qz` `n4zeb8sx5` `nnpbyn2bx` `nqja0w9cv` `nzmf9wshn`.
- `slice/case-document`, all 7: `nbhqqmg5a` `ns0gp3gpw` `nk7p67p3e` `ny4j9x9hg` `nzkrn62xr` `n0gpx3dwv` `ntmxfr2gm`.
- `tool/case-checker`, all 12: `n0tp4nzx5` `n21x56xwj` `n5j5xyv8p` `n9vfp4vkc` `nc3a8dz0z` `nhaz0a6y4` `npc6ahvxk` `nr7kwsamw` `nv2j3q7z8` `nvkvgmpjc` `nw3b3v4ke` `nz5773vbc`.
- `slice/inquiry` and `found/calc` have none open.

## Decided here, each with its tradeoff

1. **Only a member's own word says that they know a source;** nothing they recorded is read as it, not even a name they alone know. *Against:* one more thing to ask.
2. **Who has said so is shown to no other member.** Whoever knows a source could be made to name them. *Against:* an owner learns whom to ask only while a case is prepared.
3. **It asks for no words and moves no rung.** *Against:* the record can't say how the member knows them.
4. **What shows a document genuine is of that document alone,** not of another copy, a file cut from it or a redacted copy. *Against:* it is said again for each.
5. **Any member who may contribute and sees the document records it,** and nobody checks that it is independent, which only a reader can judge. *Against:* a wrong statement raises a letter until somebody takes it back.
6. **It is never exported,** as nothing here is, since it would point to the documents that came in confidence. *Against:* a team's copy put back reads them at the lower letter until it is said again.
7. **A workbook's cell of digits with at most a point is the number the file holds, whatever the locale.** So a German `1.050` read by a spreadsheet as 1.05 differs, though both look alike. *Against:* a cell of text that copies `1.050` from such a column is shown as differing.
8. **A number read two ways, with no locale stated, no longer agrees by a guess,** `$1,050` typed as text included. *Against:* more cells differ until the column states its locale; a recipe already refuses them.
9. **`substrate/analysis` keeps a comma-decimal column in the point form,** so text pasted from the source as `1.050,00` differs there, and the number 1050 agrees. *Against:* as 7.

## Questions

One for Bob, raised when item 414 was recorded: `qvjzfs29a`, whether the team may see which members say they know a source (decision 2). He agreed on 29 September that a source's steps show "who knows and how" (DEC-78 (5) in the old repository), so no rule is folded until he answers. The links from `intake/sources` to `c9t9tb` and `qbvmsv` are folded (`cta0kfaee`).

## Owed by others

- **`slice/case-preparation`:** `knowsSource` from `SourceTold.said` for each member who vouches; a want for one who hasn't said, met by `sayKnowsSource`; `genuine` from `Attribution.genuine.shown`, with `by`, who said so, told to whoever prepares the case and never put in it; still read by the owner (`OnlyAReader`, `shown_genuine`).
- **`intake/sources`:** `attributionOf` for a member who is away stays refused (OWED.md).
- **The screens:** both acts; that what shows a document genuine is published as written.

## Fixes

Of the blind verifier's seven findings (`s-before-case-verify.md`), seven fixed, none rejected.

| Id | | What was done, and why |
|---|---|---|
| V1 | fixed | A figure's text is its `asRead`, so a cell that can't be read for certain agrees with the characters the figure was read from, and with no others. A cell that reads one way is still judged by its number, even where its characters are the figure's. |
| V2 | fixed | A source kept only by who said they know them no longer becomes everyone's: it stays for the members who said so, and is `source_unknown` to all others, as if it had been dropped. The case that asserted the leak now asserts the opposite, beside a source of whom nothing was said. |
| V3 | fixed | A cut address tells of each document it changes the attribution of: by what shows it genuine, and by a public citation of its source, which had the fault before. A mark made again with nothing to cut now rewrites nothing and tells nothing. |
| V4 | fixed | A number held with an exponent (`1E-4`, `1.50E+2`) is read exactly, as is a JSON number. A source's own text with an exponent stays text, since a recipe doesn't read one either. |
| V5 | fixed | `Attribution.genuine` names the member who said so, apart from what is for the case. That the letter rises on any member's word stands (decision 5): the canon sets no rule on who may say it. |
| V6 | fixed | The cache is gone, and a locale's marks are looked up as they are needed: 2.4 microseconds each, and not at all for most cells that hold their source's own characters. `found/formats` `office/parts.ts` was not touched. |
| V7 | fixed | `sourceWithheld` covers a leg on a finding whose letter is so marked. |

**Contract changes**

| Package | Item | Reason | Whose contracts use it |
|---|---|---|---|
| `intake/sources` | shape: `Attribution.genuine` is `{shown, by}` or `null` | V5 | none; `slice/case-preparation` will |
| `intake/sources` | words: `markPaidResult` | V3 | none |
| `found/calc` | words: `sameCell` | V1, V4 | none; `substrate/analysis` and `tool/case-checker` call it |
| `slice/inquiry` | words: `LegReadingShown` | V7 | none |

The checker's specification says the same of a figure's `asRead` and of an exponent. The format of a case is unchanged.

**Tests:** `intake/sources` 117, `found/calc` 71 and `tool/case-checker` 121 pass, each with new cases for these findings; `slice/inquiry` changed in words alone and type-checks, as does `slice/case-preparation`. `substrate/analysis` is left to `ci`.

**A limit:** where a figure's `asRead` reads two ways and its stated value is neither, a cell of the same characters agrees with it. That fault is the figure's, and the case shows both beside each other.

**Questions:** none for Bob.

## What preparation and signing still wait for

- **`slice/case-preparation`** has a contract and no code. Of what it imports, six have none either: `slice/contradiction`, `docket`, `import`, `projects`, `registers` and `understanding`. `slice/case-drafts` is now built, and waits for this package to fill its slot (`registerDraftComposer`). In no contract yet: fetching again, before signing, the parts of a page that an earlier copy stood in for (OWED.md, "Slices").
- **`slice/case-signing`** has a contract and no code. It waits for the code of preparation and of `slice/projects`; the rest that it imports is built.
- **Bob's answer to `qnjk2s07v`** decides whether a home address printed in a document that a case carries is covered. It was open before this unit.

Nothing below either package is owed by this unit.

## Landing

Merged with `main` at pull requests 301 and 302, 23 December 2026. The one conflict was in `OWED.md`. Both sides changed `slice/inquiry` alone: its tests were run once after that, and all 103 pass. `ci` runs the rest. The whole tree type-checks. Nothing listed under "Owed by others" was made here: each needs code that doesn't exist yet. The 33 notices above were read again against their changes, and none asks for more.

**Questions for Bob:** none raised. That a document keeps its letter on one member's word (decision 5) follows his item 367, as this session reads it: the case says how it was shown genuine, and a reader judges it.

## Text for harvest map §6

Recorded as item 414.

> **Who knows a withheld source, what shows a document genuine, and when a workbook's cell agrees, as built** (23 December 2026, decided by the session under Bob's delegation, items 208 and 243; carries out part of item 367 (a); `../../engineering/slices/port/s-before-case-port.md`, which holds every other point with its tradeoff). (a) *That a member knows a source is only what they say themselves,* and nothing they recorded is read as it. A published case names who knows and vouches (`c9t9tb`), which doesn't say how that is known. *Tradeoff:* one more thing to ask. (b) *Open with Bob* (`qvjzfs29a`), who agreed in September that a source's steps show "who knows and how" (DEC-78 (5)): as built, that answer is shown to no other member, and is given to the package that will prepare cases. (c) *Read by the session: any member who may contribute and sees a document records what shows it genuine,* the one who brought it included; it then keeps its letter (`qbvmsv`), which replaces item 404 (d). Nobody checks that it is independent (item 372 (6) (g)); whoever sees the document sees who said so. *Tradeoff:* a wrong statement raises a letter until it is taken back. (d) *It holds for that document alone,* not for another copy, and is never exported. *Tradeoff:* it is said again for each, and after a copy is put back. (e) *A cell of text agrees only as the same text, so `007` is not `7`; a number is read as its column's language writes it,* and one that could be read two ways, with no language stated, agrees only as the same characters (`xn3q5q`). *Tradeoff:* more cells differ until a column states its language. The format of a case is unchanged. Folded: `intake/sources` linked to `c9t9tb` and `qbvmsv` (`cta0kfaee`).
