A member determines against a standard whose text is kept inside the team (`5cajqx`), whole and by a portion, and a case shows it. The case showed faults in what the assistant then reads of the norm and its rows. They are mended here.

**What lands**

- `tools/world/src/substrate-policies.ts` stands in for the layer of standards by one kind, a benchmark whose text is kept inside the team. No kind that was there changes.
- One case in `slice/determinations`: a member's determination on such a standard is taken. A row from elsewhere is refused, and the assistant and the scheduler can't determine. The assistant's comparison is refused by the same code whether its passage lies in the text or not.
- *One rule* (`normTold`) for what a call is told of whether a norm was in force and whom it bound, by which a determination and a comparison are read. A call is told what the norm's owners answer it, and what it may not see is as none. An answer that rests on a text kept from its class is `null`, and something is said to be withheld. It mends:
  - the standard, or a portion of it, that read as undetermined to the assistant for reasons that weren't so;
  - whom the norm binds, undetermined "for want of a date" once the portion was held no more, to a member too. A diverging row against a benchmark then reads below it (`rq3rct`), in a comparison too.
- *Where a row points in a kept text* is no longer given to the assistant. The row is left out and said to be withheld, and an open comparison with such a row isn't shown to it.

**What it doesn't touch:** what stirred since a look, and why a determination fell. `main` has faults there, which `nn1h913mj` holds. `src/stirred.ts`, `src/standing.ts` and the comment of `Stirred` are as on `main`. Where a norm with a kept portion fell, the assistant is still told that the cause is withheld. A row, or a flag, that turns on a document of the kept text now counts there as withheld from the assistant, since the same eyes judge it.

**How it was checked:** five blind reads found faults in what a norm reads as, which are mended, and in what is told of moves since a look, where each mend showed another. That part was taken out, so what is left was read blind as part of a larger change, and not again by itself.

**Contract changes:** two comments, no type. `NormShown`: `inForce` and `binds` are each `null` where what it turns on is withheld. The head's rule of what is withheld: a piece of a norm's text is judged by `normDocuments` of `substrate/norms` too. No package must act: `slice/escalation` and `edge/words` read `outcome` alone.

**Technical decisions, as a §6 item**

> A determination on a text kept inside the team, read by a caller from whom that text is kept (`slice/determinations`). (1) Whether the norm or its portion was in force on the day of the act, and whether it binds the office, are each told as the norm's owners answer the call; where the answer rests on a text kept from the call's class, it is `null`, and something is said to be withheld. *Tradeoff:* the assistant isn't told whether a portion was in force, though the member's outcome stands beside it. What is hidden for any other reason is as none, so a member may read "not binding" where another reads that it binds. (2) Whom a norm binds is the whole norm's answer, since `binds` of `substrate/norm-binding` takes no portion. (3) Where in such a text a row points, its document and address, is kept from the assistant, as `substrate/norms` keeps it (`normDocuments`, `normOf`), since by them `readContent` of `slice/content` answers the words. The portion's path is told: it is how the norm is cited, and leads to no words. *Tradeoff:* the assistant sees no row of such a determination, and no open comparison with such a norm. (4) A comparison that the assistant sends on such a standard is refused, by `portion_not_in_text` for the whole and `portion_unknown` for a portion, whatever passage it names. *Tradeoff:* the assistant prepares no comparison against such a standard, and the code doesn't tell it why; any other answer would tell whether a passage lies in the text. (5) The tests' world has one kind of standard, always kept. *Tradeoff:* a test that needs one whose text is free must add it. Nothing to fold.

**Known faults:** none in what this changes. `main` has those of the notices below.

**Closes:** nothing. The row of `OWED.md` and the line of `bn-2.md` that asked for this are named as met in `fl22-g2.md`.

**Open notices it lands past** (item 533):

- `slice/determinations`: `nn1h913mj`, above; `n21zcw8gs`, that the assistant is given, by `readBundle` and a search, the notes on rows against a kept text, which is mended with the item that `claude/sm-22-s` brings to `substrate/norms`; `nb2wezbkq`, that a text stays kept once a later edition is held, which `substrate/norms` answers and this package asks it; and `nvw7c5mk3`, `nmv8bna9w`, `nxkdzv5js` and `nscep1k0p`, on `outcomesPublished`, the page of a matter, what a next edition carries, and the mark of what changed.
- `slice/content`: `n41ymbjzx`, that `readContent` answers the assistant the words of a kept text.
- `slice/case-preparation`: `n6h98r47s`, `n1psj4xka`, on held cases.
- `substrate/entities` `nnkv475yw`, `substrate/money` `nbpt7z43f`, `substrate/norms` `nk29qkpb8`: what each keeps of an expunged document.
- `substrate/norm-binding` `nehfdky7q`: what `claude/dt-1` needs.
- `kernel/record` `ng4zddcz1`: on what ground a purged bundle was expunged; `substrate/norms` `nhekq2s1j`: of which set a changed relation is.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
