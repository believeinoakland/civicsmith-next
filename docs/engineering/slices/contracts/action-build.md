# `slice/action`, written anew, with litigation holds taken out: the design before the code

24 December 2026, for the building sessions and their workers (harvest map §6 items 482, 483, 496, 497, 517). Read: the contract whole, its canon and notes, `faults-splitting.md`, the designs beside this one, and the items used of the packages beneath. The thrown-out code was not opened; nothing was run.

**In short.** Holds come out cleanly, into one package, `slice/litigation-holds`, above `slice/action`. One point of the settled line is wrong: the mark of pressure *on a reply* stays with the reply, as the docket's stays with its filing (§6). Nineteen facts need one holder, ten things a table. Sixteen points of the contracts are listed (§5), nine to settle first; one may be Bob's (C5).

**A** is `slice/action`, **H** `slice/litigation-holds`.

## 1. Facts asked for in more than one place

### Holds (H)

**H1. Does a hold reach this thing, whose, and how?** `reach(target, at) -> { hold, how }[] | null`, over the holds that stood at that instant.

| `target` | Reached by a hold on | `how` |
|---|---|---|
| a project | it | named |
| | a case of it | kept |
| an action, or a bundle that is for one (`registerBundleAction`) | the action, an entry of it, its project | named |
| | a case of its project | kept |
| a document | an action, an entry or a project one of whose actions names it (A6); what prompted a hold (C5) | named |
| | a case of that project | kept |
| any other bundle, and the two above as well | each project `focusOf` answers | named |
| | a case of such a project | kept |
| a bundle for which `focusOf` answers none, and which is no document, no action nor for one | every hold | kept (C1) |
| the whole store | every hold | kept |
| what the record or a source can't tell | every hold | untold |

Everything about holds comes from it:
- `holdCheck`: anything at all is `true`. No hold standing anywhere is `false`, asked first. `null` only if H's own table can't be read.
- `publicationHeld` and case signing's `HoldsReader` (C2): only `named`, or a hold on that very case, stops; otherwise `null` if anything is `untold`.
- who is told of a removal (H4), and `beforeReleasing`.
- *Never:* the caller's sight; a second list of what a hold covers; `false` for what can't be told; a hold on one case stopping another case's set time.

**H2. May this call see this hold, and act on it?** `holdFor(ctx, id, "look" | "act")`, by what the hold is on: an action or entry by A1; a project by authority's position reader; a case by `CaseReader`. An act never goes by "opened by a published case" (C6). *Never* a refusal, page, count or preview that differs for a hold the call can't see. The one exception is `unseen`, for administrators: each placer once, whatever `on` names, never how many holds.

**H3. What did members say of this legal threat?** `answerTo(pressure)`, T7: for `PressureListed.hold`, `holdUnsaid`, the To-do and `NoHoldToDecline`.

**H4. Whose hold did a removal fall under?** `placersFor(removed)`: `reach(over, at)` at the instant of the removal, since a hold may be released before the consumer runs. The item goes out on the ground "unlawful to hold" alone (`5qbxm3`), to those placers and whoever administers now. *Never* what was removed, nor its project.

**H5. Where is pressure, and what does it say?** The holder of the thing marked: A for an entry, the docket for a filing, H for what came outside any action. `pressures` and `pressureOf` give the three one form, each under the call's sight. On an entry or filing taken back it is pressure no more.

### Actions (A)

**A1. May this call see this action, and act?** `actionFor(ctx, id) -> { reads: "sees" | "opened" | "outline", acts } | unknown`, the only door to an action, entry, date, promise and proposal.
- `sees` is `kernel/record`'s restriction to the project; `opened` is `registerOpened`'s answer, for looks alone, never of a counsel matter's, and `null` is closed; `outline` is for `projectActions` alone.
- *Never:* `opened` for an act, H's included; a position code before sight; a filter, page place, total, `followedBy` or `openWithOffice` that differs because of an action the call can't see.

