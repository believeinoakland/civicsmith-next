# The open notices on the fourteen substrate packages

22 December 2026, branch `claude/s-notices-substrate`, by harvest map §6 item 354. Every notice was read against its package's contract and code: 287 in all, from 50 distinct changes. **270 change nothing, 9 changed words, 7 changed behavior, 1 is left** (`n50npqtb2`, which `claude/s-sub-leaks` takes; that branch is merged here). 267 were open at the start; 20 more were raised by merges while the work went on, and are in the table at the end.

## What changed

1. **A member who is away** (`kernel/ops` `CallContext`; `ne8rstnj3`, `nwxsxbyfj`, `nszgj7a4k`). Such a call carries that member's own sight, has no session and reaches no op. No substrate package writes for one: every write is in an op, which such a call can't reach, or the scheduler's, or in norms' three items for its layers (`writeRelation`, `writeOverride`, `releaseNorm`), which refuse a call with no session. Three reads took "no session" for "not a member":
   - `norms`: a text kept inside the team (a reading-room standard) was withheld from them.
   - `organisations`: `tiesConcerning` answered that they had declared no ties.
   - `policies`: `discretionOf` read forces through norms' op, so a norm they can read was `norm_unknown`. It now reads them through `forcesOf`, new in `norms`.
2. **An event put off dates nothing** (`substrate/time` `Event.putOff`, `0sqc31`; `n6mx2xafa`, `n15ahxjhc`, `na71jfhft`, `n2eb9m914`). Each of these used the day the event still holds:
   - `judgments`: the end of a stay, and so whether a decision stands. Now `stay_end_unstated`.
   - `organisations`: the bounds of a post or line, and so who held an office. Now undetermined.
   - `money`: a debt's due date and the money lane of a timeline. Now no row in the schedule, and nowhere in the lane.
   - `analysis`: the date in a frozen table of uses of power. Now empty.
3. **A document that can't be cited now** (`kernel/record` `NotCitable`). The code already passed the reason on; the comments said only "not released for use". Mended in seven contracts.
4. A canon title in two of money's test citations (`t144kd`).

## Contract changes

| Item | Change | Used by |
|---|---|---|
| norms `forcesOf` | new: a norm's forces, whatever the call's class | `policies` |
| policies `discretionOf` | no class is answered `norm_unknown` for want of admission any more; the signature is unchanged | none |
| norms `KindRegistration`; organisations `Line`, `tiesConcerning`; judgments `StayUntil`; money `contractMoneyReader`, `moneyLane`; analysis `FrozenUses` | the comment states 1 or 2 above | `KindRegistration`: judgments, law, policies, standards (the only one that gives `textKeptInTeam` a test). `Line`: obligations, and `slice/export` (`render-ftm.ts`, `render-others.ts`, `render-people.ts`, `render-source.ts`). The rest: none |
| `DocumentNotInUse` of analysis, contracts, entities, money, obligations, organisations; entities `PassageJudge`; norms `CitationRefused` | comment only, 3 above | entities' through its `CitationRefused`: ties, time. norms' `CitationRefused`: judgments, law, policies, standards |

## Tests

None ported or dropped. Added 4, one each in norms, organisations, money and analysis; extended 2, one each in organisations and judgments. Each was seen to fail on the old source, except the `forcesOf` part of norms' (the item didn't exist).
One policies case changed because its contract did: it had asserted `norm_unknown` for the scheduler, and now asserts the discretion itself, for a member, one away and the scheduler.
Run once when finished, all passing: norms 181, money 126, organisations 119, policies 57, judgments 56, analysis 113. The first policies run was stopped from outside (exit 143) with no case failing, and was run again. contracts, entities and obligations changed in comments only, so their tests were not run. Every dependent of norms type-checks (72 of 72 tasks). `origin/main` was merged once more after that (`kernel/store` gained a fourth file store, which nothing here names), and nothing was run again.

## Decisions (technical)

1. **A payment put off has no row in a debt schedule,** as one with no dated event has none. The schedule did not say so; at the landing it does (see Landing).
2. **`forcesOf` is an item of its own,** not a field of `normOf`. *Tradeoff:* one more item, against every read of a norm paying for its forces.
3. **An event that was *canceled* still dates what rests on it,** as norms reads it. `s-sub-leaks` asks that question (its report, Questions, 1); whatever is decided there applies to the four packages above, each in one place: `eventDay` (judgments), `whenOf` (organisations), `dateOf` (money), `freezeUsesRun` (analysis).

## Seen, not changed

Both items that stood here (`obligations` dating by an event put off, and an interest check with an event at one end) are mended: see Fixes, V2 to V4.

No question for Bob, and none for the canon.

## Every notice

(a) changes nothing here; (b) words; (c) behavior or a contract. `kernel/` and `substrate/` are left off the items' names.

