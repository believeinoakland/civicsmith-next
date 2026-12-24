# docket-signing, reading 2, part H1

As the checker returned it.

## H1-1

- Marked serious by the checker: yes (severity given: defect)
- File: packages/slice/docket-signing/src/owed.ts:158-172 (with :85-93, :108 and tables.ts CONFLICT)
- Source: contract.ts `Owed` (`contradiction`: a conflict "that neither the edition nor an entry discloses"); canon 8p0q9n, 1a89rd, w6sevv; slice/case-document `DisclosedContradiction`; the function's own comment ("Where the two can't be told to be one, it is owed")

SERIOUS. An undisclosed conflict can be read as disclosed, so neither docketOwes nor the item ever tells the owner of it. `undisclosed` lets any found conflict take any disclosure of the edition that states one side only, if the held side's words are equal and the conflict was first heard of before `publishedAt`. It ignores what the signed edition says of that disclosure. A `DisclosedContradiction` with `standing: "not_shown"` is of a conflict with a record not shown. One with `{ notCarried: true }` is, by slice/case-document's contract, of a side every member may see. The code reduces both to `b === null`, so a visible conflict takes a hidden one's disclosure, and a hidden one takes a visible one's. "Heard before" doesn't guard this, because CONFLICT keeps only the first time a candidate was a duty or resolved. How it happens: conflict Y on passage S is resolved (`sayOneIsWrong`) before the edition is signed, so the edition rightly doesn't disclose it. The edition does disclose hidden conflict X on the same S, as `not_shown`. Y is then reopened (`reopenCandidate`) and is an open duty that every member may see. Probe of `undisclosed` with one `not_shown` disclosure on S and Y (standing in_tension, otherLimited false, first heard before publication): Y alone gives [] (nothing owed). Y then X gives [X], so the conflict already disclosed is owed and the undisclosed one is not. X then Y gives [Y], so the answer depends on the order. `answerable` uses the same function, so a disclosure answering Y is refused as `nothing_owed`. A copy put back leads there too: CONFLICT never travels, the feed is read again from its start, and each change is given as the candidate stands now, so a lead held irreconcilable only after publication is dated from its first change.

## H1-2

- Marked serious by the checker: yes (severity given: defect)
- File: packages/slice/docket-signing/src/order.ts:155-157
- Source: contract.ts `EntryTold` (`copiesApart`: "each redacted copy that the caller may see of a document it names") and `CopyApart`; canon t5w5rx, 8ghvb1; intake/capture `redactionsOf`, `DocumentUnknown`

SERIOUS. An owner preparing a court order is told that there is no redacted copy the order fails to reach, when there is one they can see. `copiesApart` finds copies only through capture's op `redactionsOf` on the original, and on any refusal does `if (!read.ok) continue;`. That op refuses with `document_unknown` a document that is no longer held or that the call may not see. The ordinary sequence is: a paper is published in edition 1; a member has a redacted copy approved, which becomes a document of its own; the original is then expunged from the record (or `giveWayToCopy` replaces it), and the copy stays held and visible. A court order then names the paper by its fingerprint, which the edition still states. `documentsUnder` still yields the original's id, `redactionsOf` refuses it, and `told.copiesApart` is []. The same happens where the owner sees the copy and not the original. The copy goes on standing wherever it is, and nothing says that it was not looked for, so the owner has no cue to name it as a `material` of its own. Found by reading the code against capture's contract, not by running it. If capture's contract offers no way from a gone original to its copies, that gap has to be told of there, and until then what could not be looked for has to be said.

## H1-3

- Marked serious by the checker: no (severity given: defect)
- File: packages/slice/docket-signing/src/owed.ts:173-179 (with :85-93 and :104-117)
- Source: contract.ts `Owed` (`contradiction`, `candidate`); canon 8p0q9n, w6sevv; CLAUDE.md rule 7 (what is owed is worked out at each reading)

Whether one entry with `candidate: null` answers a conflict with an unseen side depends on when that conflict was first ever heard of, not on whether it stood when the entry was signed. The same record therefore gives different answers. (a) A hidden conflict arises after the entry is signed: it is owed. (b) The same conflict had been a duty and was resolved before the entry was signed, and is reopened after it: it counts as answered and is not owed, though the entry can't have been about it. (c) A lead found before the entry and held irreconcilable after it is owed on the running copy. In a copy put back it is not, since CONFLICT doesn't travel and the feed, read again, dates the candidate from its first change. The contract says both that one entry answers "every such conflict of that finding" and that a conflict no entry discloses is owed, so it doesn't settle which is meant; the code follows neither throughout. Not marked serious, because the public sentence (a conflict with a record not shown) stays true of the finding in each case.

## H1-4

- Marked serious by the checker: no (severity given: gap)
- File: packages/slice/docket-signing/src/order.ts:66
- Source: contract.ts `OrderAsked` (`filing`: "the filing by which a member brought it") and `PrepareRefused`; slice/docket `FilingUnknown`; canon xh1y8s, 19f91f

An order's `filing` that the owner can see, but that is of another kind or case, or whose document in force isn't the one named, is refused as `filing_unknown`. Its one meaning in slice/docket's contract is that no filing has that id or that the call may not see its document. An owner who has the filing open is so told that it doesn't exist. One way there: the filed order was restated with a redacted copy in its document's place, and the owner enters the order naming the original. This contract says nowhere that the filing must be a court order of the same case resting on the same document, nor which code says that it doesn't fit, so the caller can't learn what to change.
