# The split of `slice/filings`, and what owners are told of an approved letter

`slice/filings` was full (528). What the record gives for a letter is a package of its own beneath, `slice/filing-facts`: no table, no op, no slot, no transaction. No row moved, and no answer changed by the move. The line is where the code had it already: nothing there needs a row of a letter. Two things that only the letters know are handed in: whose words a passage is, and the documents that a version's statements rest on.

## Must act

- `slice/filings` `Exhibit`, `BlankFilled`, `TextCite`, `StatedAs`, `FaultShown`, `FaceDisclosure`, `RuleOtherwise`, `TextNotice`, `AccountPoint`, `VenueStandard`, `PassageRemoved`, `ActionOver`, `RiskUnstated`, `CounselDrafts`, `NothingToDocument`, `TextPrepareRefused`, `exhibitsFor`, `disclosuresFor`, `stampFor`, `statementOutside`, `rulesToldOtherwise` -> none: they stand in `slice/filing-facts`; `slice/counsel-packets` and `edge/words` take them from there here.
- `slice/filings` `FilingsStart` -> none: it takes `facts`, and eight handles fewer; `app/plane` and the worlds of the tests give it here.
- `slice/filings` `FILINGS_ITEMS` -> none: a second kind, `approved_told_otherwise`, whose words, area and way in stand here.
- `slice/filings` * -> none: comments of what moved point to `slice/filing-facts`.
- `slice/counsel-packets` `CounselPacketsStart` -> none: it takes `facts`, which `app/plane` gives here; the rest is comments.
- `slice/filing-facts` * -> none: new.

## What stays open by the owners' To-do, known and not mended

- If an owner then stops the letter, its writer learns that there is a reason. The item says so.
- A letter may be sent before an owner reads the item: it holds nothing up, since that would tell (`8vc2p7`).
- Where no owner sees what put the breach right, nobody is told.
- An approved earlier version, with a newer one not approved, raises none.
- No call can ask what another member sees, so it goes for every such letter, and says "may not know".
- Each owner has an item of their own, which only they mark done: two may see two different papers on one rule. So no owner sees that another has dealt with it, and an item that an owner marked done isn't raised again for another paper on the same rule of the same version.
- The item gives the day of the approval as its own, also where the cure was linked later: an owner who looked at the project in between isn't told that it is new.

## The office in a statement

Civicsmith's statement names the office by its name and its published numbers, by one function (`thingCalled` of `slice/case-facts`), wherever it stands:

| Where | Which numbers |
|---|---|
| a letter, a packet | each whose paper may stand outside; that paper is among those that the statement rests on |
| a rule in a case (`stateRule`, called by `slice/success-records` `src/ruling.ts`) | those that the case gives of the act's office as data (`act.named.office.numbers`), each from a paper that may go with the case, and no other |
| a determination's page (`slice/determinations` `src/saying.ts`) | each whose paper the reader sees, as with the rest of what that page calls the act; it goes nowhere from there |

- **A case signed by the name alone still verifies.** `slice/case-judging` and `tool/case-checker` take either form, and no other number. The format stays `civicsmith-case/1`: a version is open until the first case is signed in it, and none has been. A checker built before this would call the new form false; none was given out.
- **Nothing is told as moved by this change.** What voids a prepared case goes by marks of the evidence and by the act's details, which held the office's numbers already; a next edition is compared by what each rule reads, and not by its words.
- **In a case the number's paper isn't carried.** It is judged, and a number whose paper may not go with the case is left out; but the paper is neither brought into the case by the number nor named beside it. The same holds of every number that a case gives of an act as data, where `CaseAct` of `slice/case-document` says that the paper "goes with the case". For Arch.
- The comments of four contracts stay true and weren't touched, so that no suite above is due by a comment.
