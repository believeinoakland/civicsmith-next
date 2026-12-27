# Blind reading of claude/sm-b4-s2 at 403367cbe against cbaf43f00

Written before the unit's page, the commit's body and pr.md were read. "Run" was settled by a throwaway test, removed since; "read" by the code alone. Paths are in packages/slice. (My first two broad commands named the unit's scratch folder and owed/*.md by a wildcard; both were refused before they ran, and nothing of either was read.)

## To be mended before it lands

1. **The pairing tables keep who paid whom, read in the letter's old file, for good.** contradiction-acts/src/consumer.ts:221 (`feed("facts")`), :162 `takeFact`, tables.ts `HELD_AMOUNT`.
   A payment is read in a sent letter; its file gives way. `held_amount` keeps the fact's row with `alike` = [payer, payee, kind, phase, stage] and the letter's id, after the consumer and two days on. The table is exported. Money's feed tells only "recorded" and "withdrawn", `documentsGone` only whole documents, so nothing here ever hears of it. (`held_concern` is told by the entities' feed, and `held_leg` went.) No answer tells the row: `judge` asks `factOf`.
   Broken: what was read in the old file is removed by the consumer (`xr88q9`, `d5kpaf`). Run. Older than this change, but this package was the unit's and its CLAUDE.md, contract and tests say nothing of it.
   Mend: read again each fact kept that money answers no more, as a piece of the consumer (12 lines, tried: the row goes); at scale rather by `whenExpunged` with `files: true` calling `dropGone`.

2. **An act that judged the old file and writes after keeps and tells what stood there, for good.** contradiction/src/write.ts:77-79, 98-99; contradiction-acts/src/deciding.ts:104-119; questions.ts:330, 366-376.
   `differRun` reads the facts and cites the passages, awaiting, and only then opens its transaction, which looks at neither again. If the file gives way between, `writeAct` dates the act after it (`readAt`), so the evidence counts as read in the copy: the fact's value (the old kind, date, standing, names) and the old address are kept, shown in `difference.shownBy`, never removed, and the conflict is "resolved" by them, with no note. `concludeRun` needs no race: a leg on the old passage is written as evidence with the old address whenever the question is concluded later.
   Run by `keepAct` (value and address still in `evidence` after two days, state "resolved", `removed` []); that the ops lead there is read. The keeping of the value is older; `readAt`, which moves the act past the file on purpose, is new.
   Mend, tried, holds: the caller gives the instant before its first wait; `writeAct` keeps `{"gone":true}` for evidence of a document whose file gave way since, and for a passage that content holds no more. About 10 lines and one field of `DifferenceToKeep`. The state is then "explained", and nothing old is kept.

