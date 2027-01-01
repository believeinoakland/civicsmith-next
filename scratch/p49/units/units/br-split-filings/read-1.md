# Reading 1 of item 1397 (base 59800b3a81, head read 361654655e), findings written before account.md, body.md and left.md
1 is the worst, 4 the least.

1. (2) **One owner's "done" took the To-do from every owner.** src/owners-told.ts: one key for all owners, the instance being the rule alone. The feed (ui/feed marks.ts `doneBy`) ends an item for a caller once every instance they see is marked. Two owners may see two different papers on one rule: the first marks it, and the second is never told of what only they see, and reads on "recently resolved" that the first was told something of that rule. MENDED: one item for each owner, with that owner alone (key and addressee).
2. (2) **The item's words say more than is known.** edge/words items.ts: "the office has since put that right" is Civicsmith's own statement; what is so is that a member linked something as the cure (the letter's page says "was linked as"). "Nobody else is told of this here" is untrue where two owners see it. "Not everybody in this project" may be another project than the letter's: a letter can cite a determination of another. MENDED in both sentences.
3. (3) **Time that grows with the record, for everybody.** Every member's feed judged the sight of every letter that was ever approved, sent ones too. MENDED: ownership and "sent" are asked first.
4. (4) held.ts: the comment of `textsApprovedBy` stood over `textsApproved`. MENDED.
5. (4) Pointers to rules by names that no rule has: filing-facts contract.ts `disclosuresFor` ("what a text rests on"), src/statement.ts's head. MENDED. CLAUDE.md, rule 2, didn't except `rulesToldOtherwise`, whose empty answer says nothing of what is withheld. MENDED.

The move: each moved file held against its old one; no change of behavior found.
- `State.moved`: filings forgets both. Facts can be fresher than filings, never older. The five that begin a moment clear facts alone; filings calls two of them (`stampFor`, `rulesToldOtherwise`), and nothing is written between what filings holds and what it asks next, in approving.ts either, where `keepApproval` is the last thing in the transaction.
- `baredOnce`: each point alone is the same under `bareOf` only where `bareWords` gives the same words (values are NFC by `spelled`), or where they are a stretch that is bare already. Same bytes kept.
- eyes.ts: `withheld` is held once, by the sight. No second flag.
- the old contract's sentences were listed by a script of my own: the same list as account.md's; none lost.
- the office's numbers: only from papers that may stand outside (`actNamed`'s filter), and those papers are in `documents` and `gives`, so the number goes with its paper.

## Who gets the To-do (by `Item`, field by field, as mended)
| Reader | What |
|---|---|
| an owner of the letter's project, in a session, who may act, sees the paper, and sees the determination's project in full | the letter's id, the rule's citation, which of two codes, the action, the project, the first standing approval's time; never the paper |
| an owner who can't see it | nothing: no item, no count, no failure; `rulesToldOtherwise` is empty without a flag |
| the writer, no owner | nothing; their own reminder goes by `basisMoved`, never by this |
| another member, an administrator who is no owner, whom a published case lets in, an AI | nothing (`gate`: `acts.may` and `owns`; `actOnText` wants a session) |
| another owner who sees it | their own item; of the first's item nothing, nor in "recently resolved", since the producer doesn't raise it for them |
It ends by: sent; a new version; the last standing approval taken back; the action ended; the cure's link ended or opened to all the project; the owner's own "done", while no new rule is told. By its going only that owner learns anything, who sees the paper anyway.

## After account.md, body.md and left.md: the tradeoffs
- `GivenSeen` digests words, not their bare form: fine, a token of an open page.
- The office's number: an approved letter not sent reads "moved" once a number of the office is recorded whose paper may stand outside: weight 4, and right, since its words would be others. The statement in a case stays by the name alone: agreed, signed cases are checked by it.
- Left, weight 4: the item bears the approval's time also where the cure was linked later, so the feed's "new since you looked" can miss it; and one marked done isn't raised again for a second paper on the same rule of the same version. Both are in the owed page.
- question.md said "or an owner marks it done": brought up to date. If it was already raised, its text in the viewer needs the same.

Types green: slice/filing-facts, slice/filings, edge/words. No test run; owners-told.cases.ts changed (a second owner), still run on no machine, the gate stopping it until main is in.
Avoidable runs by this reading: none.
