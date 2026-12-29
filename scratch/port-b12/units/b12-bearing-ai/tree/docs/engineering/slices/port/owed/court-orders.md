# court-orders: what comes out of the code for Bob's ruling on court orders

Items [727](../../../../harvest/rulings/727.md), [731](../../../../harvest/rulings/731.md) and [734](../../../../harvest/rulings/734.md): Civicsmith has no act that carries out a court's demand to take something published away, and a published edition doesn't change (`a74mwp`). The papers of waves 8 to 14 and of `slice/determinations` are changed already. This page is for the code on `main`, read at 48348aae.

**When:** one unit, with the ground of wave 10 (`wave10-pieces-2`), which removes today's `slice/docket`; in any case before a first case is signed, since a kind of entry in the signed format can't be taken out after that. With it lands the fold `fold-734-court-orders-code-WAITS.json` (`docs/canon-index/population/rulings/`): the porting session asks the discussion session for it right before the unit's pull request merges.

**One document that is unlawful to possess may still be destroyed in a published case** (Bob, `qr37stc50`, item [772](../../../../harvest/rulings/772.md)), and any table or figure made from it goes too. All of that stays exactly as built, and nothing is added to it.

## Owed by others

What goes, about 2,000 lines of source by an estimate:

- `slice/public-docket`: the entry `court_order` with `OrderedPart`, `OrderEffect`, `CourtOrder`; the entry `deletion` of a whole edition, and an order as a `DeletionGround`; the stamps `ordered` and `deleted` with their moves; `orderOver`, `orderOverFiles`, `anyFindingWithheld`, `withheldIn`, `Withholding`, `MaterialUnderOrder`, `WordsUnderOrder`, `OrderUnmatched`; `src/orders.ts` and `src/reach.ts` whole; the tables `holds`, `ends` and `reach`, as far as no unlawful document needs them. `barsOver` stays, for what is unlawful alone.
- `slice/publication`: `src/reach.ts` but for what a destroyed document needs; the deletion of a whole edition in `src/deletion.ts`; an order in `removedFrom` and `RemovingStamp`; `{ shown: "deleted" }`; `test/workers/orders.cases.ts`.
- `slice/public-read`: what an order withholds, on pages, files, seals, the feed and `readPulledPage` (`src/shown.ts` mostly); an edition shown as deleted; `test/workers/orders.cases.ts`.
- `slice/docket`: nothing is mended. It is deleted with wave 10's ground, orders and all.
- `slice/case-document`: `WithheldByOrder`, `orderedWords`, the earlier edition stated as deleted, and their words; `slice/case-facts`: `OrderRef`. The format changes in place.
- `slice/case-drafts`, `slice/review-copies`: covering a sentence because an order withholds it (`by_order`), and the stamp of an edition deleted whole. Covering for a source's withdrawal, for a limit and for what was destroyed stays.
- `slice/inquiry` (`edition_withheld`, `edition_deleted`, `q990ap`) and `slice/import` (`withheld_there`, an edition deleted by its publisher): both are written anew in waves 8 and 9 by papers that no longer have it. Only what is still there when this unit starts is taken out.
- `slice/network`: a naming ("working on" notices) is asked for no order any more, in its comments, its code and its tests. This page didn't name it at first.
- `ui/published`: what an order did, on the case, its docket, the list of cases and a review copy. `edge/words`: the words of all of the above, and `enter_court_order`, `order_to_enter`, `ordered_still_held`. The sentences that a court can require what is *not* public to be shown stay (`6skcb0`).
- `tool/case-checker`: the specification's lines on orders and deleted editions. `app/plane`: comments, and what it hands on for orders.
- `kernel/store`, `kernel/record`: `deletePublishedFile` takes an order as its ground, and comments speak of an edition deleted whole. It changes when either contract is next opened, not for this.

**What must stay,** though it stands beside it:

- Removal for good from the team's own record on all four grounds, a court's order too (`9vk4q9`, `5qbxm3`, `d5kpaf`): `court_order` of `ExpungeGround` in every package. An owner is still told that a published edition carries what was so removed (`ordered_still_published`), with no act to delete it there.
- `placesCarrying`, which `intake/withholding` asks; `sameDocuments` and `keepBytes`; dropping the files of a publishing that came to nothing (`dropCarried`).
- The numbers of a case or a finding in a copy put back (`NumbersStand`, `settleNumbers`, `settleFinding`, `later_lost`, `laterMissing`), as built.
- Withdrawals, `response_withdrawn`, corrections, standing given and ended, litigation holds, lawful demands.
- Court judgments and orders as law, and `court_order` as where a policy's force comes from.

**Notices.** `slice/public-docket` and `slice/docket` have one each on `a74mwp`, met by this unit alone: neither stands in the way of a unit that changes one of these packages for something else. The waiting fold will raise more, on every package that cites one of the retired rules, and on many that cite `0ww3af`, `4v8k5m` or `7jqj2r` and owe nothing: close those at once, naming the unit's pull request. `nab5ntm9r`, `ne7b6y98g` and `nj9dh2yzk` (`slice/docket`), and `nwyam7e8z` and `nz2svs4qt` (`slice/import`), are met as far as they are about an order by leaving it out.

## Owed in the queue

- The scripts of `wave9-pieces-6` and `-7`, `wave10-pieces-2` to `-6`, wave 11 and wave 13 name `q9v5vr4zg`, `qpbfggyy6`, `qb8436jb9` or `qd8st048v` as open. All are settled: say so in each prompt, and give the changed papers.
- `wave8`: `slice/question-reading` lost `edition_withheld` and `edition_deleted`.
- The screens: no dialog of `enterCourtOrder` is drawn, and `deleteForCause` is of one document, as item 772 has it.
