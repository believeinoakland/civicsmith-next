# claude/w10-orders-beneath, for the description of claude/w10-docket-family

Head 335bdeb13, from origin/main 2b1a12205; main not merged in. No pull request of its own.
Title it had: "Court orders, and a home left visible, are taken out of the published record and its format (never opened)".

## What it does

- Civicsmith no longer has an act that carries out a court's order against something published (items 727, 731, 734). `slice/public-docket` has no entry `court_order` and no entry `deletion` of a whole edition, no stamp `ordered` or `deleted`, and withholds nothing. `slice/publication` shows every published edition, file, finding and link as published.
- One document that is unlawful to possess can still be destroyed in a published case, with any table or figure made from it, as built (item 772). The refusal of the same document brought again, an owner's letting in, the numbers of a copy put back, withdrawals and `dropCarried` stand too.
- A case's format has no home left visible, no deleted or withheld earlier edition and no reference to an order (`slice/case-facts`, `slice/case-document`, `slice/case-judging`; item 756). The house number and street of a person's home, or their phone number, is covered in the copy a case carries, and no member can leave it visible. A member still says that something found is no person's.
- It is a removal alone, in place, before a first case is signed and with no installation to move. Source: 817 lines in, 3,707 out. Tests: 336 in, 2,601 out.
- Contracts, in bytes: `slice/publication` 75,858 (was 86,424), `slice/public-docket` 67,302 (94,413), `slice/case-facts` 79,285 (80,401), `slice/case-document` 73,648 (76,241), `slice/case-judging` 62,262 (62,540).

## How it was checked

- `pnpm check` of the five packages passed at 9b9f382e7. After the mends of the blind check, `pnpm check` of `slice/public-docket`, `slice/publication` and `slice/case-document`: 51 tasks, 0 failed.
- `tools/world-published` type-checks. `tools/world-docket` lost one line (`leftVisible: []`) and was not type-checked: its ground includes packages that don't build until the units above are in.
- Two blind readers found nine things, all real, all mended in b91a20626 and 335bdeb13. None was a broken promise in behaviour.
- What must stay was walked by `court-orders.md`, item by item ("Met" on the unit's page).
- Not run: any package above the five. They are expected not to type-check until their units are in.

## Contract changes, and who must act

They stand line by line, with file and line, under "Must act" of `docs/engineering/slices/port/owed/w10-orders-beneath.md`, which `canon merged` reads; its dry run finds who must act stated for each. In short:

- `slice/public-read`, `ui/published`, `edge/words`: nearly all of it.
- `slice/import`: `PreviousEdition`, `DeletionGround`, `EntryBody`, `DocketEntry`, `PublishedEntry`, `OrderRef` and what goes with it. Listed line by line, for the family.
- `slice/case-drafts`, `slice/review-copies`, `slice/network`, `slice/question-keeping`: no order, no deleted edition, no `withheld`, no `deleted` or `ordered` move.
- `tool/case-checker`: `leftVisible` and the deleted earlier edition, in the specification, one comment of its contract, and tests.
- `app/plane`: `PublishedEdition.document` has no `shown`; no `file_withheld`.
- `ui/entry`: a published case always has a title. `court-orders.md` doesn't name it.

Under "Owed by others" of the same page, and in no notice:

- `ui/subjects`, `src/timeline-lanes.ts:121` and `122`, with their two words. **No type error shows them**: take them out by hand.
- `intake/withholding`, `contract.ts:850`: a comment says "whatever a court order withholds".
- The tests that used `sealing` of `tools/world-published`: `slice/case-drafts`, `slice/review-copies`, `slice/network`, `slice/question-keeping`.

## The text of a harvest map §6 item (its number from the coordinator)

**What went with court orders and with a home left visible, beneath the docket** (26 December 2026, decided by the building session, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words). It carries out his items [727](727.md), [731](731.md), [756](756.md) and [772](772.md). (1) A deletion keeps its ground though one is left, `unlawful_to_hold`, since a reader is told it. *Tradeoff:* a field of one value. (2) `bytes_unknown` stays: of a sealed document that the team holds no more, nobody can tell whether it was the one deleted. *Tradeoff:* it can't be published anew, as before. (3) The entry that deleted a document is named `by` in a refusal, no longer `order`. (4) A published edition is given as its text, facts and signature, with no word on how it is shown. *Tradeoff:* every reader changes a line. (5) The consumer `deleted-editions` is now `deleted-documents`, and tables lost columns in place, since nothing is installed. (6) No text of `slice/publication` can be destroyed any more, so it answers no accounts for that. (7) A finding's text is still judged against what was deleted, beside the files, since it can have the same bytes. *Tradeoff:* a rare case, kept as built. (8) Tests of what went are gone; seven that used an order to reach something else reach it by a document unlawful to hold.

## Smaller decisions, for the description alone

- `OtherForm` lost `part` and `entries`, and `EntryForeseen` lost `reaches` and `entries`: always empty for a deletion.
- A stamp's row keeps the entry's number alone: only an order stamped another case's edition.
- `deletionsOf` is gone from the contract: the stamps of `editionStanding` say the same.
- `found/calc` and `found/passages` are development dependencies of `slice/publication` now, and `found/civil-time` is none.

## Notices met: each read, all open on 26 December, to be closed by the family's pull request

| Package | Notice, and the rule it is on |
|---|---|
| `slice/case-facts` | `nk9v8h8fs` (`vdyj3p`), `nkbsefffz` (`rjqgja`), `ns23mdbj0` (`vkn739`), `nwygsmhfd` (`k8jkfx`) |
| `slice/case-document` | `n2c034cax` (`k8jkfx`), `nypdmexcm` (`vdyj3p`) |
| `slice/case-judging` | `n9svzndk9` (`mtb4xp`), `n7aqs4ssz` (`vdyj3p`), `n8jb54py3` (`rjqgja`), `ng7bjf55w` (`vkn739`), `nhvjbqsyj` (`k8jkfx`) |
| `slice/publication` | `nh4r66rgp` (`rjqgja`), `nmygrn1cj` (`vdyj3p`), `nn0bvdwv0` (`k8jkfx`) |

- All but `n9svzndk9` say one thing, of item 756: no member leaves a home address or phone number visible. `ns23mdbj0` also brings item 769, on what an import may hold, which asks nothing of the format.
- `n9svzndk9` is of item 606, on when a whole edition is deleted. Nothing deletes one now, and the two tests that cited the rule are gone.
- `slice/public-docket` has no open notice: `nmxmxjvns`, `ndf9z1xxs` and `ng4amgxdf` are closed already.
- Left: none. `canon notices --below` of the five names these fourteen and no other.

## Left open

- The fold `docs/canon-index/population/rulings/fold-734-court-orders-code-WAITS.json` retires six rules (`0dzqr5`, `t5w5rx`, `h8z6wy`, `7g44pt`, `mtb4xp`, `q990ap`). It is asked for right before the family's pull request merges. The five packages and the two worlds cite none of them.
- The generated lists of canon keys are as they were.
- Known faults: none. Questions raised for Bob: none; no question was decided for him.
