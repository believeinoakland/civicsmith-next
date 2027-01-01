# The blind reading of paper.md, with Arch #44's answers (arch-answers.md) held to it
Read in /home/user/sm-b28-join-screen (063806372c), sm-b28-joint and sm-b29-shell. Nothing was run. Paths are under packages/.

**Verdict: the door holds as the place.** Its rule of what an id is, and some of the paper's claims, don't hold as written: findings 1 to 7. Before the paper I would have mended each read that answers an id by `eventKnownAs`. Against the code that is worse: obligations, calendar and money compare by the id that stands, and by the paper's count some 15 packages would change, six of them Port's.

## Findings, each with its mend in full
**1. Weight 6. The way in breaks the parting for some who are told of the joining.** `joiningOf` (time src/pieces.ts:83) tells a member of a joining who saw a paper of each side as the two were joined. `ownIdsOf` (ids-seen.ts:190) asks more: that they knew each id before *any* joining. Whoever knows B only by a paper added after an earlier event was joined into B, and knows A by its own paper, is shown the row "joined" with its button, yet B is named A to them. On pressing, A comes in as B, and `partEvents` answers `events_not_joined`.
*Mend (time, some 4 lines):* `ownIdsOf` also counts as known, for each absorbed id of which `joiningOf` answers, that id and the one it was joined to. That member is told of both already. `knownBy` stays as it is. One case: such a member parts the two by the ids they were answered.

**2. Weight 5. An AI's reading of an office's acts is lost.** The request goes to the AI with the ids it was kept by (slice/assistant src/desk.ts:241, `request: given`), past the door. Its tools answer by the known id. What it proposes is compared with the request, text for text, before the door (`ofActsAsked`, app/plane src/tools.ts:531): an act named A and asked for as B is sent as nothing and refused. Here an AI is handed B beside its tools.
*Mend (office-acts src/asking.ts:102, 3 lines):* what is asked is kept with each `act.event` as the run will be told it, `eventKnownAs(time, asRun(ctx, project), event)`; `asRun` is there already. The member reads it through the door by their own id.

**3. Weight 4. "No blank and at most 400 characters" lets ids pass.** An address or a position naming some 15 events is longer. The limit guards little, as words have blanks.
*Mend:* no limit of length. In a string or a key without a blank, each part that `parseId(EVENT_ID, …)` takes whole, bounded by what can't be part of an id, is an event's id. A rule of form, no list kept by hand.

**4. Weight 3. Two keys have a blank and name B:** `event EVT-…` and `DUT-… EVT-…` (`RuleUnshown`, slice/case-checks src/rule-apart.ts:86, event-apart.ts:98). An owner gets them among what a case needs, and acknowledges by them.
*Mend:* joined by `|` and not by a blank, a kept one read either way. The package is Port's: a flaw notice on `RuleUnshown`, due before the screen. No exception in the door.

**5. Weight 4. "Packages are asked by Bo just what they are asked today" is untrue where a package keeps an id as given and answers it so.** A case's draft does (slice/case-drafts src/judge.ts:408): a kept A goes out as A, comes back as B, isn't found among what was kept, and gets a new key. That even helps, since the case compares it with the id that stands (`out.has(event.id)`, case-checks src/timeline.ts:204), where a kept A fails already today: an event left out of a case is told in it again once it was joined. After a parting the draft names B, as it would today.
*Mend:* the way in stays for acts too, else Bo's own choice would be ignored there. The sentence goes from the paper. A flaw notice to Port, weight 3: case-drafts keeps `eventKnownAs`, and case-checks compares by the id that stands.

**6. Weight 3. "Out and in undo each other" is true only of the id that stands.** A kept A goes out as A and comes back as B, so a position or seal made over A would be refused or skip. I found none made so: those I read hold the id that stands, a number or another thing's id. I searched for them and didn't follow every package's.
*Mend:* one line at the head of event-names.ts: a position names an event by the id that stands.

**7. Weight 2. The quick exit.** Where no event's id stands in the answer, nothing is read: right. Where one does, though no event was ever joined, it costs one more admission and a query for each id.
*Mend:* look for `EVT-` first; ask once for each different id; return the very same object where no name changed, so that the bytes are the same. The early exit in `eventKnownAs` stays (`absorbed_into` has its index, tables.ts:113). If the admission afterward fails, that refusal is the answer, never the untranslated one. Walk without recursion, and make keys as own properties (`__proto__` in a request). Where two keys become one, the one of the id that stands is kept.

