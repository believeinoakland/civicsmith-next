# Second reader: SOUND after one mend (head b88105c41d)

`pnpm check tools/build-cache` once, after the mend: types and suite, 2 ran, 0 failed.

## Mended (src/cli.ts, one line of README.md, decision 4 of pr.md)
1. A pass dropped without need. A run writes its lists `.turbo/beneath` before it waits for its turn. With other lists (`all` or `walk` beside `check`, or a contract edited since) it replaced those of the run that had the turn, and that run then dropped its passes. A planned hash holds the lists as they stood when it was taken, and no test reads one, so only a list replaced before that counts now (`early`).
2. The run that has the turn hashes again when Turborepo starts, after files that ran by themselves. It puts its own lists back just before, so the hashes are those planned. If one is replaced even after that, its hash wasn't planned and neither its pass nor its failure is kept.
3. A pass that could be believed wrongly: `pnpm once` asks the hash of the whole suite right after it writes the list. Another run's list written in between gave the hash of other contracts. It now takes no answer from it.
No test covers these in cli.ts: two runs at once in one checkout would be a costly case for a narrow thing. Proven by reading alone.

## Found right
- The waiter begins wholly anew after its turn comes, so lists put back by the first run do it no harm.
- A run doesn't drop its own passes for its own writing: lists are compared by text, and Git ignores `.turbo/`, so the watch doesn't see them.
- Type check: files that any package beneath declares are seen, through every task's inputs. That is a little wide (inputs of `test` too); it costs at most a type check.
- A single file's failure: kept only where nothing changed; a check program's hash follows its code to the end, so its failure may stay.
- A check program and package.json: its hash is taken anew afterwards, so only one changed and put back needs the rule. Any package.json drops it: wide, cheap, and no wider than before the unit.
- suite.ts, parts.ts, turbo.json, pnpm-lock.yaml untouched. README's row on what is declared outside a package lacked the type checks above it: added.

## Left
- A list replaced and put back within the second or so of the dry run isn't seen (three runs at once in one checkout).
- The run also said that packages/dist/installer is never kept (its test/dockerfile.test.ts reads packages/fleet, undeclared). The code that finds this (reaches.ts) isn't changed by this unit; it is that package's to mend.
