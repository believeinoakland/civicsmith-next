# Notes on the folds of item 1395
Read only: no test, check, build, map or AI model was run, and nothing was folded. Code: S/w1395 at bfe1d6dd69, with both units in and the joining screen out; lines under packages/. What hadn't changed since b695e54cf3 wasn't read again. Made by S/mk1395.py, which reads the canon's present text and stops where a place to change isn't found exactly once.

**All 21 keys start from the canon as it stands now, 1394 folded,** `s9p9w3` too.

## Keys that 1396 edits too: `s9p9w3` alone
- Mine in `s9p9w3`: sentences in paragraph 1 (the daily look; the first date of an action; who took part), the end of paragraph 2 (a figure read from another; the "not built yet"), the end of the paragraph "An amount or a limit ..." (four sentences), and a new last paragraph on objectives.
- 1396's: the last sentence of the paragraph "A result that counts ..." alone, which mine leaves word for word.
- So neither touches the other's sentence. 1396's draft holds the whole text, with mine as it stood at 13:02 UTC: **run S/mk1396.py again after these files**, since mine has changed since.
- `qd3qzv`, `c4q48b`, `ar00xf` and `s0wwq3` of 1396 aren't edited here. `pex8b5` and `w1n2k5` get a link to `qd3qzv`.
- Port's mend of determinations and five other packages comes with 1396: the list of kinds in `8vc2p7`, and "(No screen offers this yet.)" in `hwv8dh`, are to be changed there, and the "not built yet" of `2pb6vf` once `nj1rr41cy`'s second report is mended. 1396 has no draft of these three yet.

## What stood on the two units
Both are in, and every sentence holds at bfe1d6dd69. One changed: a plan's date goes by when its basis was last given (plans/src/option-dates.ts:64), now said in `8vc2p7`. The rest: analysis/src/states.ts:46, calculations.ts:458, ui/subjects calculation.ts, calculation-figures.ts and calculation-forms.ts, money/src/facts.ts:143, obligations/src/condition-read.ts:98, projects/src/amounts.ts:79, organisations/src/validity.ts, people/src/sight.ts, office-acts/src/reading.ts:121 and told.ts:20, understanding/src/named.ts:133.

## Per row
1. **The daily look, `s9p9w3`.** action-dates/src/consumer.ts:95-132, held.ts:94. Worded wider than proposed and narrower: the options of a plan are looked at daily too, but only while the plan isn't closed (plans/src/consumer.ts:178-215). "Each date whatever became of it" holds for an action's dates alone.
2. **First date of an action.** action-dates/src/write.ts:145-157, plans/src/option-dates.ts:218. Borne out.
3. **A look's place, `5fyehr`.** steps/src/finds.ts:77-92. Refused as `subject_refused`, as a document that can't be seen is. Both limits said: no figure, and a document not read yet.
4. **The tie, `w1n2k5`, `j63jg6`.** money/src/tying.ts, facts.ts:287-395. The text proposed says "the event tied last gives the day". In the code it comes first, and the first that has a day gives it (`concernsTold`). Worded so. An event that the figure was recorded with can be taken back too. That nothing checks that the event is a payment isn't said; the entry says that it is the member's word. Ruling 14 is in, with a link to `0sqc31`, which needs no change of words. The last sentence has ruling 69: no parting until the event is brought back, but another event can be tied.
5. **The page, `ctghwy`.** ui/subjects/src/money-tying.ts, money-forms.ts:295, money-figures.ts:112, :220. Added: a figure parted from an event says who did that. Withdrawn, put off or canceled is now given as the reason for no day (money-figures.ts:116-127), and that the figure can be parted only once the event is brought back (money-tying.ts:103). That last is said only where the withdrawn event would date the figure; the entry says it of "the event that would give its day".
6. **The chain of authority.** money-sums/src/authority.ts:107. `1h5dck`, `fhgtbq` and `bh5774` need no change of words: they get a link from `h4cjzp`, whose sentence gains it. `bb0wwv` implements the group `kenpqz` still, in which two of the three stand; left.
7. **The duty's page, `jxgqrg`, `43wr4h`.** obligations/src/occurrence-reads.ts:90-134, ui/subjects/src/timeline-withdrawn.ts:213-240, due-date.ts:593-611, :657. "With the day" is the day of the withdrawal, not the duty's own; the description can be read either way. Worded so.
8. **A rule's page, `pex8b5` alone.** time/src/put-right.ts:155, ui/subjects/src/standard.ts:147-176, :1529. Not put into `jxgqrg` as proposed: that is a rule on lateness, and one place is enough. Narrower than proposed: only whoever sees nothing else of the one withdrawn (`eachBefore`, `then !== null`). That the page tells of a withdrawn event which the rule goes by stood in no entry either; now it does.
9. **A calculation that goes by a withdrawn event.** obligations/src/occurrences.ts:925-932. Skipped: `jxgqrg` has it already ("and what it was measured by").
10. **Explore, `nee22w`.** obligations/src/named.ts:237, neighbours.ts:138. The "not built yet" goes, and nothing more.
11. **Joined events, `8vc2p7`.** time/src/ids-seen.ts:173-196; calendar/src/placed.ts:50; norms/src/state.ts:184; norm-binding/src/state.ts:142; analysis/src/evidence.ts:71-90; projects/src/readers.ts:263-270; money/src/facts.ts:336. The proposed text says it of "what was kept by the id of one", of whatever kind. **Too much, so the kinds are listed.** Determinations and five other packages are mended in 1396. The table's "never says that something is withheld" isn't so of a plan: it says that something of it is withheld, as of any hidden event (plans option-dates.ts `basisShown`). So that isn't in the entry.
    **A purged paper (ruling 70),** time/src/events.ts:1338-1379, ids-seen.ts:89: one sentence, worded by the limits as last kept and not as of the purge. Not said: of a paper attested before this landing and not touched since, only who sees every project is told, though it was open; and the kept limits travel in a team's copy. `arfayn` is on looks alone and isn't changed.
