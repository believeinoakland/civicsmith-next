The contracts of the two pieces that `slice/content` is divided into, on paper, before any code moves (`docs/engineering/slices/splits/ORDER.md`, wave 7; harvest map §6 items 525, 528 and 529). Documents alone: nothing under `packages/` changes.

## What it does

- **Two papers**, made from the contract of `slice/content` on `main` (005108284; unchanged there since):
  - `slice/content`: the pieces everything cites, typings, members' confirmations, whether a passage survives into another copy, and observations;
  - `slice/renditions`: what is made from a document and is no evidence: the picture of a part, a translation, a covered photo, and the copies that travel in a published case.
- **What is owed**, by whom, the order of the jobs, and the words for the canon: `docs/engineering/slices/port/owed/w7-content-contracts.md`.

Sizes in bytes, as the papers stand, and as a contract bound to its code:

| Paper | Formatted | Bound | Checkers |
|---|---|---|---|
| `slice-content.ts` | 85,190 | 88,243 | two |
| `slice-renditions.ts` | 50,229 | 51,691 | one |

`slice-content.ts` stands about 1,750 under the 90,000 past which a contract is cut again, so whatever is added to it is measured first.

## How it was checked

- By script, each of the 174 items of the source stands in exactly one paper, 135 with their words unchanged but for the handle (`RegistrationRefused` stands in both, one for each start). 16 items are new.
- A blind check read the papers. All ten of its findings were real and were mended. Nobody has read those mends blind.
- The papers were type-checked with those of waves 4 to 6: no error in either. That run stops at errors elsewhere in its program, where the papers of other families part their handles and `fleet` lacks web types. `main` was merged in afterward without a conflict, and the type-check wasn't run again.
- No package's tests ran, since no package changed.

## Contract changes, and who must act

No contract on `main` changes. **Must act: none.** `canon merged --dry-run` raises no contract notice. What each user changes when the code lands is in the page under "Owed by others": `app/plane`, `edge/words` and `slice/standing` in the landing, `slice/inquiry` and the tests' worlds ahead of it, `ui/document` and `ui/find` after it, `slice/case-preparation` (a contract alone) and `slice/contradiction` at their own jobs.

## Technical decisions, as the text of a harvest map §6 item

> **`slice/content` is divided into `slice/content` and `slice/renditions`** (25 December 2026, decided by the session that wrote the contracts, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). (1) Whatever was answered or written after a wait asks again whether the document is held, seen and in use. *Tradeoff:* a call may be refused at its end. (2) Every covered copy lapses when its document comes to count otherwise, a member's or fetched, even one that shows nothing it shouldn't. *Tradeoff:* a case prepared just before asks for it once more. (3) A picture covered whole gives none of its words. *Tradeoff:* a passage quoted from it can't travel. (4) The packages that must forget an expunged observation are named at the start, and none is expunged while one has registered nothing. *Tradeoff:* `slice/standing` lands with the family. (5) One new feed, for observations alone. *Tradeoff:* nothing tells that a piece was made. (6) A passage read only in part says so, and may be confirmed for the words given (asked of Bob, `q5n1hj04j`). *Tradeoff:* a reader may take the B for the whole place. (7) A register's kept file gives no picture and no copy. *Reading* of `p454x5`. (8) The seal's secret and the marks travel in both kinds of copy. *Reading* of `j69h1r`: neither names a source. (9) A passage smaller than a unit isn't built. *Reading* of `3sz03j`.

Smaller ones: `place_without_text` stays one code, with `no_text` or `not_read` as a fact beside it, so a reader of the code alone doesn't tell them apart; `readInPart` is asked anew for a piece of the current reading, at one question of `intake/text` for each piece shown; three fields of `ContentStart` may be left out for a time, so no starter for tests is needed.

## Questions for Bob

- `q5n1hj04j` on `4s7mpn`: may a member confirm a passage of which only a part was read? Decided yes, on paper, while he is away.

## Left open

- Before the family's code: wave 6, the tests' worlds and one line of `slice/inquiry`. The page has the order.
- `observed` and `attestation` may name who told a member something. Whether they travel locked in a complete copy waits for `qs50tj6m6`; the page lists them for whoever holds it.
- The door gives a picture as bytes alone, so each screen that shows one shows the limit on its use beside it. `ui/document` is owed that.
- `ORDER.md`, `splits/README.md` and `splits/content.md` don't have the new figures yet. What changes in each is in the page, for the coordinator. The words for the canon's entries are there for the architecture role.

## Known faults

None in the papers. Two flaws on `main`, in code this pull request doesn't change, were raised as notices:

- `nnvqx8dy3` on `slice/content` (`coverDocument`): a covered copy, a mark on a photo and what an archive holds are written after a wait without asking whether the document is still held, so one expunged meanwhile leaves an address or a mark behind. The paper promises the mend.
- `np4yqcjs2` on `slice/contradiction` (`startContradiction`): what was said of a passage of an expunged observation stays. Its job in wave 9 mends it, by the feed promised here.

## Notices

None is closed by this pull request. The papers meet these in their words, and the pull request that brings the code closes them: `nc9mbjwqb`, `nef1zrp7e`, `n0fy78zga`, `nz4zhhww6` and `nnvqx8dy3`, all on `slice/content`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
