# The open notices on ten kernel packages

Branch `claude/s-notices-kernel`, by harvest map §6 item 354. The packages: authority, credentials, dimension, grammar, instance, notice, ops, record, scheduler, work. Every notice was read against the package's contract and code: 48 in all, **46 change nothing, 2 stay open**. `kernel/grammar` had none. No code, contract, comment or test changed, so no test was run.
## The changes behind them
- **`kernel/ops`, merge b7ebad1e:** a context may be `away`, made for a member nobody signed in for. It reaches no op (`admitClass` refuses it first) and has no session. A package must refuse it only where it writes for a call *outside* an op. In these ten that is `record` (`writeReach`, through which every write goes), `work` (`ask`) and `credentials` (`notAway`, in all four functions of sealed secrets). All three refuse it already.
- **Smaller ones:** the caller's country, for the stranger's class only (fadfbdc1), which no package here but ops reads; `Sight.keptAway` (be1d28d4), which `authority` makes and `record` applies; and `kernel/grammar`'s `frontMatterCarries`, an addition that raised no notice here.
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
| `ncpda5y6k` | credentials | `CallContext` | (a) | `notAway` in all four functions; `confirmPassword` answers `not_a_session` before it counts an attempt |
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
No contract change, no decision, and no test kept, dropped or added: nothing changed that one could prove. One question:
- **`72kdx3`, for Bob, with the contract round.** A limit asked for afterward must be refused where a hidden project rests on the material. The refusal itself then tells the member that somebody they can't see uses it (`yw3b6b`, `m3nb22`). *Recommend:* refuse with one sentence, the same whether or not the member can see what rests on it, and name only what they can see.
