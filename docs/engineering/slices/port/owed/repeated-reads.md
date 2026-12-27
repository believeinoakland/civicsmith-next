# Reading the same things again and again

*Proposed by the discussion session; not decided by Bob. 27 December 2026. Written from the code on `main` at `c894f4be1`; nothing was run or measured for it. Paths are under `packages/`.*

**In short:** let the database package remember, for a moment, the rows it has just read, and forget them at any write. One package changes, no contract does, and nothing has to be cut first. This is about waiting, not money.

## What happens, and why

How a determination stands is worked out anew at each read (`slice/determinations/src/standing.ts:1`), so it is never out of date. But one call asks for it many times, and nobody remembers the answer.

- **One answer is expensive.** For each norm it works out twice what the norm said on the day (`standing.ts:261`, `:264`) and goes through four lists of changes (`:182-187`).
- **An escalation's page** asks about the same determination for its line, for the caller's sight, for the breach and twice for the exit (`slice/escalation/src/line.ts:11`, `eyes.ts:86`, `whole.ts:39`, `exit.ts:62`, `:67`). Each attached action that rests on it asks three times more (`slice/action-keeping/src/eyes.ts:79`, `shown.ts:36`, `:52`).
- **Ending one** works it all out before the write and again within it, since something may have moved (`slice/escalation/src/pursuing.ts:99`, `:105`).
- **Judging a case** puts a prepared case together again from the record (`slice/case-checks/src/judge.ts:191`), and its parts and checks each ask for the same calculation (`calculations.ts:144`, `office.ts:145`, `seen.ts:49`).

## What it costs

| | Statements | Time |
|---|---|---|
| Judging a case once | 7,900, some 97% repeats | 0.35 to 0.5 s |
| Reading an escalation | 16,000 | 0.3 s |
| Ending one | 59,000 | 1.2 s |

The first row is Port B #2's count, which only the handoff of 26 December holds; the others are from pull request 959. All are from test records, not from Cloudflare.

- **Money: next to none.** A team's record is one Durable Object with SQLite, on Workers Paid. [Cloudflare asks](https://developers.cloudflare.com/durable-objects/platform/pricing/) $0.001 per million rows read, after 25 billion a month. If a statement reads ten rows (a guess), a team can end 42,000 escalations a month, or judge 316,000 cases, before it pays anything.
- **Waiting: yes.** While the object works on one call without a pause, it answers nobody else in the team.
- **Limits: not now.** A call has [30 seconds of computing time](https://developers.cloudflare.com/durable-objects/platform/limits/) by default, and the largest figure is 4% of that. It grows with the norms, the determinations and the attached actions together.

## What I recommend

**`kernel/store` remembers rows.** Every package's reads go through one function there (`kernel/store/src/transactions.ts:35`). It would keep each statement's rows, by which package reads, the text and the values, and give them back when the same is asked again. Today each repeat has its text checked, opens a transaction and runs.

It keeps them only until the code next waits for something. Until then nothing else runs in the object, so no other call can use them or change what they were read from. A case waits often while it is judged, so it may gain less than an escalation. If too much is left, the next step is to keep rows across waits, until the next write or the end of the call. That would come back to you.

## What else I considered

- **Remembering an answer within a call,** such as "this determination is live". It saves more, but each package needs its own rule for when to forget, and an answer may depend on who asks. Rows don't.
- **Reading in sets.** Fewer statements, but new contract items. `substrate/norms`, `substrate/analysis` and `intake/interpretation` stand above 99,000 bytes of the 100,000 allowed, so any of them that takes one is cut first (item [528](../../../../harvest/rulings/528.md)).
- **Storing how a determination stands.** The fastest to read. But it turns on norms, dates, editions and other teams' work; one change that isn't passed on leaves a false "live", and a letter may rest on it.
- **Leaving it.** Defensible today: it costs no money and no limit is near. The wait grows with the record.

## What must be true for it to be safe

1. **Any write forgets everything:** the store's own writes, an expunging and a purge too, and also a transaction that is undone.
2. **Only rows are remembered, never what somebody may see.** Each caller's sight is still judged anew.
3. **Nothing outlasts the piece of work that read it,** so no state stands between requests (`kr2j97`).
4. **Whoever gets remembered rows can't alter them,** and rows that hold files aren't kept.
5. **Their size is bounded.** Past the bound all is forgotten, and reads go to the database as today.

**The main risk** is a write that doesn't forget: a wrong answer, with no error. All writes pass through this one package, so there is one place to get right, and a second reader reads it.

## Work and order

- **Changes:** `kernel/store` alone, one job. No contract item changes, and **no package is cut first.**
- **Its price is in `ci`:** some 130 packages rest on `kernel/store`, so their tests run once more. Best merged with another change to it.
- **When is yours to say.** I'd do it once the last packages of `slice/` are on `main` and before the trial installation. Nothing waits for it.
- **One measurement, for your approval:** once built, the three calls above, with and without the change, counting statements, rows and time. If it doesn't at least halve the time of the two escalation calls, it isn't merged.

## What is not known

- How much of the time is the database's, and how much the packages' own work, which this doesn't change.
- How many of a case's repeats fall between two waits.
- The rows each statement reads, and the times on Cloudflare with a real team's record.