| Notice | Package | Of | Verdict | Why |
|---|---|---|---|---|
| `np5756f4e` | entities | `ops.CallContext` | (a) | writes only in ops, which refuse one away; its other items read by sight alone |
| `njgw7escj` | entities | `ops.admitPackageCaller` | (a) | words; not called here |
| `nycwe3tgx` | entities | `ops.SessionRequired` | (a) | ops' own refusal; not named here |
| `nxn0584hk` | entities | `ops.SessionId` | (a) | read only as "is there one", which one away fails |
| `nq4qrgknd` | entities | `ops.InterfaceClass` | (a) | an act asks for a session beside the class |
| `n06270tzr` | entities | `dimension.DimensionHold` | (a) | words |
| `n7s8wvge2` | entities | `ops.ResolvedCaller` | (a) | in tests alone; the new field is optional |
| `nvrvj02c2` | entities | `ops.RefusedWhy` | (b) | `DocumentNotInUse` and `PassageJudge` say "cannot be cited now" |
| `nk9zks3fr` | entities | `ops.ClassResolver` | (a) | words; not named here |
| `nzy66pfcy` | entities | `j69h1r` | (a) | the entry is unchanged; its group moved |
| `nzndwn2z3` | entities | `wj58gn` | (a) | the entry is unchanged; its group moved |
| `nt59c7dxz` | time | `ops.CallContext` | (a) | writes only in ops, which refuse one away; its other items read by sight alone |
| `n3g906kh7` | time | `ops.admitPackageCaller` | (a) | words; not called here |
| `n2kjaz4wr` | time | `ops.SessionRequired` | (a) | ops' own refusal; not named here |
| `nmdvdg06a` | time | `ops.SessionId` | (a) | read only as "is there one", which one away fails |
| `ns1e0b4f2` | time | `ops.InterfaceClass` | (a) | an act asks for a session beside the class |
| `nsyfm842h` | time | `dimension.DimensionHold` | (a) | words |
| `ny52evs3h` | time | `record.readPassage` | (a) | refuses with entities' `CitationRefused`, mended there |
| `n9e1ngrnt` | time | `ops.ResolvedCaller` | (a) | in tests alone; the new field is optional |
| `njwnz4xhk` | time | `ops.RefusedWhy` | (a) | passes `heldFor` on as given |
| `n1ekxapf4` | time | `record.createRecord` | (a) | made only in the tests; no write here under one away |
| `nqnfp300d` | time | `record.PassageReader` | (a) | filled only in the tests; the wider answer is optional |
| `n7psde2t4` | time | `ops.ClassResolver` | (a) | words; not named here |
| `nkqj4ry9s` | time | `j69h1r` | (a) | the entry is unchanged; its group moved |
| `negc63dsp` | time | `hv0erp` | (a) | the entry is unchanged; its group moved |
| `n57h62fjg` | time | `work.SettingAside` | (a) | its ops are of a team-wide scope, so they take no project |
| `n290n56nw` | time | `work.Acceptance` | (a) | its ops are of a team-wide scope, so they take no project |
| `n2pych17q` | time | `work.OpenProposalsAsked` | (a) | its proposals belong to no project's scope |
| `n09yybdr9` | time | `wj58gn` | (a) | the entry is unchanged; its group moved |
| `n8mzw6cbk` | time | `19f91f` | (a) | a published case's words are a value; none here |
| `n9q9g3b0a` | time | `record.cascade` | (a) | each change is set off once, in the transaction that makes it; a rebuild repeated finds nothing |
| `n3nrxh63g` | time | `sm6c0p` | (a) | the queue's rule; time shows the decision and drops no question |
| `nt3rzk49v` | time | `found/jurisdictions.rereadDue` | (a) | asked of a time rule, never of a guide |
| `n1pb3b6fj` | contracts | `ops.CallContext` | (a) | writes only in ops, which refuse one away; its other items read by sight alone |
| `nzrz1e3d3` | contracts | `grammar.IdKind` | (a) | its kinds have no slug, so both forms read as before |
| `n1erpet3d` | contracts | `dimension.RecordedAt` | (a) | answers who recorded, which its own reads show to the same callers |
| `ndh29zqj2` | contracts | `ops.Sight` | (a) | asks, if at all, of one project by name, which `keptAway` never shares; several are the record's to judge |
| `nsr2rvj22` | contracts | `grammar.declareIdKind` | (a) | the new argument is optional |
| `n7gpjfb22` | contracts | `ops.admitPackageCaller` | (a) | words; not called here |
| `nzs25ebnd` | contracts | `ops.SessionRequired` | (a) | ops' own refusal; not named here |
| `naszww0dr` | contracts | `ops.SessionId` | (a) | read only as "is there one", which one away fails |
| `nc2wfcsx0` | contracts | `ops.InterfaceClass` | (a) | an act asks for a session beside the class |
| `ntfb0b89x` | contracts | `dimension.DimensionHold` | (a) | words |
| `n673z3yg8` | contracts | `record.readPassage` | (b) | `DocumentNotInUse` also says "cannot be cited now"; `heldFor` was passed on already |
| `nb7d09qv4` | contracts | `ops.ResolvedCaller` | (a) | in tests alone; the new field is optional |
| `nbw8p9nn3` | contracts | `ops.RefusedWhy` | (a) | passes `heldFor` on as given |
| `nv5qds860` | contracts | `record.createRecord` | (a) | made only in the tests; no write here under one away |
| `n63h6z9de` | contracts | `record.PassageReader` | (a) | filled only in the tests; the wider answer is optional |
| `nvt51r5gs` | contracts | `ops.ClassResolver` | (a) | words; not named here |
| `nwz76jcmp` | contracts | `j69h1r` | (a) | the entry is unchanged; its group moved |
| `n3k53rva3` | contracts | `hv0erp` | (a) | the entry is unchanged; its group moved |
| `n3yqr8nks` | ties | `ops.CallContext` | (a) | writes only in ops, which refuse one away; its other items read by sight alone |
| `ndnc0m3sg` | ties | `ops.admitPackageCaller` | (a) | words; not called here |
| `nt2vd56g1` | ties | `ops.SessionRequired` | (a) | ops' own refusal; not named here |
| `nar475bc7` | ties | `ops.SessionId` | (a) | read only as "is there one", which one away fails |
| `nrbeqwa5p` | ties | `ops.InterfaceClass` | (a) | an act asks for a session beside the class |
| `nfr4pha4b` | ties | `dimension.DimensionHold` | (a) | words |
| `ndrsfs674` | ties | `record.readPassage` | (a) | refuses with entities' `CitationRefused`, mended there |
| `nhmrtkxzb` | ties | `ops.ResolvedCaller` | (a) | in tests alone; the new field is optional |
| `ndxp5vr42` | ties | `ops.RefusedWhy` | (a) | passes `heldFor` on as given |
| `n30x9rew0` | ties | `record.createRecord` | (a) | made only in the tests; no write here under one away |
| `nrgjfpsnp` | ties | `record.PassageReader` | (a) | filled only in the tests; the wider answer is optional |
| `nv61rjmr2` | ties | `ops.ClassResolver` | (a) | words; not named here |
| `nsyyy0d51` | ties | `j69h1r` | (a) | the entry is unchanged; its group moved |
| `nde1k83md` | ties | `hv0erp` | (a) | the entry is unchanged; its group moved |
| `n20hq6n5b` | ties | `work.SettingAside` | (a) | its ops are of a team-wide scope, so they take no project |
| `n9w5yp07g` | ties | `work.Acceptance` | (a) | its ops are of a team-wide scope, so they take no project |
| `n9e9htbvz` | ties | `work.askForWork` | (a) | called in the tests alone, never for one away |
| `nte62g1ck` | traverse | `ops.CallContext` | (a) | writes only in ops, which refuse one away; its other items read by sight alone |
| `nf5hqgjq4` | traverse | `ops.DoorRequest` | (a) | not named here; the new field is optional |
| `nhvje9sjp` | traverse | `ops.Sight` | (a) | asks, if at all, of one project by name, which `keptAway` never shares; several are the record's to judge |
| `nj7ey2e7d` | traverse | `ops.admitPackageCaller` | (a) | words; not called here |
| `n5a5bfmva` | traverse | `ops.SessionRequired` | (a) | ops' own refusal; not named here |
| `nxb3786v3` | traverse | `ops.SessionId` | (a) | read only as "is there one", which one away fails |
| `n38sh6462` | traverse | `ops.InterfaceClass` | (a) | an act asks for a session beside the class |
| `n03kw31qv` | traverse | `ops.ResolvedCaller` | (a) | in tests alone; the new field is optional |
| `n40g1tjeh` | traverse | `ops.RefusedWhy` | (a) | passes `heldFor` on as given |
| `ne63hdab5` | traverse | `ops.ClassResolver` | (a) | words; not named here |
| `neyb5qjbm` | money | `record.registerProjectReader` | (a) | words; only the tests' composition fills it |
| `ny0m7k7xr` | money | `ops.CallContext` | (a) | writes only in ops, which refuse one away; its other items read by sight alone |
| `naw96wm2m` | money | `store.TableDeclaration` | (a) | a line re-wrapped |
| `nfcjxq47a` | money | `ops.DoorRequest` | (a) | not named here; the new field is optional |
| `na71jfhft` | money | `time.Event` | **(c)** | the debt schedule and the money lane |
| `ngt8rg21s` | money | `grammar.IdKind` | (a) | its kinds have no slug, so both forms read as before |
| `nrydn83yx` | money | `grammar.parseId` | (a) | no kind here is slugged; a comment and an optional rule |
| `nr96qgw86` | money | `dimension.RecordedAt` | (a) | answers who recorded, which its own reads show to the same callers |
| `nmy5vxsbg` | money | `ops.Sight` | (a) | asks, if at all, of one project by name, which `keptAway` never shares; several are the record's to judge |
| `np787gn8p` | money | `grammar.declareIdKind` | (a) | the new argument is optional |
| `n7pxyqd2r` | money | `ops.admitPackageCaller` | (a) | words; not called here |
| `n1phk4k97` | money | `ops.SessionRequired` | (a) | ops' own refusal; not named here |
| `np78ne044` | money | `ops.SessionId` | (a) | read only as "is there one", which one away fails |
| `nqnzrz7kb` | money | `ops.InterfaceClass` | (a) | an act asks for a session beside the class |
| `nm8gabckm` | money | `dimension.DimensionHold` | (a) | words |
| `n9sw4mvq1` | money | `record.readPassage` | (b) | `DocumentNotInUse` also says "cannot be cited now"; `heldFor` was passed on already |
| `n80j3zyca` | money | `ops.ResolvedCaller` | (a) | in tests alone; the new field is optional |
| `ncv5rhqxn` | money | `ops.RefusedWhy` | (a) | passes `heldFor` on as given |
| `nfjc520e9` | money | `record.createRecord` | (a) | made only in the tests; no write here under one away |
| `nsf4srxb1` | money | `record.PassageReader` | (a) | filled only in the tests; the wider answer is optional |
| `nf6skb48n` | money | `ops.ClassResolver` | (a) | words; not named here |
| `nzxkst50a` | money | `j69h1r` | (a) | the entry is unchanged; its group moved |
| `n35t4br3a` | money | `hv0erp` | (a) | the entry is unchanged; its group moved |
| `ndvdc0a6r` | money | `a7ncz0` | (a) | adds standing intent's ids; none here |
| `nhhm1npp8` | money | `work.SettingAside` | (a) | its ops are of a team-wide scope, so they take no project |
| `nx0vn1ps4` | money | `work.Acceptance` | (a) | its ops are of a team-wide scope, so they take no project |
| `nvws4jsq6` | money | `work.OpenProposalsAsked` | (a) | its proposals belong to no project's scope |
| `n0zzhmh7j` | money | `wj58gn` | (a) | the entry is unchanged; its group moved |
| `nkxjad0jy` | money | `store.versionsReading` | (a) | a comment re-wrapped |
| `n7bpav659` | money | `t144kd` | (b) | the title in two test citations |
| `n59nbb87p` | money | `19f91f` | (a) | a published case's words are a value; none here |
| `nwxsxbyfj` | organisations | `ops.CallContext` | **(c)** | one away was not shown their own ties (`tiesConcerning`) |
| `n2eb9m914` | organisations | `time.Event` | **(c)** | a line's bounds, and a check's event end |
| `nvvfrvkfh` | organisations | `grammar.IdKind` | (a) | its kinds have no slug, so both forms read as before |
| `npk11r553` | organisations | `grammar.parseId` | (a) | no kind here is slugged; a comment and an optional rule |
| `nxednspyf` | organisations | `dimension.RecordedAt` | (a) | answers who recorded, which its own reads show to the same callers |
| `n6pwagk6x` | organisations | `ops.Sight` | (a) | asks, if at all, of one project by name, which `keptAway` never shares; several are the record's to judge |
| `nv9181rme` | organisations | `grammar.declareIdKind` | (a) | the new argument is optional |
| `n4b6mg4sb` | organisations | `ops.admitPackageCaller` | (a) | words; not called here |
| `nkdtj7rsc` | organisations | `ops.SessionRequired` | (a) | ops' own refusal; not named here |
| `n4yhd0krk` | organisations | `ops.SessionId` | (a) | read only as "is there one", which one away fails |
| `ndpcd97w5` | organisations | `ops.InterfaceClass` | (a) | its acts ask for a session; what it reads is mended under `CallContext` |
| `nkd5w91s7` | organisations | `dimension.DimensionHold` | (a) | words |
| `n8gmvgjvd` | organisations | `record.readPassage` | (b) | `DocumentNotInUse` also says "cannot be cited now"; `heldFor` was passed on already |
| `n2669xm32` | organisations | `ops.ResolvedCaller` | (a) | in tests alone; the new field is optional |
| `ng9n3fgrm` | organisations | `ops.RefusedWhy` | (a) | passes `heldFor` on as given |
| `nbn1yq8hb` | organisations | `record.createRecord` | (a) | made only in the tests; no write here under one away |
| `nfqd6qdxp` | organisations | `record.PassageReader` | (a) | filled only in the tests; the wider answer is optional |
| `n5zzzmt1g` | organisations | `ops.ClassResolver` | (a) | words; not named here |
| `nqag5vnez` | organisations | `j69h1r` | (a) | the entry is unchanged; its group moved |
| `nnqgapv33` | organisations | `hv0erp` | (a) | the entry is unchanged; its group moved |
| `n257ddj1b` | organisations | `work.SettingAside` | (a) | its ops are of a team-wide scope, so they take no project |
| `njh9yfc09` | organisations | `work.Acceptance` | (a) | its ops are of a team-wide scope, so they take no project |
| `nhy0z81c4` | organisations | `work.OpenProposalsAsked` | (a) | its proposals belong to no project's scope |
| `nkwf0pqsb` | organisations | `wj58gn` | (a) | the entry is unchanged; its group moved |
| `nzp6gff7g` | organisations | `19f91f` | (a) | a published case's words are a value; none here |
| `nwptvhzqw` | organisations | `store.Exporter` | (a) | a comment re-wrapped; in the tests alone |
| `n2gjgzvh5` | organisations | `time.datedFactsFor` | (a) | takes a document's own date (`identity.ts`), now seen by whoever sees the document |
| `n6hk0axjh` | organisations | `time.DatedFact` | (a) | in the tests alone; `drawnFor` is not read |
| `nx3rkxy4n` | organisations | `entities.Entity` | (a) | reads an entity and makes none; the new field is not needed |
| `n0qsna7v3` | organisations | `3gq50j` | (a) | the import is `slice/registers`'; cited nowhere here |
| `n7nt64d8s` | organisations | `7m4571` | (a) | the alert service is `slice/registers`'; cited nowhere here |
| `ne8rstnj3` | norms | `ops.CallContext` | **(c)** | one away was refused a text kept inside the team; and `forcesOf`, new |
| `n50npqtb2` | norms | `time.Event` | left | taken by `claude/s-sub-leaks`, merged here |
| `n1050zn2n` | norms | `ops.admitPackageCaller` | (a) | words; not called here |
| `neksmjvcm` | norms | `ops.SessionRequired` | (a) | ops' own refusal; not named here |
| `nk5f2y1sg` | norms | `ops.SessionId` | (a) | read only as "is there one", which one away fails |
| `ny9107tyk` | norms | `ops.InterfaceClass` | (a) | its acts ask for a session; what it reads is mended under `CallContext` |
| `nh945cje5` | norms | `dimension.DimensionHold` | (a) | words |
| `ngda3wavr` | norms | `record.readPassage` | (b) | `DocumentNotInUse` also says "cannot be cited now"; `heldFor` was passed on already |
| `nzd4bw517` | norms | `ops.ResolvedCaller` | (a) | in tests alone; the new field is optional |
| `njsn00w23` | norms | `ops.RefusedWhy` | (a) | passes `heldFor` on as given |
| `nh88c1axy` | norms | `record.createRecord` | (a) | made only in the tests; no write here under one away |
| `n8ak5kvsq` | norms | `record.PassageReader` | (a) | filled only in the tests; the wider answer is optional |
| `ntrm793pm` | norms | `ops.ClassResolver` | (a) | words; not named here |
| `nj0n9pm93` | norms | `j69h1r` | (a) | the entry is unchanged; its group moved |
| `nkdpnjr94` | norms | `a7ncz0` | (a) | adds standing intent's ids; none here |
| `nnh0rvhr3` | norms | `work.SettingAside` | (a) | its ops are of a team-wide scope, so they take no project |
| `nb0z6e8nd` | norms | `work.Acceptance` | (a) | its ops are of a team-wide scope, so they take no project |
| `n4ykb3sax` | norms | `record.DocumentNotInUse` | (b) | `CitationRefused` says so too |
| `nj1nsqtgh` | law | `record.registerProjectReader` | (a) | words; only the tests' composition fills it |
| `n5pvajjyr` | law | `ops.CallContext` | (a) | writes only in ops, which refuse one away; its other items read by sight alone |
| `ngj2tgscx` | law | `ops.DoorRequest` | (a) | not named here; the new field is optional |
| `nazpvhxnm` | law | `time.Event` | (a) | reads only whether an event is seen, never its day |
| `n8kfqqnd1` | law | `norms.declareNorm` | (a) | only the tests declare one; the added sight is the core's own |
| `nyetec4h6` | law | `ops.Sight` | (a) | asks, if at all, of one project by name, which `keptAway` never shares; several are the record's to judge |
| `nbcnqtv9e` | law | `grammar.declareIdKind` | (a) | the new argument is optional |
| `n9s4s53hg` | law | `norms.startNorms` | (a) | words; the reader is the core's |
| `n1t247sgh` | law | `ops.admitPackageCaller` | (a) | words; not called here |
| `ntkctk5xy` | law | `ops.SessionRequired` | (a) | ops' own refusal; not named here |
| `nk2cdv4y7` | law | `ops.SessionId` | (a) | read only as "is there one", which one away fails |
| `nqpsegh9r` | law | `ops.InterfaceClass` | (a) | an act asks for a session beside the class |
| `nd9q14kst` | law | `ops.ResolvedCaller` | (a) | in tests alone; the new field is optional |
| `nfs348y23` | law | `ops.RefusedWhy` | (a) | passes `heldFor` on as given |
| `nnr1aqs4z` | law | `record.createRecord` | (a) | made only in the tests; no write here under one away |
| `nb97yatb3` | law | `record.PassageReader` | (a) | filled only in the tests; the wider answer is optional |
| `nazjd74z0` | law | `ops.ClassResolver` | (a) | words; not named here |
| `n6z2045v8` | law | `provenance.recordReceipt` | (a) | in the tests alone, on a whole capture |
| `ng6b0xr9p` | law | `provenance.registerBytes` | (a) | in the tests alone; the new argument is optional |
| `nsqgjbhbr` | policies | `record.registerProjectReader` | (a) | words; only the tests' composition fills it |
| `nszgj7a4k` | policies | `ops.CallContext` | **(c)** | `discretionOf` went through an op, so a norm they can read was "unknown" |
| `nk1xrx6yx` | policies | `ops.DoorRequest` | (a) | not named here; the new field is optional |
| `nk226thwf` | policies | `time.Event` | (a) | reads only whether an event is seen, never its day |
| `n9g30ty5a` | policies | `norms.declareNorm` | (a) | only the tests declare one; the added sight is the core's own |
| `nc5tfzedc` | policies | `ops.Sight` | (a) | asks, if at all, of one project by name, which `keptAway` never shares; several are the record's to judge |
| `nqt5gnya5` | policies | `grammar.declareIdKind` | (a) | the new argument is optional |
| `n162zrmtc` | policies | `norms.startNorms` | (a) | words; the reader is the core's |
| `nq3bp2sh7` | policies | `ops.admitPackageCaller` | (a) | words; not called here |
| `nd31qpnja` | policies | `ops.SessionRequired` | (a) | ops' own refusal; not named here |
| `n66vndh0q` | policies | `ops.SessionId` | (a) | read only as "is there one", which one away fails |
| `n7kndz58s` | policies | `ops.InterfaceClass` | (a) | an act asks for a session beside the class |
| `nbvskj4cz` | policies | `ops.ResolvedCaller` | (a) | in tests alone; the new field is optional |
| `n8x11ezed` | policies | `ops.RefusedWhy` | (a) | passes `heldFor` on as given |
| `n5bnsmgys` | policies | `record.createRecord` | (a) | made only in the tests; no write here under one away |
| `n4age8ej8` | policies | `record.PassageReader` | (a) | filled only in the tests; the wider answer is optional |
| `nx4kr26a5` | policies | `ops.ClassResolver` | (a) | words; not named here |
| `ny0h15xjy` | policies | `provenance.recordReceipt` | (a) | in the tests alone, on a whole capture |
| `n15hy1fyq` | policies | `provenance.registerBytes` | (a) | in the tests alone; the new argument is optional |
| `n5nz9hzam` | policies | `record.ReleaseNotOwner` | (a) | passed on from the core; no judge is registered for a policy, so an owner releases it |
| `nrhmcn8qm` | standards | `record.registerProjectReader` | (a) | words; only the tests' composition fills it |
| `n638wgxxr` | standards | `ops.CallContext` | (a) | writes only in ops, which refuse one away; its other items read by sight alone |
| `np4802347` | standards | `ops.DoorRequest` | (a) | not named here; the new field is optional |
| `ncpfg1mev` | standards | `time.Event` | (a) | reads only whether an event is seen, never its day |
| `nw0dz11b8` | standards | `norms.declareNorm` | (a) | only the tests declare one; the added sight is the core's own |
| `n56e2pha7` | standards | `ops.Sight` | (a) | asks, if at all, of one project by name, which `keptAway` never shares; several are the record's to judge |
| `ny0acqsq3` | standards | `grammar.declareIdKind` | (a) | the new argument is optional |
| `n627e1cs1` | standards | `norms.startNorms` | (a) | words; the reader is the core's |
| `ntxjefrs0` | standards | `ops.admitPackageCaller` | (a) | words; not called here |
| `n1mepydpr` | standards | `ops.SessionRequired` | (a) | ops' own refusal; not named here |
| `nygeem186` | standards | `ops.SessionId` | (a) | read only as "is there one", which one away fails |
| `ncqahxyp1` | standards | `ops.InterfaceClass` | (a) | an act asks for a session beside the class |
| `n46z80g35` | standards | `ops.ResolvedCaller` | (a) | in tests alone; the new field is optional |
| `nfw6xarzz` | standards | `ops.RefusedWhy` | (a) | passes `heldFor` on as given |
| `nknj7q0sb` | standards | `record.createRecord` | (a) | made only in the tests; no write here under one away |
| `n22rhzmnq` | standards | `record.PassageReader` | (a) | filled only in the tests; the wider answer is optional |
| `naq4qfj3x` | standards | `ops.ClassResolver` | (a) | words; not named here |
| `n0mh0pdem` | standards | `norms.DetailRefused` | (a) | words; the code is handled as before |
| `nnz0nj4s4` | standards | `provenance.recordReceipt` | (a) | in the tests alone, on a whole capture |
| `nbt70g97h` | standards | `provenance.registerBytes` | (a) | in the tests alone; the new argument is optional |
| `n17109mre` | judgments | `record.registerProjectReader` | (a) | words; only the tests' composition fills it |
| `nvkh4mgmm` | judgments | `ops.CallContext` | (a) | writes only in ops, which refuse one away; its other items read by sight alone |
| `n7h03gdgw` | judgments | `ops.DoorRequest` | (a) | not named here; the new field is optional |
| `n15ahxjhc` | judgments | `time.Event` | **(c)** | a stay's end on an event put off |
| `nn3k8p7za` | judgments | `norms.declareNorm` | (a) | only the tests declare one; the added sight is the core's own |
| `nkhgaqpwm` | judgments | `ops.Sight` | (a) | asks, if at all, of one project by name, which `keptAway` never shares; several are the record's to judge |
| `nnmgkp5rm` | judgments | `grammar.declareIdKind` | (a) | the new argument is optional |
| `nvedd8avc` | judgments | `norms.startNorms` | (a) | words; the reader is the core's |
| `ncx78bs2p` | judgments | `ops.admitPackageCaller` | (a) | words; not called here |
| `nd80t42ky` | judgments | `ops.SessionRequired` | (a) | ops' own refusal; not named here |
| `n14jqvft6` | judgments | `ops.SessionId` | (a) | read only as "is there one", which one away fails |
| `nxc6gyfxy` | judgments | `ops.InterfaceClass` | (a) | an act asks for a session beside the class |
| `n6844aqkd` | judgments | `ops.ResolvedCaller` | (a) | in tests alone; the new field is optional |
| `nte0gtqd0` | judgments | `ops.RefusedWhy` | (a) | passes `heldFor` on as given |
| `n1swr8myf` | judgments | `record.createRecord` | (a) | made only in the tests; no write here under one away |
| `njfmt7c1z` | judgments | `record.PassageReader` | (a) | filled only in the tests; the wider answer is optional |
| `nxs3sht9z` | judgments | `ops.ClassResolver` | (a) | words; not named here |
| `nn82mwzke` | judgments | `j69h1r` | (a) | the entry is unchanged; its group moved |
| `nak8m23cg` | judgments | `hv0erp` | (a) | the entry is unchanged; its group moved |
| `nw5zamzcp` | judgments | `store.versionsReading` | (a) | a comment re-wrapped |
| `nwmzcy57d` | judgments | `norms.DetailRefused` | (a) | words; the code is handled as before |
| `nst5dtkvb` | obligations | `ops.CallContext` | (a) | as for the others; `occurrenceAt` reads events by ids, reaching no op |
| `n2b5zs2hb` | obligations | `ops.admitPackageCaller` | (a) | words; not called here |
| `n9fxfvsr9` | obligations | `ops.SessionRequired` | (a) | ops' own refusal; not named here |
| `n5wr3d32b` | obligations | `ops.SessionId` | (a) | read only as "is there one", which one away fails |
| `n6w20nz1h` | obligations | `ops.InterfaceClass` | (a) | an act asks for a session beside the class |
| `n5gmgc0p4` | obligations | `dimension.DimensionHold` | (a) | words |
| `nf1bd1886` | obligations | `record.readPassage` | (b) | `DocumentNotInUse` also says "cannot be cited now"; `heldFor` was passed on already |
| `n7xmyyenz` | obligations | `ops.ResolvedCaller` | (a) | in tests alone; the new field is optional |
| `nkv4h2j6r` | obligations | `ops.RefusedWhy` | (a) | passes `heldFor` on as given |
| `nfaa3gzb6` | obligations | `record.createRecord` | (a) | made only in the tests; no write here under one away |
| `n3ybr0jnq` | obligations | `authority.PositionReader` | (a) | one away has the member's position; only acts turn on it |
| `nn1dr85n0` | obligations | `record.PassageReader` | (a) | filled only in the tests; the wider answer is optional |
| `nzxm1974c` | obligations | `ops.ClassResolver` | (a) | words; not named here |
| `nynsjpwsg` | obligations | `j69h1r` | (a) | the entry is unchanged; its group moved |
| `n9d1mpjn2` | obligations | `hv0erp` | (a) | the entry is unchanged; its group moved |
| `n2f1twsdg` | obligations | `work.SettingAside` | (a) | its ops are of a team-wide scope, so they take no project |
| `nnfq9p5fn` | obligations | `work.Acceptance` | (a) | its ops are of a team-wide scope, so they take no project |
| `np820qn8h` | obligations | `work.OpenProposalsAsked` | (a) | its proposals belong to no project's scope |
| `n0x8w3vpk` | analysis | `record.registerProjectReader` | (a) | words; only the tests' composition fills it |
| `na58m0vgq` | analysis | `ops.CallContext` | (a) | writes only in ops, which refuse one away; its other items read by sight alone |
| `nd800fb0q` | analysis | `store.TableDeclaration` | (a) | a line re-wrapped |
| `nmg4zz56k` | analysis | `ops.DoorRequest` | (a) | not named here; the new field is optional |
| `n6mx2xafa` | analysis | `time.Event` | **(c)** | `freezeUses`: no date for an act put off |
| `n7a97hx4d` | analysis | `norms.declareNorm` | (a) | only the tests declare one; the added sight is the core's own |
| `nag8nj7gq` | analysis | `grammar.IdKind` | (a) | its kinds have no slug, so both forms read as before |
| `nj7b3x85a` | analysis | `grammar.parseId` | (a) | no kind here is slugged; a comment and an optional rule |
| `npdaw41ev` | analysis | `dimension.RecordedAt` | (a) | answers who recorded, which its own reads show to the same callers |
| `ns9v8eqtd` | analysis | `ops.Sight` | (a) | asks, if at all, of one project by name, which `keptAway` never shares; several are the record's to judge |
| `nxjvx3ym0` | analysis | `grammar.declareIdKind` | (a) | the new argument is optional |
| `nzemg2vf7` | analysis | `norms.startNorms` | (a) | words; the reader is the core's |
| `n0we550j1` | analysis | `ops.admitPackageCaller` | (a) | words; not called here |
| `n24hsmaaj` | analysis | `ops.SessionRequired` | (a) | ops' own refusal; not named here |
| `n669g3nq1` | analysis | `ops.SessionId` | (a) | read only as "is there one", which one away fails |
| `na4f1gp77` | analysis | `ops.InterfaceClass` | (a) | an act asks for a session beside the class |
| `nagewehqc` | analysis | `dimension.DimensionHold` | (a) | words |
| `nc05f4wja` | analysis | `record.readPassage` | (b) | `DocumentNotInUse` also says "cannot be cited now"; `heldFor` was passed on already |
| `nck01g6nf` | analysis | `ops.ResolvedCaller` | (a) | in tests alone; the new field is optional |
| `ndv8rtctk` | analysis | `ops.RefusedWhy` | (a) | passes `heldFor` on as given |
| `neffd59y4` | analysis | `record.createRecord` | (a) | made only in the tests; no write here under one away |
| `np63wkgt7` | analysis | `authority.PositionReader` | (a) | one away has the member's position; only acts turn on it |
| `nr9z21nf5` | analysis | `record.PassageReader` | (a) | filled only in the tests; the wider answer is optional |
| `nz66g3nkf` | analysis | `ops.ClassResolver` | (a) | words; not named here |
| `nbfn5tzpj` | analysis | `j69h1r` | (a) | the entry is unchanged; its group moved |
| `nhh0ckdj4` | analysis | `hv0erp` | (a) | the entry is unchanged; its group moved |
| `n9c6p9zzt` | analysis | `x48v7a` | (a) | a register's rows are the register's to search; the cited test is of a document not read yet |
| `n57st9akd` | analysis | `a7ncz0` | (a) | adds standing intent's ids; none here |
| `nk5a3xfbp` | analysis | `work.SettingAside` | (a) | its ops are of a team-wide scope, so they take no project |
| `nqfp7x53q` | analysis | `work.Acceptance` | (a) | its ops are of a team-wide scope, so they take no project |
| `nv44j2d3j` | analysis | `work.OpenProposalsAsked` | (a) | its proposals belong to no project's scope |

