# check-H2: contract.ts from "writing an act" to "what members are told"

Probes: check-H2/probe/test/workers/p.cases.ts (the package's own world, copied).

- **H2-1, defect.** src/turns.ts:108-122 (`noteMissed`), src/schedule.ts:18-28 (`turnOf`), src/turns.ts:141-145 (`put_off`). Turns missed are counted from `row.due` as it stands when the turn is taken, and anything that replans the act first moves or empties `due`. The missed turns are then told nowhere, and `idle` (why) is wiped by the same `taken`. Proven three ways:
  p1 hourly watch, member away 5 h, `put_off` 15 min, then `taken`: history is `made` alone (baseline without the put-off: `not_run`, 4 turns, member_gone);
  p2 daily request, member away 5 days, `anew` with pace `never/done`, then `taken`: `made` alone;
  p3 daily watch, member away 5 days, pace becomes 720 h by `anew`, looked at later: `made` alone.
  It is met in the real caller: slice/operations writes the look first (`record` -> `settle`, judging.ts:369 `plan`, transaction 1) and notes `taken` after (`finish`, looking.ts), so a look that gives the tenth quiet step (weekly to monthly), a shell, or the one document of a `once` request loses them; so does `setFrequency` while the member is away, and `put_off` while a capture goes on. On main the scheduler's path wrote them before the look (`noteMissed` in consuming.ts `lookAtDue`), so for the look's own replanning this is a regression.
  Breaks: `noteTurn` (contract.ts:794-797, "At `taken` it writes to the act's history the turns that passed meanwhile with no look, with every reason that held"), `ActEntry` (:941-944, "no gap in its looks or runs goes unexplained"), notice nka9vbk56, sygewt.

- **H2-2, defect.** src/consuming.ts:35-47 and 100-101, src/turns.ts:97-105. Why turns pass is noted once: the upkeep takes only acts with `idle IS NULL`, so a second reason that begins afterwards is noted only by the daily going over. p4: hourly watch of a project; member gone 3 h, then back while the project is closed 5 h, then open: the entry says 7 turns, `["member_gone"]` alone. The same for a reason that holds only while fetching is paused (nothing is noted then). As on main.
  Breaks: contract.ts:941-942 ("every reason that held in that time"), :796.

- **H2-3, defect.** src/expunge.ts:231-241 and 257-268. An expunging with `instead` tells the kind of an act that still carries the words being destroyed: `moved` gets `{...act, version, fields}` with the old `called`; `forget` gets the act as it was before, old `fields`, `called` and `version`. p5: `moved` got called "Secret title" with fields "Plain"; `forget` got the title "Secret title" and version #1 where #2 stands. And `moved` is called before the act's history is written (the `words_expunged` entry comes last). slice/operations uses none of the three today; a kind that keeps what it is given would put the words back.
  Breaks: `StandingAct` (`called` is its title, `version` the version of its record), `ActKindSpec.moved` ("once the act and its history are written").

- **H2-4, defect.** src/acting.ts:216-219 (`reviseAct`, `as_it_was`). The member behind the act changes it "as it was", their browser kept just before, and it still stands `browser_unread`; only the daily going over, a day or more later, lets it run. p8. Met by slice/operations watching.ts:213-226 (a watch of an investigation asked for by the member already behind it). On main `revise` cleared `blocked` there, so the move lost it.
  Breaks: `NotRunning.browser_unread` (contract.ts:355-358, "It runs once it is read, as at that member's next act on it"), and `makeAct`'s note that keepBrowser before the transaction is what it waits for.

- **H2-5, gap.** src/acting.ts:91-95. `address_closed` says nothing of which address: a request names up to ten, and the caller, who wrote them, is not told which is closed. No `facts`.
  Breaks: the task's rule on refusals (each that names something, or which of several, fills `facts`), p16-refusal-facts.md; ktanx7.

- **H2-6, standard.** tools/world-standing-acts/src/start.ts:1-4: the head comment is unwrapped (147 characters) and broken mid-sentence. Trivial. The same at contract.ts:780.

## From the account

- **H2-A1, gap.** account.md ("Flaws closed", "Notices to close") and docs/engineering/slices/port/owed/w7-standing-acts.md ("Met") call nka9vbk56 mended, "turns missed are told at every turn taken", and would close its notice. H2-1 shows it isn't: any replanning between loses them. The notice may not be closed until that is mended.
- **H2-A2, gap.** account.md, "A flaw in intake/gathering, not mended or noticed": `forgetRequestsUnder` throws when the hold is asked of the act as its contract says, and no notice was raised, because the item is to be taken out some day. The page in the repository doesn't mention it either. Breaks BUILDERS.md rules 6 and 7 and point (2) of the task: a flaw that isn't mended gets a notice at once, on the exact item. I didn't try the throw myself.
