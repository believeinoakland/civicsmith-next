# An AI's own look through limited documents: who pays for it, its switch, and its month's sum without names

Item 1199, piece 1 of 4 (`look-paid`), for items 1161 and 1164. No AI is asked, and none can be: `app/plane` says of every AI that it wasn't tested for this, and then no account is chosen. It stands on `claude/sm-b12-ai-capable`, which must land first.

## What changed

- **`slice/ai-accounts`**: a new use, `limited_look`, with its own switch in `setAccountUses`. The statement made to an account's AI tells of it.
- **`slice/ai-use`**: `chooseToLook` chooses who pays; `aiLooksCost` answers one sum for an account and a month, asked for as so many months back; the slot `looksTested`. The holds and the calls get a column `whose`.
- **`ui/ai`**: the switch, with what it does, that the document goes to the provider, and that no AI has been tested for it yet, so nothing is read; and the month's sum beneath an account's use.
- **`edge/words`, `app/plane`**: the words, and one line.

## Decisions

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

## Contract changes, and who must act

Nobody. The lines stand in `docs/engineering/slices/port/owed/bearing.md`, with what is left of item 1199. `canon merged --dry-run` would raise no contract notice.

## For the canon

- `jghyy1`, to its exception: "A budget for each member doesn't bind this work; the account's own limits do."
- `htd9m6`, to whose account pays: "An account that a teammate lent doesn't serve it, nor one of any project that the material isn't limited to. At a limit it waits, and no other payer is taken."
- `htd9m6`: "A member's own subscription serves it only once that member has switched this work on", for "its unattended work", since each such use has its own switch.

## Checked

`pnpm check` of `slice/ai-accounts`, `slice/ai-use`, `ui/ai` and `edge/words`, `slice/ai-use` and `ui/ai` again after a reader's last mend (715801ca5), all four after the one before (1473e53a9), and after merging `claude/sm-b12-ai-capable` (a288b5554) and `main`: passed. The type-check of `app/plane` and, before that merge, of `slice/assistant`: clean. Biome: clean. `canon package-keys --check`: clean. The new cases are in `test/workers/look.cases.ts` of `slice/ai-use`, with one of each in `migrating.cases.ts` of `slice/ai-accounts` and `ai.test.ts` of `ui/ai`.

## Notices closed

`nfyv1tccr`, `n6gnd049p`, `n10bxjwqp`; and `n0meam9te` (`fxg4qc`, `slice/ai-use`). It asks this package to go by four exceptions in place of two. The fourth is `chooseToLook`: the scheduler alone may ask it, and the account's owner can turn it off. The third, the copying out of a scanned page with a table, asks nothing here that `choose` doesn't serve already; its switch isn't built, and stays open in this package as `nv50mgqc0`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
