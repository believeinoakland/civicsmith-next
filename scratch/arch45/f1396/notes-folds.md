# Notes on the folds of item 1396
Read only: no test, check, build, map or AI model was run, and nothing was folded. Code: S/w1396 at 59800b3a81; lines under packages/. Made by S/mk1396.py, which reads the drafts of 1394 and the canon and stops where a place to change isn't found exactly once. Run it again if a draft of 1394 changes.

**Starts from item 1394's drafts, so 1394 is folded first:** `qd3qzv` (fold-event), `c4q48b` (fold-case), `ar00xf`, `zvg7vw` (fold-told), `s9p9w3` (fold-figures), `4v8k5m`, `5qbxm3` (fold-hold), `8z96g9` (fold-docket). The other 16 start from the canon as it stands now, 1392 folded.

## Per row
1. **`qd3qzv`.** Borne out: success-records/src/withdrawn.ts:25-33 (`eventIs`), determinations/src/standing.ts (`isActTold`, `standingTold`, `isOfWithdrawn`), items.ts (no To-do), counsel-packets/src/eyes.ts (`#owner`). The "not built yet" on a determination made since goes: it is built. Point 8 isn't put here but in `7tkt9r`, with a link, since it holds for everybody and not for whoever withdrew alone.
2. **`c4q48b`.** withdrawn.ts:64, :85-110. One case isn't in the entry: where the undoing's document isn't the whole project's, the case goes by the older rule and states the breach.
3. **`1vvs96`.** for-cases.ts:585-610. The description says "every owner is told that". Not so: one who couldn't see what was withdrawn, or doesn't see the cure, learns only that something is out of their sight (`isUntold`). Worded so.
4. **`ar00xf`.** over.ts:56, :77; case-checks/src/late.ts; ui/case/src/docket-owed.ts:108. Of a later act that was withdrawn the act is told, not the cure. 1394's words "or an event was withdrawn as a mistake" are taken out, being untrue now. That no notice goes out is said.
5. **`s0wwq3`.** escalation/src/line.ts:37, :40, opening.ts. Worded "goes no further than", since "ends" has another sense in that entry.
6. **`7tkt9r`.** success-records/src/cures-beside.ts:17, action/src/cured.ts:34, filings/src/statement.ts:110, :186. "Every cure" is narrowed to those that may be told outside; that one that may not is left out in silence beside one that may is said. Bob's last paragraph (item 1318) is untouched. **See doubt 1.**
7. **`s4een1`.** case-document/src/determinations.ts:45, ui/published/src/rules.ts:735, ui/case/src/rules-stated.ts:48, ui/action/src/told-apart.ts:68, ui/matter/src/making.ts:95. In public this is so in a case alone: a letter's statement gives the office's name without its number (filings/src/statement.ts, `worded`: `office: office.value.label`). Said.
8. **`t1ys5v`.** determinations/src/findings.ts:147.
9. **`cyhzyr`.** ui/matter/src/matter.ts:145, making.ts:95, standing.ts (`theActShown`), published-form.ts:29. Why no case can say it stands there only once the cure was carried to one; before that the page says that a case says it only in an edition that somebody carried it into.
10. **`s9p9w3`.** case-judging/src/untold.ts:137, stated.ts:915, case-document/src/evidence.ts:536, :799. In its fifth paragraph as 1394 has it, not the third. Narrower than "may state no number": one that could be worked out from what the case shows is only told (`isWorkedOut` is asked before the count is), and so is one in a finding that rests on another edition's (`onlyTold: "all"`). Both said. Not said: only the figures beneath the first 200 findings are looked through.
11. **`kz6rn4`**, not `1a89rd`, which is on whether it may be published. case-document/contract.ts:690, docket-signing/src/meant.ts. The mark is in the case's data; no page shows it as one. Worded so.
12. **`4v8k5m`.** case-preparation/src/shown.ts:48, success-records/src/moved.ts:418-475, ui/case/src/ceremony-prepare.ts (`voidSaid`).
13. **`39yen6`.** docket-signing/src/prepare.ts (`messagesOn`), docket-inbox/src/sent.ts (`withMessages`). No clash with `jp8djv`, which says that nothing holds a response; linked.
14. **`8z96g9`.** docket-signing/src/prepare.ts (`withSize`), public-docket/src/placing.ts:42. 1394's "The size isn't given." goes.
15. **`vkn739`.** docket/src/publishing.ts (`unreadOf`), ui/case/src/docket-sign.ts. Half a sentence; the entry had the rest.
16. **`c02xkd`, `2acn4m`.** docket-signing/src/prepare.ts:576 (`wordsAccuse`). Only the one fact in each. An address counts as one alone only where it begins as an address and has no space.
17. **`8p0q9n`.** docket-signing/src/items.ts:238, owed.ts (`othersOf`). Not every "can't be told" is without a To-do: one stands still where the record couldn't be looked through for what contradicts the edition, where nothing at all could be told, or where nobody accepts another team's finding any more. So it is worded for one thing that this owner can't be told.
18. **`k8jkfx`.** renditions/src/unseen.ts, ui/case/src/unseen-held.ts, case-documents.ts (`holding`), docket-sign.ts (`heldUnseen`). In a case for cleaned and covered copies, on a docket for cleaned ones alone (`copyTold`: `holds`). The description doesn't say that difference; the entry does.
19. **`wzpvt6`.** renditions/src/marks.ts:156. Told from the head of the file, and not where the file can't be read then. The sentence on what stops a signing is left as it was.
20. **`3m9ae9`.** found/redaction/src/text.ts:583 (`noteAcross`): up to four cells beside each other.
21. **`5qbxm3`.** success-records/src/moved.ts:301. Not at the end: beside 1394's sentences on a text that quotes several things. What it adds changes nothing of Bob's ruling (items 1349, 727, 731).
22. **`zvg7vw`, `7vkb7r`.** Which documents a hold covers: litigation-holds/contract.ts, the table, bears the page's sentence out. What the page shows, in the screen's entry.

