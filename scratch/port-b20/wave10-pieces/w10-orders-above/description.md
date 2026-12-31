# claude/w10-orders-above, for the description of claude/w10-docket-family

On claude/w10-orders-beneath (335bdeb13); main not merged in. No pull request of its own. `git merge-tree` with origin/main 04ab30c65 finds no conflict.
Title it had: "Court orders, and a home left visible, are taken out of what reads the published record (never opened)".

## What it does

- What reads the published record knows no court order, no edition deleted whole and no home left visible (items 727, 731, 734, 756). `slice/public-read` gives every title, claim, finding, signature, opening and file as published. `slice/case-drafts` and `slice/review-copies` cover nothing by an order. `slice/question-keeping` hears of an edition that it was superseded or withdrawn. `slice/network` asks no order of a naming. The specification of `tool/case-checker` says none of it.
- One document unlawful to possess can still be destroyed in a published case, and a reader is told of it as before, by the entry that did it (item 772). Withdrawals and later editions are shown as before.
- A removal alone, in place, with nothing installed to move. Source, contracts included: 454 lines in, 1,204 out. Tests: 201 in, 1,139 out.
- Contracts, in bytes: `slice/public-read` 83,522 (was 91,646), `slice/review-copies` 73,293 (74,158), `slice/case-drafts` 74,650 (75,042), `slice/question-keeping` 76,043 (76,124), `slice/network` 24,242 (24,603), `tool/case-checker` 64,920 (65,370).

## How it was checked

- `pnpm check` passed for the six packages, by the builder's account. Biome is clean on them.
- A blind check found four things, none a broken promise in behaviour. Three are mended in 5a83bb5c0, with an unused import found beside them. The fourth, in `ui/entry`, is on the page for the family.
- After that only two documents changed. Nothing was run again.
- Not run: any package above the six. Until the family lands, `app/plane`, `edge/words`, `ui/published`, `ui/entry` and `slice/import` don't type-check; neither may `slice/import-keeping`, by its line 83 of `src/saying.ts`.

## Contract changes, and who must act

Line by line in `docs/engineering/slices/port/owed/w10-orders-above.md`, "Owed by others" and "Must act". The dry run of `canon merged` finds who must act stated for each. In short:

- `slice/public-read`: gone are `Withheld`, `Deleted`, `BarShown`, `StrengthShown`, `WithheldPath`, `PulledStanding`, `someWithheld`, `found: "withheld"`, `file_withheld` and the feed's words of orders and deleted editions. `EditionShown.document` is `{ text }`; `against` and `signature` are never `null`; the detail of `file_deleted` is `by`; `PUBLIC_CASE_LIMITS.depth` is 32. `ui/published`, `ui/entry`, `app/plane`, `edge/words`, `slice/import`, `slice/import-keeping`.
- `slice/review-copies`: no `docket` in `ReviewCopiesStart` (`app/plane`); no `by_order` in `WordsCovered` (`edge/words`, `ui/published`).
- `slice/case-drafts` `readDraft` and `slice/question-keeping` `HeldFlagEvent`: nobody.
- `slice/network`, `tool/case-checker`: comments, and the specification's text: nobody.

**For the family to do by hand, where the compiler may say nothing:**

- `ui/entry`, `src/front.ts:165` to `168` and `test/entry.test.ts:118` to `125`.
- `tools/world-imported`, `src/case.ts:177` (`leftVisible`), and `src/publisher.ts:107` with `document: { shown: "whole" }`: `readPulledPage` refuses a page with a field it doesn't know, so the tests of `slice/import` fail until these go.
- The lines of `slice/import` were listed anew, as pull request 811 left them; the older list on `w10-orders-beneath.md` is gone. The six packages here are out of "Must act" there, so that the merge raises no notice for what is done.

## The text of a harvest map §6 item (its number from the coordinator)

**What went with court orders and with a home left visible, above the published record** (26 December 2026, decided by the building session, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words). It carries out his items [727](727.md), [731](731.md), [756](756.md) and [772](772.md). (1) The column that listed an opening's records is gone from `slice/public-read`: it served orders alone. *Tradeoff:* to find openings by a record later, their texts must be read. (2) The page of a case may nest 32 deep, as every other page; 37 was for facts shown beside a withheld value. *Tradeoff:* a page nested 33 to 37 deep is refused; none given here nests nearly so deep. (3) In a draft, a sentence that cites the edition before is shown outside wherever the draft follows one, told by the draft's own number, since no edition is ever taken away. (4) A next edition's draft begins from the edition's facts, and an edition that can't be read is a thrown fault, where it was silently nothing. *Tradeoff:* a broken published record stops `startDraft` and starts no empty draft. (5) Tests that reached something else by an order reach it by a document deleted as unlawful to hold, or by a citation that may not be shown. (6) The public format keeps its name, `civicsmith-public/1`, and changed in place: nothing is installed and no case is signed.

## Smaller decisions, for the description alone

- `@civicsmith/found-calc` left the development dependencies of `slice/public-read`, with the test helper that used it.
- `slice/review-copies` declares no dependency on `slice/public-docket` at run time; it stays in package.json and tsconfig.json for a type.

## Notices met: each read, all open on 26 December, to be closed by the family's pull request

| Package | Notice, and the rule it is on | Why |
|---|---|---|
| `slice/network` | `nhznt452y` (`t5w5rx`) | what an order reached: nothing here asks for an order now, nor cites the rule |
| `slice/review-copies` | `nzp6r9we3` (`vkn739`) | no address left visible: the comments and the rule's title are in step |
| `tool/case-checker` | `nc4b9vc1x` (`vdyj3p`), `nht6agymd` (`k8jkfx`) | no member leaves one visible: out of the specification |
| `slice/public-read` | `nh6h7r14v` (`k8jkfx`) | the same; cited here for a logo and hidden details, and asks nothing |
| `slice/public-read` | `nkj0kn8ec` (`y830vm`) | an administrator's powers over offices and a complete copy; cited here for the public face, and asks nothing |

- `slice/case-drafts` and `slice/question-keeping` have none.
- Left, since other packages' own: `canon notices --below` of the six also names those on `slice/case-document`, `slice/case-facts`, `slice/publication` and `slice/case-judging`, which `w10-orders-beneath` meets (its description), and `n5pfr92cg` on `slice/inquiry`, which nobody here meets: a flaw, that no question can be marked by a member or flagged for a second look, to be mended in `slice/inquiry` by a new item. It stands in the way of the family's merge because `slice/review-copies` and `slice/contradiction` use `questionsChangedAfter`, whose promise it doesn't touch.

## Left open

- The fold that retires the six rules is asked for right before the family's pull request merges, as `w10-orders-beneath` says.
- Known faults: none. Questions raised for Bob: none; no question was decided for him.
