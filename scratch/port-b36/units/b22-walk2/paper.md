# walk2: the second round of the first internal walk (Port B #22)
Read against main at c0f0e4c286 and mark.md as renewed (claude/br-walk-words 4a55e5dc78). Nothing was run, no code changed. `ui` = packages/ui/subjects/src, `words` = packages/edge/words/src/words. Go by names where lines have moved. Texts are in English as they go into edge/words.

**Two landings.** Piece 1 = what is of weight 1 and 2, with what is only a few lines beside it. Piece 2 = the rest.

| Part | Piece | Marks | Contract | Must land first | Lines |
|---|---|---|---|---|---|
| A. nzd3yqekz | with "money" | words blind; the links show more | none | nothing | 90 |
| B. nk3s8n7w6, the screen | 1 | **blind** (says what a body is) | none | br-walk-words | 120 |
| C. nja34w65s 1 (claims) | 1 | **blind** (identity, shows more) | substrate/people, Port's | br-walk-people | 80 |
| D. nja34w65s 2 (names) | 1 | **blind** ("the name isn't there") | none | nothing | 95 |
| E. njtpakgw0 1 (date with the passage) | 1 | **blind** (one act more) | none | br-walk-words | 75 |
| F. njtpakgw0 2, 5 (put right, links) | 1 | **blind** | substrate/time, one read | br-walk-words | 260 |
| G. njtpakgw0 3 (progressions) | 1 | **blind** (new list) | substrate/calendar, one read | nothing | 150 |
| H. njtpakgw0 4, 6 | 1 | plain | none | nothing | 45 |
| I. nwwdqtp4f 2 (links at the case) | 1 | shows more, plain after A | none | A | 60 |
| J. nhtyetp8k | 1 | plain | none | br-walk-words | 15 |
| K. npnaxjs97, njhm10ckz | 1 | words alone, plain | none | nothing | 10 |
| L. n70eaewx1 | 1 | **blind** (administrators read it) | organisations `OwnTieCode` | money (builder A) | 50 |
| M. nja34w65s 3 to 7 | 2 | 6 blind, the others plain | none | money (the graph) | 110 |
| N. na6e261gz 1, 2, and 3 as owed | 2 | 1 blind | none | money (nbarsswsf) | 125 |
| O. njtpakgw0 2 (merge), 7 | 2 | merge blind | none | F | 130 |
| P. nwwdqtp4f 3, 4 | 2 | 3 blind | none | I | 75 |
| Q. nwwdqtp4f 1 (action and case) | 2 | **blind** | slice/action, action-keeping | replies | 230 |
| R. nbmr4bwz5 (the button) | 2 | plain | ui/shell `PressOptions` | replies (given.ts) | 60 |

Piece 1 about 1,050 lines, piece 2 about 730. **No migration and no stored row changes in any part.** Suites: piece 1 ui/subjects, substrate/time, substrate/calendar, substrate/organisations, edge/words; piece 2 ui/subjects, slice/action, slice/action-keeping, ui/action, types of filings, plans, escalation, action-dates; ui/shell in ci.

## A. nzd3yqekz
In `nzd3yqekz.md`, ready, for money's builder B.

## B. nk3s8n7w6: a screen that records what kind of organization it is
- **Example.** "City of Port Ellery" was entered as another organization. After br-walk-words the refusal is no longer "outside government" but `sector_not_recorded` / `acting_for_not_recorded`, whose way on says "A government or a court has to be recorded as part of government first". No screen does that.
- **Cause.** `setSector`, `sectorsOf`, `sectorRemoved` (substrate/organisations `contract.ts:615-637`) are asked by no page. `Sector` has eight values, all worded (`words/codes/substrate-organisations.ts:59`).
- **Mend.** `ui/person.ts`: for `sortOf(kind) === "organization"`, asks `sectors: named(look(OPS.sectorsOf, { entity }))` and `sectorWent`. A new file `ui/person-sector.ts` draws a section under the name:
  - the latest act first and strong, earlier ones below under "Recorded before"; each with its passage or "by {member}'s own word", who and when, and `removedSaid` of `sectorRemoved`;
  - a fold with the menu of eight (nothing chosen), "What says so" (a document's passage, or one's own word) and `act(OPS.setSector, { args: { entity, sector, basis: passage | null } })`. Put right by recording it anew, as the contract has it. No reason is asked: the op takes none.
