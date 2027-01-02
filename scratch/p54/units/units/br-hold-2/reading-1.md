# First reading of landing 2, with landing 1's last mends (1 January 2027)
By somebody new to it. Read: 80d7ab590a and the five commits of landing 2, whole; the store's locks.ts, holds.ts and expunge.ts; every asking in packages/*/*/src by what it asks over and who may act. NO TEST WAS RUN: types, biome, Node's parser, key lists.

## The design's table of cases, walked by hand
Judge = slice/litigation-holds/src/judge.ts; store = kernel/store/src/locks.ts.

| Cell | Op walked | The way through the code | Comes out as |
|---|---|---|---|
| no hold, whoever sees it | expunge_document | judge:107 `no_hold`; store:117 isHeld false, nothing copied or written | for good |
| owner alone, not told | delete_note, expunge_words (a lead), expunge_detail, expunge_from_assistant, clear_standing, expunge_asked_words | `own` at understanding/notes.ts:83, looks/expunge.ts:84, sources/removing.ts:81, assistant/expunging.ts:329, standing/acts.ts:326, feed/asked.ts:294; judge:116, 86 `free`; store:118, the word is kept for what follows | for good |
| owner alone by the place, not told | expunge_document in a matter of one's own | judge:69 ownByPlace, 43 isMadeIn; app/plane/holds.ts:48 aloneIn; judge:86 | for good |
| owner alone, told (the placer too, now) | delete_note | judge:101 `unknown`; holds.ts:146 null; `hold_unknown`; ui/shell/acts.ts:745 asks; say_it_bears; sent again: judge 95-98 | any yes locked, all no for good |
| the same on a schedule | standing-upkeep; anything else by the place | standing/upkeep.ts:67 goes; judge:100 locks | for good; locked |
| some others or the team, no project | expunge_item, expunge_guide_words, an inbox discard on its day | asked over the whole store: no place, judge:116 `locked`; holds.ts:146 answers "none"; store:120, 207, 227 copy | out of sight, locked |
| some others or the team, another project | expunge_from_determinations of a project not held | reach.ts placeIn; no tie; judge:116 | locked |
| only those of the held project | expunge_document limited to it; expunge_from_action | judge:110, 31 isOpenTo (limited to that project alone); withholding/removing.ts:42 | refused, `hold_in_place` |
| those and others | expunge_document that the team sees and a held action names | tie, but judge:38-39 not open | locked; the placer is told: removed.ts:30, items.ts:171 |
| unlawful, court, demand | expunge_document | grounds destroy: store:248, 312; `tell` only with a hold | for good; the placer and administrators told (removed.ts:50) |
| a published document deleted for cause | the consumer deleted-documents | publication/deletion.ts:180; app/plane/holds.ts:86 | for good; told again |
| what follows a document | passages, inbox, sources, import-keeping, understanding, assistant | holds.ts:145 never refused; store:118-120, 125 | as the first went |
| what is locked, then unlawful | destroy_locked_copy | destroying.ts; store:334 | gone, one answer |
| the last hold ended | left-words | a day later: left-words.ts next; store:389 | gone |

## Found and mended
1. **Evidence lost:** a run of the assistant over a question, of a kind that others see (`pursue`, `check`, `step`...), was asked of as its member's alone: gone for good though teammates had read it; the same as its words went on their day (slice/assistant; landing 1). Now locked.
2. **Evidence lost:** something handed in, seen by all in the inbox, then taken into a matter of one's own, counted as "made there". `aloneIn` is now asked of the things too.
3. **Evidence lost:** a detail about a source, opened by a consent, counted as its writer's alone.
4. **Evidence lost:** sources let a sender go though the holds couldn't be read, with no copy.
5. **Learning of a hold:** a question opened to the team from a hidden project was `covered`, so whoever removed notes on it was told of a hold they can't see. Nothing of the whole team's is open to a project's hold now.
6. **Learning of a hold:** a member not in a project who removed their own request to join it met `hold_in_place`; the same of a run over a project they left. Both ask the whole store now (kernel/authority, slice/assistant). It was so before this unit too.
7. **Kept behind the owner's back:** for ten minutes after one answer, the next thing of their own, known by its place, was locked unasked. Now one minute, as the act is sent again at once.
8. Whoever places a hold counts as told (the coordinator's decision): asked_to_keep gives them its sentence too; no To-do. A hold of theirs with no sentence locks their own things, and its To-do says so; it comes too when the sentence was removed.
9. destroy_locked_copy took any text as an id and kept it for good where nothing can remove it: now one piece, 200 characters at most.
10. Releasing a hold said nothing of the locked copies going; it does now.
11. "Keep this Civicsmith until the hold ends" stood only behind a button and only once the sentence was read; now beside every hold that stands.
12. The shell's four words stood among those of outside pages; moved. That spares ten suites too.

## The fourth landing (item 1363), looked at only
- **By hold and time: yes.** `store__locked` has the instant (milliseconds), the project and who; the holds keep when each was placed and released. Which holds stood follows from the two.
- **What a row was of: yes, well enough.** Each row has its table and every column with its name as it then was, keys marked. `store__locked_ids` names the thing where it was asked by one; of what was asked over the whole store it is empty, and the row's own key must say it.
- **Not kept:** the op and the ground (confidential, or only cleared on its day). If the handing out should say that, the fourth landing adds a column; what was locked before will lack it.
