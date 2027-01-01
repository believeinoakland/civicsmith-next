# Reading of claude/sm-b17-why-screens, 9918be36b and c0f5ccf93 to 7f378a677
Read by code. Mended in e08378d76, after taking in origin/main (fb9c0a6e0; 1298 is merged).

## Mended (e08378d76)
1. **ui/intake/src/held.ts:336, missed by the writer.** The Held page opened from a question drew the assistant's reason (`heldSuggestions`) as the row's words: an empty one was a blank row. Now `explained`.
2. **ui/find/src/find-browse.ts:305, missed.** A theme's proposed placements ("hunches") drew an empty note as a blank line and none as nothing. Now the sentence for both; a member's own placement without a note still says nothing.
3. **ui/document/src/tied.ts:264, ui/projects/src/themes.ts:243 and :299.** For a hunch the note `null` drew nothing and "" drew the sentence, against decision 1 of pr.md. `null` can come: `proposal_note` is nullable and expunged as such (substrate/ties/src/themes.ts:119). Now alike.
   One new small file, ui/projects/test/unexplained.test.ts, proves this for themes. The changes in ui/intake, ui/find and ui/document have no case of their own: one line each through the function that ui/shell tests.
4. pr.md and places.md corrected: the two missed packages, the new test, 1298 merged, and decision 2, which said more than the code does (a suggested reading opened as "the reading shown" goes through legs.ts and says nothing for a note missing or empty; both alike, so it tells nothing).

## Removal for good (ui/question/src/changing.ts): sound
- Notes: only a note as stored "" is left out. Words taken up aren't judged (answer (b)), so on a leg "" means that nothing is stored. `null` was already left out the same way, and earlier states of the notes go with any removal, whatever is ticked.
- `surfaced_why`: a member from whom it is hidden isn't offered it, as already today where the project is hidden (`null`). Offering it would tell that it is there. Whoever sees it still can remove it.
- By the op, not by the page, a member can still send that place. Today it is refused where `null`; once step 3 gives "", `whyOf(question) !== null` (question-keeping/src/expunge.ts:70) holds and the hidden words can be removed. It answers alike for "none given", as "" is stored then too, so it tells nothing.
- One narrow loss, once step 3 is in: in a copy put back whose reads are "not known", the reason is hidden from everybody, so no page offers its removal, though it is stored. The op still takes it. For step 3's builder to know; nothing to mend here.

## Another thing that betrays hiding: OPEN, not of this unit, not mended
- ui/question/src/head.ts, `raisedBy`: the line "Run ..." is left out where `run` is `null`, and `run` is `null` where the caller may not learn of the run's project (question-keeping/src/state.ts:289). A question raised in a run shows its run to everybody else, so a missing one tells that a hidden project looked. It was so before this branch. slice/contradiction's contract names that very danger and tells the run to nobody ("left out for some alone, it would tell them that a hidden project looked"). `5cnh6y` ("attribution withheld") may be read as allowing it. Mend: tell the run to nobody there either, or fold that it is allowed. No notice raised: that choice is Arch's. ui/question/src/accounts.ts does the same with a suggested reading's run, but there one from a hidden project isn't told until it is taken up.
- No other sentence on these screens was found that tells of hidden words. "Something ... is withheld from you" (rules, comparisons, a basis) is about cited things, is older, and isn't of an AI's words.

## Keys
- `screen.assistant.signal-untold`, `screen.shell.aside-no-reason`, `screen.themes.taken-out-no-reason`: no user left on this branch. (A fourth, `screen.document.no-explanation`, went too: none left either.)
- origin/claude/ui-action (ded2c8f24): Port's own use is ONE, ui/case/test/case.test.ts:193 (`aside-no-reason`), as left.md says. The others there are main's old lines in our packages, which the merge replaces.

## Comments of 9918be36b: true
- `awayCredentials` goes to slice/standing and intake/source-parts and no other package (kernel/credentials/contract.ts:271, app/plane/src/compose.ts); app/plane itself uses it too, which the comment doesn't deny.
- `fxg4qc` has four exceptions, and its title is the one now cited; no citation of the old title is left.
- slice/use-counts: like cases aren't given by a column of people at all, and repeated reasons have a rule of their own: both as substrate/like-cases/contract.ts:118 and :119 say.

## Checked and left
- ui/document/src/contradiction.ts: a machine's removed reason now says the sentence instead of "removed for good": decision 4, consistent.
- ui/question/src/relies.ts:78 and the theme notes of members: a member's note can't be empty (`memberReason`).
- The description of a suggested reading is `whole` in the paper, so it is never shown empty.
- Tests run: the new file by `pnpm once`, then `pnpm check` of the four packages mended: passed.
