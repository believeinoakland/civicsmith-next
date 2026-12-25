# `w5-removed-shown`: what was taken from a published case is told, with why, and what may be missing from a copy put back

The last of "In which order", 4, in [`w5-publication-contracts.md`](w5-publication-contracts.md). With it both papers are met, and have left `splits/contracts/`.

## Met

- `slice/public-docket`: "The note of a court order on an edition it reached" (`n2vk7fsz0`): `why` of `Stamp`'s arm `ordered`, from the order's own entry, or the order that withholds that entry. And the entry for a withdrawn response, `response_withdrawn`, with the day and `WITHDRAWN_RESPONSE`. The fixed words are nobody's, so no order over the same words reaches them. An entry dated before the day it states is refused `entry_misdated`.
- `slice/publication`: `removedFrom` (`n3vg8j359`, `npjqhxfv2`; `9gnsh8`). `CaseFile.deleted` was there already.
- `slice/public-read`: the note, by the stamps; `CasePage.removed` and that of each edition a finding's page lists, for whoever would cite the edition or build on it; `documentsTaken`, each document an order withholds or a deletion took, by its place, whichever part or form of it was named; `caseFile.filesDeleted`, from `CaseFile.deleted`, each path or the order that withholds the manifest (`njxj772mg`); and `laterMissing` on the page of a case, its docket, an entry, the feed and its text, the seals, each case listed and each answer to a question, and on every file and fingerprint of such a case. A fingerprint found nowhere says when the copy was last put back. `readPulledPage` reads all of it, and refuses a page whose `removed` isn't exactly what its stamps, what is withheld from it and its list of editions make it. A page of an older copy, which has none of this, is read all the same, and what it doesn't tell is absent from `PulledPage`: untold, never "nothing".
- `ui/published`: the row of `OWED.md` that begins "The note of a court order on an edition it reached", and `n91sf3k3j`: what the order did, to which parts and why, on the edition, and why in the document's place too; the sentence for whoever would build on it, beside an edition named elsewhere too, with a mark where a document was destroyed in it; no way to a file that a deletion or an order took, an entry's copy among them; the files a check will miss; that something later may be missing, on every page about a case; and the entry of a withdrawn response. Seen as drawn at 1,200 and 390 pixels.
- `ui/published`, `edge/words`, of the row of `OWED.md` on item 546: the part "On the public docket". What the form for a response says beforehand is still owed, by the docket of wave 10.
- `edge/words`: the words of all of it. `edition_unknown`, `case_unknown` and an empty list of cases say that none is held here, since a copy put back may lack one that was published; and beside what may be missing no screen says that nothing was added, or that no later edition stands.
- `app/plane`: a published file is answered with the header `civicsmith-later-missing`, which names each case of which something later may be missing, since the file's bytes can't say it. `ui/entry`: the team's front page says beside a case that something later may be missing, and that a document was destroyed in its newest edition.

## Owed by others

- `slice/docket`, `slice/docket-signing` (wave 10): what makes `response_withdrawn` owed, and who places it. Until then nobody does, as its comment says.
- `slice/import` (wave 9): telling a team that would build on an edition, from what the publisher's page says (below). Its papers name `CaseFile.deleted` of a page, which is `caseFile.filesDeleted` there: `deleted` is by what a page says that the whole edition was deleted.

## For the canon

- `wp95fe`: of its four, `slice/publication`, `slice/public-read` and `ui/published` now do all that is theirs. What is left of the fourth is `slice/import`'s telling.

## Must act

- `slice/public-read` `CasePage`, `CasesPage`, `DocketPage`, `LaterMissing`, `PulledPage`, `PulledStanding`, `readPulledPage` -> `slice/import`: tell a team that would build on an edition what was taken from it and why, that its conclusions weren't changed, and which later one to rely on (`removed`, and each stamp's `why`), which documents and files are gone (`documentsTaken`, `caseFile.filesDeleted`), and that the publisher's copy may lack something later (`laterMissing`). Where a page has none of these, the publisher's copy is of an older release and doesn't say.
- `slice/public-docket` `EntryBody`, `Stamp` -> `slice/import`: read `response_withdrawn` as an entry that moves nothing, and an order's `why`.
- `slice/public-docket` * -> none: whoever takes `Stamp`, `EntryBody` or `DocketEntry` otherwise is brought into step here, or passes them on whole.
- `slice/publication` `removedFrom` -> `slice/inquiry`: tell a member whose leg rests on a published finding that something was taken from that edition, its conclusions unchanged, and which later one to rely on. Today it tells of one superseded, withdrawn, withheld from or deleted, and nothing of a document destroyed.
- `slice/publication` `removedFrom` -> `slice/case-drafts`: tell it as `before` of `readDraft`, as its paper has it.
- `slice/publication` * -> none: the other items promise the same.
- `slice/public-read` * -> none: a file's tag is its digest still, but while something later may be missing. `app/plane` and `ui/entry`, which meet `PublicFile` and `CasesPage`, are brought into step here.
- `app/plane` * -> none: one header more beside a published file.
