# Q1. The inbox: what somebody outside sends (worker: inbox)

**What must be delivered:** `docketDoor`, `sendToDocket`, `SUBMISSION_BOUNDS`, the two inbox kinds, `setClaimAside`, `fileToDocket` from an item, `FilingShown.item`, `expungeFromDocket`'s `stillInInbox` (docket contract, by those names, and `startDocket`'s "Inbox kinds"). Canon: 9e8382, 3w96wr, wphg6m, zefg95, y34vs4, 8p0q9n, cdnz03.
**For whom:** strangers with no credential send; every member sees an item; strangers learn nothing of members, projects or of what others sent. **Held:** the call context, args as sent; `Sources`, `Capturing`, `FileSafety` handles. The docket lives in the meaning scope and can't join a corpus transaction.
Needs:
1. Bind two kinds of item (`docket_response`, `docket_submission`) so that the first can't be discarded by `discardItems` and the second can, both bounded: 5 from one sender whatever the case, 60 to one case, in 60 minutes, for each kind apart. What values of mine (case, edition, claim, name) can the item keep, and how are they read back?
2. Keep an item from somebody outside (file or words, contact or null), answering its receipt; tell at the door whether each bound is in effect for whoever asks, without counting it.
3. Read one item, and all items of my kinds that still wait (for To-do items to owners, and for `filingFor`), with what they state; how I tell that one was filed, set aside, discarded or expunged.
4. File an item as a document, as received, its giver the sender by the name given, and mark it recorded; stopped in between, the same call again goes on and brings no second document. I mean: call sources' filing (its own commit), then write my filing in my own transaction. What does it answer when called again? How do I later know which document an item became, if I was stopped before writing mine? Which refusals can it give, and how do they map to `StatedRefused | FilesUnavailable | Submission*`?
5. Mark a claim handled without filing (set aside). Is there an item for it, with a reason? If the inbox keeps no reason, I keep it.
6. After expunging a filing: which inbox items still hold the same words, and how the fact that an item was expunged there reaches me.
**Must never happen:** something sent is lost, filed twice, or becomes a row of mine before a member files it; a sender's contact is published; a member who can't see an item learns of it.

## Answer

All from `packages/intake/sources/contract.ts` (S) unless marked D (docket), C (`intake/capture`), O (`kernel/ops`), N (`kernel/notice`). "Inferred" marks what I conclude and no contract says.

**What doesn't fit in the question**
- There is **no field for case, edition, claim or name**. An item keeps only `about: string`, `words`, `contact`, `file`. See need 1.
- **An item can only be filed if it holds a file.** `fileItem` takes "an item of its kind that holds a file". Words handed over must be made a text file by you before `receiveItem`.
- **"Its giver the sender by the name given" is not what sources records.** `fileItem` files it "from an unnamed sender known by the item's id, the item's words, the name a sender gave themselves among them, kept as theirs". The name travels as the item's words, not as a named source.
- **Running all refusals after the filing strands items.** Between `fileItem` and `itemRecorded` an item "can't be discarded". Judge everything you can first (need 4).
- `filingFor` is no name in the docket's contract or its CLAUDE.md. I answer for "reading the waiting items".

