# slice/escalation, blind check: findings

Code at 42bb2e9bb. Probes: check/probe/p.cases.ts (run in workerd over the package's own world).

V1 (defect) packages/slice/escalation/src/outward.ts:218-243 (`wavered`), 302-323 (`movedSince`).
An escalation opened after the position, on a determination whose findings are published (so its opening is public), and whose line then comes to rest on a finding not yet published (`supersede` or `reevaluate` onto a held finding) before the next question, reads as not moved. `read` gave [], then the opening, then []. `wasOpen` is false since the escalation did not exist at the position, and nothing adds that it was public when it was opened. Probe 1: told 1, then 0, `movedAfter` answered moved: false (the position before the opening was rebuilt by hand from the real ones: `acts`, `told`, `open` as before the opening).
Breaks: contract `escalationActs` ("`movedAfter` tells whether that changed: by a public act; ..."); `OutwardActSource` of slice/action-dates ("whether anything `read` would give has changed, though it was changed back"); canon 4v8k5m (an outward act of the team's voids a held check, and it stays void though undone).

V2 (defect) packages/slice/escalation/src/outward.ts:226-236, 313-315.
`movedAfter` says moved where nothing `read` gives changed, which voids held checks for good:
(a) two "settled" since the position always count as moved (`looks > 1`), though both looks kept the same findings; the package's own case shows it (test/workers/told.cases.ts, "What it rested on between two looks ... counts as a move": told [] before and after, moved true);
(b) `looks` is min(settled changes, all looks ever made), so changes by which a determination came back by itself are counted as looks once it was ever looked at twice; the feed's `at` and `lookedAgain[].at` would tell them apart;
(c) one look beside the determination's being made or replaced counts as moved too;
(d) a determination on two held findings of which one was published stays not public, yet `cameOut` adds both states and it reads as moved.
Breaks: contract `escalationActs` ("Nothing else changes what `read` gives, and nothing else moves it, since what moves voids a held check for good").

V3 (defect) packages/slice/escalation/src/facts.ts:11-17, used by src/listing.ts:151-170.
`factsSeen` asks `tellsOfSource` of the action and of an entry, not of a date (`clock`). For a member whom a published case alone lets in, a date that would tell of a source is left out of the page (attached.ts:77) and given by its id in `escalationHistory` (`metBy`), with `withheld: false`. Probe 2: page does not hold the date's id, history does.
Breaks: the head's rule "who sees an escalation" (`tellsOfSource` asked "of each thing named"); `escalationHistory` ("`metBy` leaves out its entries and dates"); canon bhb6we, 98qhc1.

V4 (gap) packages/slice/escalation/src/expunging.ts:97-104.
The litigation hold is asked of every group named, those whose words are gone already among them, and refuses the whole act by it. So an act repeated after an interruption is refused `hold_in_place` for an escalation or decline of which nothing is left, and what is left of another, under no hold, stays. Probe 3: a decline's words expunged, then a hold on its determination; the act repeated on the confidential ground is refused `hold_in_place`.
Breaks: contract `expungeFromEscalation` ("What is gone already is passed over, so the act is repeated after an interruption").

V5 (gap) packages/edge/words/src/words/refusals.ts:1537-1540 (no entry for `change_pursuit` in remedies.ts).
Stopping an escalation that was stopped or ended has no sentence of its own: it reads the general `escalation_over`, whose remedy tells the member to reopen it first, which is wrong for somebody who asked to stop it.
Breaks: canon 414594 ("refused with its own sentence: 'This escalation has already ended or been stopped, so it can't be stopped.'").
