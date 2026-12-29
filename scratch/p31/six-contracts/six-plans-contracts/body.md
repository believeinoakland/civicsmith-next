The contract of `slice/plans` on paper, brought into line with its design (`contracts/plans-build.md`), the papers of waves 8 to 14 and the rulings since (harvest map §6 items 482, 497, 528, 529, 556 and 598), and divided in two. Documents alone, and no package changes: the papers `slice-plans.ts` and `slice-plan-replies.ts` in `docs/engineering/slices/splits/contracts/`, the drawing of the cut, `docs/engineering/slices/splits/plans.md`, and the page of what is met and owed, `docs/engineering/slices/port/owed/six-plans-contracts.md`.

- **Two packages.** The plan with its matters, options and scenarios stays in `slice/plans`. What the assistant or a member proposes, the runs that recording a reply starts, the plan's line of time and what the profile sets beside legal options go above it, to `slice/plan-replies`.
- **One place each** for who sees a plan, what is withheld, what was done about a matter, how a phase starts, the plan's own days, how a mark stands, and what a refusal tells.
- A suspected matter becomes the determination that settles it, with its options and what was done, and one named in error can be undone.
- What a call may not see is never lost when an option or a scenario is written again. Where something is hidden the answer says so, except a cure, which reads as none.
- A mark says after which reply it came, and is given only to somebody who may see that reply and what the change turned on.
- A day goes only to a member who may see what it is on.

| Paper | Bytes, formatted | Bound to its code | Checkers |
|---|---|---|---|
| `slice-plans.ts` | 87,721 | **89,972** | two |
| `slice-plan-replies.ts` | 29,522 | 30,664 | one |

`main`'s contract is 88,390 and 90,755. Undivided, the new one would be some 105,000 (worked out, not measured). The lower one has 28 bytes left under 90,000: nothing is added to it without a cut first.

**How it was checked.** Of the 136 items of `main`'s contract 57 stand word for word, 9 lose only citations, 69 are changed and 1 is gone (`registerOpened`); 28 are new. Both papers were type-checked in a scratch copy with the other papers, the package's test of types, `slice/assistant`'s contract and every slot they fill: no error is in either. A reader who didn't write the papers made 17 findings. All are mended but part of one, on citations, rejected for the reason in (9) below; the mends haven't been read blind again. Of the contracts beneath, only `kernel/record`'s has changed on `main` since. No test applies, and none was run.

**Contract changes.** None on `main`, so nobody must act; `canon merged --dry-run` raises no notice. What `slice/assistant`, `edge/words`, `ui/find` and `app/plane` change when the code lands is on the page.

**Notices the papers meet,** which stay open until the code closes them: `nemag8xpe`, `n4tscx3jk`, `np8r8egk5`, `nxm14zc0f`, `n2t9pdhcp`, `ntyfccyqs`, `n81m164bb`, `n8r7adkta`.

**Technical decisions, for harvest map §6.** *A plan and what is proposed for it are two packages, and a plan tells no reader what is hidden from them.* On paper, for items 482, 497, 528 and 529, decided by the session that wrote the contracts, under Bob's delegation (items 208 and 243); none of it Bob's words. His answers govern: `qc5c2wp2h`, `q8gesdqj9`. (1) The upper package reads the lower; no slot leads up. *Tradeoff:* eight functions beneath are written for the upper one. (2) A cure that the reader may not see is as none, as `slice/determinations` has it, where the design had "undetermined". *Tradeoff:* two members read one matter differently. (3) What is wanted of a matter isn't searched. *Tradeoff:* it is found on the plan's page alone. (4) That a determination judged the same act as a question is the member's word. *Tradeoff:* a wrong one has to be noticed and undone. (5) A review over a plan that moved is kept and settles no mark. *Tradeoff:* the marks wait for the next. (6) A proposal set aside doesn't leave with a team's copy. *Tradeoff:* nobody sees it in a copy put back. (7) A phase with neither checkpoint nor option is over the day it starts. *Tradeoff:* it holds nothing back. (8) The bound of 50 matters counts those the caller sees. *Tradeoff:* a plan can hold a few more in all. (9) A key is cited only at the item that makes its promise (`jjnbmj`), so 41 citations go. *Tradeoff:* a refusal's own comment no longer names its key.

**Left open.**
- For Bob, decided as recommended meanwhile: `qc5c2wp2h`, when a phase starts; `q8gesdqj9`, the cut.
- That the root can make `ShortReader` (how far an accepted finding falls short) from the contracts the page names rests on reading alone. A matter's support can't be asked within a transaction, and nothing needs it there.
- The code, in three pull requests, in the order the page gives. Nothing is owed beneath.
- For the canon, worded on the page: `sjx0qb`, `kb1zwa` and `7px9v2` reworded and an entry for `slice/plan-replies`; `ztvdcy` once Bob agrees. The lines for `splits/ORDER.md` and `splits/README.md` are on the page too.

**Known faults.** None in the papers. The flaws of `main`'s contract that the notices name stand until the code lands; no code of this package exists.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
