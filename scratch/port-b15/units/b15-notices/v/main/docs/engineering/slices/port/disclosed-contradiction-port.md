# What a case says of a contradiction it discloses

22 December 2026. Branch `claude/disclosed-contradiction`. Packages changed: `slice/case-document`, `tool/case-checker`, `slice/publication` (one line of a table typed over the format, and a fixture). The format changes in place, with no migration, since no case has been published.

## What was done

`DisclosedContradiction` now states what `kz6rn4`, `jg1cyx` and `w6sevv` ask:

- **How it stands** (`standing`): in tension, explained, held irreconcilable, or `not_shown`. These are the four sentences of the publication ceremony (`cg6zej`).
- **Who acknowledged it and when** (`acknowledged: {by, at}`). `by` is a `Credit`, so a member shows only what they chose (`g7jv8z`): the team, the project, a cover, or their name.
- **A record not shown** is a standing with one side, the case's own. Any other standing has two, the second perhaps `notCarried`. A second side beside `not_shown`, or one side beside another standing, is refused as `case_malformed`.

Both forms of the page say all three. One that is `not_shown` opens with "Highlighted:", says that the record and who holds it are not named, and has a border in the complete edition. A sentence that cites a contradiction may state how it stands, who acknowledged it and when. The acknowledgment's time is judged with every other instant a case states (`tk2hrm`), and so is a time of day in the publisher's words beside it. The checker's specification has the new form.

## Contract changes

| Item of `slice/case-document` | Change | Users |
|---|---|---|
| `ContradictionStanding` | new | `slice/case-preparation`, not written, fills it from `ToDisclose` |
| `DisclosedContradiction` (in `CaseDocument`) | the fields above | `slice/publication`, `tool/case-checker`; `slice/case-preparation` |
| `DocumentCheck`, `reference_unlisted` | also finds a contradiction that bears on no finding, has a side that says nothing, or is acknowledged under a blank name | `tool/case-checker`, `slice/case-preparation` |
| `RecordCheck`, `contradiction_undisclosed` | its promise also covers one held irreconcilable, and one disclosed otherwise than the record has it | `slice/case-preparation` |
| `FixedWordKey`, `FixedLabel` | `contradiction.<standing>`, `label.acknowledged` | whoever shows a case beside its own words |

Every dependent type-checks. `slice/case-drafts`, `slice/contradiction` and `slice/docket` do not name the type and need no change: a draft keeps the publisher's words, and who acknowledged each is `slice/case-preparation`'s to keep (`contradiction.md`).

## Tests

None dropped. Two added in `slice/case-document` (one side or two by standing; what both forms of the page say and mark). Six existing ones extended: malformed paths, `reference_unlisted`, what a cited contradiction holds, two on the hour, and the checker's specification. The full-form fixture has one more contradiction.

The old tests of `case-disclosures`, `case-grammar`, `case-authoring` and `public-read` on tensions were read for what they prove. What bears on the form (four templates, nothing of an unseen side, who and when) is proved by the two new tests. The rest judges the record and belongs to `slice/case-preparation`: undisclosed, disclosed and no longer standing, sight at the act, a read that fails.

Run once, all passing: `slice/case-document` 176, `tool/case-checker` 117, `slice/publication` 83. The five changed test files of `slice/case-document` also ran once before that. Biome is clean.

## Notices

- **`slice/case-document`, taken:** `n13kgvq4s` (`mtb4xp`), with a change of words. An edition may now be deleted because an order reached something it carried, so "A court ordered it deleted" could be false; it says "A court order required that it, or something it carried, be deleted." `nw67mec59` (`tk2hrm`) and `ngesj6nfd` (`t5w5rx`): read against the code, which already does what they say.
- **`slice/case-document`, left open:** `nefgpkf8x` (`qbvmsv`) and `nhh9tz6cm` (`0ntazy`), Bob's item 367 on a confidential source. They need `slice/basis`'s grading method to change (its own notice is `ntdpcemgn`), a new fact in the format for how a document was shown to be genuine, the method's words and the checker. **That is a unit of its own, and it too must land before a case is published.**
- **`tool/case-checker`, taken:** its twelve contract notices, all from merge `fc809a3eae5e`, which changed the checker with the format, and `ndr7brvgb` (`mtb4xp`). None needs more: it type-checks and its tests pass against the current contract.
- **`slice/publication`:** its notices were not worked through; only its table of words changed here.

## Decisions (technical, each with its tradeoff)

1. **A record not shown is a standing of its own, and no other is given beside it.** *Tradeoff:* a publisher who sees the other side can't say that the conflict was explained; saying so would tell of that record.
2. **One acknowledgment for each contradiction, not a list.** *Tradeoff:* a second owner who also acknowledged it is not shown.
3. **The gaps in a disclosure are found by `reference_unlisted`,** which already covered a contradiction's references and a person with no name. *Tradeoff:* a less exact code, against a new one for every reader of the closed set.
4. **The mark is a word as well as a border,** so the signed text and a screen reader have it too.
5. **That the publisher's words don't name the hidden record is not judged here.** Nothing in the document could tell. `slice/case-preparation` should warn the publisher, as the docket does (`EntryTold.otherLimited`).

