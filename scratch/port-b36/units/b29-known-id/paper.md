# By which id a member is told an event, and what an office said of it in a frozen table
Read in the code of /home/user/sm-b28-joint (1b5bc1336a) and, for the screen, /home/user/sm-b28-join-screen. Nothing was run. Paths are under packages/. B stands, A was joined into it. Ann knows both, Bo knows A alone, Cy only a paper added after the joining.

**In short.** Changing `readEvent` alone is small, and wrong: the packages compare events with each other by the id that stands, and some 40 of them answer it. So the id is changed in one place, where an answer leaves the program and where a question enters it: `app/plane`, in both directions. Packages go on talking by the id that stands. About 85 lines of code. The frozen table is a second mend of some 45 lines. **Both fit beside the joining screen, in a small landing of their own.**

## 1. Who is answered what today
| Where | Bo is answered | Ann |
|---|---|---|
| time: `readEvent`, `eventsFor`, `statementsOf`, `timeline`, `eventForAct`, `relationsOfEvents`, every act's answer, `unreached` of a cascade, a search, Explore's ends | **B**. `unreached` even names A beside it (src/cascade.ts:77, `idsOfEvent`) | B, with A in `aliases` |
| time: another event of which the reader sees nothing (`namedIn`, rulings 35 and 36); one wholly withdrawn (`thenOf`) | the id it was stated by, or had then: true already | the same |
| calendar: placings and their positions, what is late, meetings, Explore (`standsAs`, `placedAs`) | **B** | B |
| obligations: `trigger.ref`, the key `OCC-…` made of it, `match.event` (`asStands`), uses, Explore | **B**; the page's own list and the scan agree | B |
| money, money-sums (ruling 39); interest-checks; `held.event` of office-acts | **B** | B |
| datasets: a table's cells (ruling 47) | **B**; what it rests on is kept by the maker's id | B |
| norms, norm-binding, organisations, analysis, plans; the events a use is linked by | A (`eventKnownAs`) | the id it was kept by |
| (P) determinations, norm-answers, breach-effects, success-records, filings, case-checks | **B**: `eventNow` asks the whole record, and compares by it | B |
| slice/export's rendering (an administrator takes it), a team's copy | B; a copy is the tables themselves, so nothing is to change there | B |

So Bo's pages name one event in two ways already: a law's start as A, its event on the timeline as B. Pages put an id into their address as they were answered it (ui/subjects parts.ts:97, due-date.ts:508), so the address says B too.

## 2. What breaks if only time answers by the known id
| For Bo, in one page or one act | Where |
|---|---|
| The table of a duty's acts: `occurrencesFor` reads time's op (`eventsFor`) and gives A; `eventsConcerning` gives B; no row finds its occurrence | datasets src/occurrence-acts.ts:152 to 161; obligations src/occurrences.ts:262 |
| One occurrence has two keys: by the op that of A, by the scan and `occurrenceAt` that of B | obligations src/occurrences.ts:124 and 262 |
| A case's citation of an event is looked for in the timeline by its id, isn't found, and reads as a bare number | ui/case src/case-citing.ts:83 |
| The timeline's map of events (`knownFrom`), what is placed in steps and a figure's events name it in two ways | ui/subjects src/timeline-page.ts:272 to 289, money-tying.ts:57 |
| A paged list goes on from `when\|id`: with another id than it was sorted by, events of one instant are passed over or come twice | time src/event-reads.ts `sortKey` |
| Explore asked with A finds nothing (so already today, with an old link) | time src/neighbours.ts:117, calendar src/neighbours.ts:46 and 57, obligations src/neighbours.ts:185 |

Two other ways, both refused: **in every read of time** (`eventView`), which changes the keys by which obligations, calendar and money keep and compare; **in each package's answers**, which is some 15 packages, six of them Port's, and nothing holds the next one to it.

## 3. The mend: one exit, one entrance
Everything a member or an assistant asks by an op goes through `serve` of kernel/ops, called in two places: app/plane src/door.ts:399, and compose.ts:2877, which is the assistant's door. Calls between packages (`call`) don't pass there.

