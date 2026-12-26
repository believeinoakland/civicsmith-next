# flb2-docket: a text that is sold, on a docket and within other files

Read against the contracts of slice/case-checks, slice/renditions and the items of substrate/norms, intake/text and
slice/docket, on origin/main 91111d5dc. For both writers. Where the code differs, the code's comments govern.

## (a) Who answers what

| Fact | One holder | Askers |
|---|---|---|
| Which standards' text a file holds, and whether that is a whole copy | substrate/norms `normsByDocument` (`TextIn`, new field `whole`) | slice/case-checks `src/unfree.ts` alone |
| What files are in an archive, however deep | `filesIn` of `unfree.ts`, over `archiveEntries` | `UnfreeTexts.of`, `gatherTexts` |
| Whether words were read, and what is embedded | intake/text (`passageParts`, `textsHeld`, `besideOf`) | `isUntold` of `unfree.ts` alone |
| A member's word on a file | slice/renditions, table `sold_text_word` (`soldTextWords`; it knows of no norms) | `unfree.ts`; members by the two ops |
| Whether the word still holds | `unfree.ts` (the constructor of `Texts`): the file is the one looked at (`ofThisFile`), and no standard not known to be free was declared at or after it | same |
| Whether anything is asked at all | `unfree.ts` (`lastUnfree`): `keptTexts` isn't null, or a standard with its text held whose access isn't `free` | same |
| How a document of a case travels | `UnfreeTexts` in `unfree.ts`, over the one `Texts` | `src/materials.ts`, `src/moved.ts` (`textsMark`) |
| Whether a document may go on a docket | the same `Texts` (`known`), through the slot of slice/docket: `gatherTexts` waits, `judgeTexts` doesn't | slice/docket (`bars.ts`, `publishing.ts`) and nobody else; slice/docket-signing asks `mayPublish` |
| Which filing is barred for it, and which may be a receipt | ONE table in slice/docket (part 2) | `documentBars`/`barsOf`, `RECEIPT_BARS`, `src/fitting.ts`, slice/docket-signing `prepare.ts:315` |

`heldToPassages` is gone from slice/case-checks' contract: nobody used it, and the slot is the one way in.

### The slot (part 2 declares it in slice/docket and fills it in slice/case-checks' `start.ts`)

`gatherTexts(state, ctx, documents)` -> promise of what stands behind and within each (`GatheredTexts`), and
`judgeTexts(state, gathered, asked)` -> at once, for each `{ document, itself }` asked: `{ heldBack, whole }`.
`itself` is false where a cleaned or covered copy goes and not the file (no file in it goes along then).
- `heldBack`: `true`, a case would hold it back; `false`, it would not; `null`, it can't be told and nobody's word answers.
- `whole`: whether a whole copy of a standard that is sold is in it: `true`, `false`, or `null` for can't be told.
A document that `gathered` lacks, one the call may not see, and an unfilled slot: both `null`.
Ask once for a page of filings: `judgeTexts` reads each norm's text once a call, not once a document.

## (b) What is known of a file, against each way it goes out

What is known comes from the file's own words, then from a member's word, which only adds or answers, never undoes.

| Known | `heldBack` | `whole` | In a case | Response, statement | Outcome, disclosure, owner's own | Receipt (response, statement) | Who is told |
|---|---|---|---|---|---|---|---|
| Nothing of a sold standard, or nothing is asked (no such standard) | false | false | whole, as today | goes as sent | goes | not fitting for this | nobody |
| Less than half of a standard in it, and that no half of the file | false | false | whole | goes as sent | goes | not fitting | nobody |
| A part, known by its words | true | false | passages only, cited as `isSaid` has it | goes as sent, however exact | barred: `holds_unfree_text` | not fitting | members; the owner by `passages_only` |
| A whole copy | true | true | passages only | barred: `holds_whole_standard` | barred: `holds_unfree_text` | fitting | members; the sender by the owner's own words |
| Between, or of passages alone, an address alone, a norm's document gone, an archive not listed | true | null | passages only, undetermined | waits: `not_looked_in` | barred: `holds_unfree_text` | not until somebody looked | members |
| A file in it can't be opened, or its words aren't all read; no word that holds | null | null | wanted: `sold_text_check` | waits: `not_looked_in` | waits: `not_looked_in` | not until somebody looked | members |
| the same, a word `none` | false | false | whole | goes as sent | goes | not fitting | - |
| the same, a word `quoted` | true | false | passages only, undetermined | goes as sent | barred: `holds_unfree_text` | not fitting | - |
| anything, a word `whole` | true | true | passages only, undetermined | barred: `holds_whole_standard` | barred: `holds_unfree_text` | fitting | - |
| `whole: null` by its words, a word `none` or `quoted` | true | false | passages only (the word undoes nothing) | goes as sent | barred | not fitting | - |

