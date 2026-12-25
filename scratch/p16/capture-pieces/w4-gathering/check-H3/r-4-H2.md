# capture, reading 4, part H2

As the checker returned it.

## H2-1

- Marked serious by the checker: yes (severity given: defect)
- File: packages/intake/capture/src/received.ts:296-315 (admitRegisterPart; `receivedBy: member` at 303 and no `holder`), taken up by src/filing.ts `holder: given.holder === undefined ? given.receivedBy : given.holder`; judged in src/people.ts `holds` and src/limited.ts `mayOpen`/`openToTeamRun`
- Source: canon 72kdx3 ("That member, or the one they handed it to, may open it to the team later; nobody else can"); canon zfxwwe; contract `LimitedDocument.holder`, `NotTheReceiver`, `openToTeam`

SERIOUS. The part kept of a register's file that is itself a document limited to projects is held by whoever brought the part in, not by the member who holds the limited document. Any other member of those projects can therefore open its rows to the whole team. Shown by a probe in workerd: ann brings `name,street\nB. Person,1 Main\n` limited to TIPS. bo, a member of TIPS who doesn't hold it, calls admitRegisterPart with `fromDocument` that document. The part is filed limited to TIPS with holder bo. bo's openToTeam of ann's document answers `not_the_receiver`, but bo's openToTeam of the part answers `opened`. dee, who is in none of those projects, then reads the part (`heldDocument`: name, digest, `limitedTo: null`). ann is not asked, and `heldInConfidence`, `handOver` and `whoMayOpen` don't count the part as hers. The like case is done rightly in the same package: src/redact.ts:446 gives a limited copy the original's holder (`holder: limited ? row.holder : ctx.caller`, with the comment 'who holds the original holds a limited copy of it'), and src/unpack.ts passes `holder: own.holder` for a file cut from an archive. giveWayToCopy goes through fileCopy and is right. The contract's comment on admitRegisterPart doesn't say who holds a limited part, so it should say so too.

## H2-2

- Marked serious by the checker: no (severity given: gap)
- File: packages/intake/capture/src/held.ts:92 (`note: row.note`), written only at src/filing.ts:526 as the document is created; the arrival's own note is at src/filing.ts:542
- Source: contract `HeldDocument` (contract.ts:1741, the first note a stranger sent with it); canon jgsbj4; the task (each fact has one holder)

The stranger's note has two holders, and they answer differently. `HeldDocument.note` is promised as 'the first note a stranger sent with it ... `null` for none', but it is read from the document's row, which takes a note only from the arrival that created the document. Where a member brought the bytes in first and a knock of the same bytes is pulled afterward, the pull is a second sighting: its note stands on the arrival, and heldDocument says there is none. Shown by a probe: ann uploads a letter, then bo pulls a waiting file of the same bytes with the note 'read page two'. It is the same document; `heldDocument.note` is null, while `observationsOf` gives the doorbell observation with 'read page two'. `tellsOf` (src/limited.ts, `note: all.some((one) => one.note !== null)`) reads the arrivals, so of such a limited document it says that opening it tells a note while heldDocument shows none. The first arrival that has a note should answer it.

## H2-3

- Marked serious by the checker: no (severity given: gap)
- File: packages/intake/capture/src/received.ts:104-164 (admitPulled); contract.ts comment of `admitPulled`; contract.ts:3304 ("An arrival wakes the alarm")
- Source: contract `filesArrived` (contract.ts:3304); canon w55c14 (archives are opened automatically on capture); canon sdgnch as cited on `startCapture`; CLAUDE.md "an act that leaves some arms the alarm after its commit (`armAll`)"

Nothing wakes the alarm for a pulled file, and nobody is told that they must. Every other route that files something calls `armAll` after its commit. admitPulled is synchronous inside the inbox's transaction, so it can't, and its comment doesn't tell the caller to arm. Nor could the caller do so for capture: `arm` of kernel/scheduler weighs only the wakes of the package whose hold is given, and capture exports nothing that arms its own consumers or the attestations (`armAttestations`). So an archive pulled from the inbox is not opened, its timestamps are not asked for, and its place in the feed wakes nobody, until some other act of capture's or an unrelated firing or watch comes by. The contract promises the contrary for every arrival (`filesArrived`: 'An arrival wakes the alarm'). Found by reading the lines; not probed, since how soon another firing comes depends on packages this check doesn't read. Compare `useJudged` and `captureRebuild`, whose comments do say that they arm nothing (for `useJudged`, the comment in src/consumers.ts).
