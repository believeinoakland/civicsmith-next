# Dividing `intake/capture`

A design, 24 December 2026, under harvest map §6 items 496, 497 and 501. No code; nothing was run. Read: the contract at fa534bf8 (213 KB, 3,481 lines), the four readings, the code that works a request, the imports of every file, and this branch's history since the rebuild. "By reading" marks what nothing has probed.

## In short

1. **Two packages, and the life of a request written anew as one table.** `intake/capture` keeps what the record holds: about 188 KB. A new `intake/capture-requests` holds asking, waiting, trying again and giving up: about 48 KB. It depends on capture, never the other way.
2. **Division alone would have prevented none of the 21 serious faults.** The table would surely have prevented three and probably two more, all of the one kind that grew after the holders were made. If only one of the two is done, it should be the table.
3. **The holders worked where facts are held, not where something happens over time.** What stays had 3, 3, 4 and then 1 serious fault. The life of a request had 1, 1, 1 and then 5.
4. **The readings aren't converging.** All seven faults of the fourth stood in the code from the build's first hour, and three readings had passed over them.
5. **What stays is still over 150 KB,** and is read in three parts. The next cuts are named below; none is clean enough to make now.

## The serious faults, by kind

"Side": *R* is the life of a request, *H* what the record holds, *line* what lay between them.

| Fault | Side | Kind | What would have prevented it |
|---|---|---|---|
| 1: H1-1, what is stated of a second bringing is lost | H | slip: a statement with no place to be kept | reading |
| 1: H1-2, "ask an archive" is dropped where nothing changed | line | slip: a choice carried down one of two ways | one act of filing for both ways |
| 1: H1-3, our own stop is told as the source's failure | R | state: an end with no word of its own | the table: each end has its word |
| 1: H2-1, a redacted copy names who brought the original | H | fact worked out in three places | its holder (`toldOfOriginal`, since made) |
| 1: H2-2, an archive no longer counts as holding a file | H | fact: who holds these bytes | its holder (`holdersOfBytes`) |
| 2: H1-1, stopping one request ends a page's parts for all | R | state: a page's plan closed by one of several | the table, with one act that closes a plan |
| 2: H2-1, no edge to a document that came signed in | H | fact: "public" asked where "published" was meant | its holder (`standing.ts`) |
| 2: H2-2, a purge loses a file that waits in the inbox | H | rare meeting: upload, inbox, purge | a list of what names a file, tested with each act that removes |
| 2: H2-3, a cut reaches another's receipt of the same instant | H | rare meeting: two arrivals in one millisecond | a name for each arrival |
| 3: H2-1, an open document's attestations read as none | H | fact: what may be told of attestations | its holder (`attestationsFor`) |
| 3: H2-2, the wrong document is named as holding removed bytes | H | fact: who holds these bytes, kept and not asked again | its holder |
| 3: H2-3, a cut document stays in the longer address's folder | H | rare meeting: another's public copy of the address | a test of a cut beside another's copy, for each place that keeps an address |
| 3: H1-1, an accepted address can't be filed | R | address: judged by one rule, kept in another spelling | one judge at every door (`addressOf`, since made) |
| 3: H1-2, the same for a member's own browser | H | address, the same | the same |
| 4: H1-1, an hour without the browser ends a capture | R | state: a count that isn't put back | the table |
| 4: H1-2, a file over the limit is told with a smaller size | R | fact: refused by one number, told by another | one function that judges and tells |
| 4: H1-3, looks at an archive's own address always read "first" | R | address: asked for at one, kept at another | the request keeps both, and says which is which |
| 4: H1-4, a refused login takes the run's waiting request | R | state: entered before it was sure, with no way back | the table |
| 4: H1-5, calls cut off are counted together across whole ones | R | state: a count that isn't put back | the table |
| 4: H2-1, a part of a limited document is held by its bringer | H | fact: who holds it. The holder was there and wasn't asked | filing decides it for every route (since made) |
| 4: H3-1, a cut misses the request of the member's own run | line | fact: whose a request is | one answer, in the package that keeps requests |

| Kind | Readings 1 to 4 | In all |
|---|---|---:|
| a fact worked out more than once | 2, 1, 2, 3 | 8 |
| a state with no way out, or a count not put back | 1, 1, 0, 3 | 5 |
| an address in two spellings | 0, 0, 2, 1 | 3 |
| a rare meeting of two acts | 0, 2, 1, 0 | 3 |
| a slip | 2, 0, 0, 0 | 2 |

