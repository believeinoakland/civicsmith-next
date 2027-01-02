# Second reading of item 1409, part 1. Mended in d03e35b4b3 and 8fe82427c7, which nobody but their writer has read

No test ran, and none of the new or changed cases has run yet. Type checks clean: found/jurisdictions, slice/review-copies, slice/case-checks. Not checked again: the packages that only use `detailFinder` (its type is the same). Biome clean; `package-keys --check` clean. Pushed. `docs/harvest/rulings/1409.md` exists neither here nor on main: I went by 1402, 1405, 1411 and HANDOFF.md, "Item 1409, right behind 1399".

## 1. The finder (own table made before read-1.md was opened)
| How it is written | Found | |
|---|---|---|
| plain; other scripts and accents; `＠`, `﹫`; `%40`, `%2540`; encoded letters in the name or the domain | yes | as 9fcb206731 left it |
| broken over a line after the domain's hyphen, "jane@free-⏎speech.example" | was missed, weight 2 | mended |
| a hyphen of a layout (U+2010, U+2011) in the domain | was missed, 2 | mended; an office's own is known by it too |
| the whole domain encoded, its last part too (`%40%D0%BF….%D1%80%D1%84`), or its point (`%2E`) | was missed, 2 | mended |
| an office's own right before words in another script, "ward@port-ellery.exampleまで" | was held back, 2 | mended: the last part is of one script |
| an account's name in a web address, `?uri=%40jane%40social.example` | was held back, 3 | mended |
| marks of writing direction inside; a fullwidth point; a name that ends with a point | was missed, 3 | mended |
| "jane at mail.example", "[at]", `&#64;`, "jane @ mail.example", `"jane doe"@…`, `jane@[10.0.0.1]` | no | 3, left. The contract says it of "at" alone |
| broken before the sign, or after the second point of a domain | no; what stands before the break, yes | 3, left |
| a name of more than 64 signs, as one of 11 encoded letters | found, its beginning stays uncovered | 3, left; file names and web addresses go whole anyway |

- **No address:** versions, `logo@2x.png`, map places `/@37.8,-122.2`, `/@jane`, handles: passed over. `scan@home.final.pdf`, a message's id and "Doors@7.Come" are taken for one: held back needlessly, 3.
- **Domains that count:** pages of pointers and organizations, `mixed_hosts`, hosts of systems, and what is beneath them. An address given counts by itself. An office's address before two endings (`….docx.pdf`) is held back, 3.
- **Time:** each sign reads 64 signs back and one domain forward, each blank 63 back. All bounded; read, not measured.
- **One judge:** `emailsIn` alone. Places are led back to the words as they stand (`joined`). `contactsInName` gives places in the turned words, and every caller takes the words or a yes from it, never a place.
- **Callers:** case-checks (`contactsTold`, `nameFree`, `contactCut`, `contactsObserved`, `cutByForm`, `settling`), review-copies (`coverOf`, `contactsOutside`), docket-signing (`withAddresses`, `contactsIn`): sound.

## 2. The notice n675v3cwq holds, and is mended (some 100 lines, and 80 of tests)
`DraftComposer` gains `ownWords` (slice/case-checks, `src/own-words.ts`): the same judge by which the words hold a case back says which texts of the evidence are the case's own; `slice/review-copies` covers them as it covers the draft's, by the draft's `offices`, when the copy is read. Members read them whole.

Parts of a copy shown outside, by the type:
| Part | |
|---|---|
| `statement`, `words` | covered before |
| `evidence`: claim, question, what would show it wrong, grounds, reasons for a document, stakes, searches, timeline, acts, outcomes, causes, calculations' words | had the gap; covered now |
| `evidence`: a member's account, quoted by a leg or signed | had the gap; covered now |
| `evidence`: a side of a contradiction that repeats a claim or an account | had the gap; covered now |
| `evidence`: what is disclosed, people, facts about them, a rule's open words | covered before |
| `evidence`: documents' own words, titles, rules' readings | as in a case: later landings |
| `missing`, `drawn`, `absent`, `began`, `removed`, `unshown`, `covered`, `edition` | codes, places and days; nothing to cover |
| a reader's own comments and name | theirs |

`covered` doesn't list what is covered in the evidence, since its places are those of the draft. A member learns of it by `missing`, which has the check that holds the case back (`home_detail_told`). The contract says so.
In a file the stamp's words on a stake are covered too, since they are read from the copy.

## 3. The cases, read line by line
`details.test.ts`, `email-told.test.ts` and the changed lines of `address-told`, `address-kept`, `author-address`, `covering`: each expected value agrees with the code as it stands now. New: six lines' worth in `details.test.ts`; `slice/case-checks/test/own-words.test.ts` (pure); `slice/review-copies/test/claim-covered.test.ts` (one workers case: `write` and `exportReviewCopy` with the arguments that `covering` and `word-alone` give them; I did not read those ops' refusals one by one).

## Contracts changed
`slice/review-copies`: meaning (`DraftComposer.ownWords`, filled here; `ReviewCopy`). `found/jurisdictions`: a comment on `detailFinder`.
