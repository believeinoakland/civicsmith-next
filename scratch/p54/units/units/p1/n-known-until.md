On substrate/time `knownBy`, kind flaw. Weight 3. What is left of point 3 of n2r9zd00w (slice/determinations). Read in the code of claude/br-p1-u1, not run.

A member's paper of an act was withdrawn as recorded by mistake. Somebody who sees a hidden paper of the same act then made a later determination of it. After that the withdrawn paper was removed for good. From then on the member is told of the later determination, and so that something they can't see still holds the act.

Cause: once the withdrawn paper is removed, nothing that substrate/time answers tells that it had been withdrawn. `eventWithdrawn` goes by the papers that the call sees now (`withdrawnSeen`, `attestationSeen`, src/events.ts), and a removed one is seen by nobody. `knownBy` still lists that paper, without a word of the withdrawal. So `wentAt` of slice/determinations (src/standing.ts) has the removal alone, which is later. The row of the attestation keeps `withdrawn_at` after a removal (`takeWords`, src/expunged.ts), so nothing new has to be kept.

What slice/determinations needs to be told: for each attestation that `knownBy` lists, beside its documents, the instant at which that attestation was withdrawn, `null` where it wasn't or was brought back. The instant alone: not by whom, not why, and not the attestation's id. One instant for the whole event isn't enough. The call knew the event until the last of its papers was lost to it, and each paper was lost at its withdrawal or its removal, whichever came first. With one paper withdrawn on the first day and another removed on the fifth, the call knew the event until the fifth.

To whom: for exactly the attestations that `knownBy` lists for the call today, and by its own judgment (`seenOrGoneOf`, `knownThrough`): those that it sees or saw, one that is gone by whom that was limited to. Of any other attestation nothing, and not that there is one: for a call that knew the event by none the answer stays empty, as it is. It is internal, as `knownBy` is: a package judges by it, and shows it to nobody.

`eventWithdrawn` should go on answering as it does. If it answered a removed paper too, it would give the reason and who withdrew it, and every package that takes its answer for "withdrawn, and the papers still there" would read a removed act as a withdrawn one. nd1payden, on `eventWithdrawn`, is another matter (two events joined).

Shape, as a proposal: a field beside the documents, either in `by` of `eventIdsSeen` (`withdrawn: Instant | null`), which changes no caller of `knownBy`, or in what `knownBy` returns, which changes them all. The first is smaller, if it can be asked for the same `id` and `at`.

Then slice/determinations takes, of each paper, the earlier of the two instants, and of these the last. That stays with slice/determinations.
