The contract of `slice/assistant` on paper, brought into line with its design (`contracts/assistant-build.md`), the papers of waves 8 to 14 and the rulings since (harvest map §6 items 482, 497, 528, 529, 556 and 597), and divided in four. Documents alone, and no package changes: the four papers in `docs/engineering/slices/splits/contracts/`, the drawing of the cut, `docs/engineering/slices/splits/assistant.md`, and the page of what is met and owed, `docs/engineering/slices/port/owed/six-assistant-contracts.md`.

- **Four packages.** `slice/answer-check`: whether what an AI says may be shown or proposed. `slice/run-kinds`: what may be asked, and what each kind of run may use. `slice/run-web`: a run's searches, the pages it reads and the addresses it was shown. `slice/assistant`, above them: everything from a member's asking to the end of a run. Nothing is asked upward.
- **One place each** for whose a run is, what a call may see of it, how it stands, silence, what counts to a bound, proposing, and what is held of a run's words.
- A member who left a project, or lost sight of a document, keeps only the sentences of an answer that rest on nothing hidden from them (item 597).
- An address counts as shown to a run only where a document's own words or a page show it, never an AI's words; what a redirect leads to is covered while the run is open.
- What was proposed just before a stop is looked for before it is sent again, or the op is given as no tool.

| Paper | Bytes, formatted | Bound to its code | Checkers |
|---|---|---|---|
| `slice-answer-check.ts` | 16,761 | 17,170 | one |
| `slice-run-kinds.ts` | 14,935 | 15,079 | one |
| `slice-run-web.ts` | 27,736 | 28,732 | one |
| `slice-assistant.ts` | 84,261 | **86,419** | two |

The bound sizes are computed, not built. `main`'s contract is 95,479 and 97,770; undivided, the new one would be some 135,000 (worked out, not measured).

**How it was checked.** All 118 items of `main`'s contract stand: 37 word for word, 3 but for a citation, 16 but for a name, 62 changed; 43 are new. The four were type-checked in a scratch copy with the other papers, capture's family as it landed, and every slot they fill: no error is in any of the four. 51 errors stand in other papers and packages of that mixed tree, and weren't traced. No import cycle; every citation's title is the canon's. A reader who didn't write the papers made 21 findings, and all are mended; the mends haven't been read blind again. No test applies, and none was run.

**Contract changes.** None on `main`, and nobody uses the package, so nobody must act; `canon merged --dry-run` raises no notice. What `app/plane`, `edge/words` and `ui/ai` change when the code lands is on the page.

**Notices.**
- *Met on paper,* open until the code closes them: `nkvnce66w`, `nc8yv90eh`, `ndqvncn7g`, `n62nveayj`, `n6ymnv4nf`, `nzmj9vjs0`, `nny38n1pz`, `n6pdrxsvh`, `ntgwkbxrk`.
- *Raised by this unit,* for the job beneath, before the assistant's code: `nryf4t7xw` (`fleet/agent`: how long one call may last isn't in its contract) and `n95s96ker` (`intake/review`: a suggestion sent just before a stop can't be found again).

**Technical decisions, for harvest map §6.** *The assistant is four packages, and an answer keeps for each reader only what they may still see it rest on.* On paper, for items 482, 497, 528, 529 and 597, decided by the session that wrote the contracts, under Bob's delegation (items 208 and 243); none of it Bob's words. (1) Three pieces go beneath, with no slot upward. *Tradeoff:* some fifteen functions of `slice/run-web` have one user, and it is only as true as what it is told. (2) A reading of item 597: a sentence stays only where all it rests on may still be read, it passes the check against that alone, and each of its words stands there, in what the member asked, or in a list of joining words. *Tradeoff:* most joining sentences go. (3) That something was left out is said once, without a count, and a bound that ended such a run isn't named. *Tradeoff:* the member learns less of why it ended. (4) The root says of each of some hundred tools what its words are of. *Tradeoff:* one thing more to state for each. (5) A call counts as under way for 25 minutes from its leave. *Tradeoff:* a worker lost in a call is noticed 15 minutes later. (6) A step that outlasts its bearer's hour is begun again. *Tradeoff:* one longer than half an hour may be paid for twice, within the run's bounds. (7) An op whose open proposals can't be found again is given as no tool. *Tradeoff:* until `n95s96ker` is settled the assistant can't suggest a held copy for a question.

**Left open.**
- For Bob, decided as recommended meanwhile: `qvh9kvwwa`, the cut in four; `q97rryc59`, an answer in a language the check has no lists for; `qwfc7128e`, how long work waits for its member.
- Beneath, in one job: the two notices raised above, and `kernel/credentials`' bounds of a term, in words, which blocks nothing.
- The code, in five pull requests, in the order the page gives.
- For the canon, worded on the page: `fzfabr` reworded and an entry for each of the three new packages; `r5nsz0` once Bob agrees. The lines for `splits/ORDER.md` and `splits/README.md` are on the page too.

**Known faults.** None in the papers. The flaws of `main`'s contract that the notices name stand until the code lands; no code of this package exists.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
