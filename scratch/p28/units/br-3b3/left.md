# br-3b3 after the first writer (27 December 2026)

## Stands (branch claude/br-3b3, pushed; claude/br-3b, claude/br-3c and origin/main of ~11:10 merged)
- slice/norm-answers: form.ts, `asLaid`, `NormRead.list`, no outcome from `readBeforeLaying`. Its two tests that read that outcome are changed; its suite was NOT run since.
- slice/determinations: contract as the paper has it (contract.py in this folder put it together), code in answers.ts, called.ts, stating.ts, falls.ts, went.ts and the files the paper names. Typechecks. test/evidence.test.ts passes: read alike in two determinations, told once each, statement and its mark, says, addresses gone.
- app/plane, edge/words (typecheck with its tests clean), tools/world-determinations: `judged` lays papers (evidence.ts).
- All users typecheck: breach-effects, success-records, escalation, filings, action, world-actions, app/plane.

## Left
1. slice/determinations' own tests: comparing, judging, removing, standing, told don't typecheck and were NOT run. World and support are changed (support's `determined` states no outcome). Outcome assertions, `disagrees`, `rows_missing`, `questions_missing`, `norm_moved` go; rows of a comparison need `reading`, and each norm `found: []`. Every fall of a norm in standing.cases becomes: reads otherwise, or `changed`.
2. New tests named in the paper §8 (3b-3), and: To-do outcome_moved (not for one's own act; gone when it reads as before; none where withheld); held_unread, list_corrected; stateCause (stated, taken back, hidden while no breach, out of the search's text); a withheld paper gives no stirred, no listing by `reads`; listing by reads/not_stated; comparison `found` and what of it is left to lay; words_accuse in cause, note, reason; expunging why something was left out (answersWrote) with a hold; an undetermined determination has no statement; the count in `says` of a hidden document.
3. slice/breach-effects, success-records, escalation, filings, world-actions: tests over `judged`. See the results at the foot. By `replies` nothing can be shown not followed in 2024: Port Ellery's calendar of closed days doesn't reach there (`calendar_unsettled`), so those tests want acts of 2026. The cases that had one act kept and broken side by side are 3b-4's (owed/br-3b2.md). A second rule without a list (escalation's `ordinance`) reads null: a third list is wanted there.
4. turbo.json of slice/determinations and package.json of tests: look whether the inputs need tools/world-determinations; no.
5. Contract paper: mark 3b-3 built, and the points below; canon sync of titles (`canon notices slice/determinations`: the sites are read, titles are new); biome and `canon package-keys --check` before the pull request.
6. The migration of `judged` (drops outcome and questions, takes `reading` out of rows) ran only on new stores.
7. pinned `answers` for a determination made before this change is lacking: nothing stirs there until the next look. No copy is installed.

## Decided, and why
- `DeterminationsChanged.did` has `cause` beside the paper's two: `stateCause` has to be told of, and no other word fits.
- The determination's cause is hidden while it reads undetermined too, since no norm then reads `not_followed`; and the document that a search reads holds it only while a norm reads so for the project. Not covered: a search by somebody from whom that norm's answers are withheld finds the cause's words. Look at this one first: it may tell of a breach.
- What moved of the evidence since a look is a pin (count of outcomes had, list version, what was unread), not a comparison of times: times tie.
- The To-do is told of the first change since the last look, or since the addressee's own last change.
- The note of an outcome that moved (`restated`) never leaves with a copy; the page's `outcome_moved` does its work after a restore.
- `fell` shows only what the consumer noted, so a fall just now has no entry until its next firing.
- The rule "asked once" in the head says only what is built: norm-answers finds its working again under `within`. How a determination stands is worked out at each ask, since held findings turn on the clock.
- A gone piece keeps its document's id with an empty address, as the screens need to say that something was removed.
- supersede and reevaluate no longer ask whether a norm still applies; supersede refuses one that wasn't in force that day (`normNamed`).
- br-3c's `unsteadyBodies` stays in `changed` and in the mark; its part in the fall of a norm went with the fall.

## Results over `judged` so far
- `slice/breach-effects`, before the last mends of evidence.ts: whole suite run once, 20 of its cases failed, each in `judged` itself (the papers read otherwise than meant), none in the code of slice/determinations as far as told. The whole log: .turbo/check-*.log that names breach-effects#test.
- After them `cures` was run alone, on a machine at load 9, and stopped at 115 s: its first case fails by the calendar of 2024 (point 3 above, `replies`); the second got past `judged` "compliant" and was still running. NOT known: whether it and the rest pass. `harm` case 3 passed before the mends, case 2 met "Durable Object storage operation exceeded timeout", for which evidence.ts now lets the runtime write between acts (`rested`).
- `unclear`, and one outcome after another for one act (`clear` leaves out what stood), were never seen to work: begin there.
- Each `judged` costs some seconds, for the papers it brings: if a suite grows too slow, share the contract between the acts of a test.
- slice/success-records, escalation, filings, action, world-actions: typecheck only.
