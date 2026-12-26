# six-determinations: after part 1 (the spine)

Branch claude/six-determinations, from main at 825, with origin/claude/w12-project-stances (4d44610b9) merged: `gate`, `tellsOfSource`, `thingsSeen`, `openToAll`, `stancesNow` have code there. claude/w11-reevaluation is pushed and NOT merged yet: part 2 merges both as they then stand.

**Read first:** the package's CLAUDE.md, "How it is built" (states, who answers what), then src/forms.ts: the signatures of part 2.

**Built** (packages/slice/determinations/src): values, declare (ids, package, bounds; makers `act`, `look` for ops), tables (every part's), state, eyes (sight, `Showing`, who may act), words (`textOf`, `lastingReason`, `writtenIn`, `reasonedBy`), effects (what each act sets off), spelling, kept (records as kept, and their readers; pins), bundles (types, edges, documents, `renewBundle`, team texts), acts (`acting`, `onRecord`, `actOn`, `makeDetermination`, `makeConsequence`), feed (writing), pages (`pageOf`, sealed positions), forms (types alone), start.
**Bound in contract.ts:** PACKAGE, both ids, TYPES, TEAM_TEXTS, startDeterminations, PAGE_MAX, TEXT_MAX, MAX. By short aliases, since the contract has some 2,300 bytes left under 90,000: keep them short.
**Still declared of "binding":** READINGS, rebuild (part 5). `startDeterminations` registers types, focus, check, mechanical write and edge kind; no consumer, items or op yet. Each part adds its ops to the list `provided` in src/start.ts by `provide(state, op, PARSE, run)`.

**Next must know**
- An op: `acting(state, ctx, on, prepare, write)`; `on` runs again in the transaction. Inside: `makeDetermination`, `makeConsequence` or `actOn` keep the act, its words, its pins, the feed and the end of a note. `ofCured` of EFFECTS (tell `cure_moved` on each breach whose cure came to stand or not) is NOT done by them: parts 3 and 4 do it once whether a cure stands has code (`curesLinkedBy`).
- `makeDetermination` does not judge: part 3 does, in the transaction. `supersedes` is UNIQUE; judge `supersededBy` first.
- `cure` rows, `statement`, `comparison*`, `norm_fell`, `noted`, `in_copy`: tables stand, writers are their parts'. A cure is named by the act that linked it (`actOn` answers its id); that act is on the breach's bundle.
- `reevaluate` with other findings: `actOn(..., "reevaluate", ...)`, `keepRests`, `keepStood` (also for each part of its harm, `about` the part, `act` the look), then `renewBundle`, which writes the new edges; and `recordReevaluation` of kernel/record clears the flag. Not tried: whether the gate refuses a revision by a member who can't see a thing that an edge kept from before names. Try it first.
- Edges name only what the record holds (`heldAndVisible` under `whole`): entities and prepared cases are none.
- Expunging (part 5): in `askHold` over the bundle, in one transaction: `expunge` of `words` by { act, slot } and of `harmed` by { consequence }, `actOn(..., "expunge", ...)` with the reason in slot `reason`, `renewBundle(state, tx, ctx, bundle)`, then `expungeHistory` of every version but the live one (`bundleHistory`), `tellUnderHold`. A comparison: `comparison` or `comparison_content` by { proposal }, hold over its project.
- The consumer (part 5) also calls `renewBundle(state, tx, null, id)` for what it goes through: a row's note leaves the search once something the row names is limited.
- Rebuild (part 5): the position goes on by itself (feed.ts); the secret is drawn anew.
- Front matter's `references` is a list of { kind, target, status, note }: no contract says so; found by trying.
- Tests: test/workers/world.ts starts all beneath by tools/world, slice/project-stances by hand, with stand-ins for held cases, importing and reevaluating. When tools/world-stances is on a branch you merge, it starts over that instead. No case is written: nothing of part 1 shows through the contract yet. The writers were tried once by a scratch case (made, superseded, harm, renewed by a member and by itself, opened project) and it passed.

**Contract changes:** the comment of `determinationsExpungedUnderHold` (`over` may be a part of the harm). Users: none. New dependency: kernel/provenance (`beginsWithAddress`).

**Notices** (none closed yet; the landing does, by number): `np71q4whx`, `njqy49t7d` (tables' classes: done here), `nep6pe2ba` (focus registered: done here), `nypm2pjmx` (`Showing`; the fields with parts 3 to 5), `ndts44z8h` part 2, `na7x9y2ym` its share part 3 (`RowsMissing`), `nm3wfs70r` part 3, `nq9f05t57` and `nh8xqa8bv` part 4, `n307xd1gf` part 5, `nmv8bna9w` asks slice/escalation. For slice/success-records: `nvw7c5mk3`, `nxkdzv5js`.

**Decisions, with tradeoffs**
- Words stand in a bundle's document too, written from the table: a search has no handle. An expunging rewrites the bundle.
- A row's note is searchable only while all the row names is open to every member. Some notes are not found by those who could read them.
- Positions are the clock in microseconds, or one more: no floor has to travel. They rest on a copy's clock not running behind the one before it.
- A cure is a row and no edge: the record's own page of dependents doesn't show it.
- A text keeps its lines and tabs; other control characters are refused.
- One check, on invariant 18: a bundle here names an act of ours. What it says is not compared with the tables.
**For Bob:** nothing. **Waits for, at the end:** claude/w12-project-stances and claude/w11-reevaluation on main.
