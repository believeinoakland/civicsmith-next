# Q5. What the docket owes, what changed, who has standing, and the timeline (worker: owed)

**What must be delivered:** `docketOwes` with `Owed`, `EntryAsked` place `disclosure` with its `answers`, `EntryTold.otherLimited` and `persons`; `citationsMoved` and consumer `docket-cited`; the part of `docket-late` on conflicts; `subjectsOf`, `NotNamedInCase`; `publishedLane`; `TextMalformed`'s telephone number and street address (docket contract, by name). Canon: 8p0q9n, ar00xf, 1a89rd, w6sevv, jg1cyx, kmjrr7, vvqztt, 0tm14p, 07z04q, kjh8hf, q7x94s, vkn739, xcmqr9, brye5m, ta9082, 8ghvb1.
**For whom:** owners of the case's project alone, each under their own sight; where an owner may not see a conflict's other side they are told only that there is one. The timeline: any member, by what their call may see. **Held:** a call context or none (consumer), a case and edition; handles `Contradictions`, `Contents`, `Inquiries`, `Publication`, `Capturing`; `TimelineSource`.
Needs:
1. Conflicts that a signing today would have to disclose of the findings of the newest standing edition and that the signed edition does not disclose: which call, given what (findings by `INQ` and their published text?), under whose sight; `ToDisclose`, `CandidateId`; how the edition says what it disclosed, so that it isn't owed; the feed a consumer reads to hear of a conflict found or settled since, its position; where the answer can't be had (`untold: "contradictions"`).
2. A disclosure entry must say, where not every member may see the other side, that the finding rests on a side in conflict with a record not shown: who says whether every member may see it?
3. Passages quoted by a published edition (document, place, words), as read from the signed case document; the documents newer than one cited, by feed or by asking; whether a quoted passage survives in a newer one (`Survival`: exact values, which are affected), whether that is awaited, and under whose sight.
4. Who a published edition names: offices a finding is against and persons named, in the edition's own words; and whether a name stands anywhere in the text "as it is shown now" (what an order withholds left out).
5. Persons in no public role whom words may name (`PersonNamed`, `truncated`): the call and its cost.
6. `contactFinder` of found/jurisdictions: how it is made from the team's `Jurisdiction`, what it finds, how an office's own address or number, which isn't personal, is told apart if at all.
7. `TimelineSource`: its exact shape, what "about something asked for" gives, how to know which of a published case's findings' questions the call may see and what each is about; how to page or bound it; dates by day; how an item that is no evidence is marked.
**Must never happen:** an owner is told what a hidden project's side is; "nothing owed" said where nothing was looked for; an item raised twice for the same pair; anybody but the owners told that a cited source changed.

## Answer

Read: contracts and canon only. Quotes are contract text. "(inferred)" marks what no contract says.

**What in the question doesn't fit, first**
1. **The consumer can't ask what is owed.** `conflictsToDisclose` takes "the context of the publishing member's call"; the scheduler's context sees every project, so an answer under it is no owner's. The consumer only records that a candidate was heard of and when. What is owed is asked in `docketOwes`, in each owner's own call.
2. **A signed edition does not name the candidates it disclosed.** `DisclosedContradiction` has no `CTD-` id. "Disclosed already" can't be read off exactly (need 1, step 4).
3. **Survival is not awaited.** `survivesIn` returns a promise but doesn't wait for a reading: a newer copy not yet read answers `undetermined`. The feed that says a reading ended is `intake/acquisition`'s, which the docket neither depends on nor holds.
4. **`TimelineSource` is synchronous and has no page or limit.** No op and nothing async can be used in it.
5. **Nothing tells an office's number or address from a person's.** The docket's own contract refuses both ("whoever's it is").

### Need 1. Conflicts owed

