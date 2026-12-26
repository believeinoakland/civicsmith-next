w9-contradiction-screen: finished, committed (0e2f4b2c5 e661d366c ), not pushed. Branch claude/w9-contradiction-screen, from claude/w9-contradiction-acts (809), which lands first.
Checked: `pnpm check packages/ui/document packages/edge/words` passes; biome clean; both key lists are the canon's; `canon merged --dry-run` raises no contract notice.

DONE (packages/ui/document/src: contradiction.ts, settling.ts, unseen.ts; packages/edge/words: screens.ts, remedies.ts)
(a) While firstActOpens, a box above the acts with the mark "Can't be undone" and screen.contradictions.first-act; the same with taking-opens before "Take what is recommended" where takingOpens. The first only for whoever is offered an act there.
(b) readInPart and not_read beside a side already stood there by the sentences of w6-after and w7-content; checked against the contract and covered by a test. No code changed for it.
(c) concludeCandidate is given acknowledged and limited. The tick for what is limited shows only where the question isn't limited itself and the version rests on something limited, withheld, or that can't be told. The persons show only where the question is still surfaced (asked by nobody), the only case in which concluding warns of them. Refusals name persons by name and documents by a way to them; target_limited has its own remedy for this act.
(d) Looked at in Chromium at desktop and phone width beside the drawing (pictures and script in /tmp/claude-0/s/053059964164/scratchpad/p18/wave9-pieces/w9-contradiction-screen/look). What the drawing lacks is told in docs/engineering/slices/port/ui-drawings.md. Only the light look was drawn.
(e) Nothing of superseded was left: w9-contradiction-acts had taken it out.
(f) standing was among the respects already. New: under a side's date, how settled its source calls it, in the source's words, with the way to the document that says so where it is another than the side's own; undetermined with the reason that fits a standing, there and among the facts.
(g) Words of a project's asking or answer that were removed say by whom, when and why, to its own members.
Tests: three new, one for each of (a), (b), (c). The third also opens the screen's asks: the first draft passed every test and crashed in the browser, since ui/shell's `each` throws on an ask made by `each`.
The removed words and the standing's words have no test of their own (the task allowed no more); in the browser the standing and an asking's removed words were seen; an answer's removed words were type-checked alone.

CONTRACT CHANGES: none. Must act: none (page docs/engineering/slices/port/owed/w9-contradiction-screen.md).

NOTICES of ui/document, met, to be closed once the pull request has a number: nd2ht9d8p, nnak31929, nwyqa6qhe
(`canon notices-done nd2ht9d8p,nnak31929,nwyqa6qhe --by <number>`). 809's merge raises more on ui/document (ConflictAsking, ConflictResponse, WordsExpunged; SideShown, CandidateShown, RecommendationShown; concludeCandidate): met here too, ids not known yet; close them likewise.
Raised: a flaw on ui/shell (q0nmq6), item `each`: its contract doesn't say that it throws on an ask made by `each`.

DECISIONS
- The weight jzwjqt asks stands as a mark in the box above the acts, and not on each button. Tradeoff: the buttons go on showing their own weight and open no full dialog, since ui/shell reads a button's weight from its op alone, and this holds of one candidate only. I read jzwjqt as speaking of an act that can't be undone, where here the act can be and what it opens can't. To have it on the buttons, ui/shell would need an option for it: a technical question for the coordinator, not for Bob.
- No op tells whether an obligation, a rule, a calculation, a connection or an imported finding is limited, and 25 documents and questions of a version are asked for at most. Where one can't be told, the tick is offered, worded "may be limited". Tradeoff: it is sometimes asked where the act wouldn't refuse; where it would, the tick is there once those readings have come (until then it is absent, and an early press is refused with the remedy).
- The first-act sentence, kept as edge/words had it, says "the first thing you do here"; asking the assistant for suggestions opens nothing, so there it warns of more than happens.

QUESTIONS FOR BOB: none.
