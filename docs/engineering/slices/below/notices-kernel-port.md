# The open notices on ten kernel packages

Branch `claude/s-notices-kernel`, by harvest map §6 item 354. The packages: authority, credentials, dimension, grammar, instance, notice, ops, record, scheduler, work. Every notice was read against the package's contract and code: 48 in all, **45 change nothing, 1 is fixed (`ncpda5y6k`), 2 stay open**. `kernel/grammar` had none. No code changed for them; the blind verifier's findings then changed `record` and `credentials` (Fixes, below).
## The changes behind them
- **`kernel/ops`, merge b7ebad1e:** a context may be `away`, made for a member nobody signed in for. It reaches no op (`admitClass` refuses it first) and has no session. A package must refuse it only where it writes for a call *outside* an op. In these ten that is `record` (`writeReach`, through which every write goes), `work` (`ask`) and `credentials` (`notAway`, in all four functions of sealed secrets and, since V2, wherever an attempt is counted). All three refuse it.
- **Smaller ones:** the caller's country, for the stranger's class only (fadfbdc1), which here only ops and `credentials` read: `credentials` keeps it in its security tally at every counted attempt (`window.ts`), and takes `null` for every other class; `Sight.keptAway` (be1d28d4), which `authority` makes and `record` applies; and `kernel/grammar`'s `frontMatterCarries`, an addition that raised no notice here, though `record`'s `changeState` needed it (V1).
## Every notice
| Notice | Package | Of | Verdict | Why |
|---|---|---|---|---|
| `ng6qngttn` | ops | `m3nvka` | (a) | the door passes on what the request carried (`door.ts`, `browserOf`); keeping a remembered browser's identification is `fleet/browser`'s |
| `n2td2q0q9` | authority | `RefusedWhy` | (a) | its refusals carry a code alone (`seen.ts:131`) |
| `n4yek3mrt` | authority | `SessionId` | (a) | only asks whether there is one (`authority.ts:181`) |
| `n5hraswnw` | authority | `ClassResolver` | (a) | words; registers no resolver |
| `nbrkspw3v` | authority | `InterfaceClass` | (a) | `session()` asks for a session too, never the class alone |
| `njn6hhekg` | authority | `CallContext` | (a) | writes only in ops; `positionReader` answers one away; the founder and contribute readers say no, as promised |
| `nka9fkkj3` | authority | `ResolvedCaller` | (a) | sight goes by `actsFor`, so one away has the member's own (`sight.ts`) |
| `nm8ydwzmd` | authority | `SessionRequired` | (a) | ops' own refusal; not named here |
| `npq0c8w2x` | authority | `admitPackageCaller` | (a) | words; not called here |
| `nykfnbq96` | authority | `72kdx3` | (a) | cited nowhere; keeps no limit; `MaterialForAi` is "read at every use, never kept", so a later limit is met |
| `nc7r2aq0g` | instance | `DoorRequest` | (a) | only its tests build one; the new field is optional |
| `ndtk7tt6z` | instance | `TableDeclaration` | (a) | a line re-wrapped in the comment |
| `npbdmwnfm` | instance | `CallContext` (twice) | (a) | reads `sight.administers` alone, in ops; its other readers take no context |
| `nbzhbkjae` | instance | `Sight` | (a) | reads no project of it |
| `n67bhv0tw` | instance | `SessionRequired` | (a) | ops' own refusal |
| `nh8ch9q0m` | instance | `RefusedWhy` | (a) | no refusal here is about a document |
| `njfq1vqfr` | instance | `SessionId` | (a) | not read |
| `nr34g1c7z` | instance | `ClassResolver` | (a) | words; its tests register one with no member away |
| `nr3nbmry7` | instance | `admitPackageCaller` | (a) | words; not called |
| `ntwdzre1k` | instance | `ResolvedCaller` | (a) | in tests alone; the new field is optional |
| `nzgzkd2v6` | instance | `InterfaceClass` | (a) | its acts are ops, which refuse one away before the handler |
| `ngttcghkh` | dimension | `19f91f` | (a) | `FindPart` holds codes and values, and a case's words are a value |
| `nfr3zqm1x` | dimension | `CallContext` | (a) | passes it on to owners' reads as it is, and writes nothing |
| `n783fzxmk` | scheduler | `CallContext` (twice) | (a) | hands consumers the context of its own class |
| `nmkdjt6yx` | scheduler | `Scope` | (a) | a line re-wrapped in the comment |
| `ndf37ksbh` | scheduler | `admitPackageCaller` | (a) | calls it with its own credential, as before (`firing.ts`, `once`) |
| `ncjpp8psv` | notice | `CallContext` (twice) | (a) | a producer "writes nothing"; the door's acts are ops |
| `n4hfn8bye` | notice | `Sight` | (a) | `projectInSight` judges projects named, and `keptAway` shares none with `projects` |
| `ngj5mdke5` | notice | `19f91f` | (a) | `ItemWords` already takes quoted text as a value beside its code |
| `ngrtzy2x9` | notice | `ResolvedCaller` | (a) | in tests alone; the new field is optional |
| `nmd1cj7w0` | work | `CallContext` | (a) | met by that merge: asking under one away throws, and a run is refused `run_not_members` |
| `nrzc85x29` | work | `ResolvedCaller` | (a) | in tests alone, which already have one away |
| `n8e9899me` | record | `19f91f` | (a) | `BaseUnknown` is a code, and no published case's words are here |
| `n86f9d03z` | record | `SessionId` | (a) | not read outside tests |
| `njg6zyk0q` | record | `CallContext` | (a) | met by that merge: `writeReach` throws under one away |
| `nx96x63bn` | record | `ResolvedCaller` | (a) | in tests alone, which already have one away |
| `na8ews6dy` | record | `7jqj2r` | **left** | see 1 below |
| `np3gybam9` | record | `72kdx3` | **left** | see 2 below |
| `ncnpwv80y` | credentials | `91cyry` | (a) | the screen says what is lost; credentials keeps none of it (`../contracts/browser.md`: "nothing new to keep") |
| `nvex5p3dd` | credentials | `4bdaaa` | (a) | the same |
| `n2fsbz8yh` | credentials | `InterfaceClass` | (a) | every act asks for a session too (`credentials.ts:181`, `ai.ts:158`, `sealed.ts:192`) |
| `n3bde8srr` | credentials | `SessionId` | (a) | the resolver gives one away none (`resolver.ts:89`) |
| `n4ge9sj2j` | credentials | `SessionRequired` | (a) | ops' own refusal; a test already meets it |
| `n9mcq10ds` | credentials | `admitPackageCaller` | (a) | `AwayCredentials` already says it is given to it, anew for each look |
| `na44x5ys1` | credentials | `ClassResolver` | (a) | what makes one away is an object no request can carry (`away.ts`) |
| `ncpda5y6k` | credentials | `CallContext` | fixed | `notAway` in the four functions of sealed secrets; `confirmPassword` answers `not_a_session` before it counts an attempt; the founder's claim counted one, and now throws (V2) |
| `nhmwtm3vw` | credentials | `RefusedWhy` | (a) | no refusal here is about a document |
| `nz3y0rx26` | credentials | `ResolvedCaller` | (a) | met by that merge (`resolver.ts:89`): no session, the interface's class |
## Left open
1. **`na8ews6dy`, an edition deleted for cause.** `expungeHistory` refuses everything in the published scope (`editions_stand`), and so does `kernel/store`'s `expunge` beneath it, so the store goes first (its notice `nyeq8dj57`, another unit's). Then the record admits a court order and "unlawful to hold" there, and still refuses the other two grounds. *Nothing waits for it:* no package keeps bundles in that scope. `slice/publication` keeps editions in tables of its own, so the deletion itself is its work and the store's.
2. **`np3gybam9`, material limited afterward.** It needs a new act of the record, and is too large for this unit. `Creation` says a restriction is "never widened or narrowed", and `releaseRestriction` that "nothing undoes it"; both must go. Why it can't be made here alone:
   - *What rests on a document is mostly not the record's.* Money, time, organisations and others keep the document they cite in rows of their own, not as edges, and a team-wide hold can't read projects' scopes. Each such package must answer for itself, through a seam registered at startup.
   - *`kernel/provenance` must change with it.* `openNow` takes a receipt written with no limit as open for good, so it would go on showing where a document limited later came from. A second home for the bytes may be needed too.
   - *A limit can follow a release,* so `restrictions` and `releases`, append-only with one row for each bundle, need new keys and a migration.
   *Recommended:* a contract round over record, provenance and `intake/capture` (its notice is `n8hbkyrtj`), before capture's act is coded: `limitBundle`, judged by the type's owner as a release is, and refused while any reader says that something outside rests on it, or can't tell.
