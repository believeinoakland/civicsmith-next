How a handed paper reached the team, and what a case says of it (item 1392, branch a).

- **Add** asks once of a file that was handed over, sent or downloaded: an office or a public body, a person, or nobody, taken from a public place. Nothing is chosen before. The answer is kept with the receipt, through a large upload gone on with later too.
- **A document's page** shows, of each time it came in, what was written then: from whom, who had held it, and of what a member made or got in person the day, the device or setting and their word. "Who gave it" has a fourth answer, an office with its name. A source's address is read whole. Of a file cut from an archive it is said of the archive.
- **Matter** shows the office that is known already and asks the day alone. What the member who brought a paper in says there is kept as its giver too, and stays when the word is taken back. A day before the paper's own is refused. Whoever may not see what a paper was made from is asked as of any other, and no longer told that its source isn't named.
- **A case** says "the Town Clerk's office gave it to the team", then who brought it in; or that a member took it from a public place. So a paper that a member was handed no longer holds the case back.
- **What is never told outside:** the words written in Add but for an office's name; who held it; and, where a person who isn't named gave the same bytes, that they did, or when. An office's having given it too withholds them no less than a fetch does. Nor is it told that their copy stood in an archive, what their file was called, the address it was sent by, or a signed account of how theirs came. The same holds of a person who isn't named beside one who is, of an entry on the public docket, and of a register's row, whose extract no longer gives the address or the archive that an unnamed person's file came by, nor the earlier hour at which its rows were kept. The file of a letter and of a counsel packet doesn't hold to this yet (notice nc0e1h7t1). Where nobody who gave it may be named, whoever signs is told, as before, that the title is theirs to look at.

For the canon, held against the code: an office or a public body may be the giver, and is no source. It is kept apart from sources (`packages/intake/sources/src/origin.ts:23` `isNoPerson`, `:81` `gaveAtFirst`; `src/givers.ts` `recordGiver`, no source is made; `src/attribution.ts:202` `handedOf`; the table in the contract at `Rests`), and a case names it as the giver (`packages/slice/case-checks/src/materials.ts:483` `handedStated`, `:512`).

Must act
- intake/capture `Arrived` (`stated`, `name`) -> none: intake/sources is done here.
- intake/sources `Attribution` (`called`; `handed` of a source that is named too), `mayTellHanded` -> none: slice/case-evidence and slice/case-checks are done here.
- kernel/provenance `StatedGiver`, `GiverNotCarried` (`gave`), `arrivalStated`, `isOfficeName` -> none: intake/sources and intake/gathering are done here; the others read neither.
- intake/gathering `Arrival` (`gave`) -> none: it may be left out.
- intake/sources `recordGiver` (an office; `handed_by_member`), `ArrivalGiver` (`document`, `office`, `wrote`; `gave` may be `office`), `GiverStated` (`office`) -> none: ui/document is done here.
- intake/sources `Attribution` (`handed`), `Rests` -> none: slice/case-evidence passes it on, slice/case-checks is done here.
- intake/sources `arrivalsGiven` -> slice/docket: what an office gave is no longer among the arrivals of a person; it reads as `no_one`. Say that an office gave it.
- slice/norm-answers `NormAnswersStart` (`offices`, with `mayTell`), `HandedShown` (`known`), `HandedDayRefused` -> none: app/plane, slice/determinations' world and ui/matter are done.
- intake/sources `isSourceUnnamed` (takes the call's context), `addressTold` -> none: slice/norm-answers and slice/docket-documents are done here; app/plane by the lander.
- slice/norm-answers `NormAnswersStart` (`isSourceUnnamed` takes the call's context) -> none: app/plane by the lander.
- slice/docket-documents `DocumentSaid` (`origin`: the address by an arrival that came from no person) -> none.
