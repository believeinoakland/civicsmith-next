# substrate/obligations: `startedBy`, and what a short name is made of

State: built and committed as 17efd0b6 on claude/p14-obligations (worktree /home/user/wt/p14-obligations). Not pushed, no pull request opened. `pnpm check packages/substrate/obligations` passed whole; biome is clean. One package changed, no table, no migration, no new refusal code, no harness change. contract.ts is about 89,400 bytes.

Contract, added:
- `startedBy(obligations, ctx, source, item, asOf)`, a promise of `StartedOccurrences | date_malformed`: `{ asOf, started: [{ obligation, version, occurrence }], unread }`, in the order of the obligations' ids. Internal, for `slice/action`.
- `namesOfObligations`, a look (op name `names_of_obligations`; members and the assistant): `{ ids }` -> `[{ id, name }]`, in the order given, repeats kept. `name` is `ObligationName` `{ modality, obligor, act, source, withdrawn }` or `null`. Over 500 ids, or one that isn't text: `arguments_malformed`.
Contract, changed:
- `TriggerAsk`, its comment alone: `ref` is also given when the occurrences of one item are read (`startedBy`), and the source answers none where it holds no such item. Users: `edge/words` (an import), and `slice/action` through `TriggerSource` (`requestsSent`), which already promises to answer one item whatever its day. Must act: none; `canon merged --dry-run` says the merge raises no contract notice.

Code: the inner `startedBy` of src/occurrences.ts is now `eventTrigger`. Asking a source for one item stands once, `itemOf` in src/named.ts, used by `recorded`, by the trigger's ground and by `startedBy`. `occurrenceAt` and `startedBy` derive through one function, `derivedOf` in src/occurrence-at.ts, so they can't come apart.
Tests: one case each, in test/workers/occurrence-at.cases.ts and test/workers/reads.cases.ts.
Words: none added. Both are reads and `edge/words` words acts; the new types name codes already worded there. Its tests were not run here: `ci` does.
Owed page: docs/engineering/slices/port/owed/obligations.md (met; what `ui/find` can now use; Must act).

Notices taken: none were open on this package. `nq7rqpe67` (`BindingBasis` of substrate/norms) stands on an item it uses and is not touched: substrate/norms is moved in wave 4, whose job mends it (532). The pull request has to name it.

Technical decisions, with their tradeoffs:
- An unregistered source is always in `unread`, whatever obligations there are, so it tells nothing of a hidden one. A registered source is asked once for each obligation the call sees; with none, it isn't asked, so its refusal isn't told: telling it would show that a hidden obligation exists.
- `unread` is one list for the answer, each thing in it once, not by obligation. Cost: a caller can't tell which obligation went unread.
- An obligation withdrawn after the item's date is answered, as `occurrenceAt` does, and so is one whose item has no date. `slice/action`, which wants a duty that still stands, reads `obligationOf(...).withdrawn`; the comment says so.
- The obligations of a source are found by reading the trigger in the current version's JSON, with no column or index. Cost: each call goes through every current version; gained: no migration. A column can be added later without a contract change.
- The obligor is answered by its id, its name being `labelsOf`'s. The act is answered whole (up to 2,000 characters), since shortening it is the interface's.
- `substrate/money`'s form wasn't looked at, being another unit's package: whoever lands both may compare the names and shapes (`{ id, name | null }` here).

Questions for Bob: none. Contradictions met between the design's text and the contract: none.
