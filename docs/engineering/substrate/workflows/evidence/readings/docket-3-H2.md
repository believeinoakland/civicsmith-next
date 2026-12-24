# docket, reading 3, part H2

As the checker returned it.

Not covered: No section of my part (from `// ---- acts on a filing ----` to the end) was left out. These points limit the check:

- Most promises were checked by reading. Only what the findings name was probed, plus: the scheduler and a member without sight weighing a limited filing; restating an expunged filing; and a suggestion made in a hidden project's run. Those three behaved as promised.
- I did not run the package's tests.
- `slice/docket-signing` has a contract and no code, so how it uses `weigh`, `mayPublish`, `entryMoved`, `grantEnded` and `registerPlacings` could not be tried against its real caller.
- A litigation hold placed on a case or a project, and not on a document, could not be judged. The package asks the hold about a filing's document alone, and the package that keeps holds isn't built.
- The folder check-H2 already held files that I didn't make (08:06 to 09:20 today). Before I noticed, my first commands wrote canon lookups there as canon.txt, cap.txt, content.txt, pub.txt, rec.txt, src.txt, store.txt and work.txt, and any earlier files of those names are overwritten. I opened none of the files that were there before. My own probes are in /tmp/claude-0/s/763095083516/scratchpad/p11-docket/check-H2/mine-b. No repository file was changed.
- I saw the message of commit 1aca9ddc, which lists the last mends, while reading the change as the task asked. I did not read the owed page, left.md or any other checker's folder.

## H2-1

- Marked serious by the checker: yes (severity given: serious)
- File: /home/user/wt/p11-docket/packages/slice/docket/src/arrival.ts:52 and :80 (as used by src/publish.ts `senderAsked`, src/acts.ts `mayDecline`)
- Source: canon jp8djv, 877fx6. contract.ts `mayPublish`: 'A response whose own arrival was withdrawn may not, nor its receipt' and 'never says that something may where any question under it could not be answered, but for what `senderUntold` says'; `declineFiling` ('because its sender withdrew it'). intake/sources `recordGiver` ('For one arrival a later statement governs').

A response can be published after its own giver's recorded withdrawal, and nobody is told. `arrivalChosen` keeps `came: null` when the only arrival of the document is stated `no_one` at the moment of filing, because `arrivalsGiven` leaves such an arrival out. `withdrawnBySender` then answers `not_asked` for `came === null` for good. But who gave an arrival can be restated: `recordGiver` says a later statement governs. So a member's mistake there, later corrected, is never seen by the docket.

Shown by a probe (check-H2/mine-b/probe.cases.ts, case `no_one corrected`):
1. ann uploads a letter and records `no_one`.
2. bo files it as the subject's response.
3. ann corrects the arrival to `someone_new`.
4. dee records that source's withdrawal of everything.

Result: `bars: []`, `senderUntold: false`, `mayPublish` answers `may: true` with the letter's file, and `declineFiling` as `withdrawn` is refused `must_be_listed`. The owner must therefore list what its sender took back, and `senderUntold: false` tells them, wrongly, that this can be told. 'Never had a giver' and 'said to have no giver at the time' are held as the same `null`. The name of the arrival, which `arrivalsOf` of intake/capture still gives, is thrown away. By reading, not probed: where a document has one arrival stated `no_one` and one unstated, the unstated one is taken for the only one, though the response may have come by the other.

## H2-2

- Marked serious by the checker: yes (severity given: serious)
- File: /home/user/wt/p11-docket/packages/slice/docket/src/acts.ts:57-62 (`copyRefused`); the same assumption at src/filing.ts:290 (`mayStandFor`)
- Source: contract.ts `restateFiling` ('a redacted copy of its document that is to stand in that one's place'), `CopyNotFitting` ('The copy is no redacted copy of the filing's document'); canon vkn739, ycvscw. intake/capture `arrivalsOf` / `Arrived.from`.

A true redacted copy of a filing's document is refused as `copy_not_fitting` when the same redacted bytes were first made from another original. `copyRefused` takes one original only: `held.redactedFrom`, or else the first `redacted` arrival found. Capture holds equal bytes as one document with one `redacted` arrival for each original.

Shown by a probe (check-H2/mine-b/probe.cases.ts, case `one copy of two originals`): two scans A and B of one paper were each redacted to the same text. Both approvals gave the same document, whose arrivals are [redacted from A], [redacted from B]. `restateFiling` with that copy is accepted for the filing on A. For the filing on B it is refused `copy_not_fitting`, though the copy was made and approved as B's.

So for an outcome, disclosure or court order resting on B whose document prints a home address, the promised act, putting its approved copy in its place, can't be done with that copy, and the refusal says something false of it. `mayStandFor` also judges by `copy.redactedFrom` alone. By reading, a signed-in statement's fitting copy is refused in the same way where the first original wasn't fetched signed in or can't be seen by the caller.

## H2-3

- Marked serious by the checker: no (severity given: defect)
- File: /home/user/wt/p11-docket/packages/slice/docket/src/acts.ts:112 and :117, with `filedAlready` in src/filing.ts
- Source: contract.ts `FiledAlready`: 'The same document is filed on that edition already, as the same kind and from the same ... a redacted copy having taken its place there or not', which `restateFiling` lists among its refusals.

Restating can file the same document twice on one edition, as the same kind and from the same. `restateFiling` asks `filedAlready` about the document in force only. For a filing whose document a redacted copy has replaced, that is the copy, so another filing on the original is not found.

Shown by a probe (check-H2/mine-b/probe2.cases.ts, case `twice`): filing A on document D, edition 1, then restated with copy C; filing B on D, edition 2. Restating B to edition 1 is refused `filed_already`. Restating A to edition 2, where B already stands on D, is accepted (`to_place`). The answer depends on which of the two is restated. For a court order, a disclosure or a subject's statement, both filings are then owed. The search needs the document the filing was first filed on (`filedOn`) as well as the one in force.

## H2-4

- Marked serious by the checker: no (severity given: gap)
- File: /home/user/wt/p11-docket/packages/slice/docket/src/removing.ts:134 (`of.one.going !== null`), with contract.ts `StopsPlacing` and src/acts.ts `entryMoved` (one UNDER_WAY row per filing, deleted once placed)
- Source: canon 2tmbhk, 9vk4q9; contract.ts `expungeFromDocket` ('removes it for good ... Of a filing it takes every word') and `registerPlacings`.

When a filing is expunged, the package that places entries is asked to give up its words only if the filing's newest placing is going on or stopped. If placing P1 stopped, the filing was then signed again as P2, and P2 was placed, the UNDER_WAY row is gone and `stop` is never called. Shown by a probe (check-H2/mine-b/probe2.cases.ts, case `stopped before, then placed`): the registered `StopsPlacing` got no call when that filing was expunged.

`StopsPlacing` itself says that words are still held of an entry that stopped ('so that what is still held of that goes as well'). What P1 was signed over may differ from what was published, and nothing asks for it to go. The contract promises the call only 'for a filing whose newest entry stopped before', so contract and code agree and the hole is in the promise. `slice/docket-signing` has no code yet, so whether it would still hold P1's words then is not shown.