**A2. May this call see what an action names?** `Eyes(ctx)`, made once a call, as `determinations-build.md` F2 has it. Asked for all it rests on, addressees, outlets, partners, holders of offices, norms, documents, the step, plan, matter, what arose, what it follows. `breachStands` applies no sight, so `determinationOf` is asked first. *Never* which or how many are withheld; "nobody holds the office" where the name is withheld, without `withheld`.

**A3. Which entries count?** `standing(action) -> entries`, those not taken back, in the order things happened (`at`, then recorded). An expunged one counts still.
- *Asked by:* the state (T1), `AddresseeFixed`, `EntryHeld`, counts of `responsesOf`, `replied`, `projectActions`, `outwardActs`, the timeline, `openRequestsFor`, `noneExistsReader`, `requestsSent`, `requestsPursued`, `actionReader.answered`, `responsesAfter`, clocks said by an entry, pressure.

**A4. Is this reply the addressee's own?** `ownWords(entry)`, from `saidBy` alone. Asked by the move to `active`, `responsesOf`, `openRequestsFor`, `answered`, `noneExistsReader`. *Never* from where it was found, or who issued the document.

**A5. Which sending does it answer, and is one unanswered?** The entry named, else the last standing one sent before it. One sending is waiting, answered or recorded as unanswered, never two of these.

**A6. Which entries name this document?** One index, from a document to entries and to receipts, each with whether the team sent it. `ownActsReader` and `ownSendingCheck` take what was sent and stands, never a receipt; H1 and the `restingReader` (C9) take every entry, those taken back too, since they stay readable.

**A7. May this be in anything published, or told to the invited?** `mayGoOut(action)`: something sent stands, it isn't confidential, and `CounselMatterReader` answers `false`. Asked by `outwardActs`, the risk with it, `openRequestsFor`, `projectActions`, the timeline; and by `slice/escalation`, for an action attached, so it becomes an item of the contract. What can't be read stays in.

**A8. Does something carry the claim of a breach?** `claimStands(actions, action) -> "determination" | "override" | "ungrounded" | null`, the first that fits, `null` where it claims none; over what it *rests on*, never what it only advances. It asks no caller, and is an item of the contract: `slice/filings` judges an approval by it (its C9).
- *Asked by:* the start, `beforeStarting`, the changes `rests`, `claims_breach` and `to`, `carriedSince`, `basisMoved` and its item, `discloses`, the published risk. `ungrounded` arises after the start, by a determination that falls; it stops no recording.
- `discloses` keeps an override as long as the action claims the breach, a determination since or not (`xqks2a`: never let it "disappear from what is prepared").

**A9. Which risk governs?** `governs(ofKind, stated)`, once, for `TierShown` and the published risk.

**A10. What does the profile say of this kind now?** `kindNow(kind)`: tier, whether it seeks evidence, thanks, venue, stages, statuses, rules for dates, guide. A kind no active profile has any more still reads, with tier and stages `undetermined`. *Never* a kind's word compared elsewhere, `records_request` included.

**A11. When is it due, and how does it stand?** `dueOf(eyes, clock)`, over `substrate/time`'s `dueDate`, and `clockNow(clock, due, now)`, T3. One zone, from the answer. Asked by every read of dates, `next`, the file, the glance, `openRequestsFor.closes`, the consumer, `holdsDay`. A refusal or `when_stale` is `undetermined`. *Never* a stored day.

**A12. Who tells of this date?** `teller(clock, member)`: the adopted duty where that member would be given its item, else the step's day through this action's clock, else the action (C8). For `toldBy`, the Noticed item, `holdsDay`.

**A13. Who is told?** `toldOf(action)`: the contact, else the starter, each while they may see it and are active; else the project's active owners; with no project, all who see it. For a passed date, a basis that moved, and who left.