## Skipped
- `8vc2p7`: lists no cases; `qd3qzv` and `s0wwq3` say it and link to it or to each other.
- `vs0tsj`: says what a cure is, and lists nowhere where one is told; linked from `7tkt9r`.
- `e2accy`, `z5zsfd`: neither speaks of a newer edition; `t1ys5v` and `cyhzyr` do.
- `1a89rd`: see 11.
- The rest of point 21 (an upload taken up again, an account removed, a file held back) had no row, and nothing was drafted.

## Doubts
1. **Who sees a cure that not all the project sees is told of it before they approve only where the statement says of no other cure** (action/src/cured.ts:46, `isCuredApart`: `stand.length === 0`). The description, point 9, and the comment in success-records/contract.ts ("whoever sees it is told before they let the words out") promise it always. `7tkt9r` is worded as built.
2. A letter names the office without its published number, though `s4een1` asks in letters too for exactly which act it is. Two offices of one name read alike in a letter, and the description speaks of "in public" as if the number stood there everywhere.
3. On a docket the list of what a copy holds is given of cleaned copies alone, not of one in which something is covered; in a case it is given of both.

# At dc811caca0
Held by reading `git diff b6804f9ba9..dc811caca0` and the code at dc811caca0; nothing was run. Written by S/mk1396b.py over the earlier drafts (kept in S/f1396-before). **Run neither mk1396.py nor mk1396b.py again.** The canon's texts were read once, into S/canon1396.json: 1394 is folded, 1395 isn't, so 1395's folds go first.

**Starts from 1395's drafts:** `s9p9w3` (1395's text whole, plus 1396's sentences; checked sentence by sentence), `8vc2p7`, `e7r034`. All other keys start from the canon as it stands. `2pb6vf` and `hwv8dh` are 1395's alone: nothing in this landing changes what they say, and "(No screen offers this yet.)" stays.

