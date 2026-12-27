# Dividing `slice/docket`

A design, 24 December 2026, for harvest map §6 item 497. No code; nothing was run. Read: the docket's contract on `claude/p9-docket` at 923b092d (125 KB), the reports of the three readings (`claude/p9-docket-evidence`, `docs/engineering/slices/port/owed/p9-docket-qa/`), the parts of `slice/publication` and `intake/sources` that bear, and the code where a fault's cause lay there. "By reading" marks what no reading has probed.

## In short

1. **Two packages.** `slice/docket` keeps what came, from whom, what was filed and whether it may go out: about 75 KB. A new `slice/docket-signing` holds everything an owner signs, and what is owed: about 65 KB. It depends on `slice/docket`, never the other way.
2. **What an order holds goes to neither.** `slice/publication` alone says which documents a court order names. It judges every entry and every edition by the document, not by its fingerprint alone. Its contract grows by about 4 KB.
3. **Which arrival a response came by is kept once, for every response,** under a name that `intake/sources` gives, and is not guessed where it is unclear.
4. **Division alone would have prevented none of the 15 serious faults.** Each lay whole on one side of any line one would draw. Points 2 and 3 would probably have prevented ten. Division makes each package small enough to be read whole, and it's worth doing for that.

## Which fact each serious fault turned on

First reading 7 (as `check-trace.md` counts them), second 4 (six findings, two of them made twice), third 4.

| Fault | The fact it turned on | Who should hold it |
|---|---|---|
| 1: 1.1, a name with a hyphen can't be filed | none: a slip in an expression | `docket`; only a reader or a test finds it |
| 1: 1.2, a limited filing's words open with its redacted copy | on which document each act's words were said | `docket`: each act keeps its document, and one function tells words |
| 1: 1.8, a waiting withdrawal doesn't hold a response | whether a withdrawal waits that touches the document | `intake/sources` (`withdrawalsWaiting`); the docket's contract had excepted responses |
| 1: 2.S1, an item names hidden projects | which projects the reader may see | `docket-signing`, by the caller's sight, for every item alike |
| 1: 2.S2, an order misses the document's other fingerprint | **that two fingerprints are one document** | `slice/publication` |
| 1: 2.S3, an order by the carried copy leaves the editions' words | **the same** | `slice/publication` |
| 1: 2.M1, why an address stays visible is lost | the owner's reason | `docket-signing`, with the placing |
| 2: H1-1 and H2-1, a neighbor's withdrawal ends the subject's response | **which arrival the response came by** | `docket` keeps it; `intake/sources` names it and says who gave it |
| 2: H1-2 and H2-2, an old withdrawal ends a new letter | **the same,** and when that arrival came | the same |
| 2: H1-3, a web capture of the same bytes lifts the hold | **the same** | the same |
| 2: H2-6, an order without its copy is refused | whether an entry *brings* a document; two packages judged it, differently | `slice/publication` alone |
| 3: R1-1, a neighbor's withdrawal again | **which arrival:** kept for some filings (`came`) and looked up for others (`item`), so one kind was overlooked | `docket`, one form for all |
| 3: R1-2, a withdrawn response is prepared | **the same:** chosen by a rule that the contract doesn't have | the same |
| 3: R2-1, an order by an entry or a file misses the other form | **which documents an order names** | `slice/publication`, which already resolves all five kinds of part |
| 3: R2-2, a deletion lifts the order | **the same,** kept as the order is placed and not looked up in an edition since gone | `slice/publication` |

Three facts, then, account for ten of the fifteen: the arrival (five), the document behind a fingerprint or an order's part (four), and what "brings" means (one). Each was worked out again wherever it was needed, from material that names something else: bytes for arrivals, digests for documents.

**One hole of the same kind remains outside the docket.** `clearEdition` refuses what an order withholds by the fingerprints that the new edition states (`judge.ts`, `firstWithheld`). A document ordered withheld as a docket entry stated it, plain, can therefore still go out in a case's next edition under its sealed fingerprint (by reading). The docket's own check (`isUnderOrder`) can't stop that, since no edition passes through the docket. This decides where orders belong.

**923b092d mended the four faults of the third reading,** two of them by what is proposed here in another place: the order's row keeps the documents, and an item's arrival counts as taken. No fresh checker has read those mends.

## The packages

### `slice/docket`: what came, and whether it may go out (about 75 KB)