**What stopped after the holders:** rare meetings and slips; but one reading is no proof. **What went on:** facts, states and addresses. Of the three facts, one had a holder that wasn't asked, and two weren't on the list. A list of holders doesn't show that a count must go back, or that a refused login must leave a request as it was.

**One more of the state kind stands today (by reading).** A long body is read by at most 12 calls (`READS_MOST`). When it has to be asked for from its start (`startAnew`), that count isn't put back. So the new body gets only what the last one left over, and may be told as the source's failure though it was coming well.

## Do the readings converge?

- **Counts:** 5, 4, 5, 7. No fall.
- **Found twice:** nothing across readings, which says little, since each find was mended before the next reading. Within one reading, one fault was found by both halves (2: H1-3 and H2-2).
- **From mends:** two of 21 (2: H2-2, H2-3), both from what was added after the first reading. None from a mend after that, nor from the holders. The other 19 stood in the first build.
- **So each reading found only part of what was there.** At least 19 stood before the first, which found 5; at least 14 before the second, which found 2 of them; at least 12 before the third, which found 5; the fourth found 7.
- **Rarer or milder?** The third's were rare, but for a pasted address with a line break. The fourth's weren't: the browser away for an hour, a compressed file, an archive's address, a login refused.

**Can be concluded:** another reading would probably find serious faults again, most likely in the life of a request. What the record holds may be converging. **Can't be concluded:** how many are left; that the holders caused the fall from 4 to 1; or that three parts read deeper than two halves, though it looks so.

## Where the line is

**The life of a request is one thing apart.** Ten files work it: `asking`, `advance`, `settle`, `steps`, `come`, `refusals`, `outcomes`, `order`, `requests` and `gather`, 3,098 of 15,898 lines. That fifth held 8 of the 21, and two more lay on its edge. None of its tables is ever exported, so a copy put back needs nothing of it. Its own scope is the corpus, as capture's is, so one transaction serves both. The reason for the line is size (SURVEY, reason 5).

### `intake/capture-requests` (about 48 KB, about 3,500 lines)

It alone decides: whether an address may be asked for, by whom and when; when it waits, is tried again, needs a login, is paused or given up; what a failure is told as; whose a request is; which requests still bring in a page's parts; what the log of looks is told. It decides nothing of a document: not its letter, its sight, whether it is new, or what a page lacks.

### `intake/capture` (about 188 KB, about 13,000 lines)

It alone decides: whether bytes are held and in what form; whether a file becomes a document or a second sighting; what a copy is worth; who holds, sees, opens and removes it; which parts a page has and which are to come; what is cut from an archive; what may be read. It knows no claim, no wait, no try and no login.

**Tiers:** the new package stands above `intake/capture`, `intake/fetch` and `slice/looks`, and below `slice/following`, `slice/operations`, `slice/registers` and `slice/assistant`. No cycle: capture reaches it only through one slot and the forgetter it has already.

### Where each section of today's contract goes

| Section | KB | Goes to |
|---|---:|---|
| opening and imports; binding | 20.1 | written anew in each; stays, but for the readers of acts and half of `capture-continue` |
| the information document; what a copy is worth | 11.6 | capture |
| how a capture came out | 14.3 | `GoingOn`, `NotCaptured` with its reasons, `CaptureOutcome` (6): requests. The rest: capture |
| capturing an address | 8.3 | requests |
| requests to capture | 16.7 | requests, but `CapturePage`, `CAPTURE_PAGE_MAX`, `PositionMalformed` and `CaptureFeedPosition` |
| a file a member brings; material others bring | 19.9 | capture |
| what is limited; what is held; parts; archives; comparing; links | 54.6 | capture |
| still held; releasing; suggestions; what a member says | 22.4 | capture |
| redaction; expunging | 25.2 | capture |
| for the packages above | 15.8 | capture; what a cut does to requests (0.6): requests |
| what members are told | 3.4 | the item of a capture that ended and of a paused request: requests. Bytes held elsewhere: capture |

About 33 KB go up. The new package adds about 15 of opening, binding and table. Capture gains about 8 for what crosses.

## The life of a request as one table

**Written anew, yes.** Today a request's row has seven states, five steps, a claim, two marks of being signed in and a dozen counts under free names. What a combination means stands in a comment in `advance.ts`. The row is written in some 35 places in seven files, and any of them may write any column.

**Its form:** a pure function, `move(request, event) -> request and what goes with it, or "doesn't fit"`, over a table as data. Every write of the row goes through it, and the type of the row's columns is private to its file.

