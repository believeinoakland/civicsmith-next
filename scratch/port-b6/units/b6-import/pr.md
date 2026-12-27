An imported edition can be read as its publisher laid it out, with what each of its findings rests on. Closes `nk605np49` (`slice/import`, `importedDocument`).

**What was wrong.** `importedDocument` was there for the edge, and nothing at the edge used it, so nobody could read another team's edition itself. `importedFindings` gives a finding's claim, strength and gaps, and not its reasons. So a member was asked what they had checked, and wasn't shown why a finding holds; and no read told the places that `applyOwnStatement` of `slice/import-lens` names.

**What is so now.**

- `importedReasons` (`imported_reasons`) of `slice/import` answers a finding's reasons in pages. Each has its place, from 0, as `applyOwnStatement` takes it; what its publisher states, with the words quoted; the finding of the edition it rests on, by key and claim, or the question of its calculation; and its documents by their fingerprints, each with where this team holds it, and which of them the publisher took back.
- The edge has one more kind of file, `imported_edition`: the complete edition by the format's own page, drawn from the facts of the signed text that is held.
- Another team's case shows both: "What it rests on" under each finding, and "The edition as its publisher laid it out".

**Decided** (technical, items 208 and 243; none of it Bob's words)

1. *Nothing another team wrote is served.* The page is written here from the facts read again, by the function that writes the team's own editions, so every text of theirs is text. A browser is told beside its bytes to run nothing, load nothing and treat it as sealed off, and the frame that holds it says the same.
2. *It is shown in a frame alone, never as a page of its own.* Over the frame stand whose edition it is, that all in it is that team's own statement, whether it is shown to be theirs, when its signatures and files were checked, whether anything differs or is missing, and what was withdrawn or taken back since. Opened as a page of its own it is refused, since none of that would stand there. Tradeoff: it can't be sent on as a link; a member links to the case.
3. *A member's own session alone is given it.* `importedDocument` applied no such rule before, since nothing asked for it. An edition expunged while it is being read is answered as expunged.
4. *What was removed stays removed, and the signed text stays whole.* No file of a document is given by either way, and one that was removed is said to be. What the signed text itself quotes stays, as `slice/import`'s contract already had it: a text can't be cut and stay what was signed, so where it holds what may not be held the edition goes whole.
5. *Reasons are shown as their publisher's.* Nobody here words, picks or changes one, and no verdict on a rule is added to any.

**A fault mended beside it.** The policy sent with every file also forbade the style that stands in a complete edition, so a browser showed the team's own published editions unstyled. A page that Civicsmith wrote itself may now be styled by what stands in it, and by nothing else; every other file keeps the stricter policy.

**Contract, by item.** `slice/import`: `importedReasons` and `ImportedReason` are new; `importedDocument` answers the digest of the signed text too, and refuses with `not_a_session`. `slice/import-keeping`: `materialsInHand` is new. `ui/shell`: `sealedPage` is new. `app/plane`: `FileAskedOf` and `FILE_KINDS` have `imported_edition`. Nobody else must act: `docs/engineering/slices/port/owed/b6-import.md`.

`pnpm check` passed for the seven packages changed and for `slice/import-arrivals`, which reads `importedDocument`. Added: a case for the reasons, one for what the edge refuses and the policy it sends, and two for the screen. In Chromium, a page with that policy was seen styled in such a frame, with its script not run and its picture not asked for; the whole journey, from an import to the frame, was not walked.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcedioVDbsu6ue5ZyAux