A reaction isn't asked of: nothing of it goes. The names of the bars are part 2's to settle.
The archive that travels beside a document: with any file in it held back or that can't be told, it stays behind, and
nothing is wanted for it, as an archive of which something can't be told did before. A word on each such file, or on
the archive, lets it go.

**What can't be told** (`isUntold`), of a file that goes out, and asked only where the team holds or has held a
standard not known to be free:
- its words aren't all read: `passageParts` of the whole document refuses, or says other than `whole`, or gives a
  picture's words, which `substrate/norms` isn't given. So an e-mail, an Outlook message, an RTF, a scan, a photo, a PDF
  with a picture nobody read, a file not read yet. But not where a norm that is free names the whole of that very
  document, since somebody has said what it is; and not of an archive that Civicsmith opens, whose files are asked of.
- of the file itself, never of a cleaned or covered copy: another file is in it: `besideOf` gives a link `intra` or
  `undetermined`, or an `active` of `embedded-file` or `object`; or `lookedFor` is false of either, for a format that can
  hold files (all but web pages, texts, delimited files and pictures).

**A word** is on a document. On an archive it answers for every file in it too, since the member vouches for all that
is in it; the file's own word goes before it. It is void once the file is another, or a standard not known to be free
was declared at that instant or later.

`nearly all`: nine tenths of the kept runs. Tried in Node over random prose, ten draws each, with a page number and a
running head a page and a cover before it: see "Measured" below.

## (c) Every place that turns on a bar, a want, or what a receipt is for (found by search)

- Wants: slice/case-checks `contract.ts` (`Wanted`, `CHECKED`, `CaseWant`, `CaseNotice.passages_only`), `src/checked.ts`,
  `src/making.ts` (`TOLD_WANT`), `src/materials.ts` (`travelsStated`), `src/unfree.ts` (`markOf`), `src/moved.ts`
  (`bearsOnText`, `textsMark`), `src/pins.ts`; `edge/words` `codes/slice-case-checks.ts`. slice/case-preparation takes
  faults and wants whole and names none.
- Bars: slice/docket `contract.ts` 640-707 (`PlacingBar`), 803 (`FilingOwed`), 1016-1043 (`ToPublish`, `PublishBar`);
  `src/bars.ts` 23, 53, 103, 154; `src/publishing.ts` 82 (`weigh`), 123 (`RECEIPT_BARS`), 209, 254, 264 (`mayPublish`);
  `src/reads.ts` 52, 96, 126; `src/placing.ts` 102, 118; `src/withdrawal.ts` 19. slice/docket-signing `contract.ts` 398,
  582-598, 678-702; `src/prepare.ts` 165, 216. `edge/words` `codes/slice-docket.ts` 33.
- What a receipt is for: slice/docket `src/fitting.ts` 82-90; slice/docket-signing `src/prepare.ts` 309-323 and
  `contract.ts` 598 (`ReceiptNotFitting`); slice/public-docket `contract.ts` 583 (its `reason`); `edge/words`
  `refusals.ts` 3590.
- What senders are told: slice/docket-inbox `contract.ts` 318-348, `src/outside.ts` 30-36; `edge/words`
  `codes/slice-docket-inbox.ts` 26, 61, `src/protected.ts` 21.

## Measured (`share.mjs` here; ten draws each; lowest and highest share of the kept runs found)

| Letters | Pages of 2,500, head, cover | Pages of 900 | A number each 480 | 95% of it | 90% | 80% | Half | A tenth |
|---|---|---|---|---|---|---|---|---|
| 200 | 1 | 1 | 1 | .80-1 | .80-1 | .67-.83 | .33-.57 | 0-.17 |
| 400 | 1 | 1 | 1 | .91-1 | .82-.93 | .73-.85 | .42-.50 | .07-.15 |
| 1,000 | 1 | .97-1 | .93-1 | .94-.97 | .88-.91 | .78-.81 | .47-.53 | .06-.12 |
| 3,000 | .99-1 | .97-1 | .96-.98 | .94-.96 | .88-.91 | .78-.82 | .47-.51 | .08-.11 |
| 20,000 | .99-1 | .98-.99 | .97-.98 | .95 | .90 | .80-.81 | .49-.50 | .10 |

Taken: nine tenths. `false` is the like of `isLike`: fewer than two fifths of the runs less one.

## What part 1 settled in code (`packages/slice/case-checks/src/unfree.ts`, its head's table)

- `goes` of a pin: `itself`, `copy` or null. A copy is asked for unread words alone.
- `quoted` counts only where it couldn't be told; `whole` anywhere while the team has such a standard.
- `heldBack` and `whole` of an unseen or ungathered document are both null.