- **States:** due (now, or at an instant, and what it waits for: its turn, the host, the browser, the source, the store); at work; needs a login; fetched by a run and to be filed; over (captured, refused, expired, withdrawn). The first three stand once with nothing in and once with the document in and parts to come. "Paused" stays a judgement at each reading.
- **Events,** about 20: taken; a step done; held back by a host, the browser (away, full, stopped), the source or the store; visit over; call cut off; call threw; login given, refused before anyone was asked, or asked for anew; filed; source unchanged; parts done; withdrawn; taken over; expired; member left; address cut; document gone.
- **Each line says:** the state it leads to; which counts go up, and **which go back**; what is kept to be **put back** if the event is undone; which bytes are let go; the word that is told; whether a look and an item are owed.

And one small table of counts:

| Count | Up at | Back to none at | At its limit |
|---|---|---|---|
| calls cut off (3) | a call that left no word | any call that ends by itself | `capture_stopped` |
| visits over at once (3) | a visit over as soon as it is opened | the end of the call | as served, or `application_shell` |
| the source failed (3) | a failure that is no refusal | filing; an earlier point is to be settled | `source_failed` |
| the browser stopped, by step (3) | a stop at this work | the step done | `browser_stopped` |
| the store away (3) | the team's files not reached | the store reached | `files_unavailable` |
| calls that read one body (12) | a call out of time | **the body begun anew** | `source_failed` |

The third and fifth lines ask the contract, which must say it first (rule 13). The four counts for one part of a page go back as that part is settled, as now.

**What it buys:** a checker reads some 40 lines in place of 1,400. A test in plain Node, with no database, tries every state with every event and holds that each has an answer, that each state but "over" has a way out, that each count has a line where it goes back, and that a refused login leaves all as it was. **What it can't show:** that the right event is raised, which facts it rests on, or an address in two spellings.

**Its cost:** `settle`, `refusals`, `advance` and most of `requests` anew, about 1,400 lines, for about 1,000 and the table; the small writes in `come`, `steps` and `gather` become events. New code brings new faults, as the docket's did.

## What crosses the line

From capture, unless said otherwise. All that take `tx` join the caller's transaction and wait for nothing.

| Outline | Must never |
|---|---|
| `incoming(capturing)`: `put`, a long body piece by piece, `read`, each under the request's id; `letGo(tx, request)` | give a file a document; lose what a row above still names. Capture keeps who names a file in a table of its own, and asks nobody above |
| `judgeIncoming(capturing, file, said) -> { format, over, page: { shell, asksPassword } \| null }`; `over` has the size to be told | tell another size than it refused by; give out the page's content |
| `heldBefore(capturing, { asked, isOf, signedIn }) -> { held, latest, unlessChanged }`: what the address gave before | answer from a limited document or a cut address; take an archive's address for the page's |
| `fileFetched(capturing, tx, ctx, fetched)` for bytes that came and for "unchanged" alike `-> { document, arrival, told, partsToCome }` | drop what the act chose, whichever way it came; file a shell; let its caller name the holder |
| `nextParts(capturing, document, limit)`; `partCame(capturing, tx, document, part, came)`: capture first takes what the rendering loaded and what an earlier copy gives | hand out a part twice as new; count a try |
| `closeParts(capturing, tx, document, why)`; `partsToCome(capturing, document)` | be called while another request brings them in: that is the caller's to have judged, in one place |
| `wake(capturing)`, after the commit, arms capture's own consumers | be left out: `arm` weighs only the caller's own work. It would also serve `admitPulled`, which leans on `drop` today |
| slot `registerRequests(capturing, { cut })`: `cut(tx, reached) -> documents whose parts a request still brings in`; `reached` has the address, what is kept, the member, and the documents and arrivals cut | read a source; judge an arrival. Capture never names a request: whose one is, a run's too, is judged above |
| `registerDocumentForgetter`, as it is | leave a request pointing at a document that is gone |

While the slot is empty a cut throws, as an expunging does without its forgetters: a missing registration must not leave an address standing.

## What each user must change

