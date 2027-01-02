# claude/sm-b9-aide-mends: the mends of both blind readings but read-j1's number 3 (27 December 2026)

The commits: a move set for later and what a run's member is told; work handed over, tools, drafts and offers; the owed page; and a merge of origin/claude/sm-b9-aide (34055d33a), whose one conflict (app/plane `src/tools.ts`) is settled with both sides kept. No real AI was asked. No pull request.

## Decisions, worded as rulings (technical, the session's; none of it Bob's words)

1. **Whose account may pay unasked is said in one place** (read-j1 2). `slice/ai-use` says it: who paid for the act so far, who comes first where nothing was paid, or whom the member agreed to. `choose` goes by it, and `others` tells it of each account (`payerAgreed`). A move set for later goes to one of those, or to the member's own account, which pays because they set it so. That is kept as agreed as the run moves, not before, so a move that never comes lets nobody pay. `payer` in the kept wait is gone. *Tradeoff:* a move to an account whose provider rules out unattended work waits for its member all the same, if nobody is there at its instant.
2. **The address for the member's own browser goes with the words of a search** (1).
3. **A step to be chosen for again names no account** (4): nobody refused it room.
4. **Which account stopped a run stands with the answer it was at, and leaves with no copy** (5). The column is gone. *Tradeoff:* a run put back says no account.
5. **A quote of work handed over names the use of the op that receives it** (6).
6. **The registers' assisted part is given once its own wait ends, and not before** (read-j2 1). It waits for several AI providers to be supported, tested and judged to work (`3gq50j`), which isn't this landing. One function, `ofRegisters`, holds back the two looks, the proposal, the kind of work and the offer by `REGISTERS_WAIT.assisted`; `registers` stays. The owed page says what the release that ends the wait must do besides: `slice/registers` refuses the assistant's class in four reads whatever the wait says, and the bytes are measured again.
7. **No draft for the content of a bias set** (2), since each statement holds its justification (`hvxmph`, `tm2t8x`).
8. **A request concerns what a run must be over to do it** (3). To read a document: the project it is for, else its question, unless the document is limited to projects itself, else the document. To judge pairs or name respects: the first of the member's projects in whose sight alone all of it is there; none where none is needed. `mayHandOver` is asked for the project that the run would be over, and a document to be read is held to that too. *Tradeoff:* what lies in two projects at once no run does; a member does it, or asks for each apart.
9. **A comparison is known again by all of it** (4): portion (trimmed, as its owner spells it), readings (`below_benchmark` is `diverges`), notes, `unanswered`. A note withheld is left out of what is compared.
10. **A tool goes to the parts that can name what it takes** (5): `surfaceNoticed` to `check` and `explore`, `suggestResponse` to `extract`. The like, found here: `investigate` had `proposeForTheme` and no `themes`; it has them now. `ask` has `guidesInForce`, and gives up `progressOf` and `readProvision` for it: 29,960 bytes of 30,000. A procedure guide asked for as work is `check`, which reads those in force. *Tradeoff:* asked in plain words to change a procedure guide, the assistant can still only propose one that names no guide it was written from; `procedureGuides` (904 bytes) would cost `ask` two more looks.
11. **What a member had done already is no proposal of a run's** (6): a passage a member marked, and the like, a conflict a member flagged (`proposeJudgment`).
12. **A named request and a watch are offered no more** (7, as decided); `followSubject` stays; the comment says why.

## The seven owners whose `same` had not been read in code
norm-binding, organisations, time, guides, contradiction-acts, interpretation, bias: each lists what was sent as sent, or trimmed, and what each fills in or changes else (a relation's missing reason, a date given as text, a blank subject) its form doesn't let an AI send. No fault. `recommendRespects` makes no second of the same respects.

## Raised as flaws (on main today)
- intake/review `suggestHeldCapture`: doesn't say that a member took the suggestion up already.
- slice/bias `Statement`: a justification takes a machine's draft mark.
- slice/filings `ResolutionAsked`: so does a member's reason why a sentence stands.
Texts: `notices/`.

## Tests
Added or widened only where nothing else proves it: a move whose instant comes with a payer to agree to; the search's address after the member left; the quote of a guide asked for; the project a request is asked of; what a pair concerns, and a conflict between two projects' conclusions handed to no run; a comparison's other parts; a member's passage. `pnpm check` of slice/ai-use, slice/assistant, slice/contradiction-acts, intake/interpretation and app/plane passed on the merged tree (.turbo/check-1798380900584.log); slice/restore, edge/words, ui/document, ui/home and e2e/journeys type-checked only.

# After the blind reading of the mends (Port B #9; faults in read-mends.md, all mended)

These hold over 1, 8 and the tests above where they differ.

13. **The agreement to a move set for later goes with the pick** (fault 1). It is kept as `picked_payer`, counts only while that account is asked for, and goes when the pick does: where the provider is back at the instant, or later, a change of payer is asked anew. A pick by hand agrees to nobody.
14. **A request that no run over its project, or over the record, could read is `request_absent`** (2). `slice/assistant` judges it for every kind of work by the judge that a member's own asking already meets (`runMayRead`), after what is kept from AI and before anything is opened.
15. **What keeps its material from AI counts as a request is handed over** (3): `app/plane` gives `keptAway` with the sight, and `mayHandOver` of `slice/contradiction-acts` goes by it.
16. **Of several projects that would do, one the member has joined is taken** (4), for pairs and for a question limited to several.
17. **A reading whose question and document are both limited concerns a project of the asker's in both** (5). The contract of intake/interpretation stands at 99,507 bytes, as before.
18. **The assistant takes no judging of pairs nor naming of respects until a test measures them** (6), as with the registers: every such proposal is refused `judge_untested` today, after its run was paid for. One switch, `ofJudging` of `app/plane`, with the owed page's row on `found/ai-gate`. `askForJudgments` and `askForRespects` stay offered, since a member does that work.
19. **A run is answered `null` where a member recommended the same respects, or has decided on them** (7).

The other tradeoffs of 1 to 12 were judged by the contracts and stand.

Tests: added for 13 (alone), 14 (asking), 15 (pairing). Untested: 16, since the tests' world gives an administrator no project they haven't joined; 17; and 19, which no run can reach while no AI passes: it was run once with `RESPECTS_NAMED_MIN` set, and passed. `pnpm check` of slice/assistant, slice/contradiction-acts, intake/interpretation, app/plane and edge/words: in the first run three tests ended by a storage timeout with the machine out of memory; those three passed as run again (.turbo/check-1798382468623.log).