## Fixes

22 December 2026, on the blind verification (`notices-substrate-verify.md`): 12 findings, all real, all fixed.

| Id | Verdict | Why |
|---|---|---|
| V1 | fixed | `dateOf` (money) takes all the events a fact concerns: the first dated one governs, and while it is put off the amount has no date. New case, with a second event. |
| V2 | fixed | obligations places an act put off nowhere (`placeOf`), so it is read whatever the days asked and comes after the dated ones. `usesOfPower` is mended with it. New case, with a window. |
| V3 | fixed | A duty matched to an event put off, or paid by a fact such an event dates, is undetermined (`match_undated`). A recorded change now also keeps the attestations that dated the match or say it was put off (`Rests.dated`), and is withheld from a reader who may not see them. Two new cases, and one extended. |
| V4 | fixed | Three causes, not two: the event read refused the scheduler; an event was its own counterparty; and a person named only by events was never among those checked. Two new cases. |
| V5 | fixed | The first of those cases orders a vote after a post, then puts the vote off: it no longer matches. |
| V6 | fixed | Stated in `contractMoneyReader` and in `substrate/contracts`' `debtService`: an amount with no known date has no row, and the answer doesn't say so. |
| V7 | fixed | The contract names an administrator, in session or away (`ttfbje`), and a case covers one away. |
| V8 | fixed | The users are added to the table above. |
| V9 | fixed | The reason is corrected above, and a case calls all three items for a member away. |
| V10 | fixed | `PoliciesState.ops` is removed. |
| V11 | fixed | `forcesOf` is in norms' list. |
| V12 | fixed | The stay until an event put off is a case of its own, named for it. |

