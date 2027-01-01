# Notes on the folds of item 1395
Read only: no test, check, build, map or AI model was run, and nothing was folded. Code: S/w1395 at b695e54cf3; lines under packages/. Made by S/mk1395.py, which reads the drafts of 1394 and the canon and stops where a place to change isn't found exactly once. Run it again if a draft of 1394 changes.

**Starts from a draft of 1394, so 1394 is folded first:** `s9p9w3` alone (fold-figures). The other 19 start from the canon as it stands now, 1392 folded.

## Keys that 1396 edits too: `s9p9w3` alone
- Mine: sentences in paragraph 1 (the daily look; the first date of an action; who took part), the end of paragraph 2 (a figure read from another; the "not built yet"), the end of the paragraph "An amount or a limit ..." (two sentences), and a new last paragraph on objectives.
- 1396's: the last sentence of the paragraph "A result that counts ..." alone, which mine leaves word for word.
- So neither touches the other's sentence, but **1396's draft holds the whole text without mine: folded as it is, it would take all of it out again.** Let S/mk1396.py read f1395's drafts after f1394's (its loop asserts that a key comes once, so let the later one win), and run it again. Its place to change is found once in my text.
- `qd3qzv`, `c4q48b`, `ar00xf` and `s0wwq3` of 1396 aren't edited here. `pex8b5` and `w1n2k5` get a link to `qd3qzv`.

## Rows that stand on the two units still being read
Neither unit is in b695e54cf3. I read them on their branches as they stood at 12:54 UTC; if a reader changes them, look at these again.

**Figures with calculations** (origin/claude/sm-b28-figures, c49c3f1376):
- the whole of `fold-worked.json`: `dk2vmd`, `x6e7zq`, `j5jjrt`;
- in `s9p9w3`: "Of a figure that was read from another one ..." with the sentence after it, and the two sentences "All this goes too ..." and "Two amounts that Civicsmith set against each other ..."; in the last paragraph the words "its own or that of the figure it was read from". In b695e54cf3 `beneath` doesn't exist. The rest of that paragraph, and `8kxkt0`, are in the code.

**Organisations with people and plans** (origin/claude/sm-b28-keepers, b3079f9e15):
- in `8vc2p7`: the end of the last sentence, "and with an office's line, what is said of an office's act, the date of a plan's option and a hypothesis";
- in `2pb6vf`: "the id that its maker knew" (substrate/datasets/src/stated.ts `by`, with `eventKnownAs`). In b695e54cf3 it goes by the id that stands.

If a unit doesn't land, take out its words; nothing else leans on them.

