# The screens of a document, and of two in tension

## Met

- `ui/shell`: the parts of the design that a document's screen alone draws: a page's words (`pageText`) and two sides beside each other (`compared`), with the arrangements `pagebar` and `outside`.
- `ui/document`: lead to `/app/file/<document>` and `/app/archive/<document>`, and to `/app/source/<source>` from who gave a document.
- The screens: some words may stand outside the place where a piece's `wordsWider` is true, and the limit on use (`useLimit`), are said beside each passage marked on Document.
- `ui/document`: `fileOnItsOwn` stands on a page's parts; `mark_paid_result` and `record_giver` on each arrival.

## Owed by others

- `intake/capture`: who captured a document, and what was done to its standing since (vouched for, by whom, when and with what words; retired; graded otherwise). `HeldDocument` and `observationsOf` name no member, and `kernel/record` has no op for a bundle's history. Until then the heading doesn't say who captured it, and "The record of this copy" lacks the drawing's history and its earlier revisions.
- `intake/fetch`: an op that answers the attestation attempts made at capture and the late attestations of a capture. `main` has only the acts. The canon has Document show them (`a91wgz`); until then the grade's note alone says whether it is co-attested and what is still to come.
- Nobody's yet: an op that answers where a document stands on the way to publication: working, shared for review or published (`amc56w`). Until then the head says how the copy stands (`collected`, released, retired) in place of that marker.
- `slice/import`: which case, team and edition a document came with, asked by the document. Until then Document marks it as another team's and names neither the team nor who accepted it.
- `substrate/ties`: the placements of a document in themes, hunches among them, asked by the document. Until then a hunch is shown, with "It belongs" and "Reject", only in a theme the document already stands in, and Document says that a theme's own page shows what is proposed for it.
- `slice/content`: a passage smaller than a unit of the text cannot be marked or cited, so choosing words on the page chooses the whole passage, and the page says so.
- `kernel/authority`: a list of the caller's own projects with their names, and a project's name by its id (as `ui/intake` needs it). Until then a document is limited to a project only where it was opened from that project, a contradiction's projects are called "a project", and what the projects answered each other is read for the one it was opened from.
- `intake/capture`: an op that answers the origins declared of a document, and one of `kernel/provenance` that answers who is determined to have issued it. Until then the acts are offered and what was said before is not listed.
- `kernel/instance`: the systems the team's profiles know, to choose from. Until then the system a document came from is typed, and one not known is refused (`system_unknown`).
- `intake/sources`: a list of the sources the caller sees. Until then a source already held is named by the address of its page.
- `app/plane`: a kind of file for a redacted copy not yet approved. `approve_redaction` rests on the member having looked at it, and no address gives it, so the screen shows all the redactor told of the copy, says that it can't show the copy itself, and approves it only for whoever may see the original (`as_original`). It is then read on its own page, before anybody vouches for it or opens it to the team. Once there is an address, the choice to open it to the whole team at once can come back.
- `substrate/time`: the stages a document is placed in, asked by the document. Until then "Steps it is threaded to", and threading it to one, are not on Document.
- `slice/assistant`: the type of the cost in `transcription_cost` (`quote`), and "Help me write this" on Two documents in tension. Until then the screen says how many pages leave the team and not what that costs.
- `ui/subjects`: "Say this is a person we follow" (`claim_identity`, which takes two persons), "Explore connections", and the kinds `entity` and `theme`, which Document names and nothing opens yet.
- `ui/find`: Find in this, and the ways to money, events and laws a document states, which the drawing has under "Follow from here".
- `ui/projects`, `ui/question`: open a document as `/app/document/<document>/<project or question>`, so that its path leads back there. The path takes them to be at `/app/project/<project>` and `/app/question/<question>`.
- `ui/intake`: `namedAs`, `sizeOf`, `whyGrade` and `turning` stand in its `src/parts.ts` and here alike, on the same words (`screen.intake.`). A third package that needs them is the time to give them a place in `ui/shell`.

## Owes

- Bringing a redacted copy made with a member's own tool (`redact_document`, `by_member`), which needs an upload in parts, as Add has it; covering an area of a page or a hidden field, which needs a place drawn on the page. Passages and whole pages can be covered now.
- Taking back one's own attestation (`withdraw_attestation`). Moving a citation that stands in a version a member wrote is the question's page's.
- Taking up a proposed reading edited, or in one's own words (`edited`, `own_words` of `accept_reading`). A proposal can be taken up as it is, with all of it shown, or declined.
- The full list where a document names more than 500 subjects.

## Where the screens differ from their drawings

- Document: the drawing's "Select any words to cite them" is "Choose a passage to cite it", since a whole passage is what is cited. "Beside the version your question cites" is "Beside another copy", which the member chooses, there or under Versions: no op says which version a question cites. States the drawing has folded are shown when they happen. What was not read, what else the file holds and how it was read are the canon's, and have no place in the drawing. The passages marked, with what conflicts with each, are added under "What cites it". A link is called by its address, since capture keeps no text of it; the drawing calls it by its words. The acts stand under what they act on, as drawn; each form that the drawing has folded is a line that opens. Two sides of a passage that contradicts another are chosen among passages already marked, since no act marks one and sets it against another. That something the member can't see cites the document is not said, as the canon has it (`aqdamk`).
- Two documents in tension: nothing is chosen beforehand, where the drawing has choices made (`jszacq`), and the question is not worded for the member. "Clarifier" choices are the seven respects of the contract, or five between two projects' conclusions. What shows a difference is a fact the record states or a passage marked. The assumptions, what was done on it, the version concluded on and opening it again are added. The way to a question is headed "They really contradict each other, or you can't tell" (`pqp298`). Every project's asking stands on it, also where the member sees both sides.

## Must act

- `ui/shell` * -> none: `each`, `pageText`, `compared` (whose passages may say something over them, `SideShown`) and the arrangements `pagebar` and `outside` are new, there to be used.
- `edge/words` * -> none: words were only added.
