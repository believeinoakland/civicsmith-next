`slice/success-records` now has its code: the record of what changed for the better, outcomes carried into a published case, what waits for a case's next edition, and what a case is given to state of its determinations and outcomes. What was decided and who must act: [the unit's page](https://github.com/believeinoakland/civicsmith-next/blob/claude/six-success-records/docs/engineering/slices/port/owed/six-success-records.md).

## What it does

- **Records of success**, each with its cause, replaced and never changed. What shows a cause must be somebody else's: the team's own acts alone show none.
- **Outcomes** of a harm or a cure, carried and holding only while the breach is found; what rests on a held finding waits until its case is known to be published.
- **What a case is given** (`determinationsForCases`): what to state, and whether it has moved since. Where that can't be told, the answer is `null`, so a held case isn't voided for nothing.
- **Expunging**, with what was removed under a hold told; readings and rebuild.
- `app/plane` starts it after `slice/determinations`; `edge/words` has its words.

## How it was checked

- `pnpm check` passed for `slice/success-records`, and for `app/plane` with `slice/restore`, on the branch before `main` was merged in. A first run of all three at once failed one case each by a storage timeout, with memory at 90%; run one after the other, they passed. [LANDER: what ran after the merge.]
- A blind reader found faults, which were mended, but one (below). **No separate session has read the mends** (af911e019), `analysis` in `SuccessRecordsStart` among them.
- No test shows: a determination on another team's accepted finding; the feeds going on past the last position in a copy put back; the slot over the real `slice/case-checks`; a calculation whose documents are not all known; an answer that moves between gathering and answering.

## Contract changes, and who must act

Nobody else must act: `app/plane` alone starts the package, and is brought into step here.

- `SuccessRecordsStart` gains `importing`, `editionAddress` and `analysis`.
- `OutcomeCarried` gains `withheld`.

## Technical decisions (as the text of a harvest map §6 item)

**What shows a success's cause, and what a case may say of a determination** (26 December 2026, decided by the sessions that built it, under Bob's delegation; readings marked, and none of it Bob's words). (1) *Reading:* only what supports a question shows anything; a leg against it, a hunch or a thing taken back shows nothing. (2) *Reading:* a leg on the team's own published finding is judged by that question's answer as it stands now, so one since reopened shows no cause until it is answered again. (3) *Reading:* a calculation shows what the documents behind its inputs show, so one made from the team's own letters alone shows no cause; where those aren't all known and the rest are the team's own, it can't be told. (4) A case is told that what a norm asked and what was done stand in the material shown, or in material it doesn't carry; no words of a document are quoted, since a quotation could publish words that no finding relies on, or that a copy covers. (5) *Reading:* a determination on a version of a question that only another case published is left to that case. (6) Where whose acts they are can't be told, neither what to state nor whether it moved is answered. *The main tradeoff:* a reader of a case finds the words themselves where a finding quotes them or in the material, not beside the determination; and a held case is sometimes checked again for nothing.

## What is left open

- Slots filled by whichever package lands second: `registerDeterminations` (`slice/case-checks`), `registerOwnActs` (`slice/action-keeping`), `registerRemovedUnderHold` (`slice/litigation-holds`). [LANDER: fill those whose package is on main.]
- `nry9681wc` (`slice/case-judging`): the check of a document judges a determination's words with their quotations in. Nothing here waits for it.

[LANDER: known fault, to be gone before this opens for merging: `nscep1k0p`. Until `determinationsOnFindings` gives a mark, `movedAfter` doesn't tell that a determination reads otherwise than it did (`4v8k5m`).]

## Notices

Met here, on `slice/determinations`: `nvw7c5mk3`, `nxkdzv5js`, and the upper halves of `na7x9y2ym`, `njqy49t7d`, `nep6pe2ba`, whose lower halves `claude/six-determinations` met. [LANDER: read each once; name the rest that `canon notices --below` gives, by id, with why this doesn't touch them.]

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ejo7mHJp7qf4ztwgAs
