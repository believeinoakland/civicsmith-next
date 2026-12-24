# `slice/docket` and `slice/docket-signing`: is the line right?

> **Written anew, not moved** (item 530, 24 December 2026). Both packages are written from their contracts, which stand on the two branches, and nobody who writes them opens the branches' code or `main`'s. The line between them stands. **One reason below no longer holds:** that taking out `slice/docket-inbox` would open again 210 KB of source written and read already. Whether it is taken out first is in [`ORDER.md`](ORDER.md).

> **Mended on reading all the drawings together, 24 December 2026.** Fact 2 moves in this round: which entry ended a grant goes to `slice/public-docket`, and `grantEnded` goes. The docket names four more packages in its imports (217 bytes).

Read from `claude/p11-docket` (b7a0c4d6) and `claude/p11-docket-signing` (6dda7509), 24 December 2026.

**In short.** The line is right. Leave both as they are now. Dividing the docket again would bring it to about 82 KB, not 75, so it would still need two checkers. But it is near the limit and growing: 87.1 KB at 07:48 today, 95.4 at 14:28, about 1 KB for each mend. **If it passes 98 KB, or a mend is coming that would add 3 or more, take out `slice/docket-inbox` (below) first.**

## Is the line by who holds each fact?

| | Contract, KB | Holds |
|---|---|---|
| `slice/docket` | 95.4 | filings, the acts on them, the arrival each came by, claims set aside, suggestions |
| `slice/docket-signing` | 75.3 | placings, who signed, what each entry answered, what a deletion takes, what owners were told |

- **One judge of "may this go out":** `mayPublish`, in the docket, for filings and for an owner's own documents alike. Signing passes the answer on. Orders are `slice/publication`'s, withdrawals `intake/sources`'.
- **One way.** Signing takes 16 types and seven functions of the docket. The docket names nothing of signing but the form of a placing's id, and asks upward by one slot (`registerPlacings`).
- **One act stays one.** Both live in the meaning scope; `entryMoved` and `grantEnded` write in signing's own transaction, and an expunging calls the slot in the docket's.

**Two facts stand on both sides, both kept in step by one commit:**
1. That an entry is being placed: a row in signing, and a mark in the docket, so that nobody restates the filing meanwhile. It is needed, and only `entryMoved` writes the mark.
2. Which entry ended a grant of standing: the docket keeps it, though it is a fact about the public docket, because an order may withhold that entry. Its better home is `slice/publication`, which has the entry. Not worth a change now; do it when publication is next divided, and `grantEnded` goes.

## Should the docket give up a part?

What could leave is what waits *before* a filing exists: what a stranger sends, and what the assistant suggests. The rest can't: how a filing stands, by which arrival it came and whether it may go out are asked of each other in nearly every act. Who has standing (2.1 KB) is asked by filing itself.

**`slice/docket-inbox`,** above the docket, if it is needed:

| | KB |
|---|---|
| Takes "what somebody outside sends" (7.5), "what the assistant may suggest" (4.9), "what members are told" (1.2) | 13.6 |
| Its own head, binding, and expunging of a claim or a suggestion (estimate) | 12 |
| **`slice/docket-inbox`** | **about 26** |
| **`slice/docket` after,** with its shorter head and two new promises | **about 82** |

- **Holds:** claims set aside, suggestions. The docket keeps every filing.
- **Acts across the line:** filing an item, and taking up a suggestion, would each file through the docket in one transaction (`fileFor` does this already; the statement on a redacted copy, which must wait, needs a form that is asked first). Expunging a filing also takes the suggestion it came from: one more slot.
- **Cost:** `fileToDocket` loses its arm for an item, which becomes the inbox's own act; one more package to start, word and check; the docket's 210 KB of source, written and read already, opened again.
- **Gain:** about 13 KB of room. No fewer checkers.

So it buys room and nothing else, and isn't worth it while the contract holds still.

`slice/docket-signing` is just over 75 KB. If it grows, "deleting for cause" is what looks separate, but the division's design turned that down for good reason: a deletion is prepared, signed and placed as every entry is. It has 25 KB of room.

**Not known:** whether either has mends still open; I read contracts and package notes, not the checkers' reports. **For Bob:** nothing.
