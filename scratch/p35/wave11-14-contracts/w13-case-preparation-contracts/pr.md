The contracts of `slice/case-evidence`, `slice/case-checks` and `slice/case-preparation`, on paper: `slice/case-preparation` divided into three (harvest map §6 items 525, 528 and 529; wave 13 of `docs/engineering/slices/splits/ORDER.md`). Documents alone: three papers in `docs/engineering/slices/splits/contracts/` and the page of what is met, changed and owed, `docs/engineering/slices/port/owed/w13-case-preparation-contracts.md`. No package changes.

- `slice/case-evidence`: what the case of a draft would reach; for each document which file travels, what may be told of its source, what is covered and what confirms it; and how each member is credited.
- `slice/case-checks`: composing a case and judging it before anyone signs, with every check in one table; what moved since; the slots for outward acts and determinations.
- `slice/case-preparation`: the prepared case, held or void; where it stands; what the package that signs is given of it.

| Paper | Bytes, formatted | Bound to its code |
|---|---|---|
| `slice-case-evidence.ts` | 73,759 | 74,982 |
| `slice-case-checks.ts` | 88,611 | 89,557 |
| `slice-case-preparation.ts` | 47,472 | 48,712 |

**How it was checked.** By script, each of the 114 items of `main`'s contract stands in exactly one paper, but for those that are divided or that each piece needs, which the page names. The papers were read blind by readers who didn't write them; all 14 findings were real and all were mended. No second blind reading was made after the mends. The papers were type-checked together with every paper on `main`, with no error in these three. `main` was then merged in again without a conflict; it brought no change to a contract or to a paper, so nothing was run again. The size bound to code is worked out by script, since there is no code. No test applies.

**Contract changes.** None on `main`, so nobody must act; `canon merged --dry-run` raises no notice. What each user changes when the pieces land is a table in the page.

**Notices the papers meet,** which stay open until the code of the piece named closes them: `nhg82s7ke`, `nqety7pt7` (`slice/case-evidence`); `nrqwadcb6`, `n1psj4xka`, `npg7vb2t8`, `nq3g8n7s6`, `nxvmjcb0z`, `nf6xb9f2p` (`slice/case-checks`); `n6h98r47s`, `n1ns85q53`, `ncq1cdkmv`, `nd8qpwt1t` (`slice/case-preparation`); `n87qzr6va` (with the last of the three).

**Technical decisions, for harvest map §6.** *`slice/case-preparation` is divided into three: `slice/case-evidence`, `slice/case-checks` and `slice/case-preparation`.* On paper, for items 525, 528 and 529, decided by the session that wrote the contracts, under Bob's delegation (items 208 and 243); none of it Bob's words. (1) `VoidCause` stays with preparation, against the drawing, and what moved is `MovedCause` of checks. *Tradeoff:* two names. (2) A change told of something the case states voids it at once, uncompared. *Tradeoff:* some needless voids. (3) What only the preparer's session can work out reads `undetermined` until they call `settlePrepared` or sign. *Tradeoff:* a determination on the case waits too. (4) *Reading* of `4v8k5m`: a draft that gives a named person another basis or cites, or drops them, voids the case; its words alone don't. *Tradeoff:* preparing again. (5) `withheld_source_misstated` voids by `source_lapsed`. *Tradeoff:* joined members see that a source's standing changed. (6) Determinations are told after the closing commit, again until it is done. *Tradeoff:* for a moment an outcome still waits. (7) Ties are attested under the prepared case's id. *Tradeoff:* preparing again asks for the owner's word again. (8) A reason for relying on an unconfirmed document is judged as of preparing. (9) A hold on any case of a project stops a confidential expunging there, as in `slice/review-copies`.

**Left open.**
- Three reads beneath, before this family's code: `tiesMark` (`substrate/organisations`), `standingMark` (`substrate/analysis`) and `originsMark` (`slice/question-reading`). Then the names, and the three pieces: five pull requests, in the page.
- Publishing at a set time (`rab5ae`) is not promised here: Bob placed it after the beta (item 82).
- Technical, for the owner of `slice/project-stances`: `thinkingOf` takes what a case withholds by digest, while the design of `slice/case-signing` (C4) asks for ids. The papers follow the digests; one sentence of `composeCase` would follow a change.
- `slice/case-checks` has 440 bytes to spare under 90,000: whoever adds more cuts it first.
- Folding the canon (three package entries and their keys), and the rows of `ORDER.md`, `README.md` and `case-preparation.md`, whose words the page gives.
- Questions for Bob: none.

**Known faults.** None in the papers. The flaws of `main`'s contract named above stand until the code lands.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
