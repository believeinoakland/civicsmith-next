# The screens of a document, and of two in tension

## Met

- `ui/shell`: the parts of the design that a document's screen alone draws: a page's words (`pageText`) and two sides beside each other (`compared`), with the arrangements `pagebar` and `outside`.
- `ui/document`: lead to `/app/file/<document>` and `/app/archive/<document>`, and to `/app/source/<source>` from who gave a document.
- The screens: some words may stand outside the place where a piece's `wordsWider` is true, and the limit on use (`useLimit`), are said beside each passage marked on Document.

## Owed by others

- `intake/capture`: who captured a document, and what was done to its standing since (vouched for, by whom, when and with what words; retired; graded otherwise). `HeldDocument` and `observationsOf` name no member, and `kernel/record` has no op for a bundle's history. Until then the heading doesn't say who captured it, and "The record of this copy" lacks the drawing's history and its earlier revisions.
- `intake/fetch`: an op that answers the attestation attempts made at capture and the late attestations of a capture. `main` has only the acts. The canon has Document show them (`a91wgz`); until then the grade's note alone says whether it is co-attested and what is still to come.
- Nobody's yet: an op that answers where a document stands on the way to publication: working, shared for review or published (`amc56w`). Until then the head says how the copy stands (`collected`, released, retired) in place of that marker.
- `slice/operations`: whether an address is watched, asked by the address. Until then Document says how the source stood when somebody last looked, and leads to the watched addresses.
- `ui/find`: Find in this, and the ways to money, events and laws a document states, which the drawing has under "Follow from here".
- `ui/projects`, `ui/question`: open a document as `/app/document/<document>/<project or question>`, so that its path leads back there. The path takes them to be at `/app/project/<project>` and `/app/question/<question>`.
- `ui/intake`: `namedAs`, `sizeOf`, `whyGrade` and `turning` stand in its `src/parts.ts` and here alike, on the same words (`screen.intake.`). A third package that needs them is the time to give them a place in `ui/shell`.

## Where the screens differ from their drawings

- Document: "Beside the version your question cites" is "Beside another copy", which the member chooses, there or under Versions: no op says which version a question cites. States the drawing has folded are shown when they happen. What was not read, what else the file holds and how it was read are the canon's, and have no place in the drawing. The passages marked, with what conflicts with each, are added under "What cites it". A link is called by its address, since capture keeps no text of it; the drawing calls it by its words. That something the member can't see cites the document is not said, as the canon has it (`aqdamk`).

## Must act

- `ui/shell` * -> none: `each`, `pageText`, `compared` and the arrangements `pagebar` and `outside` are new, there to be used.
- `edge/words` * -> none: words were only added.
