# Blind reading of claude/sm-b5-s4's own change (09ec0ae3b), written before pr.md, design.md or any commit body was read

"Run" = seen in a throwaway probe (removed again); "read" = from the code.

## Must

**M1. Reading a question whose leg names a calculation that went walks the team's whole feed of stalings, at every read.**
`slice/reevaluation/src/went.ts:47-63` (`#ofGone`) calls `staleSince` from the start to the end for any cause `gone` on a calculation. `staleSinceRun` (`substrate/analysis/src/calculations.ts:794-821`) reads every row of `staled` ever made, and judges the sight of each calculation, its inputs and its stalings.
- *Who sees it:* everybody who reads such a question, or the lists that hold it, until somebody looked at it again; and the cause `gone` comes of a document expunged WHOLE too, so a team that never had a passage removed pays it and is told nothing by it. `causesOn` makes a new `Reading` each time, so project-stances pays it once for each stance (`look-again.ts:118`), on its To-do list (`items.ts:151`) as well.
- *Run:* 41 stalings in the feed: 1,197 statements for one `reevaluationOf`, 335 without the note. Some 21 for each staling the team ever had: 1,000 of them is about 21,000 statements for one question (extrapolated, not run).
- *Main:* never read the feed on a read; `staled` has an index by calculation.
- *Smallest mend:* let `staleSince` take one calculation (an optional last argument, `WHERE calculation = ...`, which the index `staled_by_calculation` serves), and ask it once for each such cause. `substrate/analysis/contract.ts` is 99,584 bytes, so the argument and one short sentence fit. Stopping the walk once the calculation is met halves it at best, and isn't enough.

## Not must

1. **The notice is in one seal: `CheckedOver`.** `slice/case-preparation/src/checking.ts:103-118` (`overOf`) seals all of `judged`, its `notices` among them; the unit didn't change it and its own test looks at `composeCase` alone. *Read.* What it does: a passage removed (or the mention chosen again) between an owner's check and their "prepare" refuses once with `check_moved`, and they check again. That is what `over` promises ("all that was ... shown"), it is under the project's secret, it is kept nowhere, and with no note the bytes are main's, so an `over` handed out before the deploy still counts. I would leave it, but the ruling "never sealed or compared" is then not true word for word: either say this one exception in the item's text, or leave that notice out of `stood` (one line), which lets an owner prepare without having been shown it. The first is better.
2. **Nobody is told how the notice ends.** Where the note stands on a list (`Norm.removed`, `passagesRemoved`), it stays for good and no act answers it, so every check and every reading of the prepared case shows it again. It blocks nothing. One sentence in the contract.
3. **The words are wrong for what is left out.** `timeline.ts:90` and `slots.ts:80` give the notice for an event or a determination that the case leaves out too; the words say "What the case says here may be an older answer". `slice-case-checks.ts:154`. Mend: "What the case says, or leaves out, here ...".
4. **`portionEarns` reads the other end for nobody.** `slice/content/src/portion.ts:55-58`: its one caller (`question-reading/src/earns.ts:285`) asks in the whole record's sight and drops `removed`. *Run:* 80 statements more beside 62, for each derived connection that a passage's leg is weighed by, at each read of the question and each judging. Bounded by the legs. Nobody is told the note today: the letter a leg shows may rest on the machine's mention, unsaid. Either let question-reading hand it on (another unit), or ask the other end only where a caller wants it.
5. **A calculation is read twice for its note.** `case-checks/src/calculations.ts:65`: `calculationForCase` works the note out and drops it, then `readCalculation` does it again. *Run:* 100 statements for each calculation, against 317 for `calculationForCase` and 20,853 for composing and judging that whole case: 0.5%.
6. **`forceLeft` (`cited.ts:268`) passes over a contract's period** (`source: "clause"`, whose bound `withheld` has `removed`). The case doesn't say whether a duty is in force, so nothing older counts there. No mend needed.
7. **Other causes in reevaluation go unsaid** where the later thing itself was read in the letter (`norm_superseded`, `obligation_revised`, `date_moved`): the cause is just gone. Each thing's own page tells it. Only calculations were asked of this unit.

## The four questions

1. **Seals, marks, what a case carries: whole, but for not-must 1.** `derivedMark` takes `removed` out before it digests, and what is left of `named_alike` is main's six fields in canonical order, so a mark made before checks the same; for a duty or an event it takes named fields, and `ConnectionBehind` has no note there. `standingMark`, `groundsMark`, `tiesMark`, `textsMark`, `stakesMark`, `declaredMark`, `State.how` and the pins of case-evidence take nothing of this change. `Making.left` is in no part of `CaseComposed` (evidence, pins, wants, files, notes). `calculationForCase` leaves both notes out. On main case-signing drops `notices` before it goes on (`acts.ts:65`), counsel-packets and docket-inbox take nothing from these packages, and docket-signing takes only `affectedBy`/`survivesIn`. The stamps of project-stances and the pins of determinations go by the cause's name, which has no note.
2. **The notice tells nobody too much, and blocks nothing.** It is made in the asking owner's own context (`composedAgain` too), and `readPrepared` gives notices to owners alone. Every note comes of `removedNotes`, which asks for the letter's sight, and for the party limit beneath. The leg, calculation, event or determination it names is one the call was just given: a leg out of sight is never stated (`chain.ts`, `one.seen`, `leg.seen`), and `removed` of success-records answers nothing for one not told whole. `ready` goes by faults and wants alone. The two new ways to a want (`readCalculation` refused; `removed` of another length or a throw) turn on the same rows as the reads just before them. With nothing removed there is no notice.
3. **An older answer counting again:** legs, duties, occurrences, events, connections, calculations, determinations and outcomes all hand it on; what stays is not-must 4 and 7.
4. **Cost:** M1; otherwise small (not-must 4 and 5).

---

# After reading p19/b5-s4/pr.md and left.md: its tradeoffs

- *Both ends of a connection are read:* sound, since the grade is the weaker end's. The cost is said, not its size (not-must 4: 80 statements beside 62). left.md says that claude/sm-b5-s3 hands `PortionEarns.removed` on; then "for nobody" in not-must 4 falls away and nothing is to be mended. I did not read that branch.
- *A duty's or an event's answer tells nothing in case-evidence:* sound. case-checks asks both, and its duty mark stays main's.
- *The To-do keeps its words; a closed cause tells none:* sound; the note stands with the cause that the To-do opens.
- *One notice, for what is left out too, and for anything that went of a norm or a duty:* sound as a choice. The words should then fit (not-must 3), and "it may stand for good" belongs in the tradeoff (not-must 2).
- *"Nothing of a note is in a case's text, its pins, or `derivedMark`; a mark made before is the same":* true as I read it. It doesn't name `CheckedOver`, which does hold the notice (not-must 1); one sentence there.
- *Missing:* the cost of `#ofGone` isn't told as a tradeoff at all (M1).
