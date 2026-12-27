# Building `slice/following` anew

24 December 2026, material for dividing the package and for its builders (harvest map §6 items 482, 497, 528). The contract is over 100 KB, so the package is divided, and what this page says for keeping it whole no longer holds; the split is still to be drawn. Read: the contract whole, the canon it cites, what it uses of the contracts beneath (`intake/capture` and `slice/looks` as on their branches), and the reports on the old code. The old code and tests were not opened; nothing was run. "Holder" is meant as in [`docket-split.md`](docket-split.md).

**In short.** One package, in seven sections. Fourteen facts need one holder (§1), eight things a table (§2). Five points are settled in the contracts before code (§5, A to E): three are the open findings 2, 3 and 4.

## 1. Facts asked for in more than one place

Every read, act, item and reader asks the function named; none works the answer out anew.

| | Fact, and its function | Who asks | Must never |
|---|---|---|---|
| F1 | **May this call see it, and that it exists.** `sees(ctx, thing)`, for a follow, a policy's watch, a document, project, plan, watch, marked thing, proposal, link. The record's `heldAndVisible` and the call's sight answer beneath | every op, every item, `followsResting`, looks' and provenance's readers of who may see an act | say `true` for a project's skeleton or one kept away; refuse in other words what is hidden and what is not held; hide a look because its document was expunged since (E) |
| F2 | **How it stands, when its turn comes, and every reason it isn't read.** `standing(thing, now)` → stopped, ended, next, due, overdue, why. A stated interest is asked here too | `Follow.running`, `PolicyWatch.running`, `which:`, the mandate, both fetching consumers' wake and due, `FOLLOW_UNREAD`, `COPY_DUE`, `FOLLOW_PAUSED`, `ActEnded`, `PolicyOver`, `WatchLink.ended`, `standingBehind`, `followReader`, operations' `registerAlsoWatched`, `interestTurns` | wait for the upkeep to say that a last day passed; give one reason where several hold; say that an address nobody fetches is watched |
| F3 | **Which subject this is.** `subjectKey(subject)`, with its project | `followSubject`, `proposeFollow`, `acceptFollow`, `changeFollow` (`other_subject`) | treat a changed period, key, `about` or later listing as another subject |
| F4 | **Which addresses it covers.** `covers(thing, address, how)`, over one table of addresses for each follow; looks point into it | the mandate (asked in both schemes, and again at a redirect), `AddressClosed`, `giveReading`, `movedTo` | cover another host by a redirect, but for a policy's watch; copy an address into a look's row |
| F5 | **Which version was served just before.** `servedBefore(thing, address, at)`, by when each look was made, never by the order of rows | judging, `FollowLook.before`, `not_later`, `compareVersions`, `PolicyVersion`, `PolicyWatch.versions`, `watchedReader`, a removal's confirmation | take a copy given late with an early date for the latest; take a file held from use for one that was compared |
| F6 | **What a reading comes to for this call.** `readingFor(ctx, reading)` → its figures over the looks seen, or nothing | `followReadings`, `last`, `lastReached`, `failing`, `which: "changed"`, `rowsLeftOut`, every item's counts | give a stored total |
| F7 | **How two versions differ.** `judge(kind, before, after)` → judged and counts, or why not. A policy's and a page's is `compareCaptures`' | a look, what is written on the document, `compareVersions`, `PolicyVersion.judged` | read an outage, an emptied list or a lost key as rows gone; say `routine` where rows weren't compared |
| F8 | **What a change is told as, and to whom.** `tellings(look)` → `FOLLOW_CHANGED`, `POLICY_CHANGED` or none, with whom | those two kinds; `MARKED_CHANGED`, which leaves out what this reader is told, or what is a dataset's difference by a follow this reader sees | leave a change out because of a follow the reader can't see |
| F9 | **Who stands behind it now.** `behind(thing)`; `active: null` counts as gone | the mandate, F2, `standingBehind`, `takeOverFollow`, who is told | be used for who made a past look: that is kept with the look |
| F10 | **Who relies on a watch.** `reliers(watch)`: each standing link of an open plan; each "keep" whose day hasn't passed; the watch's own project. Callers take away the one asking | `Follow.reliedOn`, `WatchLink.reliedOn`, `watch_relied_on`, whether a question is due, `KEEP_OR_STOP` | name a plan or project; count a link taken back |
| F11 | **Who is asked about a link.** `askedOf(link)`: its member, else the owners who see the watch, else the administrators who see both, else nobody yet | `WatchLink.asked`, `answerWatchQuestion`, `KEEP_OR_STOP` | ask of a policy's watch; let one answer settle another person's question |
| F12 | **Is this policy to be watched, and at which address.** `policyWatched(policy)` → watched, no public address, over, not made yet | the upkeep, `policyWatches.none`, `PolicyStands`, F2 | say "over" because of a policy that some reader of this one can't see (item 406 (f)) |
| F13 | **Is it the whole team's.** `teamWide(thing)`: a follow of no project, a watch of a policy that everybody sees | an ordinary `unchanged` on the document, `watchedReader`, `registerAlsoWatched` | count a project's |
| F14 | **What words are still held here, and what a hold is asked of.** `words(item)` and `holdOver(item)` | histories, flags, `MarksTold`, open proposals, `FOLLOW_TEAM_TEXT`, `expungeFollowWords`, the feed of holds | show an empty text for words removed; ask a hold of one thing and tell of another |

