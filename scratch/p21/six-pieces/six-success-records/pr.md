`slice/success-records` now has its code: the record of what changed for the better, outcomes carried into a published case, what waits for a case's next edition, and what a case is given to state of its determinations and outcomes. What was decided and who must act: [the unit's page](https://github.com/believeinoakland/civicsmith-next/blob/claude/six-success-records/docs/engineering/slices/port/owed/six-success-records.md), and, for the mark below, [`dt-1`'s page](https://github.com/believeinoakland/civicsmith-next/blob/claude/dt-1/docs/engineering/slices/port/owed/dt-1.md).

## What it does

- **Records of success**, each with its cause, replaced and never changed. What shows a cause must be somebody else's: the team's own acts alone show none.
- **Outcomes** of a harm or a cure, carried and holding only while the breach is found; what rests on a held finding waits until its case is known to be published.
- **What a case is given** (`determinationsForCases`): what to state, and whether it has moved since. Where that can't be told, the answer is `null`, so a held case isn't voided for nothing.
- **A case is told when what a determination says has moved.** `slice/determinations` gives a mark (`DeterminationMark`) with each standing determination, made from the same answer that members read. `slice/success-records` takes it into its own, so a check on a held case is void once the day of an act, whom a norm binds, or a stake it states reads otherwise. An act put off or canceled and then set back leaves its norms undetermined until a member looks again.
- A preparer who can't see what decides an act's day is told that something is withheld, and is no longer given the day that they see.
- **Expunging**, with what was removed under a hold told; readings and rebuild.
- `app/plane` starts it after `slice/determinations`; `edge/words` has its words.

## How it was checked

- `pnpm check` passed for `slice/success-records`, and for `app/plane` with `slice/restore`, on the branch before `main` was merged in. A first run of all three at once failed one case each by a storage timeout, with memory at 90%; run one after the other, they passed. [LANDER: what ran after the merge.]
- For the mark (`claude/dt-1`): `pnpm check` passed on `slice/determinations` and on `slice/success-records`, each by itself, with `main` merged in as it was before 847. A blind reader found nine points: six are mended, two in part, and one waits for `n6bmcr5dn` (known faults, below). **No separate session has read those mends** (e62b4b4f7). Norms that incorporate others were tried in a world changed for the moment, and no standing test shows them; the stake and the acceptance of another team's work are type-checked alone.
- A blind reader of `slice/success-records` found faults, which were mended, but one (below). **No separate session has read the mends** (af911e019), `analysis` in `SuccessRecordsStart` among them.
- No test shows: a determination on another team's accepted finding; the feeds going on past the last position in a copy put back; the slot over the real `slice/case-checks`; a calculation whose documents are not all known; an answer that moves between gathering and answering.

## Contract changes, and who must act

Nobody else must act: `app/plane` alone starts the package, and is brought into step here.

- `SuccessRecordsStart` gains `importing`, `editionAddress` and `analysis`.
- `OutcomeCarried` gains `withheld`.
- `slice/determinations`: `DeterminationMark` is new, and `determinationsOnFindings` and `outcomeStands` give it. `slice/success-records` alone uses them, and is brought into step here. The comments of `NormShown` and `determinationsChangedAfter` are shorter and promise the same.
- `determinationsForCases`: its comment says that how a determination reads is told too; no signature changed.

## Technical decisions (as the text of a harvest map §6 item)

**What shows a success's cause, and what a case may say of a determination** (26 December 2026, decided by the sessions that built it, under Bob's delegation; readings marked, and none of it Bob's words). (1) *Reading:* only what supports a question shows anything; a leg against it, a hunch or a thing taken back shows nothing. (2) *Reading:* a leg on the team's own published finding is judged by that question's answer as it stands now, so one since reopened shows no cause until it is answered again. (3) *Reading:* a calculation shows what the documents behind its inputs show, so one made from the team's own letters alone shows no cause; where those aren't all known and the rest are the team's own, it can't be told. (4) A case is told that what a norm asked and what was done stand in the material shown, or in material it doesn't carry; no words of a document are quoted, since a quotation could publish words that no finding relies on, or that a copy covers. (5) *Reading:* a determination on a version of a question that only another case published is left to that case. (6) Where whose acts they are can't be told, neither what to state nor whether it moved is answered. *The main tradeoff:* a reader of a case finds the words themselves where a finding quotes them or in the material, not beside the determination; and a held case is sometimes checked again for nothing.

**How a held case learns that a determination reads otherwise** (26 December 2026, decided by the session, under Bob's delegation; readings marked, and none of it Bob's words). (1) The mark is made from the very answer members read, so what is told and what is marked can't part; it asks nothing of a held finding. (2) *Reading:* what was put back counts too (`4v8k5m`), as far as what lies beneath tells of it. (3) *Reading:* an act that gave no day for a while makes a determination undetermined, a compliant one too, as a re-dated act does (`e2accy`). Two events merged, one of them put off before, may ask for a look that wasn't needed. (4) The value and staleness of a calculation behind a row are in the mark, so a case that doesn't carry it is checked again too. (5) The mark is sealed with the copy's secret, and changes in a copy put back, where every held case is void anyway. (6) The feeds of what bound for a while, of words and of others' work wake no consumer; each reading adds them itself. (7) Credit, and the calculations a case itself states, stay out, since `MovedCause` has causes for them. (8) A determination that the preparer reads otherwise than the whole record does is left out of the case, and `unseen` says so. *The main tradeoff:* a held case is sometimes checked again for nothing, as when another office adopted the norm and took that back.

## What is left open

- Slots filled by whichever package lands second: `registerDeterminations` (`slice/case-checks`), `registerOwnActs` (`slice/action-keeping`), `registerRemovedUnderHold` (`slice/litigation-holds`). [LANDER: fill those whose package is on main.]
- `nry9681wc` (`slice/case-judging`): the check of a document judges a determination's words with their quotations in. Nothing here waits for it.

## Known faults

Each keeps `movedAfter` from telling of one round trip, a change that was made and undone with nobody asking in between, so that a check that ought to be void holds (`4v8k5m`). What the case states is right all the same. All three are caused beneath.

- `n6bmcr5dn` (`substrate/organisations`): an office corrected to another and confirmed again. A breach that read undetermined meanwhile is live again with no look, too (`e2accy`).
- `n0cd7hk4d` (`slice/import`): a publisher's stake read otherwise, and later as before.
- `nehfdky7q` (`substrate/norm-binding`): a law that imposes a norm, put out of force and back, where the norm was not found broken.

[LANDER: nothing merges with one of these open (481, 525). Take each out once it is mended beneath and taken into the mark.]

## Notices

Met here, on `slice/determinations`: `nscep1k0p`, whole; `nvw7c5mk3`, `nxkdzv5js`, and the upper halves of `na7x9y2ym`, `njqy49t7d`, `nep6pe2ba`, whose lower halves `claude/six-determinations` met. [LANDER: read each once; name the rest that `canon notices --below` gives, by id, with why this doesn't touch them.]

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ejo7mHJp7qf4ztwgAs