| User | Change |
|---|---|
| `slice/operations` | `captureUnder`, `requestsUnder`, `requestsEnded`, `registerNamedRequests` and their types from the new package; one handle more; a position of its own for the feed of ends |
| `slice/following` | the same without named requests; `captureAddress` for an item's option |
| `slice/registers` | `captureAddress`, for an item's option |
| `slice/assistant` | `RunReader` and its registration |
| `intake/sources`, `intake/file-safety`, `intake/acquisition`, the other slices, `ui/entry`, `tools/template` | nothing in their code |
| test worlds of file-safety, sources, content, docket, find, following, inquiry, operations, registers, standing and steps | the import of `captureAddress`, and one start more |
| `tools/world` | a starter for the new package; its `capture` helper uses it, which spares the worlds that go through it |
| `slice/restore` | start one package more; nothing to rebuild |
| `app/plane` | start it after capture and before operations; its declaration in `own.ts`; its name in `forgetters`; the slot; its two kinds of item. It, not capture, registers the reader of acts of the kind `request` with fetch, provenance and the log |
| `edge/words` | the codes of requests and of what brought nothing in move to a file of their own; no word changes |
| the canon | a package entry beside `w2v7z3`, whose text gives up "requests to capture"; `ybn987` says "five packages" (acquisition's design changes that number too); both key lists |

Op names, codes and answers keep their form. `claude/p11-arrivals` rests on arrivals alone, which stay.

## What is carried, what is written anew

| From `src/` | To | How |
|---|---|---|
| `asking`, `order`, `outcomes`, `come`, `steps` | requests | carried; each write of the row becomes an event, each call to `file`, `keep` and `pages` one across |
| `settle`, `refusals`, `advance` | requests | **anew**, from the table |
| `requests` | requests | its reads carried, its acts anew |
| `gather` | both | what is asked of a source goes up; what a rendering loaded, an earlier copy and the plan stay |
| `items`, `consumers`, `cut`, `sight`, `slots`, `tables`, `declare`, `start`, `state` | both | divided by hand; about 600 lines are held twice |
| `keep`, `clear` | capture | carried; the table of who names a file is new |
| all else | capture | carried |
| tests `addresses`, `requests` (but suggestions) | requests | carried, over the real capture |
| tests `parts`, `joined`, `removing`, `pages` | capture | carried; the cases where a request is stopped, expires or is cut go up |
| the table's test | requests | new, in plain Node, first of all |

**Order of work,** with the least disturbance:
1. The new contract with its table, and the crossing, read against the whole contract and the canon by a worker that didn't write them (rules 13, 15).
2. The crossing inside capture, undivided: the ten files reach the rest only through it. Nobody outside notices.
3. The table and its test, then the four files over it, still in place. **One may stop here:** the faults' cause is met and no other package has changed.
4. The new package carried out; then wiring, words and test worlds by one worker, in one pull request with 400, which merges only then.
5. Fresh readers: the new package whole by one; capture in three parts, one of them reading the crossing too.

## Turned down, and why

- **Dividing alone, code carried as it is.** The dearest for what it gives: 11 test worlds and a canon round, and no fault prevented.
- **The table alone, undivided** (steps 1 to 3). The cheapest that meets the cause. It leaves one contract of 213 KB, and nothing but habit then keeps `cut`, `keep` and `plan` from the request's row again. It is the choice if 400 is to merge soonest.
- **What is made of a page (links, comparing, companion, frontier) as a third package,** about 20 KB. Its tables are derived, but limiting, opening, retiring, cutting and releasing each write its edges in their own commit: five calls upward. It is the next cut if capture's fresh reading fails.
- **Release, setting aside, suggestions and what members say** (22 KB). No fault lay there. `HeldDocument` tells most of it, so capture would ask upward for its own answer.
- **Redaction, limiting and expunging apart** (39 KB). Two faults turned on a redacted copy that waits and who holds its bytes. A line there would run through that fact.
- **A page's parts wholly in either package.** Which parts there are is the record's; who still asks for them is the request's. The fault of the second reading was that the two were one.

## Uncertain

- Whether dividing does harm. It does one: filing a fetched page is one commit over two packages, and today's tests hold it inside one. Step 2 is there to find that out before anything moves.
- Whether 188 KB can be read well in three parts. In the fourth reading what stays had one serious fault, and one lay on the line. That is one reading.
- Whether `gather` divides as drawn. A plan is one value, read and written whole as each part lands; I read its outline and not every line.
- The sizes are sums of today's sections, with an estimate for what is new.

## Recommendation

**Both, the table first,** in the order above. The table is what the faults ask for. The line makes it hold: only the package that owns the row can then write it, and one reader can hold that whole life at once.

| Way | Cost | Meets |
|---|---|---|
| table alone | about 1,400 lines anew, a contract round inside one package | the state kind; probably 5 of 21 |
| both | that, and one contract of 48 KB, about 600 lines held twice, 4 users, 11 test worlds, a canon entry | the same; one owner of the row; a part that one reader can hold |
| dividing alone | the second without the first | none of 21 |
| another reading, nothing else | three readers | what they happen to find |

## What a member would see: listed, not decided

1. **A long file that had to be begun anew isn't given up early.** That is the hole above.
2. **A capture may be tried a little longer,** if the store's failures, or a source's, count anew once it has answered between them. Today they add up until the document is in.
3. Nothing else: the same acts, answers, items and words.