## Arch's second answer: the table read after a parting
**By the code, somebody who never knew B can read it, so it is the leak.** Where its maker knew A alone, the cell says B and the table rests on A (`Stated.by`, datasets src/stated.ts). After the parting Bo opens it still, and so may others who know A and see the other papers. datasets test/workers/event-joined.cases.ts:26 holds just this as right today. Where the maker knew B, it rests on B and is withheld already.
*Mend (datasets, some 5 lines):* `eventCells` (acts-table.ts:166) also rests the table on the id that its cell names, where that isn't the maker's own. `restSeen` does the rest: while the two are joined Bo passes by `knownBy` (the table was made after the joining); after the parting he doesn't see B, and the table isn't there for him. Not in `by` itself: an act only counted beside the rows names no id. That old case is turned: Bo reads it while joined and is refused after, and who knew both reads it still.
*Tradeoff, for the ruling:* the maker loses their own table too, without a word why, and freezes it anew. The other way, the maker's id in the cells, keeps it but makes two colleagues' tables differ (ruling 47).

## The kinds of ids Arch named
| Kind | Found |
|---|---|
| Links a page makes, text copied or saved in the browser | made of answers, so by the known id; finding 3 for long ones |
| Search hits, Explore's ends, ids made of two (`EVT>…`) | no blank in them: named right; Explore asked with A then works |
| Live pushes | no feed or socket to a member found by search |
| Refusals, dry runs, needs | `items` and facts are to be walked with the rest |
| Files the door hands out (`FILES`, door.ts) | originals, views, pictures, copies, another team's edition: none is written from events here |
| Export, a team's copy | B, the same for all who take it. Agreed, left |
| A published case | its timeline items have a day, words and a source, no id (`TimelineItem`, case-facts contract.ts:1507); an event left out likewise |
| The docket's lane on a timeline | `CASE-…#entry-…`, never an event's id |
| A hash over an answer | no page found that checks one against an answer with an event's id; the public page checks public bytes |

## The seven questions, what is left of them
- **2, an id sent back:** no new reach found. B, sent by Bo, is answered as today. Who knows both before any joining keeps both; else finding 1.
- **3, what isn't an event's id:** a note of one word that is an id is rewritten after a joining, and leads to the same event (weight 1, left).
- **5, smaller and as true?** No. Two examples hold outright: a table of a duty's acts (datasets occurrence-acts.ts:152) and an occurrence's two keys (obligations occurrences.ts:124 and 262). Explore and the paged list hold, though each could be mended by itself. A case's citation holds only for a kept B. What decides: calendar, money and obligations would go on answering B.
- **6, the table of what an office said:** right, and no more than needed: all four places. The ways come from `knownBy` at the statement's own time, the same test by which the maker was shown it, so there is always one; an event never joined adds nothing. I found no case in which it hides the table from everybody.
- **7, what is left telling:** agreed for `OCC-…`, the order within one instant, the page of placings, the export and the address sent. **Not agreed** for the frozen table.

## Not read to the end
- **Letters:** slice/filings src/blanks.ts in part: an event gives its day there, and its id is a field of what the value rests on. I didn't read how the finished letter is written out, nor a lawyer's file (ui/action counsel-file.ts).
- **Requests to an AI:** I listed every `askForWork`; only office-acts was read whole. Not read for event ids: analysis-proposals, steps, case-drafts, determinations' comparing, plan-replies, following, sweeps and the rest. An AI's own sentence may quote an id too.
- **Notifications:** ui/feed's items are keyed by digests, so one may come as new after a joining; not followed. Counts: none found that changes, not searched through.
- A calculation made over a table that is withheld after a parting; whether an answer anywhere is keyed by both ids.

## Size, suites and the landing (my estimates, from the paper's)
| | Code | Cases |
|---|---|---|
| app/plane | 64 | 80 |
| substrate/time | 24 | 55 |
| office-acts and datasets, with the request and the parted table | 50 | 80 |
| **Together** | **about 138** | **about 215** |

Made untrue besides the paper's one: datasets event-joined.cases.ts:26. Two flaw notices for Port (4 and 5), not raised by me.
**In with 1398, if its suites haven't run yet.** It changes app/plane and ui/subjects anyway, and substrate/time and datasets (each `src/declare.ts`); office-acts is the one package of this change it doesn't touch. Since f9cab79927 the shell's branch and the joining screen share no file. The paper's change shares **one** with it, app/plane src/compose.ts, at other lines: 1398 near 2824 and 2907, the door at 2877.