3. **In a copy of the team put back, a conflict held irreconcilable on such a passage is no longer disclosed, and its marks are gone.** contradiction/src/given-way.ts:32 (`standsFor`), marks.ts:51-60, tables.ts `SECRET` (`exportClass: "never"`).
   After the consumer the row has only the digest under this copy's secret. The copy put back draws another secret, so a leg that cites the old address meets nothing: `conflictsToDisclose` 1 item -> 0, `tensionsOn` [held_irreconcilable] -> []. The case is published without it (`1a89rd`, `jg1cyx`).
   Run, by removing the secret's row as a copy put back lacks it. New: at cbaf43f00 the address stayed and matched.
   Mend: the secret of these marks goes along as Bob ruled for the keys by which something is recognized again (item 936: administrators alone, both kinds of copy), as a key apart from the one that positions and `lost_side` use. A new table of one row, about 10 lines; or Arch says that the address of a sent letter's passage may stay, since it is made of the letter's plain fingerprint and a place (`qx9bnd`'s exception).

4. **A published case that discloses the conflict is told that it doesn't.** contradiction/src/given-way.ts:37 `sideNamed` -> disclosing.ts:124 (`other`) -> docket-signing/src/conflicts.ts `shownAs`, meant.ts `legHeld`/`citedAt`.
   A finding's claim is held irreconcilable with a passage of the letter that a leg of the finding cites; the edition states both sides. Once the file gives way, `other.side.passage.address` is the digest that stands for it, the edition has the old address, and the disclosure no longer meets the conflict: it is no more among those certainly disclosed, so the docket owes it.
   Run on `meaningOf` with such an edition (old address: disclosed; digest: not); that `undisclosedPage` then lists it is read. New: at cbaf43f00 the address was the same.
   Mend: contradiction offers which name now stands for a passage given, and docket-signing adds it to the keys of a leg's passage (`legHeld`), about 10 lines over the two. Finding 3's secret bears on it too.

5. **The day of the note tells of a hidden project's recommendation.** contradiction/src/given-way.ts:89-92 (`removedOf`, `made`).
   All recommendations count, those only a hidden project sees too. A letter gives way on the 22nd; a run over ann's hidden project recommends on the 25th; the letter gives way again on the 28th. bo, who can't see that project, reads the 28th for the conflict; without the recommendation, the 22nd.
   Broken: nothing read changes by what is hidden (`8vc2p7`, `3b8zze`). Run. New. Mend, tried, holds: leave out what `seesRecommendation` doesn't let the call see (2 lines).

## Smaller

6. **Two claims' own quotations go because a letter's passage joined them**, also for who can't see that letter. reading.ts:97, files-gone.ts:112 (`quoted = NULL`). A machine's conflict of two claims joined by a passage of a letter limited to others: dee, who never saw the letter or the joining, sees both quotations and the reason vanish, with no note. The reason must go, since it may repeat the letter; the quotations are of claims that stand unchanged. Run, new. Mend: go by the sides' own documents for `quoted`, in both places (3 lines; the reading half tried, holds). For Arch: that the reason goes untold for such a reader has no way out but silence.

7. **`conflictsGone` no longer answers by the passage's name** once the letter is expunged whole after its file gave way. gone.ts:32-50, 99-101: kept is the digest under the substituted address, asked is the old one. It still answers by `{ in: letter, what: "passage" }`, so docket-signing gets a side with no name of its own. Run, new. Mend, tried, holds: ask by both names (6 lines).

8. **An irreconcilable conflict on an amount is no longer disclosed by the leg on the passage it was read from.** marks.ts:66 `amountsOn` needs the old passage's place, which is gone. A passage or a rule as the side is still met; the amount alone isn't, though the candidate now stays "as it stood". Read. Not worse than cbaf43f00, where the candidate was shown to nobody. No small mend: the place is gone. For Arch, or to be named as a tradeoff.

9. **A portion read again in the copy takes up the old conflict**, dismissals included. candidate.ts:202-209: `none` judged on what went is passed over, a conflict isn't. A rule is known by norm and portion, so the assistant's new judgment gets `already` with a conflict a member dismissed over the old words, and its reason stays empty for good. Read. As it was for a rule read otherwise. For Arch.

10. **An amount in a table declared from the letter and from a document kept for members** (`isInKept`, sight.ts `documentsOf`): once the fact is gone only the letter is known, so the assistant may be told of a conflict that was for members alone. No words are told. Read, rare, new.

## What held

At once, after the consumer and under a hold alike: words, the machine's reason and recommendations, the joining entity, what showed a difference; the consumer leaves no word and no address of what was judged before; members' words stay; the feed tells once, an amount or a rule alone too. A note on an amount or an entity's conflict goes only to who could see the removed document (ann and her run, not dee), and on a passage to who sees the letter. No item of `conflictsToDisclose`, and no digest in case-checks, docket-signing or reevaluation, holds a note. Expunged whole: hidden at once, all rows gone. The letter whose file never gave way: the package's `test:leaving` passes with the mends of 2, 5, 6 and 7 in.

# After reading flb2-s2.md, pr.md, left.md and design.md

- **"In a copy put back, marks aren't found by an old address" fails.** It isn't only marks: the disclosure of a conflict held irreconcilable is lost, which `1a89rd` and `jg1cyx` don't let go, and Bob ruled that the key of marks by which something is recognized goes along (item 936). Finding 3. pr.md says less than what is lost.
- **"`slice/docket-signing` -> none" is wrong**, and so is "no item says it, so nothing moves" for a published case: the address inside an item moved. Finding 4.
- **"A mark on a leg whose passage only overlaps is lost" is told too small:** the disclosure goes with it, and so does that of every amount read from a cited passage (left.md 2 says both, pr.md neither). Finding 8. For Arch, and to be said in the tradeoff.
- **left.md's `HELD_CONCERN` (the letter names this entity, kept where no leg cites it) is the same flaw as finding 1**, and by item 525 a known flaw doesn't merge. Finding 1 is the wider half, which left.md doesn't have: `held_amount` stays always. One mend for both: `dropGone` for a file too. (`held_concern`: read.)
- **left.md's flaw on main** (a fact that showed a difference keeps its value where the document that states it is expunged and is no side's) has no notice: raise one. Finding 2's mend, which names the document of a fact as it is kept, would help it.
- "A conflict on words that are gone stays open until a member dismisses it": holds (`y69pab`).
- "Nothing keeps what was read; hidden from the commit": holds but for findings 1 and 2 and this: **11.** a machine's reason may rest on a standing read in a letter that is no side's document (an amount read in one document, called "final" in the letter): `documentsRead` (given-way.ts:47) knows the sides' and the joining's documents alone, so that reason stays, and the note is only `standingRemoved`. `judgedSide` of contradiction-acts/src/judging.ts gives the machine that standing. Read, rare, new. Mend: count the document of an amount's standing as it was raised, which no row keeps; for Arch, or a tradeoff.
