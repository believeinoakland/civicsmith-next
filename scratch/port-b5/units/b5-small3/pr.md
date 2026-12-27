Two flaw notices, `nd7x99v6j` (`kernel/instance`) and `n24xd5k4h` (`slice/operations`). Both were true in the code, and both close with this.

**What the places' records law asks of an office** (`nd7x99v6j`, `kchttq`). The profiles hold it and no op answered it, so the help page says it doesn't know the city's page for requests, the cost of a copy, or the help an office owes. `recordsHelp` (`records_help`) now answers a member's session: the names of the places chosen, and each fact with its citation and what it rests on. A fact on which the places differ is withheld, with what each says; one that no place gives is `null`; a change from a later day stands on its own basis.

**A watch that other work relies on** (`n24xd5k4h`, `mwn6jz`). A watched address said nothing of it, so a screen offered "Stop" for one that another plan needs. `Watch.reliedOn` says it now, wherever a `Watch` is answered: `readWatch`, `watches`, `watchDocument`, `changeWatch`, `setWatchEnd`, `setFrequency`. `slice/watches` answers it through a new slot, `registerWatchReliers`, by the rule it already uses for a follow and under the call's own sight: what only a hidden plan relies on is not told.

**Decided** (technical, items 208 and 243; none of it Bob's words)

1. *Places are compared fact by fact*, each profile read alone, since the combined view leaves out the whole block where any part differs. A place that gives no such fact differs with nobody on it (`0qst79`: "every profile giving it"). Tradeoff: where one place alone tells of a coming change, it is shown on that place's word; `bases` says whose.
2. *A fact and its citation are one.* Tradeoff: two places that give the same days under different sections are shown as differing, with both.
3. *Days are told here without which days count now*, as the profile has them. `deadlineRules` stays where the rule is read, and `found/civil-time` alone counts a date.
4. *The slot may wait*, unlike the one of `slice/following`: an address is kept by its owner in a transaction of its own, so an answer left half done is looked up first. Where the slot fails, every watch asked about is shown as relied on, so that none is offered for stopping by mistake.
5. *`stopAct` still refuses nobody for this*, as `stopFollow` doesn't: the member as whom a watch fetches must always be able to end it.
6. *`act_paused` doesn't carry it.* The notice offered that to spare a read. The item is `slice/standing-acts`', which knows no plans; the queue reads the watch, as it does a follow.

**The like of each.** `placesToTurnTo`, `proceedingKinds` and `responseStatuses` answer their blocks already. A follow and a link say `reliedOn` already; a named request and a sweep can be linked to no plan, and a policy's watch can't be stopped.

**Must act** (`docs/engineering/slices/port/owed/sm-b5-small3.md`): `ui/home` draws `recordsHelp` on the help page, and reads `reliedOn` before it offers "Stop" in the queue; `ui/intake` keeps the same rule on its list and page of watches. Until they do, those screens show what they showed before.

**Checked:** `pnpm check` of `kernel/instance`, `slice/operations`, `slice/watches`, `ui/home`, `ui/intake`, `ui/document` and `edge/words` passes. One case more for each flaw. What two contracts promise has changed, and no blind reader has seen it.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcegAvAg2q1kWY5tmMPT
