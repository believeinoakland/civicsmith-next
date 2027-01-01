# An AI's own look through limited documents: who pays, and the one question it is asked; and a request that is given to the assistant again

Parts 1 and 2 are two of the four pieces of item 1199, for Bob's item 1161; part 3 is item 1206. They land together so that their suites run once. Each was read blind by somebody other than its writer. No AI is asked: none was tested for this, and the program says so of every one. Whoever turns that on (`looksTested`) needs both a test for the job and Bob's approval of the words that the AI is told (`mhtmea`).

## Part 1: An AI's own look through limited documents: who pays for it, its switch, and its month's sum without names

Item 1199, piece 1 of 4 (`look-paid`), for items 1161 and 1164. No AI is asked, and none can be: `app/plane` says of every AI that it wasn't tested for this, and then no account is chosen.

### What changed

- **`slice/ai-accounts`**: a new use, `limited_look`, with its own switch in `setAccountUses`. The statement made to an account's AI tells of it.
- **`slice/ai-use`**: `chooseToLook` chooses who pays; `aiLooksCost` answers one sum for an account and a month, asked for as so many months back; the slot `looksTested`. The holds and the calls get a column `whose`.
- **`ui/ai`**: the switch, with what it does, that the document goes to the provider, and that no AI has been tested for it yet, so nothing is read; and the month's sum beneath an account's use.
- **`edge/words`, `app/plane`**: the words, and one line.

### Decisions

Each is a session's reading of items 1161 and 1164, not Bob's words, for him to overturn. Arch agreed to the design they come from.

1. **The call is counted as nobody's.** Its holder stands in a column of its own, read by the holder's own use and by the judging of the step alone. Reason: every line, limit and alert goes by the member counted, so with none there, no door tells a name. *Tradeoff:* a budget for each member doesn't bind this work. The account's own limits do, of all use and of this use, and a case proves it.
2. **Whoever pays sees one sum for a calendar month, the running one as it stands now.** The screen asks how many months back, and the op places the month by the team's own days and names it. It has no day, no AI and no number of calls. The list of an account's use leaves this work out. *Tradeoff:* the list no longer adds up to the account's whole use; the sum stands beneath it. An owner who compares sums, or the use of a limit, from day to day still sees that something was read, and with a limit in calls about how much. It never says whose.
3. **It is on, but for a member's own subscription.** An account connected before reads so too, from its plan, with nothing written. A member's own account whose plan the list doesn't tell of is off. *Tradeoff:* a member with only a subscription of their own gets no look until they switch it on, even where the team's account would pay, since a use switched off moves to no other payer.
4. **The payer is that of the holder's own work:** a project the document is limited to and the holder has joined, the first by id with an account of its own turned on; else the holder; else the team. *Tradeoff:* with several such projects the id decides, which nobody chose.
5. **No account of a project that the document isn't limited to pays, and none that a teammate lent.** The first may be the asking project's, though it stands on the holder's own list. A lender agreed to what teammates ask for. *Tradeoff:* a look may wait though somebody would have paid.
6. **At a limit it waits, and no other payer is taken,** since nobody is there to agree. *Tradeoff:* the names decide meanwhile.
7. **Every project the document is limited to binds the AI by its checks and its "no AI".** *Tradeoff:* the strictest decides.
8. **No name for the member goes to the provider.** *Tradeoff:* the provider can't tell one person's misuse here.
9. **The statement to the AI tells of this use, and an AI told before is told again ahead of the first look, and of no other call.** Without that the old statement would be untrue. A call that the release before sent and that is reported to this one is written with the words it carried, so that AI is told again too. *Tradeoff:* one more call for each account connected before.
10. **The owner is told once that the account pays for it, when an AI on it has been tested, and not before.** The design had it at once. Told now, it would be marked seen long before anything is read. *Tradeoff:* the first look may come the same day as the notice. The switch is there from now on.
11. **The AI is judged as for checking, and `looksTested` besides,** until the test has a part of its own. *Tradeoff:* a slot built to be removed.
12. **A limit on each member's own use of this work is refused,** since it would bind nothing.
13. **The screen gives no figure of cost.** What there is was reckoned and never measured. It says what makes the cost grow, and shows the month's sum.

### Contract changes, and who must act

Nobody. The lines stand in `docs/engineering/slices/port/owed/bearing.md`, with what is left of item 1199. `canon merged --dry-run` would raise no contract notice.

### For the canon

- `jghyy1`, to its exception: "A budget for each member doesn't bind this work; the account's own limits do."
- `htd9m6`, to whose account pays: "An account that a teammate lent doesn't serve it, nor one of any project that the material isn't limited to. At a limit it waits, and no other payer is taken."
- `htd9m6`: "A member's own subscription serves it only once that member has switched this work on", for "its unattended work", since each such use has its own switch.

### Checked