### Need 1: two kinds, and what an item keeps
```ts
bindInboxKind(sources: Sources, kind: InboxKindSpec): Outcome<InboxHold, InboxKindMalformed | InboxKindTaken>
type InboxKindSpec = { name: string; bounds: ArrivalBounds; bytesMax: number; discardable: boolean;
                       seen: (ctx: CallContext, about: string) => boolean }
type ArrivalBounds = { perSender: number; inAll: number; minutes: number }
type Counted = { sender: string; whole: string }
```
"Called at startup", so in `startDocket`; a refusal becomes `registration_refused` with `{package, packageCode}`. Codes: `inbox_kind_malformed`, `inbox_kind_taken`.
- `docket_response`: `discardable: false`; `docket_submission`: `discardable: true` ("whether a member may discard one, rather than only its owner's act end it"). `discardItems` then answers `item_standing` for the first ("nor can one a kind's owner alone ends").
- Both: `bounds: SUBMISSION_BOUNDS` = `{ perSender: 5, inAll: 60, minutes: 60 }`; `bytesMax: 8_388_608`. The kinds are "counted apart from every other kind's". The count is an estimate by sliding window, not exact.
- `seen`: true for a member's own session. "A reader that cannot tell answers false."
- **Counting.** `counted: null` means the network source and **the whole kind**, which would let a flood on one case close all. So always pass `Counted`: `whole` = the case id; `sender` = `ctx.source`, **without the case in it** (the 5 are "to whichever case"). Naming a sender replaces the network source ("in place of the call's `CallerSource`"), and `ctx.source` (O) is `CallerSource | null`, "an opaque digest", never an address. For `null` use one fixed word, so that unknown senders count as one, as `knock` does. Use the same `Counted` in need 2's two calls.
- **What to keep where.** `about` = case, edition and claim, as one string of your own, parsed strictly on reading back (`InboxItem.about`, "in that package's terms"). `words` = the name. **Never put the name in `about`:** the contract says that on expunging "`file`, `words` and `contact` are `null`" and does not list `about`, so a name there would survive.
- The kind alone does not tell `subject` from `holder`: keep `as` in `about`.

### Need 2: sending, and the door
```ts
receiveItem(hold, ctx, about, sent: { words: string|null; contact: string|null;
    file: { file: Uint8Array; name: string|null; mediaType: string|null } | null }, counted: Counted | null)
  : Promise<Outcome<{ receipt: InboxId; received: Instant },
      KnockEmpty | KnockTooLarge | WordsMalformed | BoundReached | FilesUnavailable>>
boundOfKind(hold, ctx, counted): BoundTold      // synchronous
type BoundTold = { bounds: ArrivalBounds; inEffect: { bound: BoundReached; until: Instant } | null }
```
Codes: `knock_empty`, `knock_too_large`, `words_malformed`, `bound_reached_sender`, `bound_reached_all`, `files_unavailable`. All are in `sendToDocket`'s list already and pass through as they are. `bound_reached_all` here means "this case".
Order for `sendToDocket`: arguments; case; edition; name (`DOCKET_TEXT_MAX.name`, 200) → `text_malformed`; choose the hold by `as` (`subject`/`holder` → response, `other` → submission); `Handed.text` → UTF-8 bytes, `mediaType: "text/plain"`; `receiveItem`. Return its answer; **write no row of yours**.
- `receiveItem` "or refuses, keeping nothing. The owner has judged that its sender may send it": case, edition and claim are yours to check, it checks none.
- **Check emptiness yourself** (zero bytes, blank text → `knock_empty`). Its rule is "not all three" `null`, and `words` always holds the name. Whether it refuses an empty file beside words isn't said.
- Contact: at most `CONTACT_MAX` 300, "a longer one is refused as words are, never cut" → `words_malformed`.
- "A call made for a member who is away brings nothing, so one is a defect and throws."
`docketDoor`: `claimed: boundOfKind(responseHold, ctx, counted)`, `unclaimed: boundOfKind(submissionHold, ctx, counted)`. "It counts as nothing sent."

### Need 3: reading items
Both are ops, called with `call(pkg, ctx, op, args)` (O):
```ts
inboxItem: { item: string } → InboxItem | ArgumentsMalformed | NotASession | ItemUnknown
inbox: { kind, status, order: "received"|"status"|"secret"|"project", descending, after, limit }
       → CapturePage<InboxItem> = { items; next }      // one kind a call; at most 200 a page
```
`InboxItem` fields you need: `item, kind, received, status, file {capture, bytes, name, mediaType}|null, words, contact, about, handled {act, by, at, reason}|null, expunged {ground, by, at}|null, document|null`. All kinds are answered: check `kind` is one of your two, else `submission_unknown`.

