The contracts of the two pieces that `slice/publication` is divided into, on paper, before any code moves (`docs/engineering/slices/splits/ORDER.md`, wave 5; harvest map §6 items 525, 528, 529 and 532). Documents alone: nothing under `packages/` changes.

## What it does

- **Two pieces**, made from the contract as pull request 401 has it, with what `main` changed since:
  - `slice/public-docket`: the entries of a published case's docket and all that an entry does: stamps, withdrawals, court orders, deletions, which documents an order names, and whether a case's numbers are sure after an older copy is put back;
  - `slice/publication`: editions of cases and findings, their files, the case file, serving what is published, and the feed.
- **New in the contracts:**
  - A document is judged as one in whichever form it is carried, and two documents of the same bytes are one. What is published is asked of the record by two readers, `CaptureReader` and `ContainersReader`, and kept.
  - By item 606 a document is deleted alone and the edition stays (`document_deletion`). An edition is deleted only for an order that names it whole.
  - Also `response_withdrawn`, `endOfGrant`, `foreseeEdition`, `removedFrom`, `publishedPlaces`, `NumbersStand`, `settleNumbers` and `settleFinding`; and the slot by which the docket asks publication (`EditionsAsked`).
- **What is owed**, by whom, and how the code is to be moved: `docs/engineering/slices/port/owed/w5-publication-contracts.md`.

Sizes in bytes, as the papers stand, and as a contract bound to its code:

| Paper | Formatted | Bound |
|---|---|---|
| `slice-public-docket.ts` | 87,325 | 89,705 |
| `slice-publication.ts` | 81,921 | 84,802 |

Both pass 75,000, so each has two checkers. `slice-public-docket.ts` is so close to 90,000 that anything more added to it means another cut.

## How it was checked

By script, of the source's 165 items 164 stand in exactly one paper, 107 with their words unchanged; `CauseUnknown` is gone, since an entry now names its cause itself. A blind check read the papers against the source and the canon: its 14 findings were all real, 13 are mended, and one (what readers see after an older copy is put back) is stated in the contracts and put to Bob. The two papers were type-checked together with the papers of waves 3 and 4 in the contracts' place, with no error in either. `main` was merged in again since, without a conflict, and brought only documents. No package's tests ran, since no package changed.

## Contract changes, and who must act

No contract on `main` changes. **Must act: none.** `canon merged --dry-run` raises no contract notice. What each user changes once the pieces land is in the page, under "Owed by others".

## Technical decisions, as the text of a harvest map §6 item

> **`slice/publication` is divided in two: `slice/public-docket` and `slice/publication`** (25 December 2026, decided by the session that wrote the contracts, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). (1) Documents of the same bytes are one document, asked of capture by two readers and kept in one table. *Tradeoff:* the plain digest of a sealed original lies in the published scope, shown to nobody. (2) An order's documents are found again at each judging. *Tradeoff:* queries for each standing order. (3) One entry deletes a document from one edition, or from every one through the newest. *Tradeoff:* another case needs its own entry. (4) A deletion takes the original, copy, text and the archives known to hold it. *Reading* of `693q64`. *Tradeoff:* an archive that came with a sibling goes too. (5) Which deletions wait is publication's, told by the slot in the entry's commit. (6) Publication passes on none of the docket's items. (7) `removedFrom` names as `next` the newest later edition that stands and from which nothing was taken. *Tradeoff:* it may skip the one directly after. (8) After an older copy is put back, a case stays readable with a warning, and nothing new is numbered until an owner has compared it, each older finding once. Asked of Bob as `qpbfggyy6`. *Tradeoff:* until then what a lost order withheld is shown again. (9) Two landings: the division first, then item 606's items with `slice/docket`'s act. *Tradeoff:* an edition stays deletable as unlawful to hold until the second.

## Questions for Bob

`qpbfggyy6`, on `krb8v7`: raised in the viewer, decided meanwhile as (8) above. Whoever writes the code looks for his answer first; it is cheapest to change before then.

## Left open

- **After an older copy is put back**, what a lost court order withheld, or a lost deletion took, is shown again until an owner settles the numbers and places the entry again. The contracts say so where it applies, so they promise nothing else; but `t5w5rx` and `693q64` name no such exception, and whether to hide such cases meanwhile is `qpbfggyy6`.
- An archive that the record doesn't know to hold a document isn't found by an order or a deletion. The contract states this limit.
- Whether a calculation's table goes with a deleted document is open as `q9v5vr4zg`; meanwhile it stays.
- The words for the canon's entries `jc4gqp` and `x6f6q1` are in the page, for the architecture role, before a piece lands.
- The lines for `ORDER.md`, `splits/README.md` and `splits/publication.md` are in the page, for the coordinator.
- Before the code lands: two jobs for the tests' worlds and users, described in the page. `slice/publication` lands after `intake/withholding`, for a type.

## Known faults

None in the papers. These are of the code on `main`, which this pull request doesn't change. Each is mended in the papers' words and stays until the code lands:

- `nsge677kq`, `n66wnxbqy`, `n8a83rg7f`: a document that a court ordered withheld can go out again, or stay readable, under its other fingerprint; and what was deleted as unlawful to hold can be published again.
- `n7h0qgxn4`: a whole edition is deleted for one document in it.

## Notices

None is closed by this pull request. The papers take these, and the code's pull requests close them: the four above, and `n2vk7fsz0`, `n3vg8j359`, `npjqhxfv2`, `njm2e91yz`, `n4v0831jb`, `npwfm597n` and `nmywcqzx0`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