`pnpm check` of `slice/ai-accounts`, `slice/ai-use`, `ui/ai` and `edge/words`, `slice/ai-use` and `ui/ai` again after a reader's last mend (715801ca5), all four after the one before (1473e53a9), and after merging `claude/sm-b12-ai-capable` (a288b5554) and `main`: passed. The type-check of `app/plane` and, before that merge, of `slice/assistant`: clean. Biome: clean. `canon package-keys --check`: clean. The new cases are in `test/workers/look.cases.ts` of `slice/ai-use`, with one of each in `migrating.cases.ts` of `slice/ai-accounts` and `ai.test.ts` of `ui/ai`.

### Notices closed

`nfyv1tccr`, `n6gnd049p`, `n10bxjwqp`; and `n0meam9te` (`fxg4qc`, `slice/ai-use`). It asks this package to go by four exceptions in place of two. The fourth is `chooseToLook`: the scheduler alone may ask it, and the account's owner can turn it off. The third, the copying out of a scanned page with a table, asks nothing here that `choose` doesn't serve already; its switch isn't built, and stays open in this package as `nv50mgqc0`.

## Part 2: An AI's look through a limited document: the one question it is asked, with only what may be sent

Item 1199, piece 2 of 4 (`look-asked`), for item 1161. No AI is asked, and none can be: `app/plane` says of every AI that it wasn't tested for this, so `chooseToLook` chooses none. Nothing calls the new function yet either. It stands on part 1.

### What changed

- **`slice/assistant`**: `limitedLooker` takes a limited document, its holder, some units of its text and up to 100 questions, and asks one AI once on which of the questions the text bears. It is no run, and has no tool and no search. It keeps nothing but the row of its call.
- **`slice/assistant`, every asking outside a run**: whether an AI may have the document is judged once more right before it goes, for translating and transcribing too. They judged it only before an account was chosen, and the account's hold knows one project alone.
- **[`bearing.md`](docs/engineering/slices/port/owed/bearing.md)**: what is built and what is left.

### Decisions

Each is a session's reading of items 1161 and 1164, not Bob's words, for him to overturn.

1. **What may be sent is judged where it is sent, and not left to whoever asks.** The scheduler's call sees everything, so a caller's slip would send what nobody may have. Judged are: the document is limited, held by that member, who has joined one of its projects, and kept from AI by none of its projects; the text is its own, without comments and the like, and without what is kept inside the team; each question is open, kept to no project, and asked by a discoverable project that lacks the document and doesn't say "no AI". *Tradeoff:* whoever asks picks by the same rules, so they are judged twice.
2. **All of it is judged again once the account has said what it presents, with nothing awaited before the text goes.** If anything differs, nothing is sent. *Tradeoff:* a question reworded in those seconds puts the look off.
3. **No id and no name goes with the text or the questions,** which have numbers of this asking alone. *Tradeoff:* what the document's own words say of whoever gave it does go, as with anything the assistant reads for the holder today (1161, reading 5).
4. **An answer is read strictly.** A question left out, answered twice or answered against itself isn't judged. A passage that isn't in the part named, word for word and as whole words, is dropped with its "yes"; only the spacing may differ. An answer out of form, or cut short, is none. *Tradeoff:* a right "yes" with a sloppy quote is lost, and the names decide.
5. **The AI's reason passes the check that every find's reason passes,** and is left out where it says that somebody broke a rule, or states what nothing read bears out. The passage is then shown without it. *Tradeoff:* some fair reasons are left out too.
6. **At most five pages, 200 units or 30,000 characters, and 100 questions, go at once** (`g4r999`); one unit alone may be longer, since none is cut.
7. **The words that the AI is told are a draft.** They go to no AI until Bob has approved them (`mhtmea`), which the code's comment, the package's rules and `bearing.md` say.

### Contract changes, and who must act

Nobody. `slice/assistant` has `limitedLooker`, `LookReads` and `LimitedLook`, new and used by nothing until `look-kept`; its contract is 1,548 bytes longer. The lines stand in `bearing.md`. `canon merged --dry-run` would raise no contract notice.

`slice/assistant` now needs `intake/text` in the program, and not only in its tests: one link moved in `pnpm-lock.yaml`.

### For the canon

- `htd9m6`, to what is never read: "Nor is a question kept to some projects, nor text that is kept inside the team."
- `htd9m6`, to who gave the material: "What the material itself says of them is read with it."

### Checked

`pnpm check` of `slice/assistant` and `edge/words`, after merging `claude/sm-b12-look-paid` (715801ca5) and `main` (747b96967): passed. The type-check of `app/plane`, biome and `canon package-keys --check`: clean. After a reader's mend (53baa6fda: a passage with a hyphen made the reading of an answer throw), `pnpm check packages/slice/assistant` passed again. The two new cases are in `test/workers/alone.cases.ts`, with stand-ins for the AI and the accounts.

That the scheduler's call opens a member's own sign-in was read in the code and not run: the seal's purpose names that class (`slice/ai-accounts`, `src/declare.ts`), as it does for transcribing.