## Questions

None is for Bob. All three are technical and outside this task's three points, so nothing was built for them. Each changes the format or its words, so each is best settled before a case is published.

1. **`g2hjvc`, "It says so".** No form of the page says that the disclosure reaches one level, though `bas156` asks for it too. *Recommend:* one fixed sentence at the head of the section, as the old document had. It needs no new field.
2. **`1a89rd` and a read that fails.** `contradiction_undisclosed` refuses a case where the record's contradictions could not be read. `slice/contradiction` (`Disclosures.whole`) and `contradiction.md` say that the case is published and says that some could not be read, which it has no place for. *Recommend:* follow `slice/contradiction`, with a count for each finding in the document.
3. **`dj60qc` and a side that is a claim.** `notCarried` says "The other side is in a document this case does not carry". The other side may be the claim of another question that every member may see and that this case does not hold, and then the sentence is false. *Recommend:* "in a document or a finding this case does not carry".

## Fixes

After the blind check (`disclosed-contradiction-verify.md`) and with `main` merged, which now has the contract of `slice/case-preparation`. Seven fixed, one rejected. What is said here replaces what the sections above say of the same points.

- **V1, fixed.** A time of day in a cited text now excuses a sentence only where that text names one of the days judged, or no day. A text with no day still counts, since minutes that say "at 2:00 pm" date themselves elsewhere. An instant always has its day, so none on another day excuses any more, whatever is cited.
- **V2, fixed.** `slice/case-drafts` has `CopyContradiction`: a contradiction as published, but `acknowledged` may be `null`. The report was wrong that this contract does not carry the type. A type test holds it.
- **V3, fixed.** The section opens with one fixed sentence saying that it reaches one level (`contradiction.one_level`), in both forms, and with no contradiction disclosed too, since "none" is otherwise read as wider than it is.
- **V4, rejected.** The two contracts agree since `slice/case-preparation` landed (its T1): `Disclosures` now says that no case is signed until every conflict is read. `1a89rd` refuses one undisclosed, and one not read is not disclosed. So no field is wanted.
- **V5, fixed.** The words are now "The other side is in the team's record, and this case does not carry it", true of a document, a claim and a conclusion alike. *Tradeoff:* a reader is not told which of them it is.
- **V6, fixed.** The test asks a cited contradiction for how it stands, for each standing the fixture has, and for the sentence of a side not carried.
- **V7, fixed.** The second citation is gone.
- **V8, fixed.** The comment says what the assertion shows; the assertion is unchanged.

| Contract item | Change | Why | Users |
|---|---|---|---|
| `slice/case-document` `FixedWordKey` | `contradiction.one_level` added | V3 | whoever shows a case beside its own words |
| `slice/case-document` `DisclosedContradiction`, `hour_told` | comments only | V5, V1 | `tool/case-checker`, `slice/publication`, `slice/case-drafts`, `slice/case-preparation` |
| `slice/case-drafts` `CopyEvidence`, `EvidencePart` (comment), and `CopyContradiction`, new | `acknowledged` may be `null` | V2 | `slice/case-preparation`, by `DraftComposer` |

Run once, all passing: `slice/case-document` 177, `tool/case-checker` 117. The packages that depend on either contract directly type-check. Questions 1 to 3 above are settled by V3, V4 and V5.

## Text for a harvest map §6 item

**A published case says how a contradiction it discloses stands** (22 December 2026, decided by the session under Bob's delegation, items 208 and 243; this report and `disclosed-contradiction-verify.md`). (a) A contradiction disclosed says how it stands: in tension, explained, or held irreconcilable; and who acknowledged it, credited as they chose, and when (`kz6rn4`, `jg1cyx`). One acknowledgment is given for each contradiction, not a list. (b) A conflict with a record not shown is a standing of its own, with the case's own side and no other, and is marked by a word as well as a border. The page says that the record and who holds it are not named, and does not say whether the conflict was explained, since that would tell of the record (`w6sevv`). That the publisher's own words do not name it cannot be judged from the document; `slice/case-preparation` should warn the publisher. (c) The section says in one fixed sentence that the disclosure reaches one level, also where none is disclosed (`g2hjvc`). (d) A side the case does not carry is said to be in the team's record, whether it is a document, a claim or a conclusion (`dj60qc`). (e) A contradiction that bears on no finding, has a side that says nothing, or is acknowledged under a blank name is found by the existing check `reference_unlisted`. (f) A case is refused where the record's contradictions could not be read, since one not read is not disclosed (`1a89rd`). (g) A review copy may state a contradiction nobody has acknowledged yet, which is then among what is missing (`872ndz`). (h) A time of day beside an unnamed source's day is excused only by a cited text that names that day or no day (`tk2hrm`). The format changed in place, since no case has been published. Left as a unit of its own, before a case is published: a confidential source's grade in the format and the checker (item 367 (a)).