It holds filings, the acts on them, the arrival of each, claims set aside, suggestions, pressure. It alone decides: who a filing is from; how it stands; whether it is owed; whether its sender withdrew it; whether it, or a document that the team adds, may be published now. It knows no entry's text and no signature.

### `slice/docket-signing`: what an owner signs (about 65 KB)

It holds placings, who signed, what an entry answers, why an address was left visible, which owners were told. It alone decides: what is owed beside filings; what an entry's text is; when a placing is done, stopped or to be signed again; what a deletion takes and what still holds the same. It judges neither a filing nor an order.

### `slice/publication`: what an order holds (118 KB on the branch, about 122 after)

New: which document an entry brings; which documents each part of an order names, kept as the order is placed; the refusal by document.

### Where each section of today's contract goes

| Section | KB | Goes to |
|---|---|---|
| opening text and imports | 6.2 | written anew in each |
| binding | 8.3 | `FILING_ID`, `Docket`, `DemandKindReader`: docket. `PLACING_ID`: signing. Each has its own package declaration, readings, start and handle. Consumers `docket-placing` and `docket-cited`: signing. `docket-late`: signing, but expunging the suggestions of an expunged document: docket |
| shared by the ops | 2.2 | docket; signing imports it. `EditionsNamed`: signing |
| what somebody outside sends | 7.5 | docket |
| filing to the team's record | 16.1 | docket |
| a filing as members see it | 10.7 | docket, `PlacingBar` with it |
| acts on a filing | 7.2 | docket |
| what the assistant may suggest | 4.6 | docket |
| who has standing | 2.0 | docket: it judges who a response is from by it, and reads it from the published docket |
| what the docket owes | 5.1 | signing; the arm `filing` is answered by the docket (`filingsOwed`) |
| an entry prepared | 21.5 | signing, but `OtherForm`: publication |
| placing it in public | 8.4 | signing |
| deleting for cause | 6.7 | signing |
| when a cited document changes | 2.6 | signing |
| what members are told | 8.0 | the kind for what was sent and waits: docket. The other five: signing |
| removing what may not be held | 3.5 | docket, but the place `address_left_visible`: signing |
| for the packages above | 4.9 | `docketMovedAfter`, `restingReader`: docket. `publishedLane`: signing. `docketExpungedUnderHold`: each its own, a placing's arms in signing |

The sums come to about 65 and 57 KB. The rest is a second opening and binding, and the acts across the line.

## Across the line

### May this be published now, and if not, why

The one read by which `docket-signing` learns whether something may go out. In `slice/docket`:

```
weigh(docket, ctx, what) -> Promise<Weighed>       waits: which copy would go, and whether it can be made
mayPublish(docket, ctx, weighed) -> MayPublish     waits for nothing; asked again in the turn of the commit

what       = { filing, as: "whole" | "receipt" }
           | { document, printed }                 the owner's own disclosure, or an order's carried copy
MayPublish = { may: true, brings: document | null, file: digest | null }
           | { may: false, why: [Why, ...] }
Why        = { bar: PlacingBar } | { order: OrderRef }
```

`readFiling`'s `bars`, those of `docketOwes`, preparing, placing and the consumer all come from this one function. The arm `order` is `slice/publication`'s `orderOver`, passed on and never worked out here. The answer carries the document and the file, so that nobody asks about one and publishes another.

It must never:
- say `may` where the answer to any question under it couldn't be had: that is a `why`;
- say `may` for a response, or its receipt, whose own arrival was withdrawn, whatever else has the same bytes, and though its document is gone. The entry that says it was withdrawn (item 546) is neither: it carries nothing of the response, and goes;
- hold a response for another person's recorded withdrawal;
- say `may` for a document that a standing order names by any part, or since its edition was deleted;
- be answered from what was kept when the entry was prepared;
- hold back an order's entry that goes without its copy, for which it isn't asked at all.

`slice/publication` judges the order again at `clearEntry` and in the commit, by the same function. If a caller forgets to ask, the public record still refuses.

### The other acts and reads