## Contract changes, tests, decisions, questions
The notices themselves asked for no contract change; V1 made one (Fixes, below). No decision. One question, raised on its entry for Bob as `qqns9h8cy`:
- **`72kdx3`.** A limit asked for afterward must be refused where a hidden project rests on the material, and the refusal then tells the member that somebody they can't see uses it (`m3nb22`, `yw3b6b`). *Recommend:* refuse in one sentence, always the same, and add only what they can see.
- *The record met this once and settled it the other way:* a retirement whose only live citers the caller can't see is not refused, and those citers are flagged (`record/contract.ts`, `RetirementCited`; `state.ts`). It doesn't carry over. Those who cite a retired document can still read it; a limit would take it from them, against Bob's "nobody's work loses its evidence" (item 351 (e)). The question gives him that course as an option.

## Fixes
The blind verifier's four findings (`notices-kernel-verify.md`): four fixed, none rejected.
- **V1, fixed.** `changeState` refuses, as `reason_missing`, a reason `frontMatterCarries` says the document can't carry. The four acts that take a reason (state change, release, re-evaluation, deletion) also refuse one holding half of a surrogate pair, which the store would have altered in each. Tests: `state`, `lifecycle` and `restriction` cases, and one that a reason with quotation marks and a `#` is kept exactly.
- **V2, fixed.** `claim` in `window.ts`, through which every attempt is counted, throws under a member away before it writes. One test covers the founder's claim, `confirmPassword` and `confirm`, with nothing counted or kept.
- **V3, fixed.** Raised as `qqns9h8cy`, with the record's earlier course beside it.
- **V4, fixed.** The sentence on the caller's country is mended above.