| State | How you know it |
|---|---|
| waits | `status: "new"` **and no filing or set-aside row of yours names it** |
| filed | your filing row names it |
| set aside | your set-aside row names it |
| discarded | `status: "discarded"` (kept 7 days, then cleared; `returnItem` makes it `new` again) |
| expunged | `status: "expunged"`, `expunged` filled |

Filed and set aside look the same in the inbox (`status: "handled"`; `handled.act` is, inferred, `"recorded"` for both). **Your rows decide, and come first:** after a stop an item is still `new` though your act is done.
- For all waiting: two `inbox` calls with `status: "new"`, each paged to `next: null`, less those with a row of yours.
- **Member's session only.** "No op admits the assistant or the operator" (S's rules). A producer of items gets the caller's `ctx` (N, `ItemsRead`) and must answer the assistant and an away member with none of these, rather than fail. No consumer on the alarm can read the inbox.
- Not shown to a non-owner: `inbox` shows every member the item; restricting the To-do to owners is yours.
- What the sender wrote is a **file**, so `InboxItem.words` is only the name. A member reads it through file safety's `askWaitingView` / `waitingView`.

### Need 4: filing
```ts
fileItem(hold, ctx, item: Id<string>, stated: PullStated): Promise<Outcome<{ document: InformationId; alreadyHeld: boolean }, FileItemCode>>
type PullStated = { evidence; letter: "B"|"C"; weighing: { classification: "fact"|"analysis"|"judgment"; criticality: "crucial"|"supporting" };
                    purpose: { question: Id|null; project: Id|null }; limitedTo: readonly Id[] | null }
itemRecorded(hold, ctx, item): Outcome<true, NotASession | ItemUnknown>     // synchronous
```
`evidence`: `"recording" | "witness_account" | "document"`. The caller of `fileToDocket` gives `evidence`, `letter`, `weighing`; you add `purpose: { question: null, project: null }` and `limitedTo: null`. Naming the case's project would refuse `purpose_unknown` to a filer who hasn't joined it, whom D admits.

Your plan is right: "in a commit of its own" (corpus), then yours (meaning), then `itemRecorded`, which "the owner calls … after its own act is committed, naming the item in what it writes". Order:
1. **Look for your own row naming the item.** If filed: call `itemRecorded`, answer the filing as it was. If filed and taken back: file from its document, no `fileItem`. If set aside: `submission_standing`.
2. `inboxItem`; check kind; status `new`, else `submission_standing`; parse `about`; case and edition → `submission_other`; claim → `owner_decides`.
3. Every other check of what is stated, including, as far as can be, `filed_already`: compare `file.capture` with the digest of documents already filed on that edition.
4. `fileItem`. "Asked again, it answers the document it made, and files nothing."
5. In your own transaction: **look again for a row naming the item** (two members may have come through step 1 together), then write the filing with document and item.
6. `itemRecorded`. "A second call changes nothing"; it holds even for an item "discarded, returned or expunged" meanwhile. An `item_unknown` here doesn't undo your act.

**Stopped before your row:** the document is known by calling `fileItem` again (step 4). `InboxItem.document` is described only as "what a pulled one became"; don't rely on it for your kinds. **Stopped before `itemRecorded`:** step 1 mends it, but only on a member's own call, since it refuses all but a session.

| `FileItemCode` | Answer |
|---|---|
| `not_a_session`, `capability_missing` | the same |
| `item_unknown` | `submission_unknown` |
| `item_standing` | `submission_standing` |
| `letter_malformed` | refuse earlier, in your parser: `arguments_malformed` |
| `purpose_unknown`, limit codes, `held_openly` | cannot arise with the `null`s above (inferred); treat as a defect |
| `words_malformed`, `arrival_malformed` | shouldn't arise (inferred: the words are your checked name) |
| `over_limit_*`, `file_not_waiting` | **no counterpart**, see gaps |