| Where | Outline | Must never |
|---|---|---|
| `docket` | `filingsOwed(docket, ctx, case, after, limit)` | leave out one because it is barred or withdrawn: it is owed until an owner ends it. Of a withdrawn one, what is owed is the entry that says so (item 546) |
| `docket` | `entryMoved(docket, tx, filing, did)`, `did` being going on, stopped, placed or received with the entry's number; writes the filing's act in the caller's transaction | say placed before the public docket took the entry; take an act on a filing that changed since |
| `docket` | slot `registerPlacings(docket, stop)`: `stop(tx, filing)` | leave an expunged filing's words in a placing under way: signing empties them in the same commit |
| `docket` | `filingFor(docket, ctx, filing)`: what is stated, for the entry's text | give words to a call that may not see the document they were said on |
| `publication` | `orderOver(publication, document) -> OrderRef \| null` | answer `null` while any part of an unended order names the document: by its fingerprint, a carried file, a path or an entry; in whichever case; its edition deleted or not |
| `publication` | `whereStands(publication, document, after, limit)`: each edition and entry that states it, with fingerprint and carried file | be shown to a reader: that two fingerprints are one document isn't public |
| `publication` | `clearEntry` and `foreseeEntry` also take `brings`: the document, or `null` for none | accept an entry that states a captured copy and is given no document; publish the id |
| `sources` | `arrivalsGiven(sources, document) -> { arrival, at, by, item \| null }[]`, only those that a person gave | leave out one that came through the inbox, or give it another name when it is asked for by its item |
| `sources` | `withdrawnOf(sources, ctx, { document, arrival, given }, audience)` | go by any arrival but that one |

## Where orders, a document's forms and withdrawal live

**Orders: `slice/publication`.** It keeps each order's parts, what they reach and what ended them (`HOLDS`, `REACH`, `ENDS`), and it alone is passed by both ways into public, an entry and an edition. An edition's signed text already gives each document's id, so for editions it needs nothing new. An order's row keeps, for each part, the documents it names at that moment. An edition named whole, or a field, names none, as `t5w5rx` has it. The check by digest stays beside it, for the same bytes held as another document.

**A document's forms: `slice/publication`** (`whereStands`), from the ids in the editions and the new one of each entry. So `forms.ts` goes, `OtherForm` moves into `EntryForeseen`, and what still carries a removed document has one source. `casesResting` can then tell of sealed entries by itself.

The cost: today "nothing private is ever given to it", and three things in it rest on the caller's word. The document that an entry brings is a fourth. It is a bare id, which no read for readers may give, and editions already print such ids. It stands in no signed text, so a copy put back needs it from an exported row; it can't be rebuilt from the texts.

**Withdrawal: `intake/sources`** says whether an arrival's giver withdrew; **`slice/docket`** keeps which arrival a response came by, and what follows. For every response `FILING.came` is filled, the inbox item's own too, and never read from two places. Choosing it:
1. filed by its item: the item's arrival;
2. otherwise, of those a person gave on the day the response came or since, not another filing's: if one is left, that one;
3. if several are left, the filing is refused as `arrival_unclear`, and the member says which. That is new to members (below, 1). Until it is decided, the contract's present rule stays: the filer's own before another's, then the first.

**What changes for others**
- `slice/publication`: the above, and one column more in its entries and holds. `clearEdition` also refuses by document.
- `intake/sources`: `arrivalsGiven` in place of `arrivalOfItem`, and `withdrawnOf` by the arrival's name. Neither of the replaced ones is on `main`.
- `slice/case-preparation`: `registerLateDisclosures` is imported from `slice/docket-signing`.
- `slice/action`: `fileFor` and `PressureKind` stay. It reads two feeds of what was expunged under a hold in place of one.
- `slice/understanding`: nothing (`docketMovedAfter` stays).
- `app/plane`, `edge/words`: two packages to start and two sets of codes.
- `slice/import`, `slice/public-read`: nothing; the entry's form is untouched.
- The canon: an entry for the new package beside `4wkpe7`, whose text is then divided.

## What can be carried over

Nobody who wrote it was compacted.

