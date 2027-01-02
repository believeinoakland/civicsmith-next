# The headings as built: the second reading (Port #54, 2 January 2027)
Branch claude/br-b2-headings, read at 75e1deb80d (eeefe7b2cf and 75e1deb80d whole); mended in 0263969b04, which only I have read. **No test was run.** Types of slice/filings with its tests pass; biome clean. My own list, made before I opened the first reader's file: headings-built-2.blind.md.

## 1. Against the first reader's file
The places are the same. Its "a writer can't pass as no writer any more" did not hold: five ways were left.

## 2. Wrong, and mended (slice/filings src/lists.ts, `writersOf`; VIEW of src/opinion.ts exported; one line of the contract)
| | How | Now |
|---|---|---|
| 1 | Ann cites the finding that brings the list in; Bo changes a word, or only a day in a blank, of that sentence and gives the cite back. The key was sentence and cites together, so Ann was nobody | whoever first cited a thing is a writer while anything in the letter cites it, in whichever edition |
| 2 | Ann writes her own words into a blank; Bo changes a word around it | what a member wrote into a blank counts by itself |
| 3 | Bo states Ann's sentence as an opinion, or makes it a list's item: "In our view: " stands before it, so it was Bo's alone | compared without these too; Bo counts as well, for the words put in |
| 4 | Bo puts back a sentence that was taken out between: only who wrote it first counted | who puts it back counts too |
| 5 | The other way round: Bo only saves the letter again, and the record fills a day otherwise (or Ann's first version is expunged, and Bo's is the first that still has her sentences). Bo counted as *surely* a writer, so Ann might say the word though Bo had written none | such a one is a writer for himself, and opens the word to nobody else |

Tradeoff of 5: where two or more are writers only so, none may say it until one of them changes a sentence. Rare, and that is the way on.

**Still no writer, by the contract's words** (not mended): who only takes sentences out, puts them in another order, says "fact" or "question" of one, says that it stands, or names the answer day, the ballot or the language; whose sentence another wrote anew, by one word even, and nothing else of theirs is left; who typed words into the *action* that fill a blank (whom it speaks to, laws). For Arch, if he wants it narrower: "whoever gave any version of the letter" would be simplest and closes the second of these, but then nearly every letter that two worked on goes by the exception.

## 3. Can the exception be reached by making others unable to approve?
Yes, by whoever may do that:
| Way | Who can | Told where |
|---|---|---|
| removed from the project | an owner | the project's history |
| leaves it | asked by that member, done by an owner; an owner by themself while another is left | the project's history |
| deactivated, or contribute taken | an administrator | the members' events |
| a new action in a project that only the writer joined, or a letter begun there | any member | the letter shows `wrote` |
| a limit on the document | **no**: `othersWhoAct` doesn't ask what another sees, so they still count and the writer stays refused | - |

The approval keeps `wrote`, and the letter's page says that the giver wrote some of it and that nobody who had written none could approve it *then*. It does not say that somebody had just been removed; that has to be read beside the other history, by its time. **Recommended: leave it so.** It takes an owner or an administrator, the word still names a person and a place, and a rule about who left lately would stop small teams without stopping whoever waits. If Arch wants more, one sentence on that page is the cheapest.

## 4. Is a failed read told as "empty" or "none"? No.
- datasets: cells missing, a cell listed unreadable in any declaration that the call sees, or over 200 in doubt with an empty cell: `null`. Declarations under one key have the same columns, so taking the first's is right; one cleared by an expunging isn't seen (`standsIn`) and isn't taken for a table without columns.
- `columnRead`: `null` stays `null`; `first: []` only for a column read whole. `sayable`: one `null` and neither "nobody" nor "figures" is offered. The page has a sentence for each.
- A list that turns up between the reading and the act: `listsIn` answers `null` and all is judged again.
- A declaration that the call can't see and whose cell was unreadable isn't told (`8vc2p7`): the cell then reads as empty for that call. By design; an owner who sees it has the To-do.

## 5. lists-public, act by act (read, not run; on the mended code)
| Act | Refusals read | Why it passes |
|---|---|---|
| ann prepares | `firstRefused`, `marksJudged`, `citeJudged` | she owns TIPS; the finding is held there; the mark names the sentence |
| ann offered, refused | `isStopped`: "Hispanic" is named, so `maySay` `null`; she surely wrote, bo didn't | `exhibit_lists_people` from the judge, its items the document |
| bo without contribute; ann offered | `othersWhoAct`: cy joined DUES, dee nothing | nobody left: `true`, nothing refused |
| bo again; his five refusals | `nobodySaid`: unsaid; then not offered; then the place (`placeJudged`) | codes and items as the case has them; `address_malformed` has no items |
| bo approves v1 | `placeRefused`, `staysSaid`, `detailsSaid` | joined; stays and details are given by the helper |
| ann's To-do | `listsStill` by every column's print | no; and yes once the column reads otherwise |
| bo revises | `text_sent`, `text_moved` | not sent, `seen` just read. New and his own: "Please answer us.", so he is surely a writer; ann by her sentence and cite of v1 |
| both offered | each is the other's only other | `true` for both |
| ann approves v2 by a document | `document_unknown` | she sees it and it isn't the exhibit; kept `wrote: true`; the page of v2 gives v2's approvals alone |

No case holds the five mends: by reading alone. I added none, since none was asked for.

## 6. Left
- A reading of 0263969b04.
- Runs due at the joint: as left-headings.md; slice/filings once, none more.
- filings' contract: 99,874 bytes, 126 free (`nv5agv80e` wants room there).
