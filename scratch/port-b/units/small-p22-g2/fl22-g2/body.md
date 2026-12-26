A member determines against a standard whose text is kept inside the team (`5cajqx`), whole and by a portion, and a case shows it. The case, and three blind reads after it, showed faults in what the assistant then reads. All are mended here.

**What it does**

- `tools/world/src/substrate-policies.ts` stands in for the layer of standards by one kind, a benchmark whose text is kept inside the team. No kind that was there changes. Its hold isn't offered, since no test needs it.
- One case in `slice/determinations`. A member's determination on such a standard, whole and by a portion, each row's `requires` in its text, is taken; a row from elsewhere is refused. The assistant and the scheduler can't determine. The assistant's comparison is refused by the same code whether its passage lies in the text or not, so nothing is told of the text.
- *One rule* (`normTold`) for what a call is told of whether a norm was in force and whom it bound. A call is told what the norm's owners answer it. An answer that rests on a text kept from its class is `null`, with word that something is withheld. Every reader asks it. It mends:
  - the standard, or a portion of it, that read as undetermined to the assistant for reasons that weren't so, with nothing said to be withheld;
  - a portion that read as withheld for an act with no date, which asks the norm nothing;
  - whom the norm binds, undetermined "for want of a date" once the portion was held no more, to a member too. It is the whole norm's answer, and a diverging row against a benchmark reads below it (`rq3rct`), in a comparison too;
  - `norm_moved` and `norm_reads_otherwise`, withheld though the assistant sees what moved, the norm's adoption.
- *Where a row points in a kept text* is no longer given to the assistant. The row is left out, and said to be withheld; an open comparison with such a row isn't shown to it.
- *Nothing hidden changes an answer* (`jppjc8`, `8vc2p7`, `m3nb22`). Whoever may not see an adoption, a version or a date reads as if there were none. An old fault went with it: what stirred out of a reader's sight, though the record doesn't name it, was said to be withheld. Nothing is said of it now. Another old one: `event_moved`, `flagged` by that event and `norm_reads_otherwise` told a member that another day had stood, which only a paper kept from them said. The pin of the event keeps by which attestation the day and each person stood, and who could see it then, by `limitedTo` and `seenOrGone` of `substrate/time`; only who could is told. Nothing is installed, so no older pin is read. Where the event moved and came back before a look, `flagged` is told only to who sees every attestation of it.

**How it was checked:** a blind check of the first commit found three faults, a fourth it was less sure of, and one point to decide. The fourth is a fault: the contract gives every cause "but for one about a thing the call may not see". A second read found those met, and two new faults: an outsider's answer changed when something hidden was added, and the bundle's document left out the notes on rows against every standard once it left out those on kept ones. A third read found the first met, and that `event_moved` told of a day a member couldn't read. It judged the hidden override no fault: only a policy overrides a policy, and no policy's text is kept. All are mended, and the bundle's document is as on `main` again. `pnpm check packages/slice/determinations` passed whole after. The case fails when any one of the mends is taken out. The mend after the third read was read by the coordinator, not blind. The one for `nn1h913mj` came after that.

**Contract changes:** three comments, no type. `NormShown`: `inForce` and `binds` are "each `null` where what it turns on is withheld", where it said both, and only for a withheld event. The head's rule of what is withheld: a piece of a norm's text is judged by `normDocuments` of `substrate/norms` too. `Stirred`: `withheld` speaks of what the record names and the call may not see, and of nothing else; and that the event moved and came back is told only to who sees its every attestation. Without these they would be untrue. No package must act: `slice/escalation` and `edge/words` read `outcome` alone, and `slice/success-records` takes three words of `Stirred`.

**Technical decisions, as a §6 item**

> A determination on a text kept inside the team, read by a caller from whom that text is kept (`slice/determinations`). (1) Whether the norm or its portion was in force on the day of the act, and whether it binds the office, are each told as the norm's owners answer the call; where the answer rests on a text kept from the call's class, it is `null`, and something is said to be withheld. *Tradeoff:* the assistant isn't told whether a portion was in force, though the member's outcome stands beside it. What is hidden from a caller for any other reason is as none, and `withheld` says nothing of it, so a member may read "not binding" where another reads that it binds. (2) Whom a norm binds is the whole norm's answer, since `binds` of `substrate/norm-binding` takes no portion. (3) Where in such a text a row points, its document and address, is kept from the assistant, as `substrate/norms` keeps it (`normDocuments`, `normOf`), since by them `readContent` of `slice/content` answers the words. The portion's path is told: it is how the norm is cited, and leads to no words. *Tradeoff:* the assistant sees no row of such a determination, and no open comparison with such a norm. (4) A comparison that the assistant sends on such a standard is refused, by `portion_not_in_text` for the whole and `portion_unknown` for a portion, whatever passage it names. *Tradeoff:* the assistant prepares no comparison against such a standard, and the code doesn't tell it why; any other answer would tell whether a passage lies in the text. (5) That the act's event moved and came back before a look is told, as `flagged`, only to who sees every attestation of it. Which one stood between is kept nowhere. Another member is told nothing, not even that something is withheld, since by that they would learn of an attestation they may not see (`8vc2p7`). *Tradeoff:* they aren't told either where the move was one they could see. (6) The tests' world has one kind of standard, always kept. *Tradeoff:* a test that needs one whose text is free must add it. Nothing to fold.

**Left open:** nothing of this unit. The row of `OWED.md` and the line of `bn-2.md` that asked for it are named as met in `fl22-g2.md`, for the records worker.

**Known faults:** none in what this changes. `main` has two that it lands past, `n21zcw8gs` and `n41ymbjzx`, below.

**Closes:** `nn1h913mj` (`slice/determinations`), that `flagged` told of a move of the event that a member couldn't see, where it moved and came back before a look.

**Open notices it lands past** (item 533):

- `slice/determinations`: `nvw7c5mk3`, `nmv8bna9w`, `nxkdzv5js` and `nscep1k0p` are on `outcomesPublished`, the page of a matter, what a next edition carries, and the mark of what changed. None of them is touched here, and the last is `claude/dt-1`'s.
- `slice/determinations`: `n21zcw8gs`, that the assistant is given, by `readBundle` and a search, the notes on rows against a kept text. `main` does so before this. It is mended with the item that `claude/sm-22-s` brings to `substrate/norms`.
- `slice/content`: `n41ymbjzx`, that `readContent` answers the assistant the words of a kept text. It is untouched here.
- `slice/case-preparation`: `n6h98r47s`, `n1psj4xka`, on held cases, which this doesn't touch.
- `substrate/entities` `nnkv475yw`, `substrate/money` `nbpt7z43f`, `substrate/norms` `nk29qkpb8`: what each keeps of an expunged document, which is each one's own to remove.
- `substrate/norm-binding` `nehfdky7q`: what `claude/dt-1` needs.
- `kernel/record` `ng4zddcz1`: on what ground a purged bundle was expunged; `substrate/norms` `nhekq2s1j`: of which set a changed relation is, which `src/moves.ts` would read once it is told.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcegKj1EgVTmKtMV5wac