**Beneath, not here:** whether an address is closed (`slice/operations`' `addressClosed`), the pause (`fetchingPause`), whether a file is released (`useOf`), which documents an address has (`documentsAt`), a person's names (`entitiesNamed`), a meeting expected (`expectedMeetings`, asked as the team), what a policy says. **Whose words:** a proposal taken up keeps the machine's mark in `from`; `FOLLOW_TEAM_TEXT` reads it there.

**What a copy put back knows.** All of F1 to F14 but: marks, open proposals, claims and the feed of holds, which never travel; and a capture then under way, whose look reads "not sent" and whose address is asked again. The browser of the member behind is judged anew. The queue of what waits is made from the looks. Nothing is told or handed on twice only if some things travel that the contract doesn't name (§5, H).

## 2. What goes through states

A state is written in one place for each table, and one test walks it. *Marked last* is the rule for all: consequences first, each found again by its own key, then the mark.

**T1. A follow.** Kept: `standing`, `stopped`, `ended`, `expunged`. Paused, gated, closed and "member gone" are F2's answers, never states.

| From | By | To | With it |
|---|---|---|---|
| none | `followSubject`, `acceptFollow` | standing | due at once; `made` |
| standing | `stopFollow`, "stop" to a question | stopped | the reading under way is cut |
| standing | its day passes | ended | at once by F2; the upkeep, or the act that comes first, writes `ended` once and cuts the reading |
| stopped, ended | `followSubject`, `acceptFollow` | standing | a day that passed is first written `ended`; then the subject, settings and member as asked; due at once |
| any | `changeFollow` | the same | a body's reading is cut, not whole; the rows of dropped listings are "gone" |
| standing | `takeOverFollow`, `setFollowEnd` | the same | a reading goes on |
| any but expunged | expunged whole (A) | expunged | nothing leads out |

**T2. A policy's watch.** None → standing (the upkeep, by F12) → over (F12) → standing again if F12 comes to say so: a superseding norm withdrawn, a newer text held. No member moves it but by `takeOverFollow`.

**T3. A reading.** Under way → waiting (all asked, something not judged) → settled; or cut, which is settled and not whole. A cut reading writes only what was already judged. The turn goes on being taken while an earlier reading waits; readings are settled in order. Settled and cut lead nowhere.

**T4. One look.**

| From | By | To |
|---|---|---|
| planned | asked through capture, under the claim | asked; or `not_sent`, `held_back`, `refused`, `unreachable`, `not_taken`, `not_followed`, `removed`: judged |
| asked | bytes equal to F5's | judged, `unchanged`, with no wait for a verdict |
| asked | other bytes | waiting: `capture`, then `safety_check`, then, for a policy or a page, `reading` |
| waiting | released | judged by F7 |
| waiting | a threat, or no scanner could clear it | judged, `held_from_use` |
| judged, `held_from_use` | released later | judged anew by F7 (§5, F) |
| waiting | its document is expunged | judged, `version_removed` |
| waiting | acquisition can't read it to the end | judged, `undetermined`, `not_readable` |
| planned, asked | the reading is cut | gone; a document that still arrives is the team's, by capture, and no look here |

**T5. A removal at one address.** There → first 404 or 410 (stated) → confirmed by another at least 24 hours on, with no look and no given copy between them that found it → there again, which writes `unchanged`. Judged by when, so a copy given late may undo a first one.

**T6. Counts, and what puts each back**

| Count | Up | Back to none |
|---|---|---|
| `failing.times`, `since` | a settled reading that read nothing at any address, for the source's reasons or the file's | any reading that read one address, a member's own or a given copy too |
| `failing.heldBack` | the same, when only the team's pacing or browser held it | the same |
| failures of one address, for the archive | a failed ask of the publisher | the publisher's own answer; never an archive's |
| turns passed | worked out by F2; each reason is noted as it begins | `not_read` is written once as the next reading begins, by whomever, a given copy too |
| `BodyProgress` | the reading's own rows | each new reading |
| the browser never read | the member behind presented, and none was kept | that member's reading alone; a takeover |

**T7. A link.** Open → due (plan closed or promises met, F10 empty, F11 somebody, the watch running) ⇄ not due → answered → nothing. Open or due → taken back → nothing. Its watch ending takes the question away and keeps the link. "Keep" is written only after the owner of the watch took the day; a refusal leaves the link as it was.

**T8. A proposal, a flag, a portal's entry.** Proposal: open → taken up or set aside → expunged; open → expunged. Flag: open → cleared; beside it, its note: held → expunged, in either. Entry: listed → gone (its page lists others and not it, or was taken out) → listed again, and told again only if it was gone. A page that lists nothing moves none.

## 3. One spelling

- **Address:** kept as the member wrote it, compared by `normalizeAddress` alone, which leaves the path's case, a last slash and escapes as they are. Never compared raw. Google Drive's and an archive's forms are capture's matter.
- **Identifier:** kept as the register writes it; for F3 and for "stands in the address" compared trimmed, unescaped and with letters folded, and it must stand whole in the path or query, never in the host or inside a longer number.
- **A row's key:** the text as the file writes it, a number never through a floating number; the field's name exactly.
- **Ids:** `FOLLOW`, `PWATCH` and an interest's id all come under the kind `follow`; one function reads which by the prefix. A marked thing is kept by its id alone; the kind sent with it is only checked.
- **Documents:** told, seen and expunged by id; "the same bytes" by digest. One capture may be two documents, one of them limited.
- **Days and instants:** a last day and "one item a day" in the team's zone, a period in the body's, `taken` by `kernel/grammar`'s reader of instants alone.
- **A person's name in an address:** by F3's unescaping and `entitiesNamed`'s folding.

## 4. Where two acts meet

| Acts | What must come of it |
|---|---|
| The turn, `readFollowNow`, another member's | one claim for each follow; the second answers the reading as it stands. The claim's key is the id, never an address |
| `giveReading` while a reading goes on | taken at once and settled in its place by when it was taken; the look under way is judged after it. The next turn counts from the later of the two |
| Stop, change, an end or expunging while an answer is on its way | each reading keeps which course of the follow it is of; an answer to an older one writes nothing here |
| Taken over, or the member gone, in the middle | looks made keep their member; the rest goes as the new one, or waits |
| Two members follow the same thing at once | one follow; the second is told `stood`. Decided in the transaction, by F3 |
| Accept with accept, decline or expunge | the first decides; the other is `proposal_unknown` |
| A document is expunged while it is judged or handed on | judging reads files outside a transaction and writes only if both documents are still held |
| Handing on (in the scope of meaning) and settling (in the corpus) | no transaction spans both: hand on, then mark. Run twice it writes nothing twice, since `importSourceRows` and `importSourceLines` know a row by its identifier |
| The period changed before handing on | time asks `followReader` and refuses; what it no longer covers isn't told as left out |
| A policy limited, released or superseded meanwhile | F1 and F12 are asked as each thing is told, never kept |
| Two links of one watch answered at once; a plan opened again | the second answer meets `link_answered` or `not_asked`; F10 is read in the act |

## 5. What the contract contradicts

### To settle before code

**A. Point 2: a follow can't be expunged whole.** `9vk4q9`, `2tmbhk` and `etn4a5` ask it, and the contract says the address is "not reached here", also in `slice/looks`, whose contract on `claude/p11-looks` now holds a followed address as that act's and removes it (`forgetLookWords`). `FollowWordsItem` becomes:

```ts
/** What holds words a member wrote here, as an expunging names it:
 *  - of a follow, what it said `earlier`: all that it said before what it says now, and why it was ever stopped; or the
 *    `whole` of it: what it says now too, its address and the identifier it reads among them;
 *  - an item flagged for a second look: the note of every flag on it, open or cleared;
 *  - a proposal, whether open, taken up or set aside: all of it. */
export type FollowWordsItem =
  | { readonly follow: string; readonly what: "earlier" | "whole" }
  | { readonly flagged: MarkedItem }
  | { readonly proposal: string };
```

In `expungeFollowWords`, the paragraph "Of a follow every earlier version … is gone already" becomes:

```
 *  Of what a follow said earlier, every version before the present goes whole, since the record can't tell which of them
 *  said it, and every reason in its history, to which this act is then added; the proposal it was taken up from goes
 *  with it. It is read on as it was, for whom it was. What may be corrected of what it says now is first corrected by
 *  `changeFollow`; this then removes what it was.
 *
 *  Of the whole of a follow, that goes too, with its address and identifier and its present version. The follow ends
 *  there and is never read or set going again. In the same transaction go what its readings and looks keep here, the
 *  notes of flags on it, and the address in every look and request made under it (`slice/looks`' `forgetLookWords`,
 *  `intake/capture`'s `forgetRequestsUnder`). From then on it is in no list, no item and no search, and every act and
 *  read answers `follow_unknown` of it, but for two: `followHistory` still says, to whoever could see it, who did what
 *  to it and when, this act last; and a plan's link to it stays, as ended. To follow the same thing again is another
 *  follow. The documents it brought in are the team's and stay, each with the address it was captured at, until it is
 *  expunged itself: a screen shows them before the act (`followLooks`), since nothing here names them after it. Events
 *  and lines it led to stay.
 *
 *  A policy's watch holds no member's words: named here, it is answered `nothing_to_expunge`. A proposal expunged goes
 *  whole, is open no more and is never taken up. A note on a document that is itself expunged is gone already.
```

`FollowEntry` gets `{ did: "words_expunged"; what: "earlier" | "whole"; ground }`. In its hold paragraph: "a hold on the follow, on the item flagged or on the project of a proposal, and any hold in the team for a follow or a proposal of no project, or for an entity flagged".

*Beneath:* capture and fetch keep the address of a request that brought nothing in (`requestsUnder`, fetch's attempts), and offer nothing to remove it. Needed in `intake/capture`, which has fetch drop the address where nothing else asked it: `forgetRequestsUnder(capturing, tx, act, ground, by, hold)`, shaped as `forgetLookWords`. Until it stands, the promise can't be kept, and the text must not claim it.

*How:* `kernel/record`'s `deleteBundle` (its reason a code, since it stays for good), then `expungeHistory` of every version, in one transaction. The project stays on a row of following's own: the focus reader is still asked, and `wholeRestriction` tells who could see it.

**B. Point 3: whose hold it was.** In `followWordsExpungedUnderHold`, "in which project (…)" becomes: "what the hold was asked of (`over`): the follow, the item flagged, or a proposal's project; `null` where any hold in the team covers it, as for an entity flagged or a proposal of no project". The field `project` becomes `readonly over: Id<string> | null`. An id is enough and is no word of what was removed: a flagged thing may be held by its project, by several, by an action that names it, or itself, and only `slice/action` can tell. So its `RemovedUnderHold` (a contract with no code yet) gets `readonly over: Id<string> | null`, "the thing the hold was asked of, by which its placers are found as `holdCheck` finds them; `null` where the source states `project` alone, or where every hold covers it". Otherwise the act is still told to every placer or to none.

**C. Point 4: a note removed reads as no note.** `SecondLook`: "their note, `null` once it is expunged, and then by whom, when and on what ground":

```ts
  readonly note: string | null;
  readonly expunged: { readonly by: Actor; readonly at: Instant; readonly ground: ExpungeGround["ground"] } | null;
```

*Its like:* `MarksTold.flagged`, the same two fields; and `slice/find`'s `Marks`, whose `note: string` won't take them. The three change together (a notice to `slice/find`, and the words).

**D. A hold and a follow of no project.** By `5qbxm3` what belongs to no document, project, action or case is covered while any hold stands. But following's focus reader must answer "no project" (`kernel/record`), and `holdCheck` then finds no hold: a confidential expunging goes through under one. Asking the whole store doesn't help: `expungeHistory` takes only an answer asked of that bundle. In `slice/action`, `holdCheck` should say: "of a member's standing act that belongs to no project, such as a follow, a watch or a request, whether any hold stands". `slice/operations` needs the same.

**E. A look whose document was expunged.** `followLooks` leaves out a look that names a document the call may not see. An expunged one nobody sees, so the look, its reading and the fact that anybody looked would vanish, against `sygewt`. Add at `FollowReading`: "A document expunged since counts as seen by whoever could see it, and is named by its id alone", as `slice/looks` has it. `wholeRestriction` answers it.

### In this contract alone: words to add, technical

- **F.** At `FollowReading`: "A look whose file was held from use, and is released later, is judged then against the version served just before it." Else the next look finds the same bytes, and the change is never told.
- **G.** `policy_over`, `PolicyOver`: superseded "by a policy that everybody who sees this one may see" (item 406 (f)).
- **H.** `FOLLOWING_PACKAGE`: exported too are "what a portal and a body's lists said before, the rows left out, by their place in their document, and when each stated interest was last read". "Proposals not yet taken up" never are: one set aside is then lost in a copy, though `b386fv` keeps it, so say "proposals still open".
- **I.** `IdentifierUnnamed`: "or does not stand whole in the address's path or query".
- **J.** `giveReading`: "the next turn is counted from it, or from a later look".
- **K.** `acceptFollow`: "The project is the proposal's own; an edit that names another is refused `project_unknown`". Else a hidden project could close what everybody sees, which `kernel/work` leaves to this contract.
- **L.** `act_required` stands without `fetching_paused`: a pause stops nothing that a member does.
- **M.** Citations: flags rest on `2aj7dr`, which came after the contract; `rrsk3k` has an old title.

`watchedReader` "answers as the one of operations": each look of the span, its first included, must have found the address unchanged. The old mend let `first` and `changed` begin a span; don't carry that over.

### Possibly Bob's: what members see or may do

1. **A project's follow expunged whole by one member:** it leaves everybody's list with no item, and only its history says so. *Recommended,* as with every other expunging. The other way is an item to its project.
2. **Who may:** any contributing member who sees it, joined or not, as the contract has it for words. The whole of a follow also stops the project's reading. *Recommended:* keep it, since anyone may already stop one.

3. **K, above:** a proposal can't be taken up for another project; the member follows it there by their own act. *Recommended.*

None holds up the build.

### The old code's faults, and what makes each impossible

None on `faults-on-main.md` is named for this package; those known stand in `s-following-verify.md`.

- **Rows** (V1, V2, V8, V9, V23: the wrong list, an outage as removals, cost by the square, a repeated key, rounded numbers): F7 alone reads them, given the key, and holds the bounds.
- **Portals** (V3, V4, V19): T8; an entry's row belongs to its listing's document and goes with it.
- **Watched when it wasn't** (V5, V10): F5 by time; F2 and F13 for "also watched".
- **Left out and never tried again** (V6): the document's row stays `left out` until handed on, and the next whole reading takes it.
- **An old reading, lost reasons, another's browser** (V7, V11 to V13): T1 and T6. **Asked twice** (V20): the claim.
- **Identifier and date** (V14, V18): §3. **A hidden follow changes an answer** (V15): F8 asks with the reader's sight. **A matter's own status** (V16): F7 is told which fields count. **An uptake in no history** (V17): T8, taking up always writes to the follow.

*Likes to look for:* a source gone back to an earlier text (faults 17 and 18) is a change by F5, though no document is new; a seat's capacity and an entry's kind are now in the profiles (`OWED.md`: `member_types`, `register_words`).

## 6. How it is divided for building

**One package.** The only clean line would take out watches and plans, marks, flags and meetings, about 35 KB of contract with its own opening. *Cost:* a slot upward for `reliedOn`, F2 and F8 asked across a contract, a canon entry, and changes in plans, find, standing, the words and the root; and the rest would still be about 95 KB. Not recommended: this one can be read in the halves below.

| | Section | Shares | Expected source |
|---|---|---|---|
| 0 | Shared: tables, ids, spellings, F1 to F4, F9, F13, the claim and the course; then the changes of §5 | everything | 50 KB |
| 1 | Rows: reading any text, keys, comparing (F7). No sight, no clock | 0 | 80 KB |
| 2 | A reading: planning, asking, T3 to T6, judging, writing on the document, given copies, the fetching consumers, interests' turns | 0, 1; F5, F6 | 90 KB |
| 3 | A body's lists and records; handing on; rows left out | 1, 2 | 60 KB |
| 4 | Acts on a follow, lists, history, proposals, expunging (T1, F14) | 0 | 60 KB |
| 5 | Policies (T2, F12), portals, meetings | 1, 2 | 45 KB |
| 6 | Watches and plans (T7, F10, F11), marks, flags | 0, 4 | 40 KB |
| 7 | Items (F8), offered readers, export and a copy put back; then the wiring and the words | all | 45 KB |

Order: 0; then 1 and 4; then 2; then 3 and 5; 6 beside them; 7 last. About 470 KB of source and 300 KB of tests: a guess from the ratio in capture, acquisition and the docket.

**Rows and holds.** A row that a member's expunging removes has the follow as its bundle column; one that holds what a document said has that document. `kernel/store` throws otherwise. So a proposal's row carries its project while open and the follow once taken up, a flag's row its item. Rows left out keep a place and a reason; key and name are read from the document on asking.

**To be settled before code:** what `kernel/record` lets a team-wide bundle restricted to a project do on deletion and after; how a watch learns from norms, in another scope, that a policy ended; what capture's `requestsEnded` gives for an order whose act is gone; what `textStatesOf` says of a text that will never come.

## 7. Tests worth writing first

1. **T1 to T8 walked from the tables,** each transition, and each act tried in each state that has no row for it.
2. **F1 and F8:** every answer, item and count, equal field by field, with and without a hidden project's follow, link and proposal on the same things.
3. **F2:** one table of circumstances (two and three together), asked through the list, the mandate, the consumer, the items and `followReader`: all agree.
4. **F5 and T5:** looks and given copies in every order of arriving against when they were taken; a source that goes back.
5. **F7:** pairs of versions by form: outage, empty, key lost, repeated, long numbers, a list of fields longer than the rows.
6. **A to D:** after an expunging of the whole, no word of the address or identifier in any table of following, looks, capture's requests or fetch, nor in an export; the history says it. Under a hold on a project, on an action, on the item, and on something else, for a follow of a project and of none.
7. **§4's first three rows,** with the answer arriving after the other act.
8. **A copy put back** at each state of T3 and T4: nothing told or handed on twice, nothing left waiting for ever.