1. Newest standing edition: `editionsOf(publication, case)` → `{edition, sha256, publishedAt, standing}[]`, oldest first; take the last; none stands if `standing.withdrawn`, `standing.deletedBy !== null`, or it is withheld whole (`publishedEdition(...).document.shown === "withheld"`). For every case: `publishedCases(publication, project | null, after, limit)`, at most 200 a page; keep those whose `project` the caller owns (`ProjectReader(project)` → `{owners, active} | null`).
2. Its findings: `editionAsSigned(publication, ref)` → `{text, document, sha256}`, sync, refuses `edition_unknown | edition_deleted`. "Internal: for preparing the next edition and for judging what the record says of this one, never for what a reader is shown": right for judging, wrong for anything shown. Members are `document.findings[].key`; join to `document.chain[]` by `key` for `inquiry` (the `INQ`) and `version` (a name, not a digest). No published text is passed.
3. The call:
```ts
conflictsToDisclose(contradictions, ctx, {project, question, version}, after: string | null)
  : Promise<Outcome<Disclosures, QuestionUnknown | VersionUnknown | PositionMalformed>>
Disclosures = { items: readonly ToDisclose[]; next: string | null } & { whole: boolean }   // at most 200
ToDisclose = { candidate: CandidateId; held: { side: SideShown; leg: LegKey | null } } & (
  | { standing: "in_tension" | "explained" | "held_irreconcilable"; other: SideShown;
      otherLimited: boolean; difference: Difference | null; question: QuestionId | null }
  | { standing: "unseen" })
```
   - "It goes by the pinned version, whether or not that is held still." "It reaches that one level and no deeper."
   - "A conflict is in the answer though the member may not see its other side... One that only a run over a hidden project has judged is not. A side found wrong is in no conflict any more and is not here." Leads and pluralities aren't either: "each a duty not resolved or a conflict held irreconcilable".
   - `CandidateId = Id<"CTD">`, opaque. **An `unseen` item still carries the real `candidate`.** `Owed.candidate` must be `null` for it: drop the id there, and keep it out of item keys and values. Raise one `Owed` for each finding, not for each unseen candidate: "one entry then answers every such conflict of that finding".
   - Read on until `next` is `null`.
   - **Can't be had** → `untold: ["contradictions"]`: `whole === false` on any page ("one that wasn't read is one not disclosed"), a refusal `question_unknown` or `version_unknown`, or a throw. Give what was read beside it.
4. What is already disclosed:
   - *By a docket entry*: the public `disclosure` body is `{kind, shelf, says, captured}` and doesn't say what it answers. Only the docket's own row of the placing can keep `answers`. An entry with `PublishedEntry.takenBack !== null` answers nothing.
   - *By the edition*: `document.contradictions[]`: `{findings: string[] (chain keys), acknowledged: {by, at}, publisherSays}` and either `standing: "in_tension" | "explained" | "held_irreconcilable"` with `sides: [CarriedSide, CarriedSide | {notCarried: true}]`, or `standing: "not_shown"` with `sides: [CarriedSide]`. `CarriedSide = {at: Cite, says: string}`; "the first always one the case carries".
   - The match available (inferred): same finding key; first side's `says` equal to `held.side.words`; second side's `says` equal to `other.words` where it is carried. `not_shown` is used both where the publisher couldn't see the other side and where some member can't, so match it on the held side alone. `standing` must not be compared: it may have moved since. Where `notCarried` or `not_shown` leaves two candidates on one held side, the document can't tell which was disclosed. Compare counts and owe the excess; when in doubt, owe.
   - Time is a second sign, not a rule: preparation refuses an undisclosed conflict (1a89rd), so one heard after the signing is new. But an old conflict can come to touch the finding later (the project concludes on it anew, or a question beneath moves), and `signedAt` is a `CaseMoment`, perhaps a day alone.
5. The feed, for `docket-late`, sync:
```ts
contradictionsChangedAfter(contradictions, after: ContradictionPosition | null, limit)
  : { changes: ContradictionChanged[]; next: ContradictionPosition | null }
ContradictionChanged = { position, candidate, a: Side, b: Side, held: {a, b}, weight: "lead"|"duty"|"plurality",
  state: "open"|"explained"|"taken_up"|"resolved"|"dismissed", stale: "a"|"b"|null, at: Instant }
```
   - `ContradictionPosition` is a branded number, only increasing; the docket keeps its own. "An answer of none may still have a position to read on from": go by `next`, never by `changes.length`.
   - "Internal: it applies no sight, and whoever tells of a change asks here again, in the reader's own call". Keep `candidate` and `at` only, never the sides. `at` of the first change heard gives `Owed.since`; `ToDisclose` has no time.
   - Settled: there is no separate signal and none is needed, since the candidate leaves `conflictsToDisclose`. `resolved` doesn't say irreconcilable, which is still owed: don't close on `state`.