New file **app/plane/src/event-names.ts** (some 55 lines), put round both:
- **Out:** every event id in the answer, a refusal's `items` too, becomes `eventKnownAs(time, ctx, id)`. Bo: B becomes A. Ann: nothing changes, since she knows each id she is given. Cy: a hidden A becomes B. An event never seen stays as given (ruling 35 holds).
- **In:** an event id in the arguments or the `target`, where the call sees the event now (`eventOf` ok) under another id, and would be told that one by this very id: it becomes the one that stands. So packages are asked by Bo just what they are asked today, and no comparison in them changes. Ann's A stays A, so what she writes is still kept by it (ruling 27). One of which Bo sees only what was withdrawn stays as he gave it, since `thenOf` goes by the id asked.
- **Where in a text:** in any string without a blank and of at most 400 characters, a key of an object too. That takes in ids, positions (`2026…|EVT-…`, canonical JSON), an id made of two (`EVT-…>ENT-…`) and addresses, and leaves members' words, passages and files. Bytes are passed over. Out and in undo each other, so a position comes back as it was made.
- **Cost:** nothing where no id stands in it. Else one more admission of the credential, by `admitCaller` as door.ts does elsewhere, before the call where the question has an id, and after it where only the answer has. Not in kernel/ops, where the context is at hand: a new item in that contract makes some 50 suites due (every `shapes.test.ts` takes it whole).

In **substrate/time**, no new item of the contract:
| Change | Lines |
|---|---|
| `eventKnownAs` (src/handle.ts:181): an event that isn't joined to any is answered as given after one indexed query, since it is now asked of each id of a page | 5 |
| `ownIdsOf` (src/ids-seen.ts:190): the one that stands first, then the last absorbed. Who knew two that were joined, A1 into A2, is told A2 once that goes into B, and can part A1 still | 6 |
| `asTold` (src/ids-seen.ts:196): of the `aliases`, the id that the call is answered the event by is left out. Else Bo's A would have itself as its other name, which tells all | 3 |
| `setOff` (src/cascade.ts:77): `unreached` names of a joined event the ids that the call knows, each once by the same rule | 6 |

Contract text, at `readEvent`, one line: "It is named by the id that stands; whoever asks from outside is told it by the id they knew it by (`eventKnownAs`), which `app/plane` sees to, and `aliases` leaves that one out." 94,586 bytes now, about 94,800 after; the limit is 100,000. A comment alone: no other suite due by it.

**Does it stay in time's own read layer? No.** `asTold` by itself gives the breaks of section 2. To be told to Arch plainly: `readEvent`, asked inside the program, still answers B; asked by a member or an assistant, A.

## 4. Rulings 26 to 48 and 69 to 73
- **27, second half** ("a placing and a figure's events are answered by the id that stands") **and 39:** hold between packages. To a reader it becomes: by the id that they know. 27's tradeoff (another id than they gave) goes.
- **35:** "once they see something of it, by the id that stands" becomes "by the id that they know". Its tradeoff goes for whoever knew it before a joining.
- **47:** stays for the table's bytes, which are one for all readers. On a page the cell reads A for Bo, and a file of the same table says B.
- **26, 28 to 34, 36 to 38, 40 to 46, 48, 69 to 73:** unchanged. 29 (`aliases`) gets the line above.
- For the ruling: **An event is named to whoever asks from outside by the id by which they knew it, in every answer, and taken from them by it; the packages speak among themselves by the one that stands.** *Tradeoff:* two members may have two addresses for one event; each opens for both.

