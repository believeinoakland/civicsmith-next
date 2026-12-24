# Q6. Kernel needs beyond the template, the form of a home address, and the tests' world (worker: kernel)

First read tools/template/README.md and tools/template/ whole (its src too: the template's is allowed): it covers the ordinary. Answer only what it doesn't show.
**What must be delivered** (docket contract, by name): `RESPONSE_WORK`, `askForResponses`, `suggestResponse`, `openSuggestedResponses`, `takeUpResponse`, `setResponseAside`; `DOCKET_ITEMS` (six kinds); `placeEntry`, `withdrawEditions`, `enterCourtOrder`, `deleteForCause` as declared ops; `sendToDocket` for a caller with no credential; `expungeFromDocket`; `fileFor`. Canon: b386fv, fz5105, 3b8zze, 72p2gr, 0xnnfv, 0rc6yv, 5qbxm3, d5kpaf, 1952m5, 2dg6xp, 711200, vkn739, yq4kcs; rulings docs/harvest/rulings/417.md, 444.md, 465.md.
**Held:** the handles `WorkHold`, `ItemHold`, `PackageOps`, `PackageStore`.
Needs:
1. Work: declare `RESPONSE_WORK`; ask for work; hold a proposal (in a transaction?), its id, `DraftMark`, sight in a run over a hidden project; list open ones leaving out what a caller may not see; take up (`Acceptance`, `judgeUptake`) and set aside; expunge a proposal's words. Exact types, for parsers too.
2. Items: declaring a kind with several codes; addressing an item to a project's owners as they stand, seen by them alone, one also to a named signer; To-do against Noticed; "leaves by act X", "leaves by the general resolve"; raised once per key though read again; a deadline; when an item's `summary`/`detail` codes have values; `aboutBody` and `basis.derivation` for the cited-passage item (says `changed` + `newer_copy` + `by_comparison`); a count of an owner's items never tells another anything. Several producers or one.
3. Ops: declaring an attested act (rung, `neverUndone`, `effectOutside`, `asksPassword`) and `irreversible`; an op admitting a caller with no credential, and what its context holds; the assistant's class on `propose`; how a handler tells class, session, away, and that a caller owns a project (`ProjectReader` as `owners`); `CounselMatterReader`, `HiddenReader`.
4. Store: rows that are only added to (append-only mode) and their expunging; `askHold` for rows of no bundle; `joinTransaction` for `fileFor`; the `DraftMark` type's fields; randomness for ids (`allocateId`) and none given in `DocketStart`: with no `randomness` how is a secret for sealed positions made?
5. The form `slice/case-preparation`'s contract gives to a home address or telephone number printed in a document that a case carries: which question a member or owner is asked, the answers, the reason for leaving one visible, how a covered copy is named. I mean to add to the docket's contract, for a document that comes with an outcome, a disclosure or a court order: `null` (nobody has looked), `none`, `left_visible` with a reason (a home address only), `to_cover` (a redacted copy is to be filed in its place); the first and last bar placing. Say whether that fits 417, vkn739 and case-preparation's form, and what else of the docket's contract needs it. Who uses the docket's `FilingStated`, `fileFor`, `EntryAsked` (`canon uses slice/docket <item>`), and what each would have to change.
6. The tests' world, tools/world (its files may be read): how a test of the docket would publish a case edition with a finding against an office, sign entries as owner ann, send as a stranger, capture a letter and a public page with an archive copy, limit a document, raise a conflict, bring a newer copy, stand a hold, run consumers. List helper names with signatures and one short example each, for the section workers.
**Must never happen:** an item, a count or a refusal tells a non-owner of what only owners are told; a machine's words taken for a member's.


## Answer

Read: the template and `tools/world` whole; the contracts of `kernel/work`, `notice`, `ops`, `store`, `authority`; the parts of `intake/capture`, `intake/sources`, `intake/fetch`, `slice/content`, `slice/publication`, `slice/case-preparation`, `slice/case-document`, `slice/contradiction` and `slice/inquiry` that bear on this. Nothing was run. Where I conclude rather than quote, it says "(my reading)".

**What doesn't fit as asked**
1. `DocketStart` has no `randomness`, and two things need it: the secret for sealed positions, and the `DraftId` of a summary the assistant drafted (needs 1 and 4). Every other slice with positions has the field. Add it.
2. `to_cover`, "a redacted copy is to be filed in its place", has no way through the contract for a disclosure that a member filed (need 5).
3. A kind of item can't be resolved "by these acts, or by the general resolve": `resolves` is one or the other (need 2).
4. The world's `published` can't publish a finding against an office, nor its `capture` an archive copy (need 6).

### 1. Work

**Declare**, in `declare.ts`, pure:
```ts
declareWorkKind<Q, P>(name: string, receiver: Op<Proposed<P>, JsonValue & ProposalHeld, string, "propose">, vouches: boolean): Outcome<WorkKind<Q, P>, "work_kind_malformed" | "work_receiver_closed">
export const RESPONSE_WORK = must(declareWorkKind<{ readonly case: string }, C.ResponseSuggestion>("docket_responses", suggestResponse, false), …)
```
- "The declaring package states both types". The name is `[a-z0-9_]`, "unique among every package's kinds". `work_receiver_closed`: the receiver must admit both `interface` and `assistant`.
- **`vouches` must be `false`** (my reading): `true` makes `judgeUptake` refuse `as_proposed` and `edited` with `own_words_required`, a code `takeUpResponse` doesn't list. What the member vouches for is in `states`.
- The root binds it: `bindWorkPackage(work, owner, [RESPONSE_WORK])` gives `start.work`.

**`suggestResponse`** (nature `propose`: no `weight`, no `asksPassword`; the template has no maker for it):
```ts
declareOp({ ...base, name, classes: ["interface", "assistant"], nature: "propose", parse, model: { purpose, args: proposedShape(shapes.record("…", {…})) } })
```
- An op that admits the assistant "without a purpose and the shape of its arguments, is a defect and throws".
- Parser: `parseProposed<ResponseSuggestion>(input)` → `{ request: WorkRequestId | null, proposal }`. "It judges the envelope alone: the proposal is an object as sent, whose content the receiving op judges before holding it." So check afterwards every field of `ResponseSuggestion`: `case` string, `edition` number, `document` string, `kind` `"response" | "statement" | "reaction"`, `from` (`{who:"subject",name}` | `{who:"holder",name,grant:number}` | `{who:"other",name}`), `why` string, `summary` string or null.
- Judge and hold in one `transact`. `newProposalId(start.work): WorkProposalId` is synchronous and writes nothing, so it may be called inside. The id is no `IdKind`: don't declare or allocate one. Answer `{ proposal: id }`.
- Keep: id, `request`, the proposal as sent, `by: ctx.caller`, `machine: ctx.class === "assistant"`, `at`, and the run's project. "The receiving op reads who proposed from its call context's class", never from the arguments.
- "It does not tell a proposal sent again from a new one … the same content sent twice is held twice".
- The ops's codes have no `not_a_session` and no `capability_missing`: any member's session may suggest.

**A run over a hidden project.** `ctx.run: { id, context: { kind: "question" | "project", item } | { kind: "record" } } | null`. When `context.kind === "project"`, ask `start.hidden(item): { hidden: boolean, lastHidden: Instant | null } | null`; `null` is one "its holder treats as hidden". Keep the project, and whether it was hidden then. Show the suggestion if `ctx.sight.projects === "all" || ctx.sight.projects.includes(project)`, or if it was not hidden then and is not hidden now (my reading; `3b8zze` lifts it only by a member's act). `HiddenReader` "tells it to nobody": no code or field may say why something is missing.

**`askForResponses`:** `await askForWork(start.work, ctx, RESPONSE_WORK, { case }, subject)` → `{ request }`.
- Asynchronous, so never in a transaction. The docket writes nothing. Refuses `kind_not_asked` (a defect here), `route_absent`, or the route's own; the op has only `ForeignCode` for the last two.
- "asking under [an away context] is a defect of the asking package, and throws": judge the session first.
- `subject` is "the bundle it concerns (or `null`)". A case is not a bundle of the record; `null` is safe, as `ask.case` names it (my reading).

**`openSuggestedResponses`:** parser `parseOpenProposalsAsked` → `{ request: string | null, after: string | null, limit: 1..200 }`; `after` is a proposal's id, not a sealed position. Answers an array of `OpenProposal<P>`: `{ id, request, proposal, by, machine, at }`, "only to a caller who may see everything the proposal names". Leave out in the read what is decided, what the hidden rule hides and any document the call can't see, and fill the page past them. An `after` whose proposal is decided or unseen must behave as any other: no code says it is unknown. (Keep decided rows, so that the order stays.) Interface alone: the contract doesn't name the assistant here.

**`takeUpResponse`:** `parseAcceptance` judges only `{ proposal, taken }`; split `states` off first and parse it yourself.
```ts
taken: { uptake: "as_proposed" } | { uptake: "edited"; content: P } | { uptake: "own_words"; content: P }
judgeUptake(RESPONSE_WORK, taken): Outcome<Uptake<P>, "own_words_required">   // "Every accepting act asks it before it writes."
```
- "content written or edited is an object as sent, which the accepting op judges". `states.case`, `states.edition` and the content's `document` must be the suggestion's: else `suggestion_other`.
- "A proposal is decided once … only by a member who may see everything it names: any other is refused as one not held": all `suggestion_unknown`. Write the filing, the `uptake` word and the decision in one transaction.
- **The machine's words.** `DraftMark = { draft: DraftId; edited: boolean }`. The contract says "A summary the machine drafted keeps its mark", but the mark arrives in `states.summary.drafted`, and no read ever gave the member a `DraftId`. So the docket makes the mark itself and ignores what the member says of it: `newDraftId(randomness)` as the assistant's suggestion is held; at the taking up, `edited = summary.words !== proposal.summary`; `null` only if the suggestion was a member's, or `uptake` is `own_words`. Never let `drafted: null` in `states` drop the mark.
- `found: "assistant"` only where `machine` is true; a member's own suggestion is `"member"` (my reading).

**`setResponseAside`:** `parseSettingAside` → `{ proposal, reason: string | null }`, 1 to 2,000 characters, trimmed, NFC; a missing reason is refused, "never read as `null`". Answer `ProposalSetAside = { proposal, by, at, reason }`. "asks no `judgeUptake`"; "kept and still counts among what was proposed". Its reason "may quote what was proposed": show it only to who may see the suggestion, and expunge it with it.

**Expunging a suggestion:** proposal words, `why`, `summary` and the aside's reason in tables keyed by the suggestion's id; `expunge` each. A member who can't see it: `nothing_there`.

**Marks sent by members** elsewhere (`says` of an outcome, a disclosure, an order): `parseDraftMark(value): Outcome<DraftMark | null, "draft_mark_malformed">`. "A mark left out is refused, never read as `null`. It judges the shape alone".

### 2. Items

**Declaring** (`declareItemKind<C>(spec)`): `owner`, `name`, `id` (letters and hyphens, then a number: `docket-1`; "an id is never given to another kind"), `aboutBody`, `machineWork`, `says: readonly C[]` (every code the kind may say, those of `detail` and `derivation` too), and by class: `{ class: "to_do", resolves: AnyOp[] | "general_resolve" }` or `{ class: "noticed", setAside: boolean }`. `resolving_act_closed` refuses a look, a proposal and any op that admits a class beside `interface`.

| Kind (code type) | class | resolves / setAside | item's `door` and `options` | addressed |
| --- | --- | --- | --- | --- |
| SubmissionWaits | to_do | `[fileToDocket, setClaimAside, discardItems]` | door by item: a claimed one never offers `discardItems` | owners |
| DocketOwes | to_do | `[placeEntry, enterCourtOrder, declineFiling]` | door by code | owners |
| PlacingStopped | to_do | `"general_resolve"` | options: the act that places the same | signer and owners |
| PublishedCitation | noticed | `setAside: true` | none needed | owners |
| StillPublished | to_do | `"general_resolve"` | options: `beforeDeletion`, not for a lawful demand | owners |
| StillHeld | to_do | `"general_resolve"` | options: `expungeDocument` | by `holdersOf` |

- Leave `door: null` on the three general ones and put the acts in `options`. `ReadItem.door` is "the acts its producer declared, else the acts its kind names …; the general 'resolve' for a To-do whose kind names none": a declared door would hide the general resolve (my reading). That a member resolved one so is kept by the feed under the item's id, not by the docket: go on answering it.
- "Leaves by itself" is simply no longer being answered.
- `ItemAct = { op, on: ItemRef | null }`. "Where the op declares the kind of object it acts on, `on` is a thing of that kind, never `null`": read `op.description.target`. A door taken from the kind is put on the item's **subject**, so declare the door whenever the subject isn't what the act takes.
- `aboutBody: true` for PublishedCitation alone (its codes cite `mb132s`); `machineWork: false` for all six.

**Addressing.** `addressed: readonly [Addressee, ...Addressee[]]`:
- owners: `[{ to: "owners", project }]`; a stopped placing: `[{ to: "member", member: signer }, { to: "owners", project }]`
- StillHeld, from `HolderTold`: `{ member }` → `{ to: "member", member }`; `{ ownersOf }` → one `{ to: "owners", project }` each; `"administrators"` → `{ to: "administrators" }`.

"It says whose an item is, and **gives nobody sight of it**." So the producer filters by itself, before it does anything else: `ctx.class === "interface"` and `owners(project)?.active.includes(ctx.caller)`; the signer by `ctx.caller`; administrators by `ctx.sight.administers`; StillHeld also by `heldAndVisible`. `"nobody_yet"` and `"all_who_see"` are never used here.

**Telling nobody else.** "one they may not see is left out, uncounted and unhinted, in the page's length, its `next` and its codes alike." So: filter first, then page; to somebody who owns nothing `{ items: [], next: null }` at once, never `next` over what was passed; seal positions; no refusal that depends on rows; keys and ids drawn at random or digested, never `n`. Return `position_malformed` alike to all.

**An item's fields:** `key` 1 to 300 characters, "the same thing raised again has the same key, and another thing never takes it"; `subject: { kind, id, title: string | null }`, where `null` means it has no title, never "you may not see it" (then leave the item out); `instances: []`; `case: { kind: "project", id }`; `summary` and `detail: { code, values }`; `basis: { rests: ItemRef[] (at least one), derivation }`; `raised: { at }`; `deadline: null` for all (nothing in the contract or the canon entries named gives a day); `addressed`.
- `values: Record<string, string | number | boolean | null>`: "names, counts, dates and quoted text, never a sentence". `{}` is allowed. StillPublished: the code is the ground, `values` the day and nothing else; the same in `subject`, `basis.rests` and `raised`: point `rests` at the edition or entry, never at the removed document or the other case.

**The cited passage:** `summary.code` is `changed`, `not_found` or `undetermined`; `detail.code` is `newer_copy`; `basis = { rests: [cited document, newer document], derivation: { shown: true, how: { code: "by_comparison", values } } }`. That is "The other two go with one of them and are never said alone". Leave the item out if the owner can't see the newer copy. `key`: a digest of the case, the passage's address and the newer document, with no edition in it, so that "the same pair never raises a second".

**One producer or several:** `raises` takes many kinds, and "each kind has one" producer. `startDocket` promises "its producer of items", so one. Its order must stay the same over all six (position = kind, then n). The cost: one failed or slow read (contradiction's, for what is owed) withholds all six. Two producers are allowed by `kernel/notice`, and would need that one sentence changed.

### 3. Ops

`Weight = ({ rung } | { rung: null, ground }) & { neverUndone: boolean, effectOutside: boolean }`. Canon `0ww3af` settles the password: "publishing, and each act that changes a published case's public docket: placing an entry, withdrawing an edition, entering a court order, and deleting for cause", and "removing something for ever, as every expunging does"; "Any other act that can never be undone … asks for no password."

| Op | rung | neverUndone | effectOutside | asksPassword |
| --- | --- | --- | --- | --- |
| `placeEntry` | attested | false | true | **true** |
| `withdrawEditions` | attested | true | true | **true** |
| `enterCourtOrder` | attested | true | true | **true** |
| `deleteForCause` | irreversible | true | true | **true** |
| `expungeFromDocket` | irreversible | true | false | **true** |
| `setResponseAside` | terminal | true | false | false |
| `askForResponses` | reversible | false | false | – |
| `takeUpResponse`, the filing acts | reasoned | false | false | – |
| `sendToDocket` | reasoned | false | false | – |

- `asksPassword` left out: allowed for `placeEntry` by the types, wrong by `0ww3af`; for a `neverUndone` or `irreversible` act "left out, the declaration throws". No handler sees the password.
- `enterCourtOrder`: the contract says "never undone but by a later order"; `true` agrees with `EntryTold.final` (my reading). `setResponseAside`: "for good".
- `sendToDocket` states no rung: "an act whose rung is not yet assigned states none, and is declared as reasoned."
- `attested` with any class but `interface`: `attested_needs_session`. The `ed25519` signature is an argument, unknown to ops.

**No credential.** `classes: ["stranger", "interface"]`, `nature: "authored"` (only the assistant's class is barred from it), for `sendToDocket`; the same classes, `look`, for `docketDoor`. "takes no value from that caller that becomes record state: what such a caller sends is material held apart until a member acts." A stranger's context: `class: "stranger"`, `session: null`, `run: null`, `browser: null`, `away: false`, `source: CallerSource | null` (an opaque digest), `country: string | null`. Pass `ctx` on to `receiveItem`; keep neither `source` nor `country` in a row of the docket.

**Who is calling:**
- a member's act: `ctx.class === "interface" && ctx.session !== null && !ctx.away`, else `not_a_session`; then `start.contribute(ctx)`, else `capability_missing` (it is false for anyone deactivated)
- an owner's act: the same session test, then `start.owners(project)?.owners.includes(ctx.caller)`, else `not_an_owner`. An administrator is no owner. Most owner acts list no `capability_missing`: don't ask contribute there. `ProjectReader = (project) => { owners, active } | null` "asks no caller and judges no sight … shows it to nobody"
- the assistant: `ctx.class === "assistant"`; `ctx.caller` is its credential's name, never the member's
- record `ctx.session` with `ctx.caller` for each attested act (`2dg6xp`), in a table of its own, `administrators_only`.

`CounselMatterReader = (project) => boolean`: "`false` only for a project that is held and is not marked as one, so an id that names no project answers `true`"; "never tells it to a caller who cannot see the project". Ask `not_an_owner` first, so only an owner ever reads `counsel_matter`. It bars listings; a withdrawal, an order, a deletion and a `take_back` go on.

### 4. Store

**Append-only.** `declareTable({ mode: "append-only", key: ["…"], … })`; `key_missing` without a key. Write with `append(tx, TABLE, row): Outcome<"appended" | "already_held", "not_append_only" | "key_held" | "row_malformed">`, not with `INSERT` ("adds a row to one, which only `append` does"). `UPDATE` and `DELETE` are refused (`table_append_only`). The store adds `write_order`, "a number greater than every earlier row's in the table": don't name it in the row or the migration; read and order by it.
- So how a filing stands is worked out from its acts, and never a column that changes.
- `already_held` for an identical row makes a consumer's second run harmless; `key_held` is a different row under that key.

**Expunging** works on both modes: `expunge(tx, TABLE, key, ground, by, hold)`. "The key names some of the table's declared key columns and its bundle column, and no other": key the words' tables by an id, never by text. A **mutable** table must declare `key` too, or it can't be expunged. `nothing_to_expunge` is fine where a table held none. Keep in rows apart from the words what must stay (id, case, edition, kind, how it stood). `ExpungeGround`: `{ground:"unlawful_to_hold"}`, `{ground:"confidential"}`, `{ground:"court_order", order}`, `{ground:"lawful_demand", demandKind, demand}`; "The caller has checked the kind against the profile" → `demand_kind_unlisted`.

**The hold:** `askHold(store, { form: "whole" }, (hold) => transact(…))`, since "rows of no bundle need the answer asked of the whole store". The work is synchronous, opens the transaction itself, and judges everything again. `hold.stands`: `true`, `false`, or `null` for "could not tell". Confidential is refused while it isn't `false` (`hold_in_place`, `hold_unknown`); the others go on, and what `docketExpungedUnderHold` answers is written in the same commit as `in_place` or `unknown`. One answer covers all the `places` of a call.

**`fileFor`:** `const mine = joinTransaction(tx, start.store)`; use `mine` for every write, `allocateId(mine, FILING_ID, year, null)` included.
- "opening another transaction while one is open … is a defect and throws": never `state.transact` on this path, `secret()` included.
- "A handle in another scope … throws": only a meaning-scope package may call.
- Writes stand "under the open transaction's attribution": `by` is your own column, from `ctx`.
- It is synchronous: anything `fileToDocket` awaits is out of reach. Write the filing as `(mine, ctx, states, document) => Outcome`, and give `fileToDocket` its waiting before that.
- A refusal undoes nothing by itself: judge everything before the first write.
- Its codes have no `arguments_malformed`: malformed `states` from a package is a defect; throw.

**Randomness.** Ids of the docket's own kinds need none: `allocateId` draws from the store's. The secret and `DraftId`: **add `readonly randomness: Randomness` to `DocketStart`** and do as the template's `state.ts` does (`secret()`, table `kept`, export class `never`). `startDocket` is used by `app/plane`'s `compose.ts` alone, which passes it to the others. Without it the only drawn values are ids (`allocateId`'s "tail of sixteen characters of `[a-z0-9]`", `newProposalId`), and no contract offers them as a secret; `crypto` directly breaks `kr2j97`. Draw the secret outside any open transaction.

### 5. The form of a home address

**Case-preparation's form**
- *Looking.* The case is held back by `{ want: "home_details_check", document }`: "No member looked through the document for a person's home address or telephone number, as it stands, for this case". "A document that nobody checked holds the case back, one in which nothing was found included, since finding them misses some." Any member who joined the project and holds contribute answers it, not owners alone.
- *What is shown:* `homeDetails` lists what `slice/content`'s `printedDetails(contents, ctx, document)` found, each with its `key`, `words`, `stands`; `unread`, places nothing could read; `readsStreets`. "It goes by shape … only a member can tell."
- *Answers for each thing found* (`DetailStands`): `{ as: "covered" }`, the default; `{ as: "not_personal" }`; `{ as: "left_visible", reason, by, at }`. `checkHomeDetails` records the check, `leaveVisible` the reason (rung reasoned).
- *The reason:* "the case … gives this reason word for word …; so the reason must not repeat it". A number is refused: `number_stays_covered`. A reader is told that an address was left visible and why, and neither where it stands nor who decided: `LeftVisible = { what: "home_address", reason }`.
- *The covered copy:* `Travels = { as: "covered_copy", copy: Sha256Hex, covered: ("home_address" | "phone_number")[], leftOut }`. It is made by content (`coverDocument`), "a file of its own, never a capture", and the original is named by a **sealed** fingerprint, since its plain digest lets what is covered "be found by trying".

**Does yours fit?** The four values fit 417 and `vkn739` in substance, with these changes:
1. `none`: "no person's home address **and no person's telephone number**; an office's is none".
2. `left_visible`: also says that no person's number stands in it. A document with both is `to_cover`, and its covered copy may then be `left_visible`.
3. **A fifth value, `covered`**, for the redacted copy once filed. `vdyj3p`: "the case says that something is covered and why". `none` there would hide that. `HeldDocument.redacted.withheld` (`class`, `reason`) and `redactedFrom` say which document it is a copy of, so the docket can check the answer.
4. The value is one for the document, not for each thing found; that is coarser than case-preparation, and is the form item 465 (a) gave responses. It is about the document as it stood.
5. `null` where the filing rests on no document is another thing than "nobody has looked". Bar only when there is a document.

Suggested: `HomeInDocument = { is: "none" } | { is: "left_visible"; reason: string } | { is: "to_cover" } | { is: "covered" }`, `| null`. `reason` goes through the same words check as every text, so one with a street or a number is `text_malformed`.

**What bars.** `null` and `to_cover` bar an outcome and a disclosure. **They must not hold back a court order** ("None of it holds back a court order"; `CLAUDE.md` rule 6): they bar only its *copy*, so `OrderAsked` with `carries: true` is `document_barred`, and with `carries: false` it goes at once.

**What else of the contract needs it**
- `FilingStated`: `outcome`, `disclosure`, `court_order`. The other three have their own rule (`HomeDetails`; of a reaction no copy is public).
- `ListingAsked`'s `disclosure.document` and `OrderAsked`, which name a document with no filing: an owner answers there.
- `PlacingBar`: two values (say `home_not_looked_for`, `home_to_cover`); its comment; through it `FilingShown.bars` and `Owed.bars`. `DocumentBarred`'s comment; `prepareEntry`'s refusals need no new code.
- `EntryTold`: that an address is left visible, with the reason, before signing.
- **The way from `to_cover` to the copy.** `restateFiling`: "the document … cannot change". So the copy is a second filing (another document, so no `filed_already`), and the first must end. An outcome: whoever filed it takes it back. A disclosure or an order is owed: `takeBackFiling` admits "an owner alone, and only as filed wrongly"; `declineFiling` has no fitting reason (`DeclinedFor`), and "a court order never". Say in `takeBackFiling` that a covered copy filed in its place is such a reason, or let `restateFiling` accept a document whose `redactedFrom` is the filing's own. The second is smaller for members (my recommendation).
- A redacted copy has no archive copy (`NoArchiveSave: "redacted"`) and may have no address: its `origin` will have to be stated (`origin_missing`).
- **The public entry has no field for it.** `EntryBody` and `EntryCapture = { sha256, origin, grade, archived, carried }` say neither that something is covered nor why an address was left visible. Either the owner's `says` states it, asked for by `EntryTold`, or `slice/publication` gets a field while `civicsmith-docket/1` is open. That decision isn't the docket's alone.
- `origin` and `archived` may show the whole original to anyone (case-preparation's notice `publicElsewhere`). An order entered with `carries: false` publishes the original's plain digest; if a covered copy follows, that digest is what case-preparation seals.

**Who uses them** (`canon uses`)
- `FilingStated`: `edge/words` alone, in its type `Met`. New literal values fail its type check until worded, `PlacingBar`'s too; a new exported type must be named in `Met` or its test fails. The words come in the same pull request.
- `fileFor`: nobody yet. `slice/action` has a contract alone and imports `Docket`, `FilingId`, `PressureKind`: no change there now. When it is built it gives `null` for an outcome's document, so the reply's commit is never held up, and an owner sees the bar. Extend `OWED.md`'s rows for `slice/action` (it says `homeDetails` for a response only) and strike `slice/docket`'s own row on item 417.
- `EntryAsked`: nobody by name; `ListingAsked`, `OrderAsked`, `WithdrawalAsked`, `DeletionAsked` are in `edge/words`' `Met`.
- `slice/case-preparation` and `slice/understanding` take only `Docket` (and `FilingId`): no change.

### 6. The tests' world

`package.json` lacks `@civicsmith/world`; `test/workers/tsconfig.json` as the template's. Name in `test/workers/world.ts`, before any call: `publicationOf`, `sourcesOf`, `capturingOf`, `fetchingOf`, `safetyOf`, `contentsOf`, `inquiriesOf`, `contradictionsOf`, then `docketOf`:
```ts
export const docketOf = starter("slice-docket", (w) => {
  const own = w.holds(DOCKET_PACKAGE);
  const docket = value(startDocket({ store: own.store, ops: own.ops, scheduler: own.scheduler, record: own.record(),
    work: own.work([RESPONSE_WORK]), items: own.items(DOCKET_ITEMS), sources: sourcesOf(w), capturing: capturingOf(w),
    fetching: fetchingOf(w), safety: safetyOf(w), contents: contentsOf(w), inquiries: inquiriesOf(w),
    contradictions: contradictionsOf(w), publication: publicationOf(w), contribute: w.authority.contribute,
    owners: w.authority.owners, counselMatter: w.authority.counselMatter, hidden: w.authority.hidden, team: w.team,
    jurisdiction: w.jurisdiction, demandKinds: w.demandKinds, today: …, clock: w.clock /*, randomness: w.randomness */ }));
  value(registerRestingReader(capturingOf(w), DOCKET_PACKAGE.name, restingReader(docket)));
  return docket;
});
// world(): begin(state, env, { resting: [DOCKET_PACKAGE.name, INQUIRY_PACKAGE.name, CONTRADICTION_PACKAGE.name] })
```
The world begins at 2026-12-22 09:30 UTC; `today` must follow `w.clock.now()`.

| To | Helper and signature | Example |
| --- | --- | --- |
| bring a paper | `bring(w, file: string \| Uint8Array, given?: Partial<FileStated>, who?)` → `{ document, bytes }` | `const paper = await bring(w, "The Board approved the lease.\n")` |
| publish a case | `published(w, about: { project, question, papers, words?, version?, claim? }, { of?, by? }?)` → `{ case, edition }` | `const one = await published(w, { project: TIPS, question, papers: [paper] })` |
| the next edition | the same with `of` | `await published(w, about, { of: one.case })` |
| a real question | `concluded(w, words, claim, document)` → `{ question, version: "first", digest, claim }` | `const q = await concluded(w, "Was it put to a vote?", "It was not", paper.document)` |
| sign as ann | `keyOf(w, member): Promise<Key>`; `sign(key, namespace, message: Uint8Array): Promise<string>` | below |
| end a key | `revoke(w, member): void` | `revoke(w, "ann")` |
| an entry past the docket | `placed(w, { case, edition }, body: DocketEntry["body"], by?)`; `carried(w, bytes): Sha256Hex` | `await placed(w, one, { kind: "withdrawal", shelf: "listed", reason: "…" })` |
| send as a stranger | `w.done(STRANGER, op, args)`; another sender: `w.ask` or `w.refused` with `{ source }` | `await w.refused(STRANGER, sendToDocket, args, { source: "198.51.100.7" })` |
| a letter | `bring` with `arrival` | `bring(w, "We disagree.\n", { name: "letter.txt", arrival: { came: "given", from: "the Port, by mail", where: null } })` |
| a page, then its newer copy | `capture(w, address, text, who?)` → `{ document, bytes }` | `await capture(w, url, "A")`, then `await capture(w, url, "B")` |
| limit | `limit(w, document, projects, who?)` | `await limit(w, paper.document, [TIPS])` |
| a conflict | `conflict(w, a: SideAsked, b: SideAsked, who?)` → candidate's id | `conflict(w, { claim: { question: q.question, version: "first" } }, { claim: { question: r.question, version: "first" } })` |
| a source to protect | `givenBySomeone(w, document, who?)` → source | `await givenBySomeone(w, letter.document)` |
| a hold | `w.here.hold = true \| false \| null \| "<id>"` | `w.here.hold = null` for "can't tell"; any id also counts for `whole` |
| consumers | `w.settle()`; `w.pass(ms)` | `await w.pass(3 * DAY)` |
| items | `w.items(who, DOCKET_PACKAGE)` | `assert.deepEqual(await w.items("bo", DOCKET_PACKAGE), [])` |
| words gone | `w.keeps(DOCKET_PACKAGE, "the words")` → `[]` | after `expungeFromDocket` |
| the assistant | `aiIn(project, member?)` | `w.done(aiIn(MINE), suggestResponse, { request: null, proposal })` |
| work asked | `w.requests: WorkRequest[]` | `w.requests.at(-1)?.ask` |
| change people | `w.here.members`, `w.here.projects` | `w.here.projects.get(TIPS)?.owners.add("bo")`; `.counsel = true` |

```ts
async function place(w: World, asked: ListingAsked, by = "ann") {
  const { text, statement } = await w.done(by, prepareEntry, asked);
  const signature = await sign(await keyOf(w, by), NS_DOCKET, bytesOf(statement));
  return w.done(by, placeEntry, { asked, text, signature });      // the password is given by itself
}
```
`w.refused(who, op, args, { password: null })` leaves it out. "ann" owns all three projects and administers: to show that an administrator is no owner, pass a member who only administers. `bo` is joined to `TIPS`, not an owner: the one to test silence with.

**What the world can't do yet**
- *A finding against an office:* `editions.ts` writes `againstOffice: null`. Add `againstOffice?: AgainstOffice | null` to `About` and pass it on. `AgainstOffice = { office, criteria, condition, cause: OfficePart | "not_established", effect: OfficePart | null, recommendation: string | null }`, `OfficePart = { says, legs: number[] }`, each naming a leg the finding has (`office_finding_unsupported`). For filing alone it isn't needed: `not_named_in_case` "goes by the whole text", which has "the Port Board" and "City Clerk" already; `subjectsOf` needs it.
- *An archive copy:* `capture` always declines one, and the stub browser answers only `pagesOf(w)` addresses and names no archive's answer. `FilingShown.archived` can't be filled; a reaction's placing can't be tested without a stub that `intake/fetch` reads as an archive's answer. How that looks is in no contract: a question for the worker on documents.
- *A redacted copy made here:* `redactor: null`, so `kind_not_redacted`. Use `redactDocument` with `{ made: "by_member", upload }`, `w.settle()`, then `approveRedaction({ copyTo: "team" })`.

### What the contracts don't say
- Which `values` go with each code. `edge/words`' `test/say.test.ts` lists those its sentences ask for; it is a package's test, so I didn't open it. The lead has to get that list, or the words will miss their values.
- Whether the cited-passage item is raised again when the next edition quotes the same passage against the same newer copy. "once for each passage and newer copy" says no; "It leaves when one is published" leaves it open.
- The hold over a filing: `5qbxm3` counts as covered by any hold only what "belongs to no … case". A filing belongs to one, yet the docket has "rows and no bundle", so the whole store is asked, and a confidential expunging waits for holds on other matters. Stricter than the canon.
- How a stopped placing is shown to a signer who is no longer an owner and can't see the project that `case` would name. Give `case: null` there (my reading).
- What a document in an `OrderAsked` that differs from its `filing`'s document means.
- What `ForeignCode` stands for in `askForResponses`: `route_absent` has to be passed as one.

### What should have been asked
- **Who may read a suggestion's trace after it is decided:** `found: "assistant"` is seen by every member; for one from a hidden project's run it must not tell the run or the project.
- **The assistant can't read open suggestions**, though `kernel/work` has whoever sends read them "after a lost answer … before sending again". Admit it (`openProposalsShape` is there for that) or accept doubles.
- **`docketExpungedUnderHold` can name a `placing`, but `ExpungedPlace` has none:** what an owner said in a disclosure or an order, kept with its placing, can't be expunged by `expungeFromDocket`. The reason for a visible address will be kept there too.
- **Whether `slice/content`'s `printedDetails` should show the member what was found** before they answer `none`. The docket has the handle already; it takes a context, waits, and keeps nothing.
- **Photos:** `printedDetails` finds nothing in one; a photo with an outcome isn't covered by the four values.