- The two forms that hold a duty (`proceeding-forms.ts` `anOrder`, and the acting-for of the person's page): once an obligor or an "acts for" is chosen whose kind is `institution` or `movement`, one line beneath: a link to their page, "Look at what kind of organization it is". No read before the press, and no guess.
- **Which act governs whom.** `sectorsOf` answers an act from a passage only to who may see the document, so two members may read two sectors. The page says of none "that you can see", as below.

| Key (new) | Text |
|---|---|
| `screen.person.sector` | What kind of organization it is |
| `screen.person.sector-none` | Nobody has recorded, where you can see it, what kind of organization it is. |
| `screen.person.sector-none-body` | It was entered as a public body. Nobody has recorded more, where you can see it. |
| `screen.person.sector-by-word` | by {member}'s own word |
| `screen.person.sector-before` | Recorded before |
| `screen.person.sector-record` | Record what kind it is |
| `screen.person.sector-help` | A city, a department or a court is part of government. What is recorded last counts. |
| `screen.person.sector-needed` | Choose what kind it is first. |
| `screen.person.sector-look` | Look at what kind of organization it is |

- **Before:** nothing on the page. **After, none:** "What kind of organization it is / Nobody has recorded, where you can see it, what kind of organization it is. / Record what kind it is". **One:** "Government / charter.pdf, page 1 / Recorded by ann, December 31, 2026". **Several:** the last strong, "Recorded before: Nonprofit, by ben's own word, ...".
- **Cases:** none, one by word, two; a `body` with none; the arguments with a passage and with `null`; nothing sent without a kind; no such section for a person or an office. **Old cases untrue:** none found; those of a body's page get one more reading, which is undefined there and draws nothing.
- **Decided:** a menu on the page, not a change of the entry's kind (no act changes a kind, and one entry stays one). `government` for a court too: `isPublic` reads only this.

## C. nja34w65s 1: "not the same" and "unsure" stand nowhere
- **Example.** Ben says of the two Tobias Fenns "Claimed not the same person". Both pages: "No member has said that another record is this person", and the pair is offered as if nobody had looked.
- **Cause, as told.** `sameOn` (`ui/person-same.ts:371-424`) reads `identityOf` alone; `clusterOf` (substrate/people `src/identity.ts:442-461`) keeps a `not_same_as` only between two records that are joined, and passes `unsure` over.
- **Wanted of claude/br-walk-people** (nothing of it is pushed yet; agree the shape before it is built). It meets nm045k0rr too:
```ts
/** Every identity claim on a person's record that the call may see, of any kind, the latest first: those that stand, and those withdrawn. */
export type ClaimsOn = { readonly standing: readonly IdentityClaim[]; readonly withdrawn: readonly IdentityClaim[] } & Removed;
export const claimsOfPerson: Op<{ readonly person: string }, ClaimsOn, ArgumentsMalformed | EntityRefused, "look">;
```
  by `claimsOn` and `claimSeen` as they stand, so nothing is told of a claim that rests on what the call may not see. `identityOf` stays as it is.
- **Mend in ui.** `own` comes from `standing`; `between` and `through` stay the cluster's, less those in `own`. `same-none` only where `standing` is empty **and** read; unread says "could not be read". Withdrawn ones in a fold "Withdrawn", with who withdrew, when and why. A candidate that a standing claim names has, above its fields, each claim's kind and member; its button stays, for another member may see it otherwise.

| Key | Text |
|---|---|
| `screen.person.same-none` | No member has said, where you can see it, whether another record is this person. |
| `screen.person.candidate-claimed` (new) | {member} has said of the two: |
| `screen.person.same-withdrawn` (new) | Withdrawn |

- **After, one:** "Tobias Fenn · Claimed not the same person, compared: their names in two passages / claimed by ben ... / Withdraw this claim". **Several** (ann the same, ben not): both rows, and above them "Undetermined, ..." as today. Civicsmith concludes nothing: it shows each member's own word.
- **Cases:** a lone `not_same_as`; a lone `unsure`; two members who disagree; a candidate with a claim; none; unread; withdrawn. **Old case untrue:** `subjects.test.ts:426-436` gives an `identityOf` holding a lone "not the same as", which the op never answers: that claim moves to `claims`.
- `BECAUSE.name` ("because both have the same name", `person-same.ts:67`) is mended with nj2a2vkye, by what Port's branch answers of it. Draw by that field; without it "compared: their names".

## D. nja34w65s 2: "named in no document you can see"
- **Cause.** `namedIn` (`ui/people-rows.ts:252-272`) counts `concerns`, documents with a match; `mayName` (`ui/person-says.ts:272-389`) lists `naming_documents`, those in which a program found a name. Neither tells of a document in which no name was looked for. Both words say that the name isn't there.
- **No contract is needed for a member's own word.** `testify` (substrate/entities `src/resolve.ts:407`) takes any passage as `reference` and holds it (`keepReference`): it needs no name found before. So the page can offer it.
- **Mend.** Four texts, and under "Documents that may name them" a link to Find (its address takes no words, so the link says "Look for the name in Find"), and a fold: `sourceIn(view, "names", ...)`, "The name, as it stands there", "How you know that it means them", then `act(OPS.testify, { document, reference: { passage, text, key: null, name: null }, entity, basis })`. `SourceKey` and `SOURCES` gain `names`. The name is never filled in beforehand. It is held at D, as that member's word.

| Key | Before | After |
|---|---|---|
| `screen.subject.named-in-none` | named in no document you can see | matched to no document yet that you can see |
| `screen.subject.named-in-none-sure` | named in no document by a match that stands | no match to a document stands, of those you can see |
| `screen.person.may-name-none` | No other document you can see has one of these names in what was read of it. | No other was found among the documents that were searched for names. In others nobody may have looked yet: Find searches their words. |
| `screen.person.names-say` (new) | - | Say that a passage names them |
| `screen.person.names-text`, `-needed` (new) | - | The name, as it stands there; Write the name first. |

- `named-in-one`, `named-in`, `named-in-more` ("named in 1 document") stay: a match is what they count, and it is there. The row on People and the head of the page change together, by the one function.
- **Cases:** the arguments sent; nothing without a passage, a name or a basis; the words of none. **Old cases:** `subjects.test.ts:322-324, 493` name keys that stay: true.

## E. njtpakgw0 1: an event from a document that no question cites
- **Example.** Record an event > A document > the minutes: "No date is recorded from this document yet ...", and the way to one leads off the page and through a question.
- **Cause: smaller than the notice has it. The door is there.** `askForDate` (substrate/time `contract.ts:524`) takes a passage, a kind, a value and how it was read, "though nothing of theirs cites the document: their asking is what it is drawn for". No screen asks it. `evidence` (`ui/timeline-forms.ts:113-219`) offers `datedFactsFor` alone and links to Find.
- **Mend, in `evidence`,** so that an event, a part's source, a link, a status and a further source all have it: beneath the menu of dates, once a passage is chosen, "Read the day from this passage": the day (the same field and `DATE` as one's own word), which date it is (`DatedFactKind`, `codeWord("time", ...)`), and `act(OPS.askForDate, { passage, kind, value: dateGiven(...), method: "read by a member" })`, no reason asked. The page is read again, the date stands in the menu, **with br-walk-words' mark on whether the words give that day**, and is chosen there. What was filled in stays, since nothing in the memory moves. `zone` is asked for with `says === "document"` too. The link to Find goes.
- **Decided:** not `holdEventFound`, which takes both at once. It serves an event alone, and the guide "Build a timeline" waits for `hold_event` (`ui/wizards/src/library.ts:276`): its step would never end. Cost: one press more. Gained: the mark is seen before the event is recorded, and four other forms have it.
- **Words:** `screen.timeline.no-dates` becomes "No date is recorded from this document yet. Read it from the passage below, then choose it here."; new `screen.timeline.read-day` "Read the day from this passage", `read-day-what` "Which date it is", `read-day-act` "Record this date", `read-day-needed` "Write the day as the passage gives it.", `read-day-kind-needed` "Choose which date it is first."
- **Who is told.** The date is seen by whoever may see the document; `drawnFor` tells of the member only to that member. A date read wrongly can't be withdrawn (time has no act for it); it is only not chosen. As today.
- "Filed" as a kind of date and ui/find's help are br-walk-find's. **Cases:** the arguments for a day and for a month; nothing without a passage. **Old case:** any of `subjects.test.ts:880-910` that names the link to Find: search `record-date`.