**A14. Whose words, and are they gone?** `written(act, slot, eyes)`, as `determinations-build.md` F10: one row for each slot, and no copy in the record's notes, history, an item or a feed. An office's own words (`officeSays`, `exemptions`, a fee's basis, `notQuotable`, a receipt's `on`) are slots of the entry. The one copy elsewhere is an approved file's, reached by C13.

## 2. What goes through several states

**T1. An action's state (A).** Kept as a fold over its log, never patched: begin at `planned`; take in the order recorded what stands.

| Event | From | To |
|---|---|---|
| a sending stands, a reply owed | planned, active, awaiting | awaiting |
| a sending stands, none owed or nobody said | planned | active |
| `reply_owed` set to true, the last sending unanswered | active | awaiting (C10) |
| `reply_owed` set to false | awaiting | active |
| the addressee's own reply, answering the last sending | awaiting | active |
| `moveAction` | planned, active, awaiting | active, awaiting, resolved, abandoned; not to where it stands |
| `moveAction` | resolved, abandoned | active alone |
| anything recorded | resolved, abandoned | no change |
| an entry taken back, the action open | any | the fold anew; `planned` if nothing sent stands and no member moved it since |

A silence recorded moves nothing: `awaiting` stays until a member moves it. *Whose move:* planned and active ours, awaiting theirs, ended nobody's.
- *Ending, in one commit:* items of passed dates and of a moved basis end; reminders stay. *Reopening:* a date that passed meanwhile is told, once; the fold begins at `active`, from that act.

**T2. An entry (A).** Standing; taken back, for good. Expunged is apart, and either may be so. *Taking back, in one commit:* T1; its date and those it states read `taken_back`; its layout, "not quotable" and pressure count no more; feed `taken_back`, by which a letter in `slice/filings` is unsent again (its C3); the addressee is free where nothing sent stands; in H the To-do for a hold ends. *Not undone:* a project, question or matter opened from it, a docket filing, and a product tied to a step (C11).

**T3. A dated entry (A).** Kept: open, met on a day, waived. Read, the first that fits: `taken_back`; `waived`; `met`, or `met_late` only if after the latest day it may fall on; `nothing_owed`; `undetermined`; `overdue`; `possibly_overdue`; `pending`. `settleClock` goes open → met or waived → open. *Told as passed* once for each date; again only if what it is counted from moved it later and that passed too. The act `date_passed` in the history is the mark, since it is exported and a position is not.

**T4. A reminder (A).** None; set; come; answered by a new day, or by none, which is kept so that `takeReminder` finds it. It ends too when its member no longer sees the action, or the date is settled or taken back (C7).

**T5. What came back for a step (A).** To tie; tied; given up, where the step is gone. By `action-step-products`, never in the member's call.

**T6. A hold (H).** Stands; released, for good. *Placing* writes the hold alone. *Releasing:* the row in one commit, with what is owed: `draftHoldReleased` for its project where it was on a project or case, and one item for placer and administrators. The consumer does what a stop left. Expunging its reason changes no state.

**T7. A legal threat (H).**

| Reads | Moved by | To |
|---|---|---|
| nobody said | `placeHold` naming it | stands |
| nobody said, released | `sayNoHoldNeeded` | not needed |
| stands (one is enough) | the last such hold released | released: nobody is asked again |
| not needed, released | `placeHold` naming it | stands |
| any | the mark made another kind, taken off, or its entry or filing taken back | no threat; the To-do ends |
| no threat | marked `legal` again | what it read before |

**T8. Pressure outside any action (H).** Marked; said to be none, and then not listed; marked again.

**T9. A removal under a hold (H).** Read from its source; owed to whom H4 says; told; done. What is owed and the source's position are written in one commit; `(source, position)` is its key.

**T10. A proposal (A).** Held; taken up; set aside, for good. One naming a thing since gone or limited is answered as unknown.

