# Left by F1 (claude/sm-b22-gate)

## To run (by the last reader, once)
`pnpm check packages/found/ai-gate packages/fleet/agent packages/edge/words packages/slice/ai-catalog packages/dist/ai-scorer`. In ci alone: `fleet/ai-tester` (with the new `test/anew.test.ts`, never run here), `dist/ai-list`.
Passed already by `pnpm once`: found/ai-gate `test/through.test.ts`, `test/copied.test.ts`; fleet/agent `test/exchange-told.test.ts`. Types: all, whole.

## Where it departs from paper-read.md
- §3.4, the version: "35.2" can't be. Behind the dot stands `INSTRUCTIONS_VERSION` whole ("1-<digest>"), so that the "1" of "35.1" was never the gate's. `fleet/agent/test/instructions.test.ts` holds it. Now "35-2.1-<digest>"; `drawnAt` takes the items' number before the first "-" or ".". F2's "35.3" is "35-3.<words>".
- §3.1 `throughExchange`: there wherever the set asks the part so, also of 0.
- §4: the deposit in plain dollars, not thousands.
- §6, "six tries": an exchange ends sooner when nothing gets better (a useless reply every time: three messages).
- §3.2: a word only put in or taken out ("not") has no `was` and `now` that the program fills in, so `throughExchange.source` may be 0 for a reply without them.
- `left_open` is read only in a reply to a message that goes back (`found/ai-exchange`), so a verdict there is seen only then.
- §7's script wasn't run.

## The tables' part
- `GateJob` and `AsksThrough` get a second member; then `Omit<AsksThrough, "handed">` in `src/forms.ts` (`Made.through`) has to be taken of each member, and `jobOf` in `src/through.ts` branches on `job` (its `labeled` is the editions' own).
- `handed` takes a further setting by itself. `rightByLuck` goes within `throughExchange`: `throughAt` in `src/measured.ts`, the sums in `joinMeasures`, and the count in `measure`.
- `mostMore > 0` or several jobs of one matter throw in `jobOf`. `src/size.ts` counts by `turns`.
- Say `form.job` in `src/forms.ts`; `set.ts`, `measure.ts`, `read-forms.ts` need nothing.

## F2 (another account)
- `SORT` and `SORTING` in `fleet/agent/src/instructions.ts` are its step, twelve rules in the order tried.
- `played` already gives the `open` words as `answer.text`. Raise the scoring's number.
- The third condition is on `ai-exchange-first-jobs.md` §6.

## F3
- `exchangeTold(part, job)` gives `work` and `short`. A new word in `STEP` moves `INSTRUCTIONS_VERSION`, and `GATE_VERSION` by hand (`src/set.ts`).

## Once a job joins JOBS_OFFERED
Raise `GATE_VERSION`'s second number, then and with each new version of the job or of the exchange (`packages/found/ai-gate/CLAUDE.md`). `drawn(...)` in the tests of `fleet/ai-tester` and `dist/ai-scorer` then holds the editions too.