**Contract change:** the comment of `kernel/record`'s `ReasonMissing`, so that it names these cases; no type changed. No other package's contract uses it (those of `analysis`, `bias` and `ai-accounts` declare their own). `substrate/norms` handles the code in its source (`relations.ts`, as `text_malformed`), and needs no change.

**Seen, not changed:** an annotation's text and its response (`annotate` and its answer, `isStated`) can also hold half of a surrogate pair, which is stored altered. Their codes are `annotation_empty` and `response_missing`, which don't say so; mending it changes two more contract items.

**Tests run:** `record` (194) and `credentials` (134), once, all passing.

## Landing
Main merged in (the copy put back, large archives, very large documents): no conflict, and neither `record` nor `credentials` changed there, so their tests were not run again. The whole tree type-checks. `kernel/store` changed there, but still expunges nothing in the published scope, so 1 under *Left open* stands. The 48 open notices are the 48 in the table. The question for Bob is also in `FOR-BOB-notices-kernel.md`.

## For harvest map §6
**The open notices on ten kernel packages** (22 December 2026, decided by the session under Bob's delegation, items 208 and 243, in the order of item 354; `../engineering/slices/below/notices-kernel-port.md`). (a) *A reason the document can't carry exactly is refused as `reason_missing`,* and so is one holding half of a surrogate pair wherever the record takes a reason (state change, release, re-evaluation, deletion). *Tradeoff:* one code covers both "no reason" and "a reason that can't be kept", against a new code every caller would have to word. (b) *A call made for a member who is away counts no attempt at a password:* `kernel/credentials` throws, since only a defect in a package can ask. *Tradeoff:* a thrown error, where a refusal would be gentler to a caller that errs. (c) *Limiting material afterward (`72kdx3`) gets a contract round of its own* over the record, provenance and `intake/capture`, before capture's act is coded, since what rests on a document is mostly kept by other packages and each must answer for itself. *Tradeoff:* the act comes later, against one the record would judge without knowing. What the member is told is Bob's (`qqns9h8cy`). (d) *An edition deleted for cause (item 351 (a)) starts in `kernel/store`,* then the record admits the same two grounds, a court's order and "unlawful to hold". No canon change.