| From `src/` on `claude/p9-docket` | To | How |
|---|---|---|
| `door`, `entering`, `suggest`, `readings` | docket | as they are, but for the arrival |
| `filing`, the largest | docket | carried, but for `cameWith`, `givenFrom` and `isTakenBack`. `barsOf`, `barsWhilePlacing`, `documentBars` and `copiesOf` become `weigh` and `mayPublish` |
| `removing` | docket | carried; the visible address leaves, `stopIn` becomes the slot |
| `record` | both | who is named, standing: docket. `copyToCarry`: docket. Editions as signed: signing |
| `prepare`, `placing`, `order`, `deleting`, `owed`, `citations` | signing | carried; each question of a bar or an order becomes `mayPublish`, each act on a filing `entryMoved` |
| `still`, `items` | signing | carried; where a document stands comes from `whereStands`; the kind for what waits goes to docket |
| `handle`, `start`, `declare`, `state`, `tables`, `values`, `limits`, `ids` | both | divided by hand |
| `forms` | none | written anew in `slice/publication`, by its own worker |
| tests | both | the cases for sending, filing, withdrawing, suggesting: docket; the rest: signing, over the real docket |
| the branch's changes to `slice/publication` (the sealed fingerprint, the copy an entry carries) and `intake/sources` | there | carried, with the changes above |

**Written anew:** the two functions of the read, the arrival, `entryMoved`, the slot, the order's documents and the refusal by document, and `arrivalsGiven`.

**Order of work:** `intake/sources` and `slice/publication`, each a change read against its whole contract first (`BUILDERS.md`, rule 11); then `slice/docket`; then `slice/docket-signing`. The tests that come first: for each kind of part an order may name, the same document under its other form, in an entry and in an edition, before a deletion and after; and for each way a document may arrive twice, a withdrawal by each giver.

## Turned down

- **The porting session's line as proposed, orders with the public half.** Its line between the halves is kept. But orders there leave two judges of the same question, `slice/publication` by digest and the docket by document, and editions pass only the first. That is how H2-6 arose and why the hole above stands.
- **A package for orders alone,** below both. `slice/publication` must judge in its commit all the same, so it would be the second judge again.
- **Three packages, with deleting and what follows it apart.** That part is about 16 KB, and a deletion is prepared, signed and placed as every entry is. It would need most of signing's insides.
- **What is owed in `slice/docket`.** An entry answers what is owed, and only signing knows which entry answered what. The docket would have to ask upward.
- **The arrival, and "may it be published", in `intake/sources`.** It doesn't know which filing took which arrival, nor of private persons, home details or copies.
- **Not dividing, and making only points 2 and 3.** This would meet the known faults at less cost. But no contract over 100 KB is built (item 528).
- **Naming the document in the entry's public text.** It would tell every reader that two fingerprints are one document.

## Uncertain

- Whether an arrival has a name that lasts. `intake/capture`'s `Arrived` has no id: the branch names one by document, instant and member. If two can be alike in all three, `intake/capture` has to give an id.
- `slice/publication` stays above 100 KB. Its docket sections, about 30 KB, may one day be a package of their own; nothing here needs it.
- The sizes are sums of today's sections and an estimate for what is new.
- One letter from two people that came in once is one arrival with one stated giver. Filed for each of them, that giver's withdrawal ends both (by reading).
- Five of the fifteen faults (1.1, 1.2, 1.8, 2.S1, 2.M1) are of no common kind. Nothing here prevents the next of these but smaller packages and their checks.

## What a member would see: listed, not decided

1. **A question as a response is filed from its document,** which of several arrivals it was, asked only where more than one fits. Without it, two people's equal letters may still be taken for each other's; the contract states that limit today.
2. **A case's edition would be refused** (`material_under_order`) where it brings a document that an order names under another fingerprint. Today it would be published. `t5w5rx` and `0dzqr5` seem to ask for the refusal.
3. **Whether an order should withhold a document's other forms by itself.** Today the owner is told of them and must name each; `t5w5rx` says "every other published edition that carries the same document". Doing it would stamp more editions, and would let readers see that two fingerprints are one document.
4. **Whether a filing should show that an order holds its document.** Today its owner learns that only on preparing the entry.
5. **Material deleted as unlawful, with no order, isn't refused** if an owner brings the same document in another entry (by reading: `prepare.ts` and `placing.ts` don't ask). Whoever may act on the document is told that it is still held. It is the like of the fourth fault, and no reading has raised it.
6. **Expunging why an address was left visible** would be an act of its own, no longer in one call with a filing's words.
7. **What becomes of a withdrawn response** Bob has decided (item 546): the public docket says that one came and was withdrawn, with the day, without name or text. The code on the branches follows the earlier answer, by which the docket said nothing. What the contracts must take in is in [`../splits/docket.md`](../splits/docket.md), "A withdrawn response".