**Contract changes, comments only; no type changed.**

| Item | Why | Named by |
|---|---|---|
| money `contractMoneyReader`, `moneyLane` | V1, V6 | none |
| contracts `debtService` | V6 | none |
| obligations `usesOfPower`, `heldUses` | V2: those placed nowhere, whatever the days | `heldUses`: analysis (code, not contract) |
| obligations `Match`, `transitionsOf` | V3: what a put-off event leaves undetermined, and who sees the recorded change | none |
| organisations `CheckEnd`, `CheckNoticed` | V4: what each end's counterparties are, and that an event must show the reader what it was matched by | none |
| organisations `tiesConcerning` | V7 | none |

**Decisions (technical).**

1. **An event's counterparties are the other entities taking part in it or that it concerns.** The contract didn't say. *Tradeoff:* a busy meeting joins a person to everyone it names, so such a check raises more false alarms, which its measured gate shows; the narrower course, only what the event concerns, would miss a deal struck with another participant.
2. **Two events that name several of the same entities are one result,** kept with every way they match, and shown where the reader may see one of the ways.
3. **Where a check's first end is an event or money, every registered person is checked,** since nothing narrower lists who events and money name. *Tradeoff:* the pass is longer in a large registry; it still works within its budget at each firing. Checks from a line are unchanged.