## F. njtpakgw0 2 and 5: putting right what was recorded of an event, and its links
- **Cause, as told.** `correctParticipant`, `setStatus`, `withdrawEventRelation` are asked by no screen; no op answers an event's relations with who and why (only `explore` walks them, without either).
- **Contract, substrate/time** (after br-walk-words, which changes it now):
```ts
/** A relation that stands, with the attestation it rests on as `Event` tells one, who recorded it and when. */
export type RelationRead = Omit<EventRelation, "attestation"> & { readonly attestation: Attestation; readonly by: Actor; readonly at: Instant };
/** Takes up to 500 events, and answers every standing relation at one of them, each once, that the call may see: both its events and the attestation it rests on. */
export const relationsOfEvents: Op<{ readonly events: readonly string[] }, readonly RelationRead[], ArgumentsMalformed, "look">;
```
  An unknown or hidden event is passed over, told by nothing. No caller changes: it is new. `model-uses` as a read of the interface alone.
- **ui, the lanes** (`timeline-lanes.ts` `saysOf`): the events on the line are asked for together; under each, its links in the words of the kind: "Authorizes: Signing · September 1, 2026", and at the other end "Signing ... : Vote · September 14, 2026 authorizes this", each with its grade.
- **ui, an event's own page** (`things` is one event): a section "What it is linked to", each link with what it rests on, who, when, and "Withdraw this link" with a reason; "Who took part", each with "Say who it was instead" (`chooseWhom`, a reason; `correctParticipant`); and among the forms "Say what became of it" (status and `evidence`; `setStatus`). On a subject's timeline these three don't stand: "Its own timeline" under each event leads there.
- **The order of two days.** Of `authorizes` alone, where both days are exact and what authorizes is the later: "By the dates recorded, this came before what is said to authorize it." Facts of two recorded dates; nothing is said of whether a rule was kept, and nothing where a day is a band or unknown.