## Changed in the earlier drafts
1. **`s4een1`** (fold-case, item 1397 too). "In a letter Civicsmith's statement gives the office's name alone" is out. filing-facts/src/statement.ts:103-114, determinations/src/saying.ts:30, case-document/src/determinations.ts:46. The paper beside a number: case-checks/src/left-out.ts:382, case-document/src/content.ts:1242, ui/published/src/rules.ts:756, ui/case/src/review-file.ts:193. Left out of the proposed clause: "a statement that was signed by the office's name alone is read as it was signed". The statement verifies (case-judging/src/rules.ts:109), but the page of such a case is refused, and only development builds made any.
2. **`7tkt9r`** (fold-letter, item 1397 too). The owners' To-do: filings/src/owners-told.ts:64-94, :105-115. Wider than part 2 says in one way: it also comes where a record tells otherwise how the rule stood. A later act whose event not all knew before a joining: success-records/src/cures-beside.ts:30, :47.
3. **`cyhzyr`.** ui/matter/src/rule.ts `undoneOf`; told only to whoever sees nothing else of the one withdrawn (time/src/put-right.ts:155). "End" asks a reason now (ui/matter/src/ending.ts:184).
4. **`s9p9w3`.** A letter's amount read from a figure not found: filing-facts/src/points.ts `isAmountUnfound`. The public page's box (ui/published/src/about.ts) is what the entry said already ("with that said beside it").
5. **`4v8k5m`.** No cause for an act whose event not all knew before a joining: determinations/src/reading.ts:461.
6. **`1vvs96`.** The case waits for an owner who knew the event: success-records/src/stating.ts:242-245.
7. **`ar00xf`.** "(Not built yet: ...)": success-records/src/over.ts tells of an act only that its event was withdrawn (`actsOver`), and of a breach that reads otherwise only through a harm or a cure carried (`cureEnded`, `harmEnded`). Goes with item 1399.
The other drafts hold as they stand. `5qbxm3` needs nothing for nd1p0d39q: its constant sentence is now true of a docket's deletion too.

## New
- **fold-joined.json:** `8vc2p7`, `m8t6ry`, `v2vz12`, `fgqh1e`, `62dj9f`, `e7r034`.
  - `8vc2p7`: determinations/src/eyes.ts:60, standing.ts, stating.ts; action-dates/src/eyes.ts:115; success-records/src/successes.ts; comparisons.ts; filings/src/outgoing.ts `sourceSeen`; counsel-packets/src/eyes.ts; case-checks/src/copied.ts. The "(Not built yet)" on the Timeline is from e96d7344af: substrate/time still gives the id that stands.
  - `m8t6ry`, not `n6hchy`: norm-answers/src/known.ts, unread.ts `tiesUntold`.
  - `v2vz12`: norm-answers/src/for-above.ts:154-159, noted.ts (`isStill`, `isAlone`). One that read so before the joining stays a breach; the description doesn't say that.
  - `fgqh1e`: determinations/src/grounds.ts, changed.ts `knew`. `62dj9f`: escalation/src/outward.ts `isActOf` (the description names it `isEventOf`). `e7r034`: ui/projects/src/project-beside-rules.ts.
- **fold-asked.json:** `x4f8n3`, `33kt9c`. case-judging/src/asking.ts, sentences.ts:357-410; filing-facts/src/evidence.ts:56-65.
- **No fold-office.json.** Both entries of item 1397 (`s4een1`, `7tkt9r`) stood in a draft already, and a key stands in one file only. Each has a source row of its own for item 1397. `k53axc` and `kb1zwa` are folded.
- **fold-unlink.json:** `y8zgab`, `07m27g`, `hpvkta`, `xcm3zz`. Of the eight asked for:
  - `q23br9`, `frq2dt`, `s4een1`: `g137f4` has no such link, and the canon refuses an unlink of one that isn't there.
  - `hch085` is LEFT OUT: nobody else implements "Sending", and slice/filings is what builds it. Its src cites `ej45e4`, `vfprv3`, `eaw7h9`, `7etyts`, `0c0fxw` and `xr88q9` beneath it, and its contract `ym3ysx`.
  - `xcm3zz`: `hg89t1` (slice/filing-templates) implements it; slice/filings cites it in one test alone.
  - `07m27g`, `hpvkta`: slice/filings still cites rules beneath them (`bwetvc`; `33kt9c`, `wh5t51`, `ens6rx`, `tytt9b`, `hy2tqr`), so changes to these still reach it by its cites. `k53axc` implements both groups.

## The description against the code
- 13a, "In a sentence that does both, each part is held by itself": **not so** since d65c71e74c. Where any part is no report, all of the sentence is stated (asking.ts `besideAsked`).
- "`isEventOf`" in its table is `isActOf` now.
- 10, "In public the office's published numbers stand beside its name": only those whose paper may go outside.
- Under "Not done", that a project's "binds" and a draft turn to "not known" where a hidden event is joined: I found no place in the code or in the pages of what is owed that says it, so it is in no entry.