**Seen, not changed.** Each end of a check reads at most 500 facts of a person, whether lines, events or money, and doesn't say when it was cut. So a member with over 500 events is checked over the earliest 500. This is older than the change, and wants one answer for all three kinds.

**Tests.** Run once each after the change, all passing: money 127, obligations 118, norms 182, policies 57, judgments 57, organisations 123 (after two failing runs, which found V4's third cause). contracts changed in a comment only, so it was only type-checked. The new cases were not run against the old source: the verifier's probes show V1 to V4 failing there.

## Landing

`origin/main` merged in, with `claude/s-sub-leaks` finished on it. Both branches had mended judgments' and organisations' reading of an event put off, the same way: one copy of each is kept, and main's test of the stay stands for V12's, since it covers that case and a treatment's start. The whole tree type-checks (87 of 87).

**Changed here: a debt that no known date places is no longer left out in silence.** V6 had only written the gap into the contract, and `zxxqde` settles it: undetermined "is counted apart". Nothing outside these two packages reads the schedule.

| Item | Change | Used by |
|---|---|---|
| contracts `DebtService` | new: `rows`, and `undated`, each fact with why (`no_dated_event`, `event_put_off`) | money |
| contracts `debtService`, `ContractMoneyReader` | answer a `DebtService`, not a bare list of rows | money (`ContractMoneyReader`) |
| money `contractMoneyReader` | fills it | none |

**Nineteen more notices,** raised by the merge of `claude/s-sub-leaks`. Read; none changes anything here.

| Item | Packages | Why |
|---|---|---|
| time `TIME_PACKAGE` | money, organisations, norms, law, policies, standards, judgments, obligations, analysis | a word |
| norms `binds` | policies, standards, judgments, obligations, analysis | an adopting event put off gives the answer "undetermined", which each already passes on; policies and judgments ask it in tests alone |
| norms `AdoptionHeld` | standards | a start of `null` already reads `start_undetermined` |
| organisations `Line` | obligations | reads a line's ends, never its bounds |
| time `AttestationId` | obligations | held and compared as text, never parsed |
| contracts `CONTRACT_BUNDLE` | obligations, analysis | words |

`n2eb9m914`, `n15ahxjhc` and `n50npqtb2` were closed with `claude/s-sub-leaks` (pull request 208). The other 284 rows and these 19 are closed with this one. None is left.

**Tests.** Both branches changed judgments, money, norms, obligations and organisations, and the change above touches contracts and money: those six were run once each. All pass: contracts 77, money 127, norms 184, organisations 125, obligations 119, judgments 57. `ties` and `time` now equal main's, and nothing else was run.

**Left open:** each end of an interest check reads at most 500 facts of a person and doesn't say when it was cut ("Seen, not changed" under Fixes). And whether an event that was *canceled* still dates a norm, a post or an amount: `s-sub-leaks`' first question, for the coordinator.

No question is Bob's, so there is no `FOR-BOB-notices-substrate.md`.

## For harvest map §6

**The open notices of the substrate** (22 December 2026, decided by the session under Bob's delegation, items 208 and 243, in the order of item 354; `../engineering/slices/below/notices-substrate-port.md`). (a) *A member who is away reads as the member they are:* a norm's text kept inside the team, their own ties and a policy's discretion are read for them; they still write nothing. *Tradeoff:* none seen beyond one more item, norms' `forcesOf`. (b) *An amount is dated by the first dated event its fact names, and by no other while that one is put off* (`0sqc31`, `w1n2k5`). *Tradeoff:* a debt can go undated though another of its events has a day. (c) *A debt no known date places is answered beside the schedule's rows, with why, never left out* (`zxxqde`). *Tradeoff:* the schedule's answer has two parts, against a debt nobody would see was missing. (d) *A duty matched to an event put off, or paid by a fact such an event dates, is undetermined until the new day is known,* and that change is shown only to those who may see the attestations behind it. *Tradeoff:* a duty that read as met turns undetermined. (e) *A use of power put off is placed nowhere, and is answered whatever days are asked.* *Tradeoff:* a narrow window also shows acts that may lie outside it. (f) *An event's counterparties, in an interest check, are the others who take part in it or whom it concerns.* *Tradeoff:* a busy meeting raises more false alarms, which the check's measured gate shows. (g) *A check that starts from an event or money looks at every registered person.* *Tradeoff:* a longer pass in a large registry, still within its budget at each firing. No canon change.