**What a copy put back knows.** Kept: actions, entries, dates, promises, history; holds, pressure, "no hold needed". Lost: reminders, proposals, positions, what was owed. So both packages offer a rebuild (C12): feeds go on past the last position given; H sets each source at its end, so nothing old is told again. What was owed at that moment is lost; the act still records it.

## 3. One spelling

- **A document:** its id in the record, never its address or digest. A redacted copy is another document.
- **What a hold is asked of (`over`):** the id given to `askHold`, letter for letter; `null` is the whole store.
- **An action, entry, date, hold, pressure:** by the id kind's own reader. An act's id carries its package, so `expungeFromAction` never takes one of H's.
- **An office, outlet, organization:** resolved at each comparison to the live entity; kept as given.
- **A law:** its `LawKey`; two with the same level, norm and trimmed citation are `too_many`. **A basis:** `{ kind, id }` with `as`; the same thing may be rested on and advanced, the same twice is `too_many`.
- **A day:** `YYYY-MM-DD`. "Today" is the office's or venue's for a date, the team's for a reminder and an act.
- **An amount:** one canonical decimal, the currency in capitals. **A proposed date:** a digest of the rule, office and start.

## 4. Where two acts meet

Every act: read and judge, wait for what must be waited for, then in the transaction read again without waiting, compare, write.

| Pair | Must come of it |
|---|---|
| two recordings on one action | both land; the state is the fold of both |
| the same document recorded twice | the second `entry_held` |
| `takeBackEntry`, and a reply, date or silence naming the entry | taken back first: `entry_unknown`; second: both land, and the other reads as T2 has it |
| `moveAction` to an end, and a recording | moved first: recorded, the end stands; second: `action_moved` |
| a change with `seen`, and any other change | the second `action_moved`; an entry, date or promise moves no `seen` but where it changes the state or a layout |
| `createAction` or a claim ticked, and the determination falling | judged again inside: refused, or made and then told by the item |
| `recordNoResponse`, and the reply arriving | the reply first: refused (C10); the silence first: both stand, and the sending reads answered |
| `recordReceived`, and its follower | the reply is committed first; a follower that throws refuses nothing |
| **placing a hold, and a purge or confidential expunging** | `askHold` asks again if anything was written; H's answer waits for nothing, so the hold lands first and it is refused, or second and covers what is left |
| **releasing, and an expunging on another ground** | told by who held it at the instant of the act |
| releasing, and placing another on the same case | the drafts' reader is asked anew before anything goes |
| `sayNoHoldNeeded`, and `placeHold` naming the same | the hold stands, in either order |
| `expungeFromAction`, and a text approved from it | the copy goes first (C13); approved between the two: `slice/filings` judges in its transaction, and A asks the slot again before it ends |

## 5. What the contracts contradict

**Settle C1 to C9 before the code that rests on them.** New codes go to `edge/words`.