| Key (new) | Text |
|---|---|
| `screen.timeline.links` | What it is linked to |
| `screen.timeline.links-none` | No link to another event is recorded that you can see. |
| `screen.timeline.link-back` | {event}: {relation} this |
| `screen.timeline.link-withdraw` | Withdraw this link |
| `screen.timeline.who-correct` | Say who it was instead |
| `screen.timeline.who-correct-says` | It is changed from now on, with your reason. What rests on it is marked to be looked at. |
| `screen.timeline.became` | Say what became of it |
| `screen.timeline.came-before` | By the dates recorded, this came before what is said to authorize it. |

  `link-back` is drawn in parts (the event's own words are a View): `together(event, ": ", word, " this")`.
- **Before:** a wrong signer stays for good. **After, one:** "Signed it: Tobias Fenn / Say who it was instead". What can't be reached by the cascade is told as the op answers it (`unreached`).
- **Left as it is:** somebody who took no part at all can't be taken off, only replaced: substrate/time has no act. Notice below.
- **Cases:** the read from both ends, hidden end, hidden attestation, withdrawn one gone (time); the four forms' arguments, the sentence on order for later, earlier and a band (ui). **Old cases:** none untrue; `timed(...)` in `subjects.test.ts` gains a reading, undefined where not given.

## G. njtpakgw0 3: a progression that can't be begun
- **Cause.** `flowsOn` lists instances (`instancesFor`) alone; a definition has no list, and its own page (`timeline-steps.ts`) only "Revise the steps". `/app/timeline/<subject>/<progression>` works.
- **Contract, substrate/calendar:**
```ts
export type ProgressionNamed = { readonly key: ProgressionKey; readonly name: string; readonly follows: readonly string[]; readonly version: number };
/** Takes an entity kind (or `null`), a position (a key) and a limit (at most 200), and answers a page of the progressions declared, each as its latest version has it, by key. The flow is known to the whole team (`readProgression`); of its basis nothing is told. */
export const progressions: Op<{ readonly kind: string | null; readonly after: string | null; readonly limit: number }, Page<ProgressionNamed>, ArgumentsMalformed | PositionMalformed, "look">;
```
- **ui.** Under "Nothing here is followed ...", and beneath the instances, for each entity on the timeline whose kind a progression follows and that isn't followed through it yet: "Follow it through one of these", a link each to `timelineOf([entity], key)`. On a progression's own page: "Follow something through it" (`chooseWhom`, its kinds), which goes to the same address.
- **After, none declared:** as today, with "Define a progression". **One or several:** "Nothing here is followed through a progression yet. / Follow it through one of these: / A suit in the county court". Unread: "The progressions could not be read just now."
- OWED.md:106 goes, for it is built. **Cases:** the page by kind, position, latest version; the links; the address gone to. **Old cases untrue:** none found.

## H. njtpakgw0 4 and 6
- **4.** `becameOf` (`ui/timeline-page.ts`) says nothing of `scheduled`. It takes the day the page is drawn for (`today(now)` of `parts.ts`) beside the event: `scheduled`, not put off, and its first day later than today: `said("screen.timeline.to-come")`, "still to come". Callers: `partsIn` (`timeline-lanes.ts:170`), the case's dates (`proceeding.ts:208`). A month whose first day is past says nothing. An event that wasn't read whole says what it says today. **Before** "January 21, 2027 / Hearing / Capture B"; **after** "January 21, 2027 / Hearing / still to come · Capture B".
- **6.** `aLink`: with `stated_cause`, `evidence` offers no "My own word" and says "A cause is recorded only where a document states it, never from what somebody knows." If one's own word was chosen before, it counts as not chosen.

## I. nwwdqtp4f 2: a decision's link at its case
- **Cause, as told:** `proceeding.ts:539-563` asks for each decision its standing and citations, no link.
- **Mend.** One more of the bundle: `links <norm>` by `askRelations(norm, "court_link", [])`, exported from `standard.ts` with `linkSaid` (moved to `standard-parts.ts`). Under each decision its links ("applies: Bylaw No. 1241 provision 5(a)"), each with passage, who, and its withdrawal; none: nothing is said, unread: "Its links to rules could not be read just now." In the form, where a rule has no provision yet, a link beside the sentence: "Enter the part on the rule's own page". So a second, the same, isn't entered unseen; one that was is withdrawn there.
- **Cases:** one link, none, unread. **Old:** none untrue.

## J. nhtyetp8k: a withdrawn duty that reads "Overdue"
- `standing` (`ui/due-date.ts:197`): withdrawn and `overdue`: the tag `screen.due-date.overdue-at-withdrawal`, "By the day entered, it was overdue when the duty was withdrawn", as `plain`. Withdrawn and `met_late`: its words as they are, `plain`. `noticed()` is held back already at 445 and 613.
- **Touched by Port's renewed mark, in part.** Where the passage was read and hasn't the day (E22 itself), the state is now `undetermined` with `due_day_not_found`: that is drawn as it comes, and "Overdue" is gone before this mend. The mend is still needed for a duty with a true day, one by a member's word, and one whose passage can't be told. "By the day entered" is said for that reason.
- **Case:** a withdrawn one that was overdue; one `undetermined`. **Old case:** search `not-due-at-withdrawal`; its neighbors stay true.

## K. Two texts of edge/words
- **npnaxjs97** `words/marks.ts:65`, `gap.withheld`: "Where you see this mark, something is here that you can't see, and the reason stands beside it. Some things that you may not see aren't told of at all." No leak: it holds for everybody, always.
- **njhm10ckz** `words/outside/screens.ts:496`: "not public"; `marks.ts:89`: "Not public." What protects the first (`protected: true`) records a translation that differs from its draft (`src/protected.ts`, 3t497w); it holds back no English text. No translation of either is held in the repository. ui/shell and ui/home need no line of code. **Old cases:** none names either text (searched in packages/*/*/test).

## L. n70eaewx1: the item on a matched tie
- **Not as the notice has it.** The item reaches the member **and administrators** (`matchesSeen`, `src/ties.ts:430`), so "You declared ..." would be untrue of whoever else reads it. `{member}` stays.
- **Contract:** `OwnTieCode` loses `tie_and_project` and gains `tie_told`, `tie_untold`, `ties_told`, `ties_some_told`, `ties_untold`; `itemOf` picks by `ties` and `told`; `ofKinds` goes. Nothing stored: an item is made at each reading, its key unchanged.
  - `tie_untold`: "The project hasn't been told of this tie." `tie_told`: "The project has been told of this tie."
  - `ties_untold`: "{member} declared {ties} ties to it. The project hasn't been told of any." `ties_told`: "{member} declared {ties} ties to it. The project has been told of all of them." `ties_some_told`: "{member} declared {ties} ties to it. The project has been told of {told}."
- The kinds aren't told: a code given as a value would reach the member unsaid (19f91f), and eight codes more are too much for weight 4. Each tie is named in `rests`. `matched_*` stay: the derivation and its denominator (pkvndx).
- **Old cases untrue:** `ties.cases.ts:546-549`; `edge/words/test/say.test.ts:465`.

# Piece 2
## M. nja34w65s 3 to 7
- **3.** `candidates-none`: "No other record that you can see has exactly one of these names, or a number in common."
- **4.** `person.ts:204`: the posts among `fields` join the names asked for, drawn by `entityNamed`. Each field in two lines, "On this record:" and "On the other:", with "nothing recorded" where a side is empty; one line where both are the same.
- **5.** `OTHERS.DUT` (`person-graph.ts:68`): "a duty or a power" (new key `screen.person.graph-duty`). `screen.explore.a-duty` has five other uses (ui/find, home, matter): notice below, not changed here.
- **6. blind.** `screen.person.ties`: "Connections that a member states"; `ties-none`: "None yet. A connection that no document states goes here, with why, and where it is said. Everybody on your team reads it."; `tie-add` and `tie-act`: "State a connection"; a link before the form: "A tie of your own to them goes on Your ties". It stands for everybody alike, so it tells nobody that a tie was declared.
- **7.** `parts.ts`: a place whose ref begins with `csv!` is said "cells A1:C3", in the one function that names a passage. An event's source without a passage (`person-events.ts` `attested`) says br-walk-words' words, and links the event's own page, where its documents stand.
- Cases: one each for 4 and 7. **Old case:** `subjects.test.ts` on candidates' fields (search `candidate-earns`).

## N. na6e261gz
- **1. blind.** `choosing.ts` `chooseWhom`: of those offered whose names are the same once folded, or that carry a name that another has, more is asked: `lookForWhom` becomes a bundle whose `more` holds `askWho` for these alone (at most as many as are offered). In the choice: "Tobias Fenn · Person · Harbour Master, since April 1, 2024"; nothing known: "added December 30, 2026"; not read: "who they are could not be read". Once chosen, the same line stands (`Whom` gains `registered`, and the page asks `askWho` of the one chosen). `alreadyThere` (`adding.ts`) the same. Never which is meant: only what is recorded of each. Every reading `whom-*` changes its type: about ten places, and the made-up answers of the old cases with them (search `whom-` in subjects.test.ts).
- **2.** `whoSaid` (`people-rows.ts:152`): `together(said("screen.subject.who-holds"), gapless, undetermined(...))`: "Who holds it: undetermined, because ...", with nbarsswsf's reason.
- **3. Not built:** how many questions and projects name somebody needs reads that no package has, each under the sight of hidden projects: more than a flaw asks. OWED.md:102 gets a line: "People: how many questions and projects name each, the filter by project, and those of the member's projects first (3j471j); lost: the member goes by name and by documents".

## O. njtpakgw0 2 (an event entered twice) and 7
- **Merge, blind.** On an event's own page "This is the same event as another": the other (`eventsIn`), a reason, `mergeEvents`. With it "Take these sources apart again" (`splitEvent`, the sources ticked, a reason): without a way back a slip would be the same flaw again. `screen.timeline.merge-says`: "Its sources and who took part come to this one. If it was wrong, take its sources apart again here."
- **7.** `choosing` (`timeline.ts`) and "Who took part" share the key `whom` **and the memory** `whom`, so words typed in one stand in both: the second gets `another`, its own memory and reading. Days in the wrong order: nothing is asked; "The first day is after the last. Turn them round." Old cases that choose what else to show by `whom` (search `and-whose`).

## P. nwwdqtp4f 3 and 4
- **3. blind.** `registering`: once a court is chosen, `proceedings({ forum, limit: 200 })` is asked, and the cases the record holds of that court are listed above the number, those alone whose number is like the one typed, once typing pauses (the field's `paused`, as `adding.ts` has it; compared without spaces and case): "Your record holds a case of this court with this number: Orrin v. City of Port Ellery. Open it, or go on if yours is another." More than 200: "Not all cases of this court were looked through." Entering stays open. What a member may not see is in no answer of the op, so nothing tells of it.
- How two are put right isn't settled here: no package has an act, for a facet or an entry. Notice below.
- **4.** Under the parties: "A party entered wrongly is withdrawn on that party's own page." `KINDS.proceeding` (`person-graph.ts:100`) becomes `other`.

## Q. nwwdqtp4f 1: the team's own action and its case
- **Cause, as told.** The lane is ready: `actionTimeline` answers each sending and reply of an action that concerns what is asked for (`action-keeping/src/readers.ts:128-162`), by its addressee, what it rests on or seeks. Nothing lets an action name a case.
- **Contract.** `BasisAsked.on` (slice/action) gains `| { readonly proceeding: string }`; `BasisShown.on` and `BasisKept` (action-keeping) `| { readonly proceeding: EntityId }`; `BasisRefused` gains `EntityUnknown`; only `as: "rests_on"`. No migration: a basis is JSON in a part's value, and the index `(thing, how)` takes any id.
  - `named` (slice/action `basis.ts`): an entity the call may see, of the kind `proceeding`. `readers.ts:158`, `shown.ts:47`: `eyes.entity(on.proceeding)` before the last arm. `filings` (`basis.ts:104`, `rests.ts:62`): stands, shown by the entity, no evidence, **never written into a letter by itself**. `plans`, `escalation`, `action-dates`, `action/replies` ask `"question" in on` or `"determination" in on`: unchanged. ui/action: `start-seen.ts` `onOf`, `action-says.ts` `restOf`, `action-seen.ts:203, 251`.
  - `determinationsOf`, strength and counts pass it over: a case proves nothing.
- **ui/action**, "What it rests on": a third choice, "A court case it belongs to". Shown: "Belongs to the case Orrin v. City of Port Ellery". On the case's page the lane "What we did" fills by itself, once something was sent; an empty lane says "Start an action, or open one, and say there which case it belongs to."
- Who sees it: the lane is under the call's sight, and leaves out confidential ones and a counsel matter's, by the contract already.
- **Until it lands,** OWED.md names t2x4cy (piece 1 brings the line, piece 2 takes it away): "A case: the team's own action linked to it (t2x4cy); lost: the lane 'What we did' stays empty".

## R. nbmr4bwz5: only how a guide finds its button
- **Cause, as told:** `#ringed` (ui/shell `src/start.ts:1026-1043`) looks for `[data-act]`; a closed fold is found and opened, a form that a `press` opens isn't drawn.
- **Contract, ui/shell:**
```ts
export type PressOptions = { /* as it stands */ /** The acts that stand in what this opens, so that a guide that looks for one leads here until they are drawn. */ readonly opens?: readonly AnyOpRef[] };
```
  (the type by which `act` takes an op, any). `given.ts` draws `data-opens="hold_event ..."` and the ring where the act looked for is among them; `#ringed`: first `[data-act=...]`, else `[data-opens~=...]`. Opening the form draws the act, and the ring goes to it, since `#ring` holds the act. `opens` is given only while the form is closed.
- **Callers:** `opens(...)` of `timeline-forms.ts` (event: `holdEvent`; who: `addParticipant`; link: `relateEvents`; attest: `attest`) and of `proceeding-page.ts` (party: `recordLine`; register: `followSubject`; order: `declareObligation`; link: `linkJudgment`). Every other caller is as it was.
- **After:** "Show me where" brings the member to "Record an event" instead of "The button isn't on this page now". No word changes.
- **Cases:** in ui/shell's guide case (`test/shell.test.ts:996`) one more: an opener rung, then its act. **Conflict:** "replies" changes given.ts: after it.
- **For Arch, since the words or scripts are Bob's:** (1) "Follow the money", step 2, stands before step 3, which starts the trail that has the button; "Check a claim", steps 6 to 8: say what to open first. (2) "Follow a proceeding", step 5: say that the order is entered among the rules first. (3) "Your ties", step 3: bound to `disclose_tie` (`library.ts:409`), another act, which can't be taken back; bind it to `declare_tie` or to none. (4) "Say who your team is": whose it is, and its promise of the directory of teams. nbmr4bwz5 stays open for these.

# Order
1. A goes with money now. 2. K, D, H, G may begin at once. 3. After br-walk-words: B, E, F, J. 4. After br-walk-people: C (if it is late, piece 1 goes without C, and C heads piece 2). 5. L after money's builder A; I after A. Whole piece 1 lands after money, since both are ui/subjects. 6. Piece 2: M, N, O, P in one branch; Q and R after replies.

# Goes elsewhere: notice texts, ready
- **substrate/norm-binding `bindsAt`, flaw, weight 1:** "Of a court's order, or an agency's decision, and of a standard only issued, `bindsAt` answers that it binds the body that issued it (src/binding.ts:91, `groundsOf`: `issued` is a ground for any norm). The head of the contract says that what was decided binds whom it names, and that issuing a standard binds nobody. No screen asks it; the assistant's tools do. To do: the ground `issued` only for a law, a policy or a commitment. m2h4y2's first line ("the body issued it") has no exception: Arch settles which of the two holds."
- **substrate/time `correctParticipant`, flaw, weight 3:** "Somebody recorded as having taken part who took none can only be replaced by somebody else. To do: withdraw a participation, with a reason."
- **substrate/judgments `registerProceeding`, flaw, weight 3:** "A case registered twice can be neither withdrawn nor joined (E19). ui/subjects names the first before a second is entered. To do: withdraw a facet that was entered twice, with a reason, naming the one that stands; its parties, orders and links stay where they are and are told of."
- **ui/find `explore`, ui/home, ui/matter, weight 3:** "`screen.explore.a-duty`, 'something owed', is said of a power too, where what an office may do is nothing it owes. ui/subjects says 'a duty or a power'. To do: the same word, or the modality asked by `namesOfObligations`."
- **ui/find, ui/document, ui/question, weight 4:** "A passage of a CSV is named 'csv!A1:C3'. Say 'cells A1:C3'."

# Decided here, as rulings
1. A decision's page says that it binds those it names, and lists nobody as bound. Lost: one press to the case. Gained: nothing firmer than the paper.
2. A day is read from the passage in the event's own form as a dated fact of its own (`askForDate`), and then chosen. Lost: one press. Gained: the mark on the day before it is used; four other forms have it.
3. What an organization is, is recorded beside its entry and never by changing its kind. The last recorded counts, each stays to be read.
4. A claim "not the same" or "unsure" stands on both records and hides no candidate from another member.
5. What was recorded of an event is put right on the event's own page alone. Lost: one press from a subject's timeline. Gained: no act stands beside the wrong one of many events.
6. That what authorizes is dated later is told as two dates in order, never as a doubt about the act.
7. An event entered twice is joined only together with the way to part it again.
8. A case may be entered twice knowingly; it is named, never refused, since a court's number may serve two matters.
9. An action's case is something it belongs to and is no evidence.

# Not drawn, being new
The parties and duties listed on an order's page; a program that looks for names in every document (nmp7rp071 has the document's side); counts of questions and projects on People; joining two cases; kinds in the tie's item.

# Not checked
Whether app/plane wants a new read declared somewhere; whether any test counts a page's asks.