12. **`p80hn5`.** No change of words, a link to `8vc2p7`.
13. **Placings, `vh3ss6`.** The entry had it that no placing is refused for a hidden one. Added: one event may stand in a stage twice. Ruling 32 is in, with the purge (calendar/src/placed.ts:77-85).
14. **A frozen table, `2pb6vf`.** datasets/src/stated.ts:156, class-of.ts:250, obligations/src/powers.ts:229, lines.ts:170, datasets/src/uses.ts:136, :205. Ruling 71 is in with its limit as "(Not built yet)" (`nj1rr41cy`, second report). Ruling 72: the text proposed says "linked to none of the powers asked for"; where every power was asked for, it is none that the member saw, so both are said. Not said: a table kept before keeps its number. Rulings 24, 73 and 74 had no row and aren't in the entry.
15. **The larger event, `kf1hnz`.** time/src/events.ts:1003-1017. Borne out.
16. **The Timeline, `e9kx2j`.** timeline-links.ts:83-97, timeline-named.ts, timeline-near.ts. Added: the first twenty, silence on an event put off or canceled, and that none is called the same. The screen that joins events is neither promised nor mentioned.
17. **Objectives, `8kxkt0`, `s9p9w3`.** projects/src/amounts.ts:78-144, ui/projects/src/objective-measure.ts:626-660. Borne out. Only an amount that is asked for is judged so, not an objective as a whole.
    **Settles nothing of an office (`s9p9w3`):** an amount against a duty's term is in (obligations/src/money.ts:40, :80); `9dbf4x` gets a link alone. That the year of one of two paired amounts wasn't found isn't said beside them: "(Not built yet)", as `nvxzztmsy` asks for it.
18. **A choice between sources, `dk2vmd`.** analysis/src/states.ts, calculation-figures.ts `differing`. Of a money figure alone; said.
19. **Lists, `x6e7zq`, `j5jjrt`.** calculations.ts, calculation.ts, calculation-forms.ts:563. Where it couldn't be read whether the member takes part, the trail's project is named all the same and the op judges it.
20. **The project, `e7r034`.** project-life.ts:174-225, :388-410, project-beside-rules.ts, project-worked.ts, project-seen.ts (`superseded: false`). Borne out.

No entry changed here is a ruling of Bob's by its last change. `8vc2p7` is the one most built upon; its two sentences stay as they are.

21. **A split is refused, `hwv8dh`** (ruling 37). time/src/event-acts.ts:816-829, :862. Only for a member who is told of the joining. "Part the two" stands beside "(No screen offers this yet.)".

## What looks wrong in the code, or against an entry
Nothing new. What I had named before is settled: the joining screen is out, `screen.timeline.near-says` no longer promises it, and determinations are mended with 1396.
