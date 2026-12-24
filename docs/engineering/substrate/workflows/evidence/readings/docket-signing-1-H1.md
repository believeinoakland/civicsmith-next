# docket-signing, reading 1, part H1

As the checker returned it.

## H1-1

- Marked serious by the checker: no (severity given: defect)
- File: packages/slice/docket-signing/src/owed.ts:80 and :95 (used at :139-142, :154-166, :286)
- Source: contract.ts `Owed`: 'unresolved or held irreconcilable ... that neither the edition nor an entry discloses', '`candidate` is `null` ..., and one entry then answers every such conflict of that finding', and `docket-late` 'keeps when each conflict was first heard of, by which `docketOwes` says since when one is owed'; canon jg1cyx, w6sevv, 8p0q9n; slice/contradiction `Disclosures`, `Weight`

Conflicts are recorded as heard of only where their weight is `duty`. slice/contradiction's `Disclosures` gives a page of conflicts that are 'each a duty not resolved or a conflict held irreconcilable'. A lead (two passages) that was taken up as a question and concluded irreconcilable keeps the weight `lead` for good, so `heard()` answers null for it forever. (By contract a plurality taken up the same way would do the same; I did not probe that.)

Three things follow.
(a) An owner's disclosure with `candidate: null` never closes it, because `wasHeard(one, signedAt)` is false. Probed in workerd: bo owns the case, and the other side's document is limited to a project he can't see. `docketOwes` told him of the conflict (`standing: unseen`, `candidate: null`). He prepared and placed the disclosure as entry 1, and the very same thing was owed again. He placed entry 2 and it was still owed. The To-do and the debt can never be ended by the owner who is told of it, and each try puts another signed public entry on the docket.
(b) By reading: a conflict that the edition itself disclosed with one side only (`not_shown` or `notCarried`) is never matched, for the same reason, so it is owed from the moment the edition is published.
(c) `since` is wrong. The probe gave the edition's publishing time, 09:30:01, though the conflict was first flagged at 09:31:41 and concluded irreconcilable at 09:33:21.

Probe: /tmp/claude-0/s/763095083516/scratchpad/p11-docket-signing/check-H1/probe/p.cases.ts, case 'unseen lead'.

## H1-2

- Marked serious by the checker: no (severity given: defect)
- File: packages/slice/docket-signing/src/prepare.ts:238 and packages/slice/docket-signing/src/order.ts:90 (read at prepare.ts:493)
- Source: contract.ts `EntryTold`: '`persons`, `truncated`: the persons in no public role whom the words the owner wrote may name'; canon q7x94s

The owner is not warned of a person named in the origin they write. For their own disclosure and for a court order the owner writes `origin`, which goes out in the public entry, but `wrote` holds only `says`. `prepareEntryRun` looks for persons only in `wrote`, so a name written there (for example 'Given by John Smith') is neither told in `persons` nor counted in `truncated`. The same text is searched for telephone numbers and streets (`contactsTold`, prepare.ts:313), so it is already treated there as part of the entry's words. Found by reading.

## H1-3

- Marked serious by the checker: no (severity given: defect)
- File: packages/slice/docket-signing/src/prepare.ts:296-298
- Source: contract.ts `CopyTold`: '`cleaned`: which copy goes in place of the file, `null` where the file itself does' and '`supplied`: someone brought the file and it goes as they brought it'; slice/publication `EntryCopy`: 'Only a cleaned copy with `nothingToClean` is the captured file itself'; canon k8jkfx

When a member-supplied file has nothing to clean, the owner is told that a cleaned copy goes in its place, though the file itself goes. The code ignores `nothingToClean`: `cleaned` is `copy?.as` and `supplied` is false whenever `copy` is not null. Probed with a text file taken from a counter: the entry states `copy: {as: cleaned_copy, nothingToClean: true}`, `sealed: false`, and a copy digest equal to the original's own digest. `told.copy` is nevertheless `{supplied: false, cleaned: "cleaned_copy"}`. By the contract `cleaned` should be null here, and the file goes as its bringer brought it. placing.ts:168 does treat this case as the file itself. Probe: check-H1/probe/p2.cases.ts.

## H1-4

- Marked serious by the checker: no (severity given: gap)
- File: packages/slice/docket-signing/src/prepare.ts:293
- Source: contract.ts `EntryTold`: '`pointsToOriginal`: whether where its document came from ..., as the entry gives them, may show the original, though the entry carries a copy in which something may be left out ... or is an order that goes without its copy'; canon k8jkfx, 0dzqr5

`pointsToOriginal` recognises an address in the origin only by `http://`, `https://` or `www.`. An origin the owner writes as an address without these, such as 'oaklandca.gov/leases/2.pdf', gives false. This happens though a covered photo, a redacted copy, or an order that goes without its copy is placed, and the address leads a reader straight to the original. The owner is then told that nothing points to it. Found by reading the expression; not probed.
