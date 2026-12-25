The contract of `slice/case-signing` on paper, brought into line with its design (`contracts/case-signing-build.md`), the papers of waves 8 to 14 and the rulings since (harvest map §6 items 482, 497, 528 and 529). Documents alone: the paper `docs/engineering/slices/splits/contracts/slice-case-signing.ts`, additions to two papers of wave 13 beneath it, and the page of what is met and owed, `docs/engineering/slices/port/owed/six-case-signing-contracts.md`. No package changes.

- An owner signs the case they prepared once; its files are carried, a source's withdrawal is asked last, and the edition is published. Who may act, where a signing stands, a file carried, the last road and what follows publishing are rules in the head.
- Publishing at a set time is out (item 521 (1) (e)); the page lists what it had, for the day it comes back.
- `slice/case-preparation` gains `preparedWithheld` and `slice/case-checks` gains `CaseComposed.withheld`: without them nothing could be judged to tell of a withheld source. `RecheckDetail`, `PreparedShown`, `CaseAsked` and `CASE_PREPARATION_PACKAGE` say more. A wave 13 branch begun from those papers as they stood at `c3aa3bc9f` must take these.

| Paper | Bytes, formatted | Bound to its code |
|---|---|---|
| `slice-case-signing.ts` | 51,415 | 52,521 |
| `slice-case-checks.ts` | 88,889 | some 89,840 |
| `slice-case-preparation.ts` | 49,723 | some 51,000 |

`slice-case-checks.ts` has some 160 bytes left under 90,000: whoever adds more cuts it first. No cut is asked now.

**How it was checked.** By script, of the 50 items of `main`'s contract 11 stand word for word, 26 are changed, 13 are gone and 6 are new. A reader who didn't write the paper made 14 findings; all were real and all are mended, and it hasn't been read blind again since. It was type-checked with every paper on the branch's base (`ad953ee07`), with no error in the three papers; `openRequestsFor` of `slice/action-dates` fits its slot. `main` was then merged in without a conflict, and nothing was run again. Bound sizes are worked out by script. No test applies.

**Contract changes.** None on `main`, so nobody must act; `canon merged --dry-run` raises no notice. What each user changes when the code lands is a table in the page.

**Notices the paper meets,** each read, which stay open until the code closes them: `nczn60sdx`, `nfkf51p9g`, `n83t174zr`, `ndjefycm8`, `nnkqn7m54`.

**Technical decisions, for harvest map §6.** *`slice/case-signing` publishes while its signer is there, and keeps what tells of a withheld source by digest.* On paper, for items 482, 497, 528 and 529, decided by the session that wrote the contract, under Bob's delegation (items 208 and 243); none of it Bob's words. (1) `stopped` is read before `published`, against the design. *Tradeoff:* every stop asks the published record in the same turn. (2) What is withheld goes by the record's own digest, given to nobody. *Tradeoff:* one more read of `slice/case-preparation`. (3) Something judged since the case was prepared, or an edition since that withholds another source, refuses the publishing (*reading* of `98qhc1`). *Tradeoff:* some needless preparing again. (4) Judgments that a thing tells of no source add up over cases, and a copy put back drops them. *Tradeoff:* owners judge again. (5) What was judged travels for administrators only. *Tradeoff:* from a reduced copy, thinking reads as closed until judged again. (6) A call carries at most 2 GiB and 5,000 files, neither measured. *Tradeoff:* a password for each further batch (`qrk9qxynb`). (7) Why a signing stopped is told whole only to an owner who may see all of the case. *Tradeoff:* other members ask an owner. (8) A check that can't be told is refused before signing, and stops nothing after. *Tradeoff:* the preparer settles it by an act of their own. (9) A waiting signing is looked at hourly. *Tradeoff:* up to 24 small firings. (10) `OpenRequest` is taken from `slice/action-dates`. *Tradeoff:* this contract lands after that one's.

**Left open.**
- For Bob, decided as recommended meanwhile: `qrk9qxynb`, on `28se92`: a large case is published only while its signer keeps Civicsmith open or comes back within 24 hours.
- The code, in two pull requests after the code of waves 5, 8, 12 and 13: the contract, then the code with `app/plane` and `edge/words`. The speed of the digest is to be measured then, which may move the 2 GiB.
- Fetching again the parts of a page that an earlier copy stood in for: put off until the package stands (item 521 (1) (d)), and not promised.
- The fold of `6b2qe8`, whose words the page gives.

**Known faults.** None in the papers. The flaws of `main`'s contract that the notices name stand until the code lands; no code of this package exists.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
