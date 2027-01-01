# Left of br-hold-2 (landing 2, the switch; worktree /home/user/br-hold-2, branch claude/br-hold-2, on top of claude/br-hold-1)
Written by its builder. NOTHING WAS RUN: types, biome and Node's parser only. Nobody but the builder has read it. Main isn't merged in since br-walk-joint.

## To be done before it lands
1. **A reading by somebody new**, slice/litigation-holds/src/judge.ts, told.ts, removed.ts and left-words.ts first.
2. **Trap 13 has no case**: the whole way once in app/plane (removed under a hold, gone everywhere, released, gone for good). Not built.
3. **Trap 10's rest, and the inbox's and sources' three losses, have no case of their own**: code only (inbox/src/consumers.ts, inbox.ts stopWaiting; sources/src/consumers.ts, removing.ts isWritersAlone).
4. **A published document deleted as unlawful is told to no placer any more**: slice/publication/src/deletion.ts:172 tells by its own feed, asked over the whole store, and now hears "none"; it calls no `expunge`, so the store's feed hasn't it either. No evidence is lost by it; whoever placed a hold isn't told. Needs a line in slice/publication (one suite more) or Arch's word. No canon notice was raised.
5. `key lists`: run `canon package-keys --check --since origin/main` after main is in. They were written anew before the last commits.

## Suites due, each once (new files first by `pnpm -w once`)
slice/litigation-holds (new: locks.test.ts), edge/words, ui/action, app/plane (new: alone.test.ts), intake/inbox, intake/sources; ui/shell in `ci` alone (new: bearing.test.ts).
**Six more than the design counts**, because `place_hold` now takes `dispute` and `tell`, and the package's start takes `aloneIn`: slice/plans, filings, action-dates, counsel-packets, plan-replies, escalation. Only their tests changed (a helper or a call).

## Where the code goes another way than the design, for the reader to judge
- **"A fresh answer that names no id of the thing locks"** holds only of what is its owner's by the place. Where the package gives `own`, the id surely stands in the act, so a second note removed within ten minutes is asked about and not locked unsaid.
- By the place and with no ground (a schedule, or an act without one): a told owner's thing is locked, not asked.
- A hold whose sentence was expunged while it stands: what a told member removes is locked, since they can't be asked.
- Whoever placed a hold isn't counted as told unless they name themselves (design 4 and 6). Their own notes go unasked.
- `beforeReleasing` no longer answers `no_project` and `freesInbox`, which would be untrue. It is a look that an AI may ask too: it is told less, nothing new. The sentence and the names are in reads of their own (`hold_dispute`, `asked_to_keep`), for a member's session alone, so that no AI is told them.
- The store's feed gives a line for every commit; what follows one removal by the same member within two days is told as one item.
- `destroy_locked_copy` and the shell's question: the first has no screen, as `expunge_from_holds` has none.
- The shell asks nothing for an act sent for each of several (`every`): such a refusal is shown as it is.
- An imported or hidden document counts as made in a private matter only if it was limited to it from its creation on; one captured and then limited is locked.
- The sentence beside the dispute reads "Leave out what they aren't meant to learn." (the coordinator's wording; the design is changed too).
- Unreachable sentences on "a hold stands in your team" (screens.ts, deletion and removed-under-hold) were left, since their screens belong to packages not touched.

Nothing was built for taking locked copies out (qdgzh260m), and nothing shuts either answer out.
