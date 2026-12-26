The contract of `slice/escalation` on paper, brought into line with its design (`contracts/escalation-build.md`), the papers of waves 8 to 14 and the rulings since (harvest map §6 items 482, 497, 528, 529 and 598). Documents alone, and no package changes: the paper, `docs/engineering/slices/splits/contracts/slice-escalation.ts`, and the page of what is met and owed, `docs/engineering/slices/port/owed/six-escalation-contracts.md`.

- **Two endings** (item 598 (b)): "restored", and "no breach", which says who judged anew, when and why, and is never told as something put right.
- Whether a stage may be proposed, what of an attached action a call sees, which replies wait, which norms are pursued and what restored each stand once each, as rules in the head.
- An office's reply waits until an evaluation names it, and declining a stage answers only the facts it was declined on, so that no answer is passed over for good.
- A published case tells of an attached action only once something was sent under it, and of nothing that rests on an unpublished finding.

| Paper | Bytes, formatted | Bound to its code |
|---|---|---|
| `slice-escalation.ts` | 65,590 | 67,385 |

`main`'s contract is 48,422 and 50,272. One package, one checker; no cut is needed.

**How it was checked.** By script, of the 78 items of `main`'s contract 39 stand word for word, 24 are changed in words or citations alone, 14 in their code too, and 1 is gone; 3 are new. Every canon line has its entry's title. It was type-checked in a scratch copy with the other papers and the contracts of `slice/plans` and `slice/filings`: among these the one error is `TeamCopyKind`, which `kernel/store` is still to get and which is missing without this paper too. The copy also shows errors in packages that this doesn't touch, mostly under `packages/fleet`. A reader who didn't write the paper made ten findings; all were real and all are mended, and it hasn't been read blind again since. `main` was then merged in without a conflict, and no paper that this one counts on had changed. No test applies, and none was run. Source sizes on the page are estimates.

**Contract changes.** None on `main`, so nobody must act; `canon merged --dry-run` raises no notice. When the code lands, `slice/plans`, the only user, compiles unchanged and adds `ended` in its own paper; the page has the table.

**Notices the paper meets,** which stay open until the code closes them: `n8hfsx3v3`, `n6gg5r8h0`, `ne97yxsmq`, `npaewvjgj`, `n71yx1faq`, `ncp3tfywf`, `ncvmgtagf`, `nda0r8wpa`, `ngbd0v77z`, `nkqygqs1w`, `nsmqwa96x`. Three points are met otherwise than the design says, with the reasons on the page: (1), (2) and (3) below.

**Technical decisions, for harvest map §6.** *In `slice/escalation` a reply waits until a judgment names it, and an escalation has two endings.* On paper, for items 482, 497, 528, 529 and 598 (b), decided by the session that wrote the contract, under Bob's delegation (items 208 and 243); none of it Bob's words. His answers govern: `q0qa8n273`, on `kx7enk`; `qk0f223vx`, on `v2vz12`; `q4s27xpmw`, on `jd70fs`, for (1). (1) A reply waits until an evaluation names it. *Tradeoff:* a mere acknowledgment has to be named too. (2) A decline of a stage answers the facts it was made on alone. *Tradeoff:* whoever declined is asked again at each further reply or sending. (3) *Reading* of `8fq4m4`: an action may be attached for any norm pursued, one now found complied with too. *Tradeoff:* an office may be asked to act on a rule kept again, by a member who says why. (4) An evaluation stays in force though its reply was taken back. *Tradeoff:* the next stage stays proposed until a member evaluates again. (5) What is dated less exactly counts by its last possible day, or by the day it was recorded if earlier. *Tradeoff:* a stage may be proposed a little early. (6) The attaching of an action of no project isn't published. *Tradeoff:* the record of actions is short of a step. (7) A published record names the office as read when the escalation was opened. *Tradeoff:* after a correction it can differ from the rest of the case. (8) Of an ending by a cure that the reader may not see, the page shows nothing as restoring that norm. *Tradeoff:* only the ending's own reason can tell. (9) A published act names the office and no norm. *Tradeoff:* two escalations against one office in one project are told apart by their days alone.

**Left open.**
- For Bob, decided as recommended meanwhile: `q0qa8n273`, what a published case tells of an ending "no breach"; `qk0f223vx`, one rule never broken and another put right; `q4s27xpmw`, whether one judgment covers several answers.
- The code, in two pull requests (the contract, then the code), after the contracts of `slice/determinations`, the action family and `slice/project-stances` are on `main`.
- Owed beneath, before the code: `officeReadAs` of `substrate/organisations`, asked already by the page of `slice/determinations`.
- For the canon, worded on the page: `ksjztj`, `jd70fs`, `s0wwq3` and `62dj9f` reworded, `vgb53y` settled, `pwvwan` retired with the code. The size for `splits/README.md` is on the page too.

**Known faults.** None in the paper. The flaws of `main`'s contract that the notices name stand until the code lands; no code of this package exists.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
