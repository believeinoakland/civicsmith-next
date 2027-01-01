# When each paper of an event was withdrawn is told once it is gone; no order by a day that gives none (item 1418, part 3)

Commits 7df2c208da (nmmpxp948, `knownByEach`), 32a04e6820 (nw5v4k0g4, `sequence` and `relateEvents`). nc33tqa2x is left out: see left.md.

**Rulings** (numbered on from pr-2.md)
17. `knownByEach` answers the attestations that `knownBy` lists, for the same call, id and instant, each with its documents and the instant at which it was withdrawn (`null` where it wasn't, or was brought back). It is told once the paper is removed too: not by whom, nor why. It isn't a field in `by` of `eventIdsSeen`, as the notice proposed: `by` is empty for an event of one paper, and it isn't picked by an instant as `knownBy` is, so each user would have to do that again. `knownBy` is now that list without the instants, so the two can't come apart. *Tradeoff:* one more read in the contract (some 800 bytes); no user of the other two changes.
18. Who learns what by it: whoever sees the paper, or could as it went, by whom it was limited to. While it stood, `eventWithdrawn` told the same people the instant, and by whom and why besides. Whom `knownBy` answers nothing is answered nothing. `eventWithdrawn` stays as it was: once the paper is removed it answers nothing.
19. Two events aren't ordered by a day that the words cited for it were found not to give, unless another paper gives it (s9p9w3), nor by that of an event canceled or put off (0sqc31). A standing `precedes` then answers, as cited, for such an event too (tfvt4k).
20. `relateEvents` goes by the same days, so a member may state the order where it was refused before as `order_settled`. Without it a later act whose day wasn't found could be linked as a cure by no way. *Tradeoff:* such a cure is refused by its dates alone (`order_untold`) until a member states the order, where it was taken before by a day that no paper gives.

**Notices met:** nmmpxp948 (the half of substrate/time), nw5v4k0g4.
**Old cases turned:** none. Searched: every case that asks `sequence` or reads `order_settled`, of time and of breach-effects.

## For the folds
- s9p9w3 ("it puts no documents in order"), 0sqc31 ("dates nothing"), tfvt4k: their texts stay; the code now does them in `sequence`. What the code does NOT do of 0sqc31: "until its new date is held, whatever its status says": an event whose status is `postponed` stays undetermined though a new day governs it, until a status other than that is stated (nc33tqa2x, open).
- `substrate/time` `Sequence`, `knownByEach`: by their comments in the contract.
- Who owes something: slice/determinations, whose `wentAt` takes of each paper the earlier of its withdrawal and its removal, and of these the last. slice/breach-effects: n1xy9wm8w, raised already.