- **C1. What belongs to no project escapes every hold.** `holdCheck`: "`false` while none stands anywhere", else covered only by "the projects it belongs to". `5qbxm3`: "What belongs to no document, project, action or case … counts as covered while any hold stands in the team". A follow, question or plan of no project has a focus reader that answers "none", so a confidential expunging goes through (`following-build.md`, D; `slice/plans` promises the opposite). *Should stand:* "or, while any stands, the bundle belongs to no project and is neither a document nor an action nor for one, or its projects can't be told": D made general, so that no list of kinds is kept. *Cost:* one hold anywhere stops that for all such things. A single-bundle purge asks the same check and waits too; that keeps more, not less.
- **C2. The slot for a set time can't be filled.** `publicationHeld(actions, project, of)` is for "the package that publishes at a set time"; but `slice/case-signing`'s `HoldsReader` also gives `carries`, "each document and observation it publishes and each action it states". *Add* in H `publishingHeld(holds) -> HoldsReader`: "`true` where a hold on the project, that case or a carried action stands, or one that reaches something carried otherwise than as a hold on another case of the project". `publicationHeld` stays, for drafts and for prepared texts (`case-preparation-build.md`, C8).
- **C3. Whose hold it was isn't told.** `RemovedUnderHold` has `project` alone; sources give a project, a thing's id, or nothing (`slice/understanding`, `slice/looks`). *Should stand:* `readonly over: Id<string> | null` in its place: "what the hold was asked of, by which its placers are found as `holdCheck` finds them; `null` for the whole store" (`following-build.md`, B). Every package has that value as it asks. *The root can fill it today* from capture, inquiry, publication, determinations, case drafts and preparation, projects, authority, guides, operations (their project or bundle), looks and `intake/sources` (whole). *Must add `over`:* following, content, registers, contradiction, docket, docket-signing, import, steps, understanding's three; the unwritten by contract, the others when next changed. Until then the root gives `null` and every placer is told: too many, never too few.
- **C4. A source's end reads as its start.** `RemovedUnderHoldSource`: "after an opaque position (`null` for the start)" and `next: string | null`, with nothing said of the end. `null` at the end has everything told again. *Should stand:* "`next` is the position to read after, the one given where nothing followed". The same for `actionsChangedAfter` and `responsesAfter`.
- **C5. Possibly Bob's: the threat itself isn't kept.** `placeHold` covers "the action whole, with every document its correspondence names". A hold prompted by a letter recorded outside any action, or by a docket filing, doesn't cover that letter: it may be purged, or expunged as confidential, while the hold it caused stands. *I recommend:* "and what prompted it, with its document, and the notices recorded as sent". It only keeps more, as ruling 118 was argued. But what a hold covers is his rule (`zvg7vw`), and a member would meet the refusal. By item 494 it may be followed, and he is asked.
- **C6. Who may act through an opened project.** `registerOpened`: "every op here that looks admits any member's session … No act is opened by it"; `placeHold` and `releaseHold` ask only that the member "may see" the thing. So a member let in to look could release a hold for good. *Should stand,* on both: "as one who may see the project's own thinking, not one let in by a published case". `actionOf` can't tell the two apart: A *adds* `sightOf(actions, ctx, id) -> "sees" | "opened" | null`, for an action's or entry's id.
- **C7. A reminder that can't be ended.** Its To-do "leaves by `remindMe`", which refuses `clock_settled`. A date met after its reminder came leaves an item nobody can answer. *Should stand:* "`null` is always accepted; settling or taking back a date ends its reminders". `dt26kx`, "fires as asked", is read of a date still open.
- **C8. Some reads can't answer at once.** `actionOf`: "answers at once, so that it may be asked within a transaction", with `ActionShown`. In that are `next.toldBy`, which needs an occurrence, derived by a promise, and `another_team`, which needs `determinationWhole` (`determinations-build.md`, C4).
  - *Should stand:* `actionOf` returns `ActionHeld`: `ActionShown` without `next`, a disclosure of another team naming the determination alone; *add* `actionWhole`, a promise.
  - `slice/determinations` *adds* `successOf`, at once: `createFor` must judge a success record inside a transaction, and only the op `readSuccess` exists.
  - `substrate/obligations` *adds* `startedBy(obligations, ctx, source, item, asOf)`, a promise of the occurrences one trigger item started: nothing leads from an entry to its occurrence today.
  - "None is raised where an adopted obligation's own item tells it" holds "for whoever that item would be shown to"; else who can't see the duty is told nothing.
