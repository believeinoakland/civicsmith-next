# Work that a team's AI can't do is told with the AIs that can

Where no AI in use may do a piece of work, a member is now told which work that is, and which AIs on the list can do it (`bw5c8w`, item 1176, reading 3). Until now the screens gave only reasons, one AI at a time.

**What a member sees now**
- **AI providers** and **AI for this project** have a section, "What your team's (this project's) AI can't be used for". It names each part, why each AI in use doesn't do it, and which AIs can.
- **Your AI**, under "What does which work": beside a part that no AI may do for them stand the AIs that can.
- **The assistant's panel**: the same, where work can't begin because no AI may do it.
- Everywhere: members can do the work themselves. Where the AIs in use can still do other work, that is said, and that nobody has to change provider. The AIs stand by name, none recommended, with their plans in a fold. A plan's name leads to connecting it, for whoever may connect one there.
- An AI that only the team or the project hasn't allowed is named apart, as "not allowed by your team" or "by the project".
- While the list of AIs can't be read, that is said, and never that there is none.

**Decisions, §6 item 1197** (readings by the session, under Bob's delegation)
> Where none of the AIs in use may do a part of the assistant's work, the screens tell which AIs can, as the catalog answers it for the work shown. The team's and a project's page tell it where a test is among the reasons: an AI there didn't pass the part, wasn't tested for it or has no result. A part that only a privacy check or the allowed list keeps back is told where those are set. A member's own page and the panel tell it for every part refused because no AI may be used. *Tradeoff:* on the team's page a part kept back by a check alone doesn't stand in the section. `bw5c8w` asks for the work that an AI isn't capable of or wasn't tested for, so it is met.
>
> The catalog also counts the checks that its reader alone requires. On the pages that speak for a team or a project, an AI that such a check leaves out is named apart: it passed the test, and the page can't say whether others could use it. Where its one plan also fails a check required here, it isn't named, since nobody here can use it. *Tradeoff:* an administrator with stricter checks of their own learns less there.
>
> The catalog answers for an AI and not for each of its plans. So where several plans reach it, the screen says that at least one of them meets every check required, and that what each answers is shown with it in the list; it doesn't judge the plans a second time. *Tradeoff:* a member compares the plans themselves.
>
> An account whose plan already reaches a capable AI is pointed out, and that whoever owns it can let it use that AI too. The parts are the ten the assistant has; choosing an AI for a finer job stays undecided (item 1121). Nothing is told of this while the team's or the project's material is kept from every AI, or where no account is on.

**Where it departs from its design:** the reader's own checks and the several plans, above, weren't foreseen and would have made untrue sentences. The code stands in a file of its own, `src/able.ts`.

**Contract changes, and who must act:** nobody. `aiProviders`, `aiForProject`, `yourAi` and `assistant` of `ui/ai` change in their comments alone; `ui/interface` gives them to the shell as before. `edge/words` has 15 new words and no changed one.

**How it was checked.** `pnpm check` of `ui/ai` and `edge/words` ran at the end: `edge/words` passed, and `ui/ai` failed on one line of the new case that was itself wrong (it took the link for connecting an account again for one to a new plan); that line was mended and `ui/ai` passed. The new case covers the team's page and Your AI. A reader then mended the points below and added the project's page and the panel to the case; both packages passed `pnpm check` again, on `main` as of 1229. All were drawn once in a browser from made-up readings, at 380 and 1,100 pixels (the panel at 380), in light alone, and not in the running app. Mended from that: a plan's name and its commas each stood on a line of their own. The reader's mends weren't drawn again: that the AIs in use go on with the rest is said only where one that is on does; an AI that fails a check of the team's is no longer called uncertain; a link to a plan's steps is promised only where one stands; and "No AI in the list can be used for this" says "here".

**Notices closed by this:** n61nn2dhz.

**Closed as asking nothing here:**
- *Who sees a request for work (`72p2gr`):* n4nk8y84b, ngcszxpmy, njx5kb2kr, n45bsxt7m, nq2btzbfm, n14abssmr, nz088ac90, n8gwn5v1d, nt1rxcy19, nes08cebv, nqz384q4c, nm70c23a4. Each hands a request to the member's route, which alone says who sees it, or keeps it to the asker as the entry has it, or says nothing of who sees it.
- *Limited material that may bear on a question (`173kb6`, `htd9m6`):* nfpmvbdjh, n794hwqee, nb7256ba2. The matching is in `slice/watches`, and the AI's part is carried by notices that stay open.
- *An entry that didn't change (`y3drm9`):* nxnphrc00. The entry is unchanged, since that fold was taken back.
- *What a copy or a docket holds (`k8jkfx`, `rjqgja`):* n9q4jt8ns, nrn6d1mm8, nc8x544mb. None of them makes the copy that the new text speaks of, or judges what is covered in a file.
- *A capable AI for each job (`bw5c8w`):* nm7q7vh2z, nhe5pkg0r. Accounts and the catalog already give what the rule asks; the missing screen is this change.
- *How a test's answers are counted (`nyh9e4`):* nt5gzjhqv, n292034q9, nbxsez1r9. They take the verdicts as they come and count no answer.
- *The rules an AI is told (`mhtmea`):* nmn2hq42p. None stands in `slice/assistant`; what an AI is told is `fleet/agent`'s, which has its own notice.
- *Which words are an AI's answer (`3f5z5n`):* n71sdz3xt. `slice/assistant` reads no provider's answer; it gets the words that `fleet/agent` reads out, and an open notice there carries the rule.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