`files_unavailable` is **not** among `fileItem`'s codes: from the inbox path it has no source.
`alreadyHeld: true` is no refusal: the same bytes were in the record, and the document is that one. So one document may carry filings from two items; key uniqueness on the item as well as on the document.
The new document is "held for review" and out of use until its safety verdict: `document_not_in_use` stands at first.

### Need 5: setting aside
There is no act of its own and no place for a reason: `itemRecorded` takes none. So you keep `because`, `reason`, who and when, by item (expunged as `{ at: "claim", item }`). Order: own row first, by an owner; `submission_standing` if filed, set aside, or not `new`; `no_claim_made` for `docket_submission`; then your transaction (looking again for a row); then `itemRecorded(responseHold, …)`. Called again after a stop: finding your row, call `itemRecorded` again. The item keeps its words.

### Need 6: after an expunging
- `stillInInbox`: for each filing or claim expunged that names an item, read `inboxItem`; include it where `expunged` is `null` and any of `file`, `words`, `contact` is not. `item_unknown` → leave it out and say nothing. "a handled one stays in the list", so a filed item does still hold its words.
- Other items with the same bytes: only `expungeItem`'s own answer tells them (`stillHeld.items`), and sources tells administrators by `SOURCES_ITEMS`. You could compare `file.capture` over `inbox` pages of your kinds; no contract asks it.
- **Nothing reaches you when an item is expunged there.** Ask at each reading (`InboxItem.expunged`). `expungedUnderHold` covers only those made under a hold, and names no item.
- `expungeItem` leaves the document ("stays, and is expunged by itself"); expunging the document empties the item by itself.

### What the contracts don't say
1. **`over_limit_*` and `file_not_waiting` have no code in `fileToDocket`.** By size alone the first can't arise: I read the exported `CAPTURE_LIMITS`, and its smallest file limit is 50 MiB. But "an archive is held besides to what it unpacks to, how many files it holds and how deep", and whether `fileItem` judges that isn't said. The second is permanent, so `files_unavailable` ("may be made again") would mislead.
2. **An unlisted dead end.** If `filed_already` comes after `fileItem`, a `docket_submission` can be neither discarded (`item_standing`) nor set aside (`no_claim_made`). Step 3 narrows it and doesn't close it. The lead must choose: for instance, mark it recorded as the filing it duplicates.
3. **Who gave the document.** "Who gave it is stated as an upload's giver is (`recordGiver`), by the member who filed it" can mean that it starts unstated, or only that it may be restated. If unstated, `sourcesOf` says `gave: "unstated"`. `recordGiver` with `"someone_new"` is not said to be idempotent, needs the arrival's instant, which `ItemFiled` doesn't give, and refuses another member (`not_the_bringer`). D asks only that the giver be the sender by their name, which the words carry; I would not call it without the lead's word.
4. The longest `about`; what characters it may hold; whether it stays after an expunging.
5. What `ItemHandled.reason` holds after `itemRecorded`.
6. An item's `status` and `document` between `fileItem` and `itemRecorded` ("waits" suggests `new`), and what `fileItem` answers after `itemRecorded` (step 1 avoids asking).

### What should have been asked
- **Sight after filing.** "Once pulled, an item is seen by whoever may see the document now." If the document is later limited to projects, `inboxItem` answers `item_unknown` to others: read `FilingShown.item` from your row, and show it only with the filing's own sight.
- **Setting aside an item whose document was already made** (stopped after `fileItem`): the document stays in the record with no filing. Should `setClaimAside` say so?
- **The name goes with the document** as the sender's words, to everyone who sees it. The contact never does: don't copy it into a row, a To-do or a refusal; read it from the item.
- **A discarded item may come back** (`returnItem`), so never store "discarded".
- **Each item is its own unnamed source.** Two responses by one person are not known as one (`knock` takes a secret, `receiveItem` doesn't). For a filing that is no response, `source_protected` may therefore stand.