- **C9. Nothing tells capture that an entry rests on a document.** Entries and receipts name documents in rows, by no edge, and `72kdx3` refuses a limit "where something outside those projects rests on it". *Add* `restingReader(actions)`: "the entries, of actions seen by somebody outside those projects, that name one of the documents"; H likewise.
- **C10. States left unsaid** (T1, A5). (a) `reply_owed` set after a sending changes no state by the text, so a reply is owed and the action reads "ours". *Should stand* as T1. (b) `recordNoResponse` takes "the sending nobody answered" and has no code for one that was: *add* `AnsweredAlready`. (c) `EntryHeld`: "another entry of the action *that stands*".
- **C11. A reply recorded by mistake stays the step's product.** `takeBackEntry`: "counts for nothing from then on"; `slice/steps`' `recordProduct` ties for good, and `untieProduct` answers `tie_recorded`. *Add* in steps `productWithdrawn(steps, step, product)`, for the package whose act tied it.
- **C12. No rebuild,** though "positions only increase". *Add* one in each package.
- **C13. What `slice/filings` asks** (its C9 and C13). Taken in, with two changes.
  - *Single reads,* each at once and by the call's sight: in **A** `entryOf` (with its pressure) and `clockOf`, which leaves out `toldBy` (C8); in **H** `litigationHoldOf`, and `pressureOf(holds, ctx, from)`, which answers for all three places, since a packet takes pressure from any.
  - `claimStands` is **A**'s (A8), with a fourth answer, `null`, for an action that claims nothing.
  - *Words copied:* `registerWordsCopied(actions, name, empty)` is **A**'s; H needs none, since nothing of its words is copied into a file that is kept. But `empty(tx, acts, ground)` "in that act's own transaction" can't work: `kernel/store` takes an answer asked of one bundle only for rows of that bundle, and an approved file is its text's. *Should stand:* `empty(ctx, acts, ground, reason) -> Promise<Outcome<true, HoldInPlace | HoldUnknown>>`, called within the member's own call **before** A removes anything, each text's hold asked by its own package. A refusal refuses the whole; after a stop the words still stand here, and the act repeated passes over what is gone (as `projects-build.md`, C14). Acts are named, an entry's among them.
- **C14. H can't read the docket's marks at once.** `DocketMoved` "names no member", the To-do goes "to whoever marked it", and only the op `readFiling` tells. *Add* in the docket `pressureOf(docket, ctx, filing)`: the marks, the latest first, with their kind, note, member and instant, and the case and project; the consumer asks under `whole`.
- **C15. `beforeReleasing` is silent about the last hold.** With C1 its release frees all that belongs to no project: *add* `"no_project"` to `KeptByHold`. And `litigationHolds({ on })`: *say* "holds on it, on what it belongs to, and on an entry of it", since the page asks whether a thing is kept.
- **C16. Small.** (a) `ActionStart` lacks `whole: () => CallContext`, for what asks no caller; H's too. (b) `counselMatterReader` answers `true` for an id that names no project: for an action of none it isn't asked. (c) `ActionAct` loses `held` and `hold_released`, which `litigationHolds` tells. (d) *Filing a reply on the docket:* `OWED.md` and the docket's `fileFor` have it in the commit that records the reply; `recordReceived` has no such field, and `action.md` 9 chose `fileToDocket` after it. That stands: a response may now ask the member which arrival it came by. Strike the row; `fileFor` stays for `slice/plans`.