### Need 2. Whether every member may see the other side

`slice/contradiction` says it: `otherLimited`: "they see the other side and not every member may, so that the case states it as a record not shown, with nothing of what it is or whose". Work out nothing with `whoMayOpen` or `limitedTo`.

| `ToDisclose` | `Owed` | `EntryTold.otherLimited` |
|---|---|---|
| seen, `otherLimited: false` | `candidate`, `false` | `false` |
| seen, `otherLimited: true` | `candidate`, `true` | `true` |
| `standing: "unseen"` | `candidate: null`, `false` ("the owner sees the other side and not every member may") | `true` ("a conflict whose other side not every member may see") |

In `prepareEntry` ask `conflictsToDisclose` again for the finding in `answers`. Not there → `nothing_owed`. An `answers.candidate` that is an `unseen` one must refuse exactly as an unknown id does, or the refusal confirms it. `answers.candidate: null` fits where at least one `unseen` stands. The warning is told and refuses nothing; nothing judges the owner's words.

### Need 3. Cited passages

1. **Passages**: `document.chain[].legs[]` whose `target.kind === "content"`: `passages: {capture: Sha256Hex, extent: Extent, chain: string | null, quoted: string, address: ContentAddress}[]`. Document id: `document.materials[]` where `material.sha256 === passage.capture` → `material.document`. Observations (`is: "observation"`) have no newer copy. The whole `chain`, not the members alone: "A finding's whole chain counts" (`restingDocuments`).
2. **The address may not be the record's.** "Where that fingerprint is sealed, so is what the address is made from, and neither it nor the address of the leg's target is the one the team's own record has". Where the material has `sealed: true`: take the real capture (`heldDocuments(capturing, ctx, ids)[].capture`, at most 200, `null` where the call may not see it) and make the address again with `found/passages`' `contentAddress(captureSha256, extent, chain, sha256)`. Used as printed, a sealed address gives `content_unknown`, which must not be read as "unaffected".
3. **Newer documents**: `newerDocuments(capturing)(document)` → `readonly Id[] | null`, sync, last served first, unbounded, "It applies no sight". `null`: "the address's history cannot be read". A second sighting can make an older document newer again.
4. **Survival**: `survivesIn(contents, ctx, {document, address}, newer): Promise<Outcome<Survival, "content_unknown" | "document_not_in_use" | "document_unknown">>`. `document_unknown` = the call may not see the newer one → leave it out (kjh8hf). `document_not_in_use` is "of the piece's own".
```ts
Survival = {grade:"A"} | {grade:"B", at} | {grade:"C", at, likeness} | {grade:"not_found"} | {grade:"undetermined", why}
why: "outside_there"|"there_held"|"there_unread"|"there_being_read"|"there_refused"|"there_without_text"
   | "there_read_in_part"|"no_words"|"words_not_kept"|"typed"|"words_wider"
affectedBy(survival): "unaffected" | "affected" | "undetermined"        // A,B | C,not_found | undetermined
```
   Codes: C → `changed`, `not_found` → `not_found`, `undetermined` → `undetermined`, with `newer_copy` and `by_comparison` beside, "never said alone".
   (`newerCopiesOf` is an op for a member's session, compares at most 20 and wants the real address; `survivesIn` fits both callers.)
5. **Sight**: `citationsMoved` and the item producer use the owner's `ctx`. The consumer uses the scheduler's, which sees every project, so it may store only that (edition, passage, newer document) was told, "never the grade" (07z04q). What an owner sees is worked out afresh: a pair now unaffected, or not visible to them, isn't listed. If a pair is recorded that no owner can see, nothing is shown and nothing is lost.
6. **Hearing of it**: by asking. `restingDocuments(publication, after, limit)` lists `{document, capture, findings: [{at, finding, project}]}` for the newest edition of each case not withdrawn, one under an order included. To know when to ask: `filesArrived(capturing, after, limit)` (new documents; take `is: "document"`) and `factsChanged` (second sightings, an address cut back). Each has its own `CaptureFeedPosition`, "read back only by the feed that gave it". `movesAfter`'s `published` for an edition whose sources had moved already. No feed gives (older, newer) pairs.
7. **Once**: key the told row and the item by edition + passage + newer document. Telling on `there_unread` or `there_being_read` spends the one notice before anything was compared, so hold those back.

### Need 4. Whom an edition names

- `publishedEdition(publication, ref)`, sync, refuses `edition_unknown`. `document` is `{shown:"whole", text, document, signature}`, `{shown:"in_part", facts: JsonValue}`, `{shown:"withheld"}` or `{shown:"deleted", by}`. Never `editionAsSigned` here: it gives what an order withholds.
- `subjectsOf`: `chain[].againstOffice?.office` and `people[].name` (`NamedPerson = {name, basis, cites}`), exact, once each. In `in_part`, "each such field replaced by the `Withholding` in its place" (`{part, at, effect, by}`): at any depth a string or a whole list may be that object, so test each value and skip what isn't the expected type. `withheld` and `deleted` give `subjects: []`.
- `NotNamedInCase` "goes by the whole text": search every string in `document` (whole) or `facts` (in part). Don't search `text` raw: it holds the facts beneath the page as data, and the format's fixed words. `withheld` or `deleted`: nobody is named as shown now, so it refuses.

### Need 5. Persons whom words may name

`personsNamedIn(inquiries, ctx, text, subjects): Promise<{persons: readonly PersonNamed[]; truncated: boolean}>`; `PersonNamed = {person: EntityId, label: string, publicRole: false | null}` (`null`: the lines "could not be read"). Pass `[]` as subjects. It finds "each person's id in the text, and each person a live name of whom is a run of its words", so only people in the registry: a stranger's name isn't found, and an empty list is no clearance. "It refuses nothing and keeps nothing." Give it only the words the owner wrote (`says`, `reason`, `holder`), not quoted statements or the filing's document. Ask for each field apart, join the lists by `person` and OR `truncated`, since a run could cross two fields. **Cost**: none is stated, nor a bound on the text; `truncated` is "whether more names were possible than were looked for". Ask it in `prepareEntry`; when the entry comes back signed it isn't needed, since it changes no byte.

### Need 6. `contactFinder`

`contactFinder(view: View): ContactFinder`, from `start.jurisdiction().view` (`Jurisdiction = {view, conflicts}`). `ContactFinder = {readsStreets: boolean; in(text): readonly {is: "phone" | "street_address", from, to}[]}`; pure, sync, never throws. Any stretch → `text_malformed`. Ask `jurisdiction()` afresh, since the active profiles may change.
- "It goes by shape and says nothing of whose they are." Found: a house number, one to four words and a word such as "Avenue". Not found: "100 Broadway", a post office box, an address within an organization's name, the number of an office or court. "A few words that only look like a street are taken for one."
- `readsStreets: false` (the view has no words of its language): streets weren't looked for. The docket has no code to say so.
- Run it only on words written here. The edition's statement of what changed is quoted, "never written here": refusing it would leave a new edition owed for ever.

### Need 7. The timeline lane

```ts
TimelineSource = (ctx, ask: {over: readonly Id<string>[]; from: string | null; to: string | null})
  => Outcome<readonly TimelineItem[], ForeignCode>                        // sync
TimelineItem = { id: Id<string>; lane: "what_they_did" | "what_we_did"; kind: string; when: AsJson<DateTime> | null;
  cites: readonly CitedPassage[]; concerns: readonly Id<string>[]; source: string }
DateTime = { value: "YYYY-MM-DD"; precision: "day"; zone: string }
```
- `over` holds entities or events. `questionOf(inquiries, ctx, id): Outcome<Question, "question_unknown">` is sync; `Question.about: ({entity} | {document})[]`. A case is in where a member finding's question is seen and one `about.entity` is in `over`. An event id matches nothing, since a question is about no event.
- Route: `publishedCases` (all pages) → `editionsOf` → each edition's findings → `questionOf` → `docketOf(publication, case, after, limit)` (refuses `case_unknown`). All sync, 200 a page. "A case with a finding" is of members: `findingAt` says a question an edition "only rests on is no finding of it". Ask each question once in a run.
- Bound: the contract offers none. `timeline` cuts each lane to its own limit after. Keep to `from`/`to` (inclusive local days) by filtering here: that `timeline` filters a source's items isn't said. The dearest part is all cases × findings; stop at a case's first match unless `concerns` lists every match.
- Days: an edition's `publishedAt` is an instant → `found/civil-time`'s `localDay` in the team's zone; an entry's `date` and a response's `received` are days already. `edition_deleted`: the day of the entry in `standing.deletedBy` (`docketEntryAt`). Zone: the team's, required.
- An entry with `says: {withheld}` → `entry_withheld`, number and day alone, no `response_received`: `PublishedEntry.kind` is still given and must not be passed on. The same id stands on both items of a two-day thing, as the docket's contract says.
- **No evidence**: `TimelineItem` has no such mark. `lane: "what_we_did"`, `cites: []`, `source: "published"` are all there is. `concerns`: the ids of `over` that matched (inferred: naming the question's other subjects isn't asked).

### What stays the builder's duty
- An item's address "says whose an item is, and gives nobody sight of it" (`kernel/notice`). Each producer of an owners' item must itself check that `ctx.caller` owns the project and the session is theirs; `{to: "owners", project}` hides nothing. This is what keeps "nobody but the owners" true.
- `not_an_owner` for a published case is decided before anything is looked up, so the refusal is alike whether or not a passage moved.

### What the contracts don't say
1. Which candidate a `DisclosedContradiction` is; and that `CarriedSide.says` equals `SideShown.words` (which may be `null`). No function gives a `LegKey` from a case's leg either, so `held.leg` can't be matched to `Cite.leg`.
2. Whether an entry answering `candidate: null` also answers an unseen conflict found after that entry. Safest: owed again where a candidate was first heard after the entry was placed.
3. No refusal of `prepareEntry` for "can't be told now" (`whole: false`); `nothing_owed` there would be false.
4. `citationsMoved` has no `untold`: a `null` history, a cited document out of use, or `content_unknown` can't be reported, so an empty page can read as "nothing moved".
5. When a newer copy's reading ended (`readingsAfter` is `intake/acquisition`'s; no `Acquiring` in `DocketStart`). Without it, held-back pairs can only be asked again by a timed wake.
6. What `CitationMoved.quoted` gives where an order withholds the passage: the type has no `null`. `publishedEdition` withholds it, and `editionAsSigned` isn't for showing.
7. How "in the words given" compares (letter case, spacing, part of a word). A bare substring lets "a" pass.
8. The findings of a **deleted** edition. No read lists them; `findingAt` and `editionsOfFinding` answer only for a question already known. Where every edition of a case is deleted, the lane can't tell what it was about, though the contract wants its `edition_deleted` item.
9. Cost and text bound of `personsNamedIn`; whether `timeline` filters sources by day; whether `CASE-…#edition-2` passes as an `Id<string>`.

### What should have been asked
- **Two items for one conflict.** `slice/understanding`'s `publishedMoved` tells the same owners, as Noticed, that "a conflict was found since"; the docket's `contradiction_found` To-do tells them again. Contracts allow both; is that meant?
- **Who else hears of a changed source**: `slice/inquiry` tells whoever cited the passage, and says "A published case is not told of here". So the docket's is the only notice to owners.
- **Placed disclosures**: a `document` that is the hidden side itself is limited to projects → `document_barred`, never a hint of why.
- **Withheld findings in the lane**: judged by `editionAsSigned`, an item would tell a member that a question they see is a finding an order withholds. Judge by `publishedEdition`.
- **Who may place an answer to `unseen`**: a different owner may see the other side. `Owed` then differs by owner (`candidate` or `null`), so an entry answering one form must close the other for the same finding, or the conflict is asked for twice.
