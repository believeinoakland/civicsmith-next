# docket, reading 3, part H2c

As the checker returned it.

## H2c-1

- Marked serious by the checker: yes (severity given: serious)
- File: packages/slice/docket/src/arrival.ts:52 (also :46), read at arrival.ts:80, publish.ts:155-164 and publish.ts:220-223
- Source: contract.ts:1247-1249 (mayPublish: a response whose own arrival was withdrawn may not, nor its receipt; it never says may where a question under it could not be answered, but for what senderUntold says); the head's rule 'how a response came'; intake/sources recordGiver ('a later statement governs') and withdrawnOf ('as its giver is stated now'); canon jp8djv, 877fx6

SERIOUS. A response whose giver withdrew may be published, with nothing said, when the arrival had been stated as given by 'no_one' as it was filed and that was put right later.

Cause: arrivalChosen keeps `came: null` for good whenever arrivalsGiven answers no arrival and `whole`. That answer rests on a member's statement (`recordGiver` with 'no_one'), which a later statement governs. From then on withdrawnBySender answers `not_asked` for ever. documentBars skips restsOf and withdrawalsWaiting for a response, so nothing else asks either.

Probe (my own, p/probe.cases.ts in my folder, first version): the letter is brought in; recordGiver 'no_one'; bo files it as the subject's response; recordGiver 'someone_new' (arrivalsGiven now answers the arrival, `gave: person`); recordWithdrawal of everything by that source. Then weigh and mayPublish answer `{may:true, ..., senderUntold:false}`, and readFiling gives `bars: []` and `senderUntold: false`. So a withdrawn response goes out, and the owner is told that it is known not to be withdrawn. By reading (acts.ts mayDecline goes by isWithdrawn, which asks the same): declineFiling 'withdrawn' is refused as must_be_listed, so the owner can't close it.

The kept `null` holds two facts as one: that the document was fetched, which never changes, and that a member said nobody gave it, which can.

To be open about it: while copying a header I saw the first lines of another checker's probe file, which has a case named 'no_one corrected'. I had already written this probe from my own reading.

## H2c-2

- Marked serious by the checker: yes (severity given: serious)
- File: packages/slice/docket/src/acts.ts:47-62 and 107-122 (restateFilingRun, copyRefused); filing.ts seenOf and shown.ts filingsOwed follow it
- Source: canon 8p0q9n (each item of the first shelf is a task for the project's owner until done); canon 72kdx3 (material isn't limited while something outside those projects rests on it); contract.ts:1342-1347 (filingsOwed: owed until an owner has ended them); contract.ts:942 and OwnerDecides (ending what is owed is an owner's alone); contract.ts:1501-1504 (restingReader: limiting would take it out of the sight of everybody else)

SERIOUS. Any member who holds contribute can take a filing that the docket owes out of the owner's sight, and everybody else's, by restating it on a redacted copy that is limited to a project.

The document in force decides who sees a filing. Neither copyRefused nor the owner's check (`owes(one) && !staysOwed`) asks whether the copy is limited more narrowly than the document it replaces. Such a copy exists: approveRedaction with copyTo 'as_original' while the original is limited, then openToTeam of the original. The package's own test at acts.cases.ts:180-190 makes one.

Probe (p/probe.cases.ts in my folder): the original is limited to DUES, the copy is made 'as_original', the original is opened. Ann owns the case's project and is not in DUES. Dee files a disclosure on the open original, and filingsOwed for ann lists it. Cy, who is in DUES and owns nothing of the case's project, restates it with the limited copy, and it is accepted as `to_place`. Then filingsOwed for ann is `[]`, and readFiling answers `filing_unknown` both to ann, the owner, and to dee, who filed it. Only cy still sees it. So a non-owner makes an owed disclosure (an outcome or a court order is open to the same) vanish without an owner's act and with nobody told.

The package registers restingReader to stop exactly this when a document is limited, and here does it itself.

## H2c-3

- Marked serious by the checker: no (severity given: gap)
- File: packages/slice/docket/src/removing.ts:79-85 against contract.ts:1393 and 1408-1410
- Source: contract.ts ExpungedPlace and expungeFromDocket; canon d5kpaf, 2tmbhk; canon xh1y8s (a contract item carries its whole promise)

By reading, not probed. The contract says that expunging a filing takes 'every reason given on it' and 'every word', and leaves only 'that it was done, on what ground, by whom and when'. The code keeps why each expunging was made: actOn writes it to REASON, and goingAt leaves out every row of an act that `did = 'expunged'`. readFiling then shows it in `history` to everyone who may see the filing.

No later call can take it. After the first expunging nothing else is left, so a second call on that filing answers `nothing_there`. If the member repeated in that reason the name or words that may not be held, they stay for good and are exported. The package's CLAUDE.md states the exception ('Why an expunging was made is kept'), but the contract, which is all that users read, doesn't, and it promises the opposite. Either the contract says so, or such a reason can be expunged too.
