# docket, reading 3, part H1

As the checker returned it.

## H1-1

- Marked serious by the checker: yes (severity given: serious)
- File: /home/user/wt/p11-docket/packages/slice/docket/src/arrival.ts:54 (arrivalChosen, `if (others.length === 0) return accept(cameBy(first))`); effect through src/record.ts:56-62 (firstReached) and src/filing.ts:243
- Source: contract.ts:23-37, rule 'how a response came'; docs/engineering/slices/contracts/docket-split.md:129-132 (harvest map item 497); canon 8p0q9n, jp8djv

A neighbor's withdrawal again ends the subject's response. Where a document has only one arrival, it is taken without asking whether it can be the one: neither its day (`reached` before the day the response came) nor whether another filing came by it is looked at, though line 56-58 does both as soon as there are two arrivals. The stated day is later than the arrival, so `withdrawnOf` reads `given` as the arrival's own instant, and a withdrawal made BEFORE the response came counts against it.

Probed (check-H1/q.cases.ts): a neighbor's letter arrives 22 Dec and is filed as theirs; its giver is stated, and they withdraw on 23 Dec. On 27 Dec a member files the same held document as the subject's response, received 27 Dec, `came: null`. It is accepted without `arrival_unclear`. readFiling answers bars ["sender_withdrew"], owed true, senderUntold false. The owner's `declineFiling` as `withdrawn` succeeds, so a response the subject never withdrew is told and recorded as withdrawn and is owed no more. `came` is kept for good, so restating cannot mend it.

The contract's wording 'the only one there is' lets the code through, but the same rule promises that a withdrawal goes 'by the day the filing says it came' and that no 'other person's withdrawal' changes it. The design's choosing rule has no such exception: 'of those a person gave on the day the response came or since, not another filing's: if one is left, that one'. An only arrival that doesn't fit should be asked about (`arrival_unclear`), as it is where there are two; the contract's sentence needs the same mend.

## H1-2

- Marked serious by the checker: yes (severity given: serious)
- File: /home/user/wt/p11-docket/packages/slice/docket/src/filing.ts:274-276 (partyRefused), with src/record.ts:87-95 (standingGiven leaves out a grant whose entry an order withholds)
- Source: contract.ts:580-583 (NoStanding), 671 (fileToDocket), 940 (restateFiling), 1149-1151 (StandingGiven); canon ta9082 ('permanent for what the holder has already submitted'), 8p0q9n ('responses from those granted standing')

Once a court order withholds the entry that granted standing, nothing its holder sent can be filed as theirs any more. `standingGiven` drops the grant, so `partyRefused` answers `no_standing`, though the docket does have the grant and it never ended. The like case for a subject was mended (`namedIn` answers null, 'can't be told', and it is let through); for a holder only a restatement whose words still stand is let through (line 275).

Probed (check-H1/p.cases.ts): grant 1 to 'The Crew'; two letters sent by the web as holder before the order; then the order seals entry 1. The second letter filed as holder with grant 1: member `no_standing`, owner `no_standing`. As the subject: `not_named_in_case`. As other: a member gets `owner_decides`, and an owner's filing succeeds with owed=false. So the only ways left are to record falsely that it is from somebody without standing, or to set the claim aside; the docket's duty to list it is lost. A holder's filing made before the order and then expunged can't be stated anew as the holder's either (`no_standing`), though `restateFiling` says one whose statement was expunged 'is stated anew so'.

This breaks that a claimed item 'is filed by any member as a response from the subject or a holder', that a response which came before a grant ended 'keeps the rights it gave, whenever it is filed or listed', and `NoStanding`'s own meaning ('The docket has no such grant').

## H1-3

- Marked serious by the checker: no (severity given: defect)
- File: /home/user/wt/p11-docket/packages/slice/docket/src/filing.ts:239-240 (seenAs)
- Source: contract.ts:834-836 (FilingSeen); canon 343836

`FilingSeen` does come back. The digest is over the filing, the number of acts, `going` and `takenBackBy`, and a placing that goes on, stops and goes on again under the same id is no act. Probed (check-H1/p.cases.ts, second case): going_on, stopped, going_on, stopped with one placing id gives fd6d59da, 42aba523, fd6d59da, 42aba523. The contract says it 'changes with every act on the filing and never comes back'. I found no wrong write that follows, since nothing else of the filing changed between the equal readings, so it is not serious; but `entryMoved` admits the same placing id again (the package's own test does it), and `slice/docket-signing` is promised otherwise.

## H1-4

- Marked serious by the checker: no (severity given: defect)
- File: /home/user/wt/p11-docket/packages/slice/docket/src/entering.ts:89-92 (foundBy)
- Source: contract.ts:828-832 (FoundBy); canon 3r4djs

By reading, not probed: `watch` is told only where the document's own first arrival is `fetched` with nobody behind it. A document that a watch or a sweep brought in as part of something else, such as a file unpacked from an archive it fetched or a page's part, has a first arrival `unpacked` or `with_page` with `from` naming that archive or page. The code doesn't follow `from`, so it keeps and shows `found: "member"`, 'a member found it', for good. `FoundBy` promises `watch` where 'something the team watches or sweeps brought its document in'. `howCame` in src/record.ts follows `from` for the like question. What I couldn't confirm is that such a part's arrival has `by` null.
