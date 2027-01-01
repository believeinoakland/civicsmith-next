# An AI's own look through limited documents, pieces 1 and 2: who pays, and the one question it is asked

Item 1199, for Bob's item 1161. Two of four pieces, landed together so that their suites run once. Each was read blind by somebody other than its writer. No AI is asked: none was tested for this, and the program says so of every one. Whoever turns that on (`looksTested`) needs both a test for the job and Bob's approval of the words that the AI is told (`mhtmea`).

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

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