### Notices closed

`n0s06wwkx`.

## Part 3: A request whose run has ended can be given to the assistant again, and is judged beforehand as its route does (item 1206)

### What changed

- `assistantRoute` keeps a request's run only while that run goes on. Once it has ended, however it did, giving the request again opens another, which waits for the member's yes and spends nothing before it.
- `runOfRequest` answers the latest run, ended or not, and leaves out one whose start a stop cut short, as the route does.
- New: `requestJudge` of `slice/assistant`. For one call it says of a request which part and project its run would have and the code the route would refuse it by. It opens, keeps and spends nothing. The route judges by the same function.
- `app/plane` uses it for "could the assistant take this" in place of its own copy (`projectFor`, removed). A request the route would refuse for its project (kept from AI, not joined, not readable by a run) is no longer offered to the assistant.
- `expunge_from_assistant` on one run of a request removes the words of every run that member had for it.
- What a run cut short as it opened was asked goes at once, not after a day, unless a litigation hold covers it.

A member sees one difference now: "Start the assistant on it" isn't offered where it would be refused. Offering it again after a run has ended is `ui/feed`'s to do. Until then the item says, as before, to mark it done and ask anew, which works.

### Decisions of this session

1. **An ended run is passed over, however it ended, one that finished with proposals still waiting too.** The member decides whether to ask again, and sees what it would take first. *Cost:* two runs may propose the same; each proposal is decided by itself, and none of the first run's is touched. `intake/interpretation` counts a request as answered once a member took up an answer to it, so a second run can propose nothing more there from a text that is kept inside the team; that isn't said beforehand.
2. **No run starts by itself.** A reply's run (`plan_options_reply`) is started once for its request: the reply's act, done over, answers the run it had, ended or not. Another is opened only as the member gives the request to the assistant, and is then paid for as any handed-over run, not as a reply's.
3. **Presses that meet, and a restart in between.** Presses made at once share one opening, and a later press finds the run open. A run left half opened by a stop is no run of the request: the next press opens one and clears it away.
4. **A run cut short is left out, not told apart by a flag.** It did nothing, so the request stands as if not given, and no screen needs a new state. *Cost:* the feed can't name such a run as a request's words are expunged. That is why its words now go at once; under a hold they stay until the hold ends. Where such a run had been opened, the member finds it among their runs (`runs`) and can still expunge it there on the grounds that a hold doesn't stop; expunging any other run of the request reaches it too.
5. **Expunging reaches every run of the request.** With several runs for one request, removing the words from the latest alone would have left them in the others for up to a day. The feed's act still names one run, and that is enough. A run for the same request that is being opened meanwhile is waited for and goes too. Where a hold keeps the run that was named, nothing is removed and no other run ends. The confirmation now says that every other time the assistant had the request goes as well (`edge/words`).
6. **A run whose member may no longer see its project isn't replaced while it is open.** It is ended by the next act on it, or as waiting runs are judged anew, as before, and the request can then be given again. *Cost:* one more press in that case.
7. **The judge takes a request whole, or by kind and subject alone.** `ui/feed` hands `app/plane` only those two, and is another session's now. By them alone it can't say whether a run goes on, nor what the asking package refuses (`mayHandOver`), so that is still told as it is pressed.
8. **Whether the member may work in the project is judged first.** So a project they can't see answers `subject_absent`, and never that it is kept from AI; the judge then names no project.
9. **At the bound of open runs the assistant is still offered** and the press says why, since the bound passes. The worker is asked for once for each reading of the queue, not for each request.

### Contract changes, and who must act

Nobody must act; `canon merged --dry-run` names no notice. The owed page is `docs/engineering/slices/port/owed/b12-asked-again.md`.

- `slice/assistant` `assistantRoute`, `runOfRequest`, `expungeFromAssistant`: comments and behavior, same types.
- `slice/assistant` `requestJudge`, `RequestToJudge`, `RequestJudged`: new.
- `edge/words`: the confirmation of `expunge_from_assistant`; no new code.

What `ui/feed` would gain, on the owed page: drop the refusal `asked_run_ended` and offer the assistant again beside what the last run proposed; and give `AssistsReader` the request whole.

### How it was checked

- `pnpm check packages/slice/assistant` passes, with `claude/sm-b12-look-asked` merged in. New: a case for a request given again (ended, cut short, pressed twice, expunged); every request the existing case gives is also judged first and must agree with the route; a reply's run done over; a cut-short run's words.
- `pnpm once packages/app/plane/test/assistant.test.ts` passes: a request of a project kept from AI isn't offered.
- Types of both packages, biome and `canon package-keys --check` pass. The contract is 98,924 bytes. After the first reading, `pnpm check packages/slice/assistant packages/edge/words` passes; `app/plane` was not run again, since what its test asks is judged as before. No real AI was asked.

Notices closed: `n49jxrq54` (`assistantRoute`), `nv119fdfb` (`runOfRequest`).

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
