# Reading of asked-again (first reader)

SOUND after one commit of mine. Read: the diff against look-asked, both merges, both notices, 72p2gr, y3drm9, 9vk4q9, d5kpaf, 5qbxm3, etn4a5, m8v6tg, gnxwr1, asked-work.md. pr.md and account.md were opened once the code had been read, before every follow-up was done.

## Mended
1. **An expunging refused for a hold still did things.** Where the named run was kept by a hold, the other runs of the request, over another project, were removed and a going one was ended, while the member was told it can't be removed. Now nothing is done. No test: the test world has one hold for everything, so it can't tell the two runs apart.
2. **A run opened during an expunging.** The wait for one being opened came before the first removal, which itself waits. A press in between left a run whose words were removed while it was opening: it couldn't be ended, and would wait for a yes to work it no longer knew. The wait now stands right before the runs are listed. Read in the code; no test.
3. **The confirmation didn't say how far the act reaches** (`expunge_from_assistant`, edge/words): it now says that every other time the assistant had the request goes too.
4. **A hidden project's keep-away could be told** (m8v6tg). Keep-away was judged before whether the member sees the project, in the route's refusal and in requestJudge, and the judge gave the hidden project's id. Whether they may work in it is now judged first, and the judge names no project they can't see. Tested in the case of handed-over requests.
5. pr.md corrected for these.

## Looked at and sound
- One run for a request: presses at once share `once`; after an eviction a half-opened run is passed over and cleared by the next press; a run that ends as the second opens is judged in the same turn. Nothing opens without a press; a handed-over run waits for a yes, and spends nothing before it. A reply done over answers the run it had, and opens one only where the first was cut short.
- Reach of expunging: only runs of the same member and the same request, of whatever day. All were asked the same words, and their answers may quote them, so leaving them would keep what may not be held (d5kpaf). A tombstone and, under a hold, a row for slice/litigation-holds is written for each run that still had words.
- First run's proposals: each has its own id and is taken up once, by its receiver; one still being sent is settled by its own run, and one of another run is told apart (`looksFor`). None is taken for the other run's.
- requestJudge opens and writes nothing. It asks the worker's version once for each reading of the queue; one that can't be reached is no refusal. In app/plane only what the route would refuse stops being offered.
- Tables: none changed, no migration. A copy put back carries runs without their work: they read as ended, and the request can be given again.
- Notices n49jxrq54 and nv119fdfb are met.

## Left, told in pr.md
- **A cut-short run under a hold.** ui/feed no longer names it as a request's words are expunged. If it had been opened it is still in the member's list of runs and can be expunged there; one stopped before it was opened never could be reached, before this unit either, but by expunging another run of the request.
- **intake/interpretation** takes a request as answered once an answer to it is taken up. A second run then can't propose more from a text kept inside the team, and that is known only as it proposes. ui/feed doesn't offer a second run yet.

## Checks
`pnpm check packages/slice/assistant packages/edge/words`: passed, once. app/plane was not run: its case (a joined project kept from AI) is judged as before. Contract 98,924 bytes.
