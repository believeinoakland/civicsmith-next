# `onceInCall`, for Port #26 (branch claude/sm-b6-once, contract of kernel/ops, "what is worked out once in a call")

It is what §4 of determinations-answers.md asks for: `onceInCall(ops, within, key, work)`, same arguments, same order, same answers. `src/once.ts` becomes:
`onceInCall(state.given.ops, within, key, work)`.

What to know beside it:
1. **An answer is plain data:** texts, numbers, bigints, flags, null, undefined, lists and records. A `Map`, a `Set`, bytes, a function, a class's object or a handle in it throws, because none of them can be frozen. This holds with `null` too, so that a test finds it whoever asks. Give a `Map` as a list of pairs, or build it outside from the list that was kept.
2. **It is frozen in place, with all it holds,** what it only points to included: `Working` holds the list and the `Jurisdiction` (`place`). If either holds a `Map` or a function it throws. Nothing may later push into a list that was answered: build a new one.
3. **`null` keeps nothing,** as asked. `lawsCited` and `searchedIn` pass `null` today, so all norms of five kinds, and a document's whole text, are read for each ask: give them `within` where there is a call.
4. **About 8 MiB for all calls together,** all packages and all contexts alive in the storage object. Past it everything kept is let go and it begins anew, and one answer larger than that is never kept. So a document's whole text is better not kept beside many small answers: keep the places found.
5. **Any write empties everything,** a row of `answers_found` or `answers_noted` too. Work that writes throws. So `answers_found` is filled outside `work`, best before the first ask.
6. **A call is one admission.** What an op's handler calls under the context it was given is the same call, for the assistant too. A context the tests hold for long is one long call: only a write empties it, not a clock that was moved. So a test that moves the clock finds what should not have been kept.
7. **The registration is done** in app/plane, tools/world, world-docket and world-imported. A package with a world of its own registers `registerWriteCount(ops, () => writesSoFar(store))` or nothing is kept there.
8. **What throws inside `work`** goes on to the caller and leaves nothing kept; an answer that an inner `onceInCall` had finished stays, since it is right by itself.
9. **The key says in whose sight:** `held` and `seen` as you plan, and whose, where work reads for another member than the call's own (an away context). Two sights under one key would hand one member what another sees, and nothing here can tell. The member of the call itself needn't be in the key.
10. **A getter or a symbol as a name in an answer throws too.**
