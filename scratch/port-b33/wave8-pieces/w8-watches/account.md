# w8-watches: slice/watches, whole (parts 1 and 2)

Branch claude/w8-watches, pushed; it rests on claude/w8-following (ba163936b). `src/later.ts` is gone, every item is bound. `pnpm check packages/slice/watches` passed whole, types and Biome are clean. The page: docs/engineering/slices/port/owed/w8-watches.md.

**Done.** Part 1: tables, a document's meetings with their consumer, links and their question, an answer a stop left half done, slots, start. Part 2: marks (src/marks.ts), flags, the act on their notes and its feed (src/flags.ts), what the owners of marked things answer (src/marked.ts), both kinds of item (src/told.ts), `dutyTold` (src/answers.ts), `marksReader`, `watchesRebuild` (src/readings.ts), and the tables of a flag and its note in src/state.ts. Cases: links 13, meetings 5, marks 8, told 6, shapes 1. New here: a policy's watch is never asked about.
Mended in part 1's test world: the stand-in judge of passages answered a shape `found/passages` doesn't have; and a page can now be gone (404).

**Contract changes:** none. **Must act:** none.

**Notices taken** (close once the pull request has a number): n1yetrjn6 n2cqqkmyz n6ye68s5c n9n5ws9v6 napd3hvmw nj5sqk8gd nmpe6kn04 ntmzfetv0 nxvk2hj9z nqenbwt6n; and what `nakhwgshs` and the second half of `n78qx3m7p` ask of this package.
**Raised by me,** both run in workerd, and both make one promise here (`MARKED_CHANGED`, "once for each day on which it changed") fail in a rare case that this package can't mend: `nsqcq09ne` (`intake/capture` `SourceStatus`: `at` moves as the same status is told again, so a removal that two confirm on two days is told on both) and `ndh0dt9nk` (`substrate/entities` `Resolution`: a stronger resolution replaces the first instant, so a document naming a marked entity is told again). `canon notices --below slice/watches` lists them, with ndjebgje8 (capture), nek537473 (operations), and nm7bt8c7x and n3kk52dev (following, whose page takes them).

**Points of the contract left open** (page, "Owed by others"): who else sees a watched address or a duty can be told only by projects (`xjs68v`); an address's turn follows a change of meetings up to a day late (`n3n7eb`).

**Technical decisions, each with its tradeoff**
1. One link for a plan and a watch, whatever matters it serves; one that serves only matters hidden from the caller isn't told of, and theirs is a second. To change the matters a link is taken back and made again.
2. `asked`, read by somebody it isn't put to, is judged by the reader's own sight, so it tells of no hidden project; it may differ from what the one asked sees.
3. A stop left half done counts as given if the watch ended or that member's stopping stands in its history; a day set later doesn't make it a stop.
4. A plan closed and with its promises met says what came first.
5. A look before a meeting is due when the notice must be out; counted on the jurisdiction's calendar, so a body's own closures count only where the rule names them.
6. An event of a day stands in for the meeting expected that day; a rescheduled meeting's old day may still be told as expected.
7. Looked ahead 24 months, the next 8 looks kept. 8. A claim lasts two minutes; a duty "ends" by withdrawal alone. 9. Marks on an expunged document leave no tombstone.
10. An entity is marked by whoever finds it in the registry; its flags are told, raised and cleared only by who may see a document that names it, where any does (`jkjtqp`). So a flag can go out of a member's sight once only hidden documents name the entity, and they are answered `item_unknown`.
11. The hold is asked of the item where it is a bundle found from the corpus, else of the whole store (an entity, a row, a thing kept in a project's scope): then any hold in the team stops the confidential ground, and `over` is `null`. Stricter than need be for a thing of a project.
12. The feed's positions are instants (or one more than the last), so they are no count and go on past a copy put back.
13. An item of a marked thing is worked out from what its owners tell now: a newer copy that the source has since gone back from is told no more. Kept rows would tell it still, and would keep what a member watches in one more place.
14. A source that is `modified` with a newer copy seen is told by the copy alone; without one as `source_changed`. A removal written on several versions is one until another version comes.
15. An entity's change is a document resolved to it and neither stale nor reported wrong; a name nobody resolved isn't told.
16. Items: ids `watches-1`, `watches-2`. The ids the old package gave are in code nobody may open; nothing is installed, so nothing is kept under them. `marked_changed` can't be set aside. A follow and a standing question have no title here, so their item says `null`; an address and a duty have theirs.
17. The to-do is known by the first linked of the links one answer settles, and leads to that one's answer. It names the project only where it is in the reader's sight.

**Not shown by a case:** the consumer wants no wake while nothing is named.
**One lookup outside:** the names and codes of the two kinds were read in packages/edge/words/src/words/items.ts, since they must agree; no file there changed. Nothing of the old slice/following was opened.

**For the landing** (claude/w8-following-family): what `app/plane` and `edge/words` need, with every code and a proposed sentence, is on the page under "Owed by others". `slice/plans` should offer the kind `plan` to `registerMarkable`, or a to-do names its plan with no title.

**Possible questions for Bob:** none.