**Known faults.** `faults-on-main.md` has one row on this contract, V35, met since; finding 3 of `contract-findings.md` is C3. The rows of `OWED.md` on holds are met by H1 (a project's id asked as a bundle), T6 (drafts), C3 and C16 (d). The kinds in the thrown-out code (`faults-causes.md`) were leaks, ended by A1 and A2; a rule kept in some places only, by one holder; writes after a wait, by §4.

**Traps, no change.**
- `holdCheck` returns a promise but must not wait: `askHold` asks once more if anything is written, then gives up.
- Any member sees a published case, so any member may hold it, or release a hold on it (`zvg7vw`).

## 6. The division

**One package, not two.** Pressure alone would be some 10 KB of contract. It reads whether a hold stands, and a hold names the pressure that prompted it: two packages would need each other.

**Where the settled line is wrong.** `faults-splitting.md` has all pressure move, `recordReceived` marking it through a slot. A reply and its mark would then lie in two packages, taken back and expunged by two acts, and `EntryShown.pressure` would ask upward. The docket already keeps the marks on its own filings. So: *each marks its own, H lists them all.* One slot is left, `held`.

**H stands above A and the docket,** in the meaning scope; `slice/filings` and `slice/plans` stand above H. No cycle.

| Section of today's contract | KB | Goes to |
|---|---|---|
| opening, binding | 15.1 | written anew in each; `HOLD_ID`, `PRESSURE_ID`, `CaseReader`, consumer `action-holds`: H |
| shared by the acts; addressees; kinds, risk, laws; basis; starting; changing; moving | 28.5 | A |
| what was sent, what came back | 20.1 | A; `askFromAction`'s arm for pressure: H (`askFromPressure`) |
| dates; promises; reading; proposals | 26.4 | A |
| pressure | 4.0 | `PressureAsked`, `PressureShown`, `markPressure` of an entry: A. The rest: H |
| litigation holds | 12.7 | H |
| removing what may not be held | 2.1 | A; H has its own act for pressure, reasons and notices |
| what members are told | 4.5 | `HoldUnsaidCode`, `HoldToldCode`: H. The rest: A |
| for the packages above; slots; readers | 16.9 | A |

About **34 KB for H and 120 KB for A** after §5. A stays large: I found no second clean line, since one act writes the state, the dates and the correspondence.

**Across the line**

| From, to | Outline | Must never |
|---|---|---|
| A, to H | `sightOf` (C6); `entryOf` (C13), under `whole` for the consumer | say `sees` of one let in by a case |
| A, to H | `actionsNaming(actions, document)` and `placeOf(actions, id)`, for an action's or entry's id: each action with its project, asking no caller | leave out an entry taken back; be shown to anybody |
| A, to H | `actionsChangedAfter`, its arm `pressure_marked` with the kind | |
| H, to A | slot `registerHeld(actions, (ctx, action) => boolean \| null)`, for `ActionListed.held`, now `boolean \| null` | tell of a hold the call can't see; read as "none" where it answers `null` |
| H, to the root | `holdCheck`, `publishingHeld`; `registerBundleAction`, `registerRemovedUnderHold` | |
| H, to `slice/case-drafts` | `registerDraftHolds`, `draftHoldReleased` | |

**What each user changes** (contracts only; none has code):
- `slice/filings`: `LitigationHold`, `LitigationHoldUnknown`, `PressureAt`, `PressureUnknown` from H, with its handle; `actionOfFiling` goes to H's slot; C8, C13.
- `slice/plans`: `LitigationHoldId` from H, and a page's holds by `holdsOver(holds, ctx, { project, actions })`, which H offers; C8.
- `slice/escalation`: C8. It and A write out the shape of `RemovedUnderHoldSource`, whose type is H's, so as not to depend on H.
- A loses the handles of the docket and case drafts, and `cases`; `slice/docket` stays for the type `PressureKind`. By the other designs: `PursuitSource` from `slice/aspirations`, `OpenedReader` and `DemandKindReader` from `slice/project-stances`.
- `slice/case-signing`, `slice/case-drafts`, `slice/case-preparation`: the reader comes from H. `slice/docket`: C14. `slice/steps`: C11.
- `app/plane`: one package more; it wires some 30 sources of removals by name, with a test that names every package offering one. `edge/words`: the codes divided.
- *The canon:* an entry for H beside `w16ang`, whose text and keys are divided (`rxpkca`, `6v3f9w`, `5qbxm3`, `756rbf`); "five packages" in its group reworded.

**For the coordinator: one list of removals in `kernel/store`?** It keeps every tombstone with what the hold was asked of, and could answer for all in place of some 30 feeds: the better holder of the fact. I don't recommend it now: a restored tombstone reads "not told", publication removes files that leave none, one act leaves many, and a change there reruns everything. If it is preferred, C3's "must add" falls away, and nothing else here changes.

### Built so

**Order:** C8, C11 and C14 in their packages; both contracts, each read against the whole of today's (rule 13); A; then H. Until H exists every purge and confidential expunging waits, so its section 1 may be written early, on stand-ins for A's reads.

| | Sections, one worker each | Source, KB |
|---|---|---|
| **A** | 0. Spine: A1 to A3, A14, tables, the writer, history, feeds, items' shape, expunging, rebuild (lead) | 65 |
| | 1. What it states: addressee, kind, tier, laws, basis, A8 to A10; start, change, `createFor` | 70 |
| | 2. Correspondence: T1, T2, T5, A4 to A6; recording, layout, links, `recordSentFor`, `responsesOf` | 75 |
| | 3. Dates: T3, T4, A11, A12, the file, `action-dates`, promises | 65 |
| | 4. Reads, proposals (T10), items (A13), and the readers handed on (A7) | 70 |
| **H** | 1. Holds: H1, H2, T6, `beforeReleasing`, the two readers | 45 |
| | 2. Pressure, T7, T8; removals, T9, H4; items, consumer, expunging, rebuild | 45 |

About **345 KB and 90 KB** of source, 200 and 55 KB of tests, estimated from the first build. A by a session, H by a workflow of two writers in line. `edge/words` and `app/plane` last, by a worker each. Whole readings (rule 14): A in three parts, 0 with 1, 2 with 3, 4 with every way out; H whole, its reader given C3's list of sources.

**For the research workers first:** what `focusOf` answers for each kind of bundle that has no project, entities and norms among them, and for what is no bundle, so that H1's last rows are right; whether the scheduler's context sees every project's actions; whether `arose_from` may be written on a project's or question's bundle that A doesn't own, or is a row read from both ends; how a package waits after its commit for the follower; how `openFor` links a question to a row (`SurfacedFrom`).

## 7. The tests worth writing first

1. **H1's table walked:** each row of target against a hold on an action, an entry, a case, another case, a project, and something else; before, during and after; through `holdCheck`, `publishingHeld`, the drafts' reader and H4, side by side.
2. **A removal in each package that offers a feed,** over the real root: one held, one not; who is told, and what they may read of it; the hold released before the consumer runs; the consumer run twice.
3. **One world with and without a hidden project** that has an action, a hold, pressure and a removal: every answer to an outsider equal, but for the administrator's `unseen`.
4. **T1:** every order of three among sending, reply, silence, owed, moved and taken back, against results written out by hand.
5. **A3, A4 and A7 at every way out:** one entry taken back, one confidential, one counsel's, one in another's words, one found elsewhere.
6. **T3** at its edges: an uncertain date, a calendar changed after it was met, an event canceled, two zones; and one date held by step, clock and duty, for a member who sees the duty and one who doesn't.
7. **A8:** a claim through each act that can make or break it, the determination live, fallen, superseded, unseen, only advanced.
8. **A reader let in by a published case:** every look admitted, every act of A and H refused, `releaseHold` first.
9. **Expunging:** one word in every slot and in an approved file, one act, stopped midway and repeated; then every table, version, feed, item and search text searched; under each hold of test 1, on each ground.
10. **The pairs of §4,** each begun before the other's transaction; and a copy put back: no date, hold or removal told twice.

## Decided by the coordinator (Port #11, 24 December 2026, under items 208 and 243)

- **`slice/litigation-holds` is one package** with pressure in it, and a mark of pressure on a reply stays in `slice/action`: this corrects item 483's line.
- **No one list of removals in `kernel/store` now:** the feeds gain `over`. *Tradeoff:* the same field in some 11 contracts.
- The changes beneath (C3, C8, C11, C14) go into one contract round, once the open pull requests on those packages have merged.
- **Asked of `slice/action` since this page was written:** `movedAfter` on the record of actions, for `slice/case-preparation` (its C5 (b)); `courseOf`, an attached action's entries and dates answered at once, and `OutwardActSource` as `{ read, movedAfter }`, for `slice/escalation` (its C6 and C7). All three are taken in.
