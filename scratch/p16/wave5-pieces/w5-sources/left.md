# w5-sources, after writer 1 of 3

Branch claude/w5-sources: main + origin/claude/w4-capture-family (merged in; the landing waits for it) + 406's patch on intake/sources (its arrivals.cases passed over the new capture, 12 of 12) + intake/inbox whole.

## Built (part 1)
`packages/intake/inbox`: contract bound (70,092 bytes), src, tests (declared, and in workerd door, inbox, answers, removing, copies, refusals: all pass, typechecked). Its package.json no longer names intake/sources. Its CLAUDE.md is written. Moved by git mv: arriving, bounds, inbox, secret, words, notices; tests door, inbox. No time.ts there: tools/clock.
Not touched yet: intake/sources' contract, start, declare, tables, consumers, removing, view, paid, consent and so on still hold the inbox's half and don't compile (six files are gone from src). app/plane, edge/words, tools/world-sources, tools/world, intake/capture comments, the papers: writer 3.

## For writers 2 and 3
- `origin.ts`, `history.ts`, `telling.ts`, `view.ts`, `attribution.ts` read ITEM and SOURCE directly: go by `itemsKnown`, `senderOf`, `itemSeen`, `answersHeld`, `itemsChanged`.
- `itemsKnown({source})` takes in the items of the `same` senders.
- `makeSender`, `releaseSender`, `cutInReasons`, `recordAnswerItem` join your open transaction. `releaseSender` throws for a sender with a secret or an item; does nothing for one not held.
- `inbox-clear` marks the sender of a cleared knock `openly` in its own commit; you judge what is held of them (old `outliveItem` of consumers.ts) when the feed names the item: `nothing`, or `unseen` where members only said whether they know them, or leave it. Do so also where the item came through a part and was cleared here before: the feed names it again then.
- `takeAnswer(hold, ctx, given)`: arm the alarm after it in your op, as for any act. A withdrawal in `given` makes the whole uncounted; `[]` is an answer not recognized.
- `bindAnswers`' reader is also asked with `to: "everything"` for each sender, by `inboxLocked`, to know whom a member away sees (a giver a member stated has no item): answer by whether the call sees the source. So `sourcesLocked` needn't carry the sender's row; the inbox's part is put back first and has it.
- The inbox's catalog id of its kind is still "sources-1", whose owner is now the inbox: give WITHDRAWAL_ITEMS another ("sources-2").
- `expungedUnderHold` here is of items alone; `detailsExpungedUnderHold` is yours. `SourceExpunged` comes from here.
- After `putBack` neither owner arms the alarm (it is synchronous): `intake/source-parts` does, for its unit.
- `putBack` of a part's item can make one's document known: `itemsChanged` names it.
- tests: `sources/test/workers/through-inbox.cases.ts` (new, never run) holds what of the moved cases rests on sources' own ops; `sources.test.ts` lists it. removing and refusals there have lost the inbox's cases. From refusals I cut "sources does not start without a key of its own, nor twice": write the half on starting twice anew (now `inbox_kind_taken` comes first). `declared.test.ts` there is as it was. `inbox/test/workers/support.ts` shows a world with `moved` (a copy put back, parts by member), `part`, `write`.
- The case that imitates a copy put back by emptying ITEM (arrivals.cases.ts): use a copy as `moved` does.
- sources' test/workers/time.ts still stands (yours to remove, for nfbztdag1).

## Changes to the contract against the paper (intake/inbox), each to the words alone; no user on main
- "On paper alone" gone; "so the inbox does not start" (was sources).
- Rule "a copy put back": while no complete copy is made they leave in none; `slice/export` "is to" tell (it doesn't yet); "one pulled or recorded stays so", since the owner's act governs (as `itemRecorded` says), else a pulled item could be shown discarded; one cleared here doesn't come back.
- `INBOX_PACKAGE`: what became of an item leaves locked too.
- `inboxLocked`: a part holds each sender its member may see, a stated giver among them; it throws while `answer` isn't bound; what `expungings` counts (cut reasons too); and the limit below.
- `bindAnswers`: that it is asked so.
Must act: none; `intake/inbox`'s items keep their names, and their users take them from there. `Inbox` is no longer `Sources`: app/plane, tools/world-sources, tools/world give each its own.

## Technical decisions, each with its tradeoff
1. `spared` and `answer_entry` and the sender's `at` are gone (read from the last act, from `answer_to`, and from the order of rows). Tradeoff: none seen.
2. A table more than the page has, `cleared` (`leaves_locked`): that an item from a copy was cleared, so no part brings it again. Tradeoff: its id, kind and what it was about stay.
3. `Sender.same` goes by the digest and the key it was made under, the present key's or not (the page: the present alone), so both keep being told as one elsewhere. Tradeoff: none seen.
4. A removal's row in a part: whoever sees the item gets what the item says; who removed it, the reason and the hold too; whoever is told that a document holds the bytes yet, the ground, the day and the digest. Tradeoff: the reason is lost if the remover's part is never opened.
5. A put-back removal made under a hold is in `expungedUnderHold` again. Tradeoff: the hold's placer may be told twice.
6. An address in a reason from a part becomes the shortest kept address it begins with. Tradeoff: another address of the same beginning is cut too.
7. The feed keeps the id of a cleared item (`itemsChanged` promises it), so the test on clearing says that nothing else does. Tradeoff: an opaque id stays.
8. The gatekeeper compares knocks by when they came, then by their order here.

## Possible question for Bob (none raised)
On `2tmbhk`/`j3d8gp`, like `qe286610v`: an item expunged by itself after its document was limited isn't said to a member who no longer sees it, so an older copy's part of theirs, carried on closed through a second copy, brings its words back. Options: (1) as built, said in the contract, as `substrate/people` does; (2) put a blind mark of every expunged item in every part: closes it, but tells everybody how many there were; (3) refuse to open older parts in a second move: closes it, and loses what only they hold. Chosen: 1. "Do you agree, Bob?" The coordinator may find `qe286610v` covers it.

## Notices
Taken for intake/inbox: n9ks6g4d0, nqbtwf5qa, nvfwbefak, n10v7b8rm, ndsvsgqpd (met by the code; close by the pull request). On sources, still to be met by its new contract: n4hm1vaqs, nrpr2h3xh, nttfhpd3y, n26n7j3pj, n3zybwmx0, nr7txvtgv, nfbztdag1's part. qkrdzdmzv, qmxtm1q7x, q945n7yqb, qs50tj6m6: open, unanswered on 25 December.