## 5. What still tells Bo of a joining, or could
| What | Weight | |
|---|---|---|
| A table frozen while the two were one, read after they are parted: its cell says B, which Bo never knew, where it said A before | 2 | ruling 47's tradeoff, now seen by him too; question 2 |
| The key `OCC-…` of an occurrence is another after the joining. It is a digest and names nothing; the old one opens (`keysKnown`) | 1 | left |
| Among events of one instant the order goes by the hidden id, so A may change places | 1 | left: an order by the known id would be worked out for each row |
| A page of placings begun before the joining is refused (ruling 33) | 1 | as ruled |
| A file, or an export's rendering with blanks or beyond 400 characters, names B | 1 | files are the same for everybody |
| Somebody sends Bo an address with B: it opens, and reads as A. That B was sent tells him | 1 | no program can keep it |
| History lines: who joined or parted, when, why | none | `joiningOf` and `seen_by` ask that both sides were seen |
| A count, a time, `events_joined` | none found | rulings 31, 37, 43 |
| What a package puts into a letter, or into what is asked of an AI, without the door (counsel-packets, docket's feeds) | not read to the end | none was seen to write an event's id; a flaw notice if one does |

## 6. The frozen table of what an office said (acts-said.md)
**It is so, and a little wider than told.** office-acts tells a statement to whoever sees its document AND knew the event by the id it was kept by (src/reading.ts:121). The table keeps the document alone: src/acts-table.ts:229 (a word that none is stated), 233, 239 and 251. `eventCells` adds the maker's own id of the event. Ann knows both, A stands and is Bo's, and the statement was made of B: the table rests on A and the letter, so Bo, who sees both, reads the reason. Both tables go through `saidReader`: the uses of powers, and a duty's acts.
**To name B in what it rests on is not enough:** `restSeen` asks as of when the table was made, which is after the joining, and then whoever knew A by then passes. It takes the documents, as `waysKnown` of obligations and `seenBy` of class-of.ts:243 have them.
**Mend:**
- office-acts: one new item between packages, `statementKnownBy(acts, ctx, ids)`: for each statement, or word that none is there, the ways (each a list of documents) by which the call knew its event as it was said, by `knownBy(time, ctx, row.event, row.at)`; none where no event was joined or the row names no event. About 16 lines and 8 of contract (47,938 bytes, about 48,700 after).
- datasets: `saidReader` asks it once for all that was read, and at the four places each `[document]` becomes one way for each: `[document, ...way]`. About 18 lines. Of an event never joined the table rests on what it does today, so no table is held twice.
- *Tradeoff,* as ruling 71's: who knew the event by another paper alone isn't shown the table.

**Anything else of datasets that rests so?** No. A use's link has its ways (`HeldUse.known`, uses.ts:156); a line's too (class-of.ts:243); what a duty stood by comes with its ways from `standsOn`; a town, a sector and a class table are read in a document and name no event; an event's own day, kind and parties rest on the documents of their attestations. analysis keeps nothing of office-acts.

## 7. Cases
**Made untrue:** substrate/time test/workers/known-by.cases.ts:141 alone: `[[], [true], [true]]` becomes `[[], [], []]`, as the id that she knows is the one she is answered by. joined-split.cases.ts:82 to 93 holds (Ann knows both, Bo the one that stands), and the cases of other packages that expect the id that stands hold, since nothing between packages changes.
**New:** app/plane test/event-names.test.ts (pure, the two questions made up, some 75 lines):
1. an id, a position, an id made of two, a key and a refusal's item are named as known; words with a blank and bytes are left;
2. what was named out comes back in as the one that stands; who knows both changes nothing;
3. nothing is asked where no id stands in it.
substrate/time test/workers/known-as.cases.ts (some 45): who knew two of three is told the last absorbed, and it isn't among its `aliases`; `unreached` names no id twice, nor one unknown.
office-acts (some 15): a statement's ways, for an event joined and one that isn't. datasets test/workers/said-joined.cases.ts (some 45): Ann's table with a statement of B made before the joining isn't Bo's, one made after is; the same of a word that none is stated.

## 8. Size and suites
| | Code | Cases |
|---|---|---|
| app/plane (event-names.ts 55, door.ts 5, compose.ts 4) | 64 | 75 |
| substrate/time | 20 | 45 |
| office-acts and datasets | 42 | 60 |
| **Together** | **about 126** | **about 180** |

Due by the gate's rule: **app/plane, substrate/time**; for the table **office-acts, datasets, and ui/subjects**, whose test takes the whole contract of office-acts (subjects.test.ts:242) and which the joining screen makes due anyway. ui/projects names its items one by one, so it isn't. No change in a package of Port's; app/plane is shared with Port, and gets a new file and some nine lines.
One thing to hold by reading, since no suite is due by it: no op handed A, and given B now, is asked anything it isn't asked today.
**Order:** the table's mend and time's 20 lines need nothing else. The door must be in before the screen or with it. It may be one pull request beside the screen; they share no file, and time's and ui/subjects' suites run once for both.

## For Arch
1. The door of app/plane in place of `readEvent` alone? *Recommended:* yes; time alone breaks what section 2 lists.
2. A frozen table read after a parting names B to Bo: leave it? *Recommended:* leave it, told in the ruling; to change it, a cell would have to be worked out for each reader.
3. Sections 3 and 6 in one landing? *Recommended:* yes.