## Per row
1. **The daily look, `s9p9w3`.** action-dates/src/consumer.ts:95-132, held.ts:94. Worded wider than proposed and narrower: the options of a plan are looked at daily too, but only while the plan isn't closed (plans/src/consumer.ts:178-215). "Each date whatever became of it" holds for an action's dates alone.
2. **First date of an action.** action-dates/src/write.ts:145-157, plans/src/option-dates.ts:218. Borne out.
3. **A look's place, `5fyehr`.** steps/src/finds.ts:77-92. Refused as `subject_refused`, as a document that can't be seen is. Both limits said: no figure, and a document not read yet.
4. **The tie, `w1n2k5`, `j63jg6`.** money/src/tying.ts, facts.ts:287-395. The text proposed says "the event tied last gives the day". In the code it comes first, and the first that has a day gives it (`concernsTold`). Worded so. An event that the figure was recorded with can be taken back too. That nothing checks that the event is a payment isn't said; the entry says that it is the member's word.
5. **The page, `ctghwy`.** ui/subjects/src/money-tying.ts, money-forms.ts:295, money-figures.ts:112, :220. Added: a figure parted from an event says who did that. An event put off or canceled gives no day, and none stands in (money-figures.ts:117); in no entry, since `w1n2k5` was proposed without it. Say if it should be.
6. **The chain of authority.** money-sums/src/authority.ts:107. `1h5dck`, `fhgtbq` and `bh5774` need no change of words: they get a link from `h4cjzp`, whose sentence gains it. `bb0wwv` implements the group `kenpqz` still, in which two of the three stand; left.
7. **The duty's page, `jxgqrg`, `43wr4h`.** obligations/src/occurrence-reads.ts:90-134, ui/subjects/src/timeline-withdrawn.ts:213-240, due-date.ts:593-611, :657. "With the day" is the day of the withdrawal, not the duty's own; the description can be read either way. Worded so.
8. **A rule's page, `pex8b5` alone.** time/src/put-right.ts:155, ui/subjects/src/standard.ts:147-176, :1529. Not put into `jxgqrg` as proposed: that is a rule on lateness, and one place is enough. Narrower than proposed: only whoever sees nothing else of the one withdrawn (`eachBefore`, `then !== null`). That the page tells of a withdrawn event which the rule goes by stood in no entry either; now it does.
9. **A calculation that goes by a withdrawn event.** obligations/src/occurrences.ts:925-932. Skipped: `jxgqrg` has it already ("and what it was measured by").
10. **Explore, `nee22w`.** obligations/src/named.ts:237, neighbours.ts:138. The "not built yet" goes, and nothing more.
11. **Joined events, `8vc2p7`.** time/src/ids-seen.ts:173-196; calendar/src/placed.ts:50; norms/src/state.ts:184; norm-binding/src/state.ts:142; analysis/src/evidence.ts:71-90; projects/src/readers.ts:263-270; money/src/facts.ts:336. The proposed text says it of "what was kept by the id of one", of whatever kind. **Too much, so the kinds are listed.** No use of the rule was found in determinations, letters, packets, answers on a norm or success records, which keep events by id as well. The table's "never says that something is withheld" isn't so of a plan: it says that something of it is withheld, as of any hidden event (plans option-dates.ts `basisShown`). So that isn't in the entry.
12. **`p80hn5`.** No change of words, a link to `8vc2p7`.
13. **Placings, `vh3ss6`.** The entry had it that no placing is refused for a hidden one. Added: one event may stand in a stage twice. Not said: for the whole team a stage is late by placings open to everybody (ruling 32).
14. **A frozen table, `2pb6vf`.** datasets/src/stated.ts:52-60. Not said: the papers by which its maker saw a withdrawn event (ruling 24), which had no row.
15. **The larger event, `kf1hnz`.** time/src/events.ts:1003-1017. Borne out.
16. **The Timeline, `e9kx2j`.** timeline-links.ts:83-97, timeline-named.ts, timeline-near.ts. Added: the first twenty, silence on an event put off or canceled, and that none is called the same. The screen that joins events is neither promised nor mentioned.
17. **Objectives, `8kxkt0`, `s9p9w3`.** projects/src/amounts.ts:78-144, ui/projects/src/objective-measure.ts:626-660. Borne out. Only an amount that is asked for is judged so, not an objective as a whole.
18. **A choice between sources, `dk2vmd`.** analysis/src/states.ts, calculation-figures.ts `differing`, both on the branch. Of a money figure alone; said.
19. **Lists, `x6e7zq`, `j5jjrt`.** calculations.ts, calculation.ts, calculation-forms.ts:563, on the branch. Where it couldn't be read whether the member takes part, the trail's project is named all the same and the op judges it.
20. **The project, `e7r034`.** project-life.ts:174-225, :388-410, project-beside-rules.ts, project-worked.ts, project-seen.ts (`superseded: false`). Borne out.

No entry changed here is a ruling of Bob's by its last change. `8vc2p7` is the one most built upon; its two sentences stay as they are.

## What looks wrong in the code, or against an entry
1. **The joining screen stands in b695e54cf3** (ui/subjects/src/timeline-joined.ts, used at timeline-own.ts:193 and :275, with `mergeEvents` and `partEvents`; commit b9748019b7). The description says that no screen joins or parts events, and `hwv8dh` says "(No screen offers this yet.)". If it lands so, both are untrue. I left `hwv8dh` for 1396, as you said.
2. **If that screen is taken out, a sentence that stays promises it:** `screen.timeline.near-says` (edge/words/src/words/timeline-screens.ts:22, shown at timeline-near.ts:74) tells the member to "say on its page that the two are the same event".
3. **Determinations and what stands on them** keep an act's event by id and don't ask who knew it. Once 1396 gives a screen for joining, whoever sees the joined event only by a later paper may be told of a determination made by the other id. I read that no such question is asked there, not what comes of it in each case. No notice that the description names covers it.
4. That a split is refused where two events are joined (ruling 37) stands in no entry and had no row; nothing drafted. It would fit in `hwv8dh`.
