# fl22-a: `progressionOf` in `substrate/calendar`

Branch claude/sm-22-a in /home/user/sm-22-a, a9e05c76c b641bf85a (two commits on origin/main 9e4f02e88). Not pushed, no pull request.

**Done**
- `progressionOf(calendar, key): Outcome<Definition, ProgressionUnknown>` stands after `readProgression` in contract.ts, bound in src/handle.ts. It asks the same `definition(state, key, null)` as the op, waits for nothing, opens no transaction and closes the slots. No table, no migration. contract.ts is 66,198 bytes. CLAUDE.md names it.
- Tests: no new case. The case that revises "meetings" asks it too: equal to the second version, and `progression_unknown` for "audits". No test asks it within an open transaction (the task named none): that promise rests on `read` of `kernel/store` being synchronous on the same storage object.
- `pnpm check packages/substrate/calendar`: 24 tasks passed, 0 failed. `biome check`: clean. Only the page changed after that.
- The page docs/engineering/slices/port/owed/fl22-a.md tells, by line, what whoever lands claude/w14-action and claude/w14-action-dates takes away. It was read against their code and not tried there.

**Contract changes and users**
- `progressionOf`: new, no user on main. "Must act": none. `canon merged --dry-run`: the merge would raise no contract notice. No other item changed.

**Notices**
- None stood on the package, none taken.
- RAISED BY THIS UNIT, open: `naaxp5a7b` (flaw, on `readProgression`). A definition's basis that cites a document limited to some projects is read whole by every member and the assistant: the document's id, the extent and the statement. The package's own search leaves that progression out for such a call. Found by reading the code, not run. It was so before; the task keeps `readProgression` as it is, so it isn't mended here. It is an open notice on a package this unit changes, so whoever lands this judges by BUILDERS.md rule 6 whether the unit may land past it.
- `canon notices --below substrate/calendar`, run before that one was raised, names two others in the way: `n2qfkhbnv` and `ntzaj0qr3`, both on `kernel/store` (court orders).

**Decisions**
- `key` is `string`, not `ProgressionKey`: users hold what a member sent. Tradeoff: the compiler doesn't catch another string given for a key; it is refused.
- No check of the key's form: what has none is in no row, so it is refused the same. As everywhere in this package, a text past the platform's limit on one bound value would throw instead, in `readProgression` too.
- The item takes no context, since it applies no sight. Tradeoff: whoever shows its answer must admit the call and weigh the basis itself; the item's words say the first. `slice/action` and `slice/action-dates` read only the stages' keys.
- The like of the flaw (a judgment needed within a transaction, answered only by an op): none other found in the package; `dueDate` and `progressionsHolding` answer at once already.

**Possible questions for Bob:** none. How a withheld basis is shown (`naaxp5a7b`) may become one if whoever mends it finds that it changes what members see beyond what `p80hn5` settles.
