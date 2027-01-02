`slice/success-records` now has its code: the record of what changed for the better, outcomes carried into a published case, what waits for a case's next edition, and what a case is given to state of its determinations and outcomes. What was decided and who must act: [the unit's page](https://github.com/believeinoakland/civicsmith-next/blob/claude/six-success-records/docs/engineering/slices/port/owed/six-success-records.md), for the mark below, [`dt-1`'s page](https://github.com/believeinoakland/civicsmith-next/blob/claude/six-success-records/docs/engineering/slices/port/owed/dt-1.md), and, for what is told from beneath, those of [`fl22-b`](https://github.com/believeinoakland/civicsmith-next/blob/claude/six-success-records/docs/engineering/slices/port/owed/fl22-b.md) and [`fl22-o`](https://github.com/believeinoakland/civicsmith-next/blob/claude/six-success-records/docs/engineering/slices/port/owed/fl22-o.md).

## What it does

- **Records of success**, each with its cause, replaced and never changed. What shows a cause must be somebody else's: the team's own acts alone show none.
- **Outcomes** of a harm or a cure, carried and holding only while the breach is found; what rests on a held finding waits until its case is known to be published.
- **What a case is given** (`determinationsForCases`): what to state, and whether it has moved since. Where that can't be told, the answer is `null`, so a held case isn't voided for nothing.
- **A case is told when what a determination says has moved.** `slice/determinations` gives a mark (`DeterminationMark`) with each standing determination, made from the same answer that members read. `slice/success-records` takes it into its own, so a check on a held case is void once the day of an act, whom a norm binds, or a stake it states reads otherwise. An act put off or canceled and then set back leaves its norms undetermined until a member looks again.
- A preparer who can't see what decides an act's day is told that something is withheld, and is no longer given the day that they see.
- **A change that was made and undone is told from beneath** (`claude/sm-22-b`), so that neither a held case nor a breach misses it:
  - `slice/import` tells that a publisher's words on itself, its stake or what it took came to be others (`publisher_said`).
  - `substrate/norm-binding` tells whose each binding is (`BindingChanged.body`), and on what it turns whether a norm binds a body (`bindingTurnsOn`, `bindsWithout`).
  - `substrate/organisations` tells every office read in an office's place, in order (`officesReadFor`).
  - `substrate/norms` tells of a relation its set and kind, of a relation and an override what it acts on, and every standing override of a portion with what ends it (`overridesAt`).
- **A breach stands while its office and its norm read as they did, and falls only where a reading changed.** A first confirmation of an office, a citation, an amendment of another portion or of another version, another office's adoption, and a record that a norm is known in force for longer fell determinations before, and no longer do. An office corrected twice, or an override that came and went, leaves a breach to be looked at.
- **What a reader outside may be told.** For a review copy's reader outside, the slot answers what each determination and outcome rests on (`restsOn`), and `slice/case-checks` judges that as it judges any other cite. A sentence on a determination is shown while all beneath it may go outside, and is covered else. The copy itself keeps its evidence where the case states a document with its source withheld.
- **Words removed for good** are told to a case that states them (`SlotMoved.expunged`), of a determination that another took the place of since too.
- **Expunging**, with what was removed under a hold told; readings and rebuild.
- `app/plane` starts it after `slice/determinations`, and gives a case its determinations and outcomes (`registerDeterminations`); `edge/words` has its words.

## How it was checked

- `pnpm check` passed for `slice/success-records`, and for `app/plane` with `slice/restore`, on the branch before `main` was merged in. A first run of all three at once failed one case each by a storage timeout, with memory at 90%; run one after the other, they passed. [LANDER: account.md has what ran after `claude/w13-case-checks` and `main` (400f99df0) were merged in.]
- For the mark (`claude/dt-1`): `pnpm check` passed on `slice/determinations` and on `slice/success-records`, each by itself, with `main` merged in as it was before 847. A blind reader found nine points: six were mended, two in part, and the last by `officesReadFor`. Those mends (e62b4b4f7) have now been read, by the blind check of `claude/sm-22-b`. Norms that incorporate others were tried in a world changed for the moment, and no standing test shows them.
- For what is told from beneath (`claude/sm-22-b`): `pnpm check` passed on `slice/determinations`, `slice/import`, `slice/import-keeping`, `substrate/norm-binding`, `substrate/norms` and `substrate/organisations`. `main` was merged in at e2d193adb, without a conflict; `edge/words`, which both sides changed, then failed one test of 42, since `OverrideHeld` stood in no list. It is listed (7dba5165a), and that test passes. Two blind checks were made. The three findings of the second are mended (2c6a943b5), with a case for each that failed before. **No separate session has read those mends**, most of them in the new `packages/slice/determinations/src/forces.ts`. Temporal relations and incorporations were tried in a world changed for one run, and no standing test shows them.
- A blind reader of `slice/success-records` found faults, which were mended, the last of them by the mark (`nscep1k0p`). **No separate session has read the mends** (af911e019), `analysis` in `SuccessRecordsStart` among them.
- What a reader outside is told is shown in two halves, one on each side of the slot: here, what each rests on; in `slice/case-checks`, that a sentence is shown or covered by that. **No separate session has read this part** (`src/rests.ts`, `restsOn`, `expunged`).
- No test shows: a determination on another team's accepted finding; the feeds going on past the last position in a copy put back; the slot over the real `slice/case-checks`; a calculation whose documents are not all known; an answer that moves between gathering and answering.

## Contract changes, and who must act

Nobody else must act: `app/plane` alone starts the package, and is brought into step here. `canon merged --dry-run` on `claude/sm-22-b` (7dba5165a) would raise no notice.

- `SuccessRecordsStart` gains `importing`, `editionAddress` and `analysis`.
- `OutcomeCarried` gains `withheld`.
- `slice/determinations`: `DeterminationMark` is new, and `determinationsOnFindings` and `outcomeStands` give it. `slice/success-records` alone uses them, and is brought into step here. The comments of `NormShown` and `determinationsChangedAfter` are shorter and promise the same.
- `slice/import`: `importChangesAfter` and `ImportChange` have one kind of entry more, `publisher_said`, and `workNamed` tells what was taken. `slice/reevaluation` takes entries by the edition, as before.
- `slice/import-keeping`: `ImportsHeldChange` has `publisher_said`, and `keepSaid` and `forgetSaid` tell it. `slice/import` alone is told, and does its part here.
- `substrate/norm-binding`: `BindingChanged` gains `body`; `bindingTurnsOn`, `BindingTurnsOn` and `bindsWithout` are new. `slice/determinations` alone uses them.
- `substrate/organisations`: `officesReadFor` is new, and `officeActsMark` is gone. `slice/determinations` alone used it.
- `substrate/norms`: `NormChanged` says more, and nothing less; `overridesAt` and `OverrideHeld` are new. `slice/determinations` alone uses them.
- `slice/case-checks` `DeterminationsForCases`: `sees` takes a call alone, and `restsOn` is new. `slice/success-records` alone fills it, here. The comments of `registerDeterminations` and `tellOutcomes` name the package that does.
- `determinationsForCases`: its comment says that how a determination reads is told too; no signature changed.

## Technical decisions (as the text of a harvest map §6 item)

**What shows a success's cause, and what a case may say of a determination** (26 December 2026, decided by the sessions that built it, under Bob's delegation; readings marked, and none of it Bob's words). (1) *Reading:* only what supports a question shows anything; a leg against it, a hunch or a thing taken back shows nothing. (2) *Reading:* a leg on the team's own published finding is judged by that question's answer as it stands now, so one since reopened shows no cause until it is answered again. (3) *Reading:* a calculation shows what the documents behind its inputs show, so one made from the team's own letters alone shows no cause; where those aren't all known and the rest are the team's own, it can't be told. (4) A case is told that what a norm asked and what was done stand in the material shown, or in material it doesn't carry; no words of a document are quoted, since a quotation could publish words that no finding relies on, or that a copy covers. (5) *Reading:* a determination on a version of a question that only another case published is left to that case. (6) Where whose acts they are can't be told, neither what to state nor whether it moved is answered. *The main tradeoff:* a reader of a case finds the words themselves where a finding quotes them or in the material, not beside the determination; and a held case is sometimes checked again for nothing.

**How a held case learns that a determination reads otherwise** (26 December 2026, decided by the session, under Bob's delegation; readings marked, and none of it Bob's words). (1) The mark is made from the very answer members read, so what is told and what is marked can't part; it asks nothing of a held finding. (2) *Reading:* what was put back counts too (`4v8k5m`), as far as what lies beneath tells of it. (3) *Reading:* an act that gave no day for a while makes a determination undetermined, a compliant one too, as a re-dated act does (`e2accy`). Two events merged, one of them put off before, may ask for a look that wasn't needed. (4) The value and staleness of a calculation behind a row are in the mark, so a case that doesn't carry it is checked again too. (5) The mark is sealed with the copy's secret, and changes in a copy put back, where every held case is void anyway. (6) The feeds of what bound for a while, of words and of others' work wake no consumer; each reading adds them itself. (7) Credit, and the calculations a case itself states, stay out, since `MovedCause` has causes for them. (8) A determination that the preparer reads otherwise than the whole record does is left out of the case, and `unseen` says so. *The main tradeoff:* a held case is sometimes checked again for nothing, as when a calculation that it doesn't carry goes stale.

**When a determination falls by what was changed and put back** (26 December 2026, decided by the sessions that built it, under Bob's delegation; readings marked, and none of it Bob's words). (1) *Reading* of `e2accy`: only a change by which a refusal could have come counts. Another version of the instrument counts only where the norm itself may have been out of force, or overridden, for a while; a known-through record only where a version came to be known, or ceased to be, on the day of the act, and of the norm itself for a breach alone. (2) An override counts by all it turns on, though no answer names it, so a look pins that: what is withdrawn later is read no more. (3) *Reading:* an amendment of the norm itself, or of a norm or law that binds the office, counts whatever day it takes effect, so two that take effect after the act ask for a look. (4) A breach stands where something unmoved bound the office all the while; where one fact took another's place, it waits. (5) `officesReadFor` goes through the kept acts at each call, with no list stored. (6) Incorporations are followed in `slice/determinations` too, and not in `substrate/norm-binding` alone. (7) An edition whose publisher's words became others has moved since a member read it, so an acceptance under way is asked for once more. *The main tradeoff:* a look keeps more of each norm, and each firing reads one feed more, so that no routine act fells a determination.

**Whether a reader outside may be told of a determination** (26 December 2026, decided by the session that built it, under Bob's delegation; readings marked, and none of it Bob's words). (1) One place judges it, `mayShowCited` of `slice/case-checks`; the slot says only what each rests on, or that this can't be told. (2) *Reading:* a determination rests on what shows and dates its act, its findings, each norm with what puts it in force for the office, what its rows show, the questions left open and what shows its cause; one on a held case is told to nobody outside. (3) *Reading:* the size of a harm and whom it reached are in no case, so an outcome isn't judged by them. (4) An outcome whose words were expunged is shown to nobody outside; a determination whose cause was expunged still is, since its act and outcome stay. (5) A copy's evidence stands where the case states a document with its source withheld, though a sentence resting on it is covered. *The main tradeoff:* where the office was corrected after the norm was adopted, what puts it in force can't be told, and the sentence is covered.

## What is left open

- Slots filled by whichever package lands second: `registerOwnActs` (`slice/action-keeping`), `registerRemovedUnderHold` (`slice/litigation-holds`). Neither has code on main.
- `nry9681wc` (`slice/case-judging`): the check of a document judges a determination's words with their quotations in. Nothing here waits for it.

## Known faults

None. The three that stood here are mended beneath and taken into the mark: `n6bmcr5dn` (by `officesReadFor`), `n0cd7hk4d` and `nehfdky7q`.

## Notices

Met beneath, whole: `n0cd7hk4d` (`slice/import`), `nehfdky7q` (`substrate/norm-binding`), `nhekq2s1j` (`substrate/norms`). `n3bnaecag` (`substrate/organisations`) is met in its office part, and stays open for its other part.

Met here: `nhycx3q0h` (`slice/success-records`), whole, by its way (a).

Met here, on `slice/determinations`: `nscep1k0p`, whole; `nvw7c5mk3`, `nxkdzv5js`, and the upper halves of `na7x9y2ym`, `njqy49t7d`, `nep6pe2ba`, whose lower halves `claude/six-determinations` met. [LANDER: read each once; name the rest that `canon notices --below` gives, by id, with why this doesn't touch them.]

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
