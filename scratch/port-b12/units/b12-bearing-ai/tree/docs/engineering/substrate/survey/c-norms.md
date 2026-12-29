# The norms: a survey before their contracts are written

Written 21 December 2026 for the substrate tier's contracts (harvest map §6 items 200-202). It covers `substrate/norms` (`xcrk91`), `substrate/law` (`bvq9y4`), `substrate/standards` (`23t589`), `substrate/policies` (`w2ct9n`) and `substrate/judgments` (`q71nkk`). Nothing in the canon was changed. Sources and how they are cited: the canon by key; `docs/specs/*.md` by file and line ("17e:451"); `docs/harvest/HARVEST-MAP.md` as "map" with its line; the merged kernel and foundation contracts as `kernel/<pkg>:line` and `found/<pkg>:line` (`contract.ts`); and the old repository's `bio-plane/src` as "old" with file and line. The old consumer surface comes from a scan of `import ... from` lines in `bio-plane/src` (tests excluded), counted by importing **module**. Method use comes from a regex scan for `.method(` in those modules, which is approximate. "(inference)" marks a reading of mine that no source states.

**Canon status.** The five package entries, the group `kp42a9`, and every entry under Norms (`rq3d6m`: 233 entries walked) are **settled**, except eight **open** rules: `6q5g07` (members' labels), `pg5sv0` (instrument as a record object), `nyxetj` (machine-raised patterns wait on a gold set), `6myxf4` (backward question deferred), `nn016a` (imported law as official copy), `e6n6py` (policy portals, sharing, vendor base), `f69c8x` (words for policy and waiver), `ztny68` and `1tzka4` (regulator and agency judgments). The canon has no open question or challenge on any of these keys (`canon questions` returns none).

## 1. How the four layers sit on the core

### 1.1 What the kernel already fixes

- **One dimension per package.** `registerDimension` takes a package's hold and refuses a second registration (`dimension_registered`). A record type or relationship kind that another dimension already declared is refused (`kind_taken`) (`kernel/dimension:148-215`). The declaration is record types, relationship kinds and one `neighbours` read.
- **One owner per bundle type.** `bindRecordPackage` refuses a type another package declared (`type_taken`). A hold writes only its own types, in its own scope (`kernel/record:104-131`).
- **One scope per package.** Norms are in **meaning**: "Meaning: the dimensions, the norms, and the questions and findings projects share" (`kernel/store:140`, `zhpgtn`; 17e:459 "meaning, team-wide"). An exposure is read only within its scope, and only by a package that names its owner in `dependsOn` (`kernel/store:241-280`).
- **Registrants of a dimension.** Item 234 (map 1110) lists the packages that register a dimension and so implement `p3t6zb`: "ties, time, money, organisations, obligations, contracts, analysis, and the norms core". No layer is on the list, and `xcrk91` implements `p3t6zb` (change `cba7qmtpj`). The four layers do not.
- **Old shape.** One module, `standards`, held all four kinds in 14 tables with kind-specific columns (`edition`, `designation`, `access`, `family_json`, `target_json`, `sight_json`), all of them group-wide and append-only (old `standards/schema.mjs:14-205`). `law-relations` held five more tables (relations, court links, treatments, withdrawals, proposals) and was hosted by `standards`: it got every read through injected `HOST_READS` and imported nothing of `standards` (old `law-relations/index.mjs:30-101`; rulings K1961).

### 1.2 Proposed: the core owns all storage, and the layers register into it

The canon says the core "owns the shape all four norms share and its storage", and "the four thin packages register their kinds with it" (`xcrk91`, `kp42a9`; map 273-274). With the kernel's constraints this gives the following (inference, technical question T1):

1. **`substrate/norms` is the one dimension and the one record owner.** It declares the norm bundle type or types to `kernel/record`. It registers one dimension with `kernel/dimension`, holding every relationship kind between norms, and the single `neighbours` read that traversal walks (`gqk82v`: relations are "walked only in the one bounded exploration"). It owns every table, in meaning scope.
2. **Each layer imports the core and registers a kind declaration through a seam the core offers**, the way a dimension registers with `kernel/dimension` (inference). A kind declaration holds:
   - the kinds the layer owns, drawn from `found/jurisdictions`' `standardSourceKinds`. `statute`, `regulation` and `ordinance` go to law; `court` to judgments; `policy` and `commitment` to policies; `standard` to standards (`found/jurisdictions/src/lists.ts:93-101`; map 220-223);
   - the fields the layer adds to a declaration, with a validator for them;
   - the relationship kinds it owns, with their meanings and hub bounds. The core passes these to `kernel/dimension` in its own one registration.
   
   Registration returns a **kind hold**. A layer writes its kind's facts only through that hold, by calling the core's write functions. So only the layer that registered a kind writes it, and the core never imports a layer.
3. **Layers own no tables.** "Thin" then means registration, validation, the layer's own ops, and the layer's typed reads, each computed over rows the core holds (inference). The alternative is layer-owned tables. That works only where no kind-blind read consults the fact. `bindsAt` walks adoptions, incorporations and impositions (map 266, 277; `m2h4y2`), and in-force-by-key follows recodification (`psn3md`), so those facts must sit where the core reads them. Court links and treatments could be judgments' own, but then judgments must register a second dimension to be walked, outside item 234's list (T1).

### 1.3 Where each kind's own facts are held (proposed)

| Fact | Canon | Held in | Written by | Read by |
|---|---|---|---|---|
| Identity, citation, kind, issuer, text, held state, copy, versions, period, force per provision, proposals, the adopting act | `0yyrwd` children | core rows plus norm bundle | core ops (kind-blind declare, propose, adopt) | core: `read`, `inForceAt`, `binds` |
| Temporal relations (amends, repeals, renumbers, recodifies) | `yg1mnz`, `pegwa2` (core); `61zmpc`, `psn3md` (law) | core relation rows, temporal set | law, through its kind hold | core `inForceAt` (bounds); law `addressesOf` |
| Referential relations (refers to, defines, excepts, implements) | `y9gv9v`, `9s14ee` | core relation rows, referential set | law, policies (`implements`) | core; traversal |
| Incorporation, with edition | `qbpx3e` (standards); `y9gv9v` lists it in the core's referential set | core relation rows, plus an edition detail | standards (map 221: the `incorporates` relation goes with standards) | core `binds` |
| A body's adoption of an edition (act, from, local amendments, mode) | `7z5tac`, `4w31cw`, `gak90s`, `xy4gby` | core adoption rows, plus a standards detail | standards | core `binds`; standards `editionInForce` (`qseccr`) |
| Imposition; benchmark declaration | `btmf2m`, `m1nrdd`, `0fxjfx` (core) | core rows | core ops | core `binds`, "whom it binds" (`t780te`) |
| Access (free, reading room, paywalled); designation, edition | `n8h7sd`, `b0cqe7`, `4xfetv` | core declaration detail, validated by standards | standards | standards; core sight of text (`5cajqx`) |
| Family and series; mandatory or discretionary force, holder, criteria; source of force; owner | `rdrym3`, `d0epzv`, `06pbe4`, `2kvt3h` | core rows (force is per provision, `kmy17w`) with policy detail | policies | core force read; policies reads |
| Overrides until an event | `nx4h7x` (policies); `q8750j` (core) | core override rows | policies | core `inForceAt` ("overridden") |
| Sight from confidential material; release | `jppjc8`, `hkb7fs`, `dcpr8s` | core rows carrying the source's projects; release row | policies | every core read applies it (T4) |
| Target: metric, threshold, period, definition | `vnbvjn`, `re06jy`, `xxjdjy` | core declaration detail | policies | analysis computes "met" (`xxjdjy`) |
| Exercise of discretion, waiver | `ka8qc0` | an **event** in `substrate/time` | through time's ops | policies reads it (inference) |
| Court links (interprets, applies, holds invalid, requires) | `s4mh9y`, `0n8ye2`, `s4bj31` | core rows, a third closed set | judgments | traversal; judgments |
| Treatments; standing on a date | `xh46j3`, `b8a7g7`, `qzdqd7` | core rows, a fourth closed set | judgments | judgments `stillStanding` |
| Proceedings and registers | `p3dmzw`, `4w0qyr`, `0tsxa5` | a proceeding is an entity whose forum is an organization (old `entities` `notAProceeding`). A register is "a reading, not a store" | `substrate/entities` and organisations | judgments reads them |

`y2yw7h` keeps temporal and referential relations "never mixed in one list or one read". Court links and treatments are separate vocabularies again (old `law-relations/index.mjs:35-41`). So the core holds four closed sets, and each is exposed as its own relationship kinds. The old names were prefixed (`law_amends` and so on) because `events` owns `amends` (old `law-relations/index.mjs:57-66`). `kind_taken` makes the same prefixing necessary now.

### 1.4 Ops

Reads are `look`. A machine's suggestion of a norm, force, relation, link or treatment is `propose` (`8qs4rb`, `j5zbxx`), received through `kernel/work`'s accepting act: one shape, declared as the receiving package's own authored op (item 231, map 1107). Declaring, adopting, confirming, relating, withdrawing, releasing, imposing and recording an adoption are `authored` and "never routed" (`bfd6v7`, `4dtcrr`; 17e:457). Old declared ops: 31 handlers in `standardsOps` (old `standards/index.mjs:2818-2869`). `lawrelate` and `courtlink` admit no machine class (old `:2884-2887`).

## 2. Dependencies

### 2.1 What each package must depend on, and why

| Package | Kernel | Foundations | Substrate (same tier) | Evidence |
|---|---|---|---|---|
| `norms` | grammar, store, ops, record, dimension, work, instance, provenance | jurisdictions, civil-time, the shared-shape package (T3) | entities, time | Bundle type and checks: `2g8cqe`, `d369t4`, and old `promotion.registerStep` (old `standards/index.mjs:2920-2924`). Dimension: `p3t6zb`, item 234. Proposals and acceptance: item 231. Profiles: `9wvs0a` matches a citation "against the sources of norms in the team's active profiles", read through `kernel/instance` `profiles` (`kernel/instance:142`). Team zone for dated validity: item 218, item 266(17), `kernel/instance:165`. `validAt` and `Validity` (`found/civil-time:562,738`). `combine` and `standardSourceKinds` (`found/jurisdictions:300,342`). The copy's version basis rests on receipts (rulings K1967: `standards` used `provenance` `receipts`). Issuer and body are entities (old imports `entitiesOf`, `:73`). Enactment and adopting events give dates (`yvha88`, `gak90s`; old `#eventDay`, `:1228`) |
| `law` | ops, work | jurisdictions (ranks `edkds0`, `lawLevels`) | norms | `bvq9y4`: "its profiles come from `found/jurisdictions`" |
| `standards` | ops, work | none beyond the core's | norms | access and edition only; adoption reads the core (`qseccr`) |
| `policies` | ops, work, authority | id-spaces (series, `rdrym3`; old `recogniseSeries`, `:80,616`); calc (threshold figure, old `parseFigure`, `:843`) | norms, time (exercises as events, `ka8qc0`) | release by an owner of the source's project (old `#releaseBy`, `:1116`); owners are `kernel/authority`'s |
| `judgments` | ops, work | id-spaces (citation recogniser, which reads `found/court-citations`; old `requirements/court-citations.md`, Purpose) | norms, entities (proceeding, forum `4w0qyr`), organisations (parties by role, inference) | `dnz3wt`, `z24sfy` (a citation is verified or labeled), `p3dmzw` |

**No layer imports another layer.** Every cross-kind check is a check on the target's kind, which the core holds. Examples: a court link ends only at a law or policy portion (old `LINK_TARGET_KINDS`, `law-relations/index.mjs:46`); incorporation runs from a law to a standard (`qbpx3e`); an imposition is by a held law (`m2h4y2`). Each is answered by a kind-blind core read (inference).

**Toward the other nine substrate packages.**
- Norms depends on `entities` and `time`.
- `obligations` depends on norms, for an obligation's authority (map 228; 17d:243; old `duties` calls `standardRead`, `inForce`, `inForceAt`, `bindsAt`, `neighbours`, `standardProposalRead`).
- `contracts` comes after the norms core (item 85, map 924) and imports nothing of it: a contract is not a norm (`n9nhe6`).
- `analysis` reads policies' targets (`xxjdjy`, inference).
- `traverse` reaches norms only through `kernel/dimension`'s reader (`kernel/dimension:179-185`).
- `organisations` and `ties`: no dependency either way, beyond the proceeding parties above (inference).
- `money`: none.

### 2.2 Cycles the old division would carry, and proposed cuts

**A. `norms` and `time`.** Norms reads events for dates (enactment, adopting act, effective event, override until an event: old `:1228-1329`). Old `progressions` (going to `substrate/time`, map 214, 668) imports `standards` and calls `standardRead` and `inForceAt` for a progression whose basis names a held standard (old `progressions/index.mjs:514-547`). Carried over as they are, the two packages import each other, and time is S1, built before norms. **Cut:** norms depends on time. Time asks "is this norm in force on this date" through a read it declares as a seam, and norms registers that read at startup, as item 80 rules for organisations and obligations (map 919). This must be agreed with time's surveyor.

**B. `norms` and `obligations` or `contracts`.** "Whom it binds" also lists "commitments made to the norm under contracts" (`2y8h8x`; 17e rule 66a, 17e:179). Such a commitment is held in `substrate/obligations`, citing the contract (map 239, items 77 and 84). Obligations already imports norms. **Cut:** obligations registers a "commitments to a norm" read with the core, and the core never imports it (item 80's pattern).

**C. Reads that reach upward, into slices** (not cycles, but imports the tier rule forbids, `r5xmbv`):
- a portion's passage must be part of the held text (`fgppdq`), and a relation cites a passage the viewer may read (`13aqb8`). Content is `slice/content` (map 654);
- a reading-room text comes only from a member's own capture (`2xchg0`). Old `standards` used `capture`'s `captureAccountsOf` (rulings K1967), and capture is `intake/capture`;
- `standardsFor`, "the documents whose readings cite a held norm" (`mt4jfe`), read `extraction`'s `reading_refs` (old `standards/index.mjs:1550-1555`), and extraction is `intake/acquisition`;
- `recordedBy` answers by capture extent (old `:2244-2251`), for `retrieval-browse`, which goes to `slice/find`;
- the optional outside citation lookup (`mwdx5d`) went through `acquisition.citationLookup` (old `:79`).

**Proposed cuts (T5):** the reads keyed by document (`standardsFor`, `recordedBy`) move up to the owner of the reading or of find, which imports norms. The passage and capture checks take a reader that `slice/content` or intake registers with the core at startup. The outside lookup is a `kernel/work` request, or an op of intake that a member calls.

**D. `slice/action` registering into policies.** `actions` registered the "team's own sending" check into `standards` (old `:478-488`; `xjcen7`). Registration runs downward, so there is no cycle. Keep it as a seam.

**E. `law-relations` hosted by `standards`.** The old cycle was avoided only by injecting host reads (old `HOST_READS`). It dissolves under §1.2: the core owns relations, and law, standards and judgments write their sets through kind holds.

### 2.3 Levels (assuming the cuts)

Within the tier: `entities` and `time` sit below norms. The core sits next; this also needs the shared-shape package (T3), if that becomes a substrate package rather than a foundation. Then `law`, `standards`, `policies` and `judgments`, side by side. `obligations` (and through it `contracts`' obligations) and `analysis` sit above the core. Of the foundations, `found/id-spaces`, `found/court-citations` and `found/calc` are not ported yet (`packages/found` holds five). Policies and judgments wait on them (item 207, map 1078; T10).

## 3. Per package

### `substrate/norms` `xcrk91` (settled; implements `0yyrwd`, `p3t6zb`, `5zrp9d`)
- **Owns.** All of Shared core (11 groups, 99 entries): what a norm is (`sxk3ca`), who writes (`1vwyqn`), text and held state (`b84783`), issuer and profile (`twvmnp`), instrument, version and portion (`vded6f`), copy and history (`08sz7b`), period and in-force (`r7ysv9`), force (`f30ynk`), binding (`5zrp9d`), relations (`ysv799`), sight and measuring (`jhbw0m`).
- **Offers.** Typed reads: `read` (who declared it and when `rf0twj`; each passage's standing `0vn2hx`), `inForceAt` (four answers `z17m3g`, writes nothing `7twzkr`), `binds` (binds, benchmark or undetermined, each naming its basis `np67qm`; computed, never stored `0b5p2p`), `isMeasure` (`rp75ea`), "whom it binds" (`t780te`, `2y8h8x`), and listings by kind, family, key and portion.
- **Registrations.**
  - `kernel/record`: the norm bundle type(s), with a check that refuses any write except the core's own declare and adopt ops (`d369t4`, `w039b7`; old `STANDARD_WRITTEN_ELSEWHERE`, `:329-341`).
  - `kernel/dimension`: the four relation sets as relationship kinds, graded on the connection scale (`gqk82v`; item 257). A passage is graded on the capture scale. No norm rests on testimony (`a78c7q`, inference).
  - `kernel/work`: proposal kinds.
  - No scheduler consumer. Watching a policy's copy (`ksnvxc`) and law (`ccj491`) is done by `following`, which goes to `slice/operations` (map; old `following` imports `standards`). This is inference.
  - No exposure is proposed: every consumer in §4 uses functions.
- **Scope and tables.** Meaning. Roughly the old 14 plus 5 tables, generalized: norms, texts, proposals, adoptions of proposals, forces with withdrawals and proposals, overrides, releases, body adoptions, impositions, benchmarks, known-through records with withdrawals, relations (four sets), withdrawals, relation proposals. All are append-only (`vnn0g9`).
- **Open.** `pg5sv0` (instrument as its own record object: it decides whether the core has one bundle type or two); `6q5g07`; `nyxetj`, `6myxf4` (deferred). Determination rules `k1g17w`, `fn3v54`, `bjt473` and design `rq3rct` sit in `jhbw0m` under the group the core implements, but `conformance` goes to `slice/action` (map 748; 17e:460) (T8).

### `substrate/law` `bvq9y4` (settled; implements `whnv0w`)
- **Owns.** Versions, amendment and codification (`9x0q4c`, 7); reading and explaining (`qmwstj`, 5); imported, shared and paid law (`veg4v9`, 3); ladder `18pgvk`.
- **Offers.** The temporal relations, and the referential `refers to`, `defines` and `excepts` (`61zmpc`, `9s14ee`), written through its kind hold. `addressesOf`: a provision followed across recodification (`psn3md`, `m2e783`; old `lawaddresses`, used by `reevaluation`). Rank as profile data (`edkds0`). A codifier's copy with its current-through date (`5za85e`, `4wr2yx` in the core). "One question per requirement" (`3k3wbp`) is offered to inquiry (inference). Machine limits: `b3280c`, `z7mmxa`.
- **Old surface.** The `statute`, `regulation` and `ordinance` kinds of `standards`; `LawRecords` relations (map 220, 666).
- **Deferred.** `nn016a` (open). Import of structured law and legislative watching are planned in the ladders, not built (17e:463). `x05tda`, fee-bearing sources read by a member's own act, is an intake gate (inference).

### `substrate/standards` `23t589` (settled; implements `xvh2mk`)
- **Owns.** Editions, adoption and incorporation (`q5s1qv`, 11); access, copyright and sight (`mrx7vt`, 6); clauses, targets set by others, accreditation (`dqxxbt`, 4); ladder `xars2h`.
- **Offers.** Recording a body's adoption (`4w31cw`: who, which edition, by what act, from when, local amendments, mode `by_reference`, `voluntary` or `by_accreditation`; old `ADOPTION_MODES`, `:115`). Recording incorporation with an edition, refused without one (`qbpx3e`). `editionInForce` (`qseccr`; used by old `filings`). Access is held whatever is held of the text (`n8h7sd`, `b0cqe7`). A clause's force is requires, recommends or allows (`9qgwr6`; old `FORCES`). An accreditation assessment is an event citing the standards found unmet (`80hdfw`), so it is written through time.
- **Kind-specific rules.**
  - The signing of a contract is not an adopting act (`kxdy96`; 17e rule 98b at 17e:232; item 84). The adopting act must be a held norm or an event (`gak90s`), so the check is structural.
  - A reading-room text is kept inside the team (`5cajqx`). A publication quotes only the relied-on passages (`z2ae71`), a rule for publication to apply.

### `substrate/policies` `w2ct9n` (settled; implements `1p2h0t`)
- **Owns.** Family, force, owner, source (`ep50bm`, 8); history, overrides, watching (`e1sk91`, 4); confidential material (`m84at6`, 3); discretion, waivers, practice (`65y5rs`, 4); commitments and targets (`79a6pa`, 6); ladder `3jq8ba`.
- **Offers.** Mandatory or discretionary force, with holder and criteria (`d0epzv`; old `POLICY_FORCES`). A policy binds its issuer (`nyrt0k`), and noncompliance with its own policy is not unlawful (`98nbyw`). The source of force, cited (`06pbe4`; old `FORCE_SOURCES` lists five, `contract` among them, `:114`). A contract so cited stays in contracts (17e rule 123). Overrides until an event (`nx4h7x`). Release of a confidential policy by an owner of the source's project (`jppjc8`; old `standardrelease`). A commitment from a spoken word is refused unless confirmed (`fdzy70`, `a78c7q`, `xjcen7`; the own-sending seam, §2.2 D). A target: metric, threshold, period and definition, never computed (`re06jy`, `xxjdjy`; item 76).
- **Open.** `e6n6py`, `f69c8x`. The sight mechanism in meaning scope (17e:459; T4).

### `substrate/judgments` `q71nkk` (settled; implements `ksdhaj`)
- **Owns.** Decisions as norms and their links (`4676br`, 5); treatment and standing (`xb6q9c`, 4); citations and machine limits (`px0x2z`, 6); proceedings and registers (`xr3nvb`, 6); regulators (`x72evb`, 5); ladder `bm0tqb`.
- **Offers.** Court links `interprets`, `applies` and `holds_invalid` to a held law's portion (`s4mh9y`), and `requires` to a policy's portion (`0n8ye2`). These are refused unless the source is a court decision or order (`s4bj31`). Treatments `reversed`, `vacated`, `depublished`, `overruled` and `affirmed`, the first four ending standing (old `TREATMENTS`, `ENDING`, `law-relations/index.mjs:41-42`; `xh46j3`). `stillStanding`: standing, not standing or undetermined, by viewer (`b8a7g7`, `qzdqd7`). A citation is verified only against a held capture (`dnz3wt`). A consent decree is a judgment (`gkk30m`; item 78).
- **Not here.** Duties from orders, decrees and audits are obligations (`hyr2sg`). A proceeding is an entity (`p3dmzw`, `4w0qyr`). Reporter data is `found/court-citations` (`4yvjhf`; map 594). Register readers are `found/readers-civic` (`xbvcy6`; map 609), used by intake to read a register, not imported by judgments (inference).
- **Open.** `ztny68`, `1tzka4`: regulator and agency decisions are not held, and nothing in the old code holds them (map 268, §6 item 45 at map 1159). A new kind would need a value in `found/jurisdictions`' `sourceKinds`, which today has only `court` (`lists.ts:93-100`).

## 4. The old surface other modules used

19 modules import `standards` directly; the map's "27 consumers" (map 269) is a wider count I could not reproduce (inference: it counts callers through ops or files). By where each goes:

| Old module(s) | Goes to | Names used |
|---|---|---|
| `duties` | substrate/obligations | `standardsOf`, `noSuchStandard`; `standardRead`, `inForce`, `inForceAt`, `bindsAt`, `neighbours`, `standardProposalRead` |
| `progressions` | substrate/time | `STANDARDS.portionUnknown`, `noSuchStandard`; `standardRead`, `inForceAt` (cycle A) |
| `actions`, `action-records`, `action-clocks`, `action-plans`, `filings`, `conformance` | slice/action | `standardRead`, `inForceAt`, `bindsAt`, `inForce`, `editionInForce`, `noSuchStandard`, `registerOwnSendingCheck` |
| `inquiry`, `leg-earning`, `inquiry-grammar` | slice/inquiry | `standardRead`, `STANDARDS_CHECKS`, `isPortionPath`, `PORTION_PATH_MAX` (the last from `standards/instrument.mjs`) |
| `reevaluation` | slice/understanding | `addressesOf`, `standardsAt`, `standardsWithPortion` |
| `publication` | slice/publication | `standardRead`, `bindsAt` |
| `following` | slice/operations | `standardsIn`, `isMeasure`, `lawRelationsOf`, `standardRead` |
| `retrieval-browse` | slice/find | `recordedBy` |
| `capture-requests` | slice/assistant | `standardRead` |
| `notice-producers` | (unplaced) | `standardRead` |
| `answer-envelope` | kernel/ops | refusal codes of `standards/checks.mjs`, `law-relations/checks.mjs`; packages now return their own codes (map 456) |
| `store-assembly` | the composition root | `standardsOf`, `standardsOps`, `DECLARED_OPS` |

The kind-blind reads dominate: `standardRead` (13 modules), `inForceAt` (5), `bindsAt` (3), `inForce` (2), `noSuchStandard` (5). Only four kind-specific names are used outside: `editionInForce` (standards), `addressesOf` and `lawRelationsOf` (law), and `registerOwnSendingCheck` (policies). Nobody outside used `stillStanding`. The shared-shape helpers (`isPortionPath`, `instrumentKey`, `referenceKey`, `matchSource`: old `standards/instrument.mjs`, pure over a jurisdiction view) are what T3 places.

## 5. What the old code does that the canon drops or the map defers

- **The wide "standard".** Seven kinds under one word. The canon splits them four ways and keeps "standard" for codes set by others (map 251; `hvb1ek`). A body's own target moves to policies (item 76, map 910).
- **Contracts as law.** The canon's earlier "contracts ... as binding" no longer holds a contract (`n9nhe6`; 17e rule 4a). `kxdy96` refuses signing as adoption.
- **Determinations and comparisons.** Old `conformance` is deferred to `slice/action` (map 748; 17e:460). The core keeps only the "measure" gate (`rp75ea`).
- **Document-keyed reads.** `standardsFor` and `recordedBy` move up (§2.2 C).
- **Member words.** Old `words.mjs` (labels, `ownerWords`, `notPublicWords`) goes to edge words; packages return codes (map 456).
- **Not yet met in the old requirements** (17e:462): known in force through a date, amendment by capture receipts, who recorded from a passage, proposals for a project, and wording by key. Of these, `zpzwpr`, `p49erd`, `s291f9` and `atkneg` are settled canon, so they are in the contracts.
- **Planned, not built** (17e:463): structured-law import, sharing held norms, legislative watching, policy portals, vendor bases, imported standards and followed editions, machine proposals of links and treatment, the procedural layout (`vgbege`). The canon keeps the open ones open (`e6n6py`, `nn016a`).
- **Rulings stay quote-only** until accuracy is measured (`8sc16e`).
- **Machine-raised patterns** wait on a gold set (`nyxetj`). The backward question is deferred (`6myxf4`).
- **New work, not in the old code:** regulator and agency judgments (`ztny68`); the shape below norms and contracts (item 85).

## 6. Questions

**Technical (the coordinator decides).**

- **T1. How the layers sit.** The proposal is §1.2: the core is the only dimension and record owner, and each layer registers a kind declaration and writes through a kind hold. The alternative is that each layer registers its own dimension for its own relationship kinds, judgments' court links say. That needs layer tables, an exposure or registered reads for `binds`, and stretches item 234's list.
- **T2. Kind-specific detail as typed columns or a validated detail.** The core's tables either carry each layer's fields as named columns, as the old code did, or carry one detail value per kind that the registering layer validates. Named columns put layer knowledge in the core. A detail value keeps the core kind-blind but makes the detail opaque to the core's SQL (inference).
- **T3. Where instrument, version and portion live.** Item 85 and `k36rq5` put the shape "below both packages, not in the norms' storage" but name no package. It composes keys only from profile data (`0cqtb8`), and the old helpers are pure (old `standards/instrument.mjs`). Proposal: a pure foundation package, depending on `found/jurisdictions`, holding the key, the portion path and the version-by-key rule. A new package is an architecture change. `pg5sv0` (instrument as a record object) bears on it.
- **T4. A confidential policy's sight in meaning scope.** 17e:459 says the map is silent. The old code kept `sight_json` naming the source bundles and filtered by them (old `standards/index.mjs:880-1118`). The record, though, keeps meaning-scope bundles "under no project", seen by every caller with that scope's sight (item 266(5), map 1146). So the norm bundle of such a policy would show through `readBundle`, history and the change feed. The options are: hold that bundle in the source's project scope, which a meaning-scope package cannot write; or ask `kernel/record`, by notice, for a team-wide bundle restricted to named projects.
- **T5. Upward reads** (§2.2 C). Confirm that `standardsFor` and `recordedBy` move to their callers' owners, and choose the seam for checking a passage and who captured it (a reader registered by `slice/content` and intake, or kernel/provenance receipts alone).
- **T6. The cut with `substrate/time`** (§2.2 A). Time is S1, and its contract is being surveyed now.
- **T7. The commitments read** (§2.2 B): obligations registers it with the core.
- **T8. Determination entries** `k1g17w`, `fn3v54`, `bjt473` and `rq3rct` sit under `0yyrwd`, which `xcrk91` implements, but they are `slice/action`'s. The proposal is to move their implements links child by child, as item 236 did.
- **T9. Relationship kind names** must be prefixed to avoid `kind_taken` (`events`/`time` owns `amends`). The proposal is to keep the old `law_*` and `court_*` names.
- **T10. Foundations not yet ported:** `found/id-spaces`, `found/court-citations` and `found/calc` (map 588, 594, 595), with `found/readers-civic` for intake. Per items 200 and 202 they are ported before the levels that use them.

**Only Bob can answer.**

- **B1. What a regulator's or agency's decision is, as a norm** (`ztny68`, open; `1tzka4`). Answering it decides what members can hold and what a determination may be made against. The canon has administrative decisions and AG opinions "held and cited at L1" (`872zka`) and the dimension covering such proceedings (`xwdc5d`), but no rule on their kind, links, treatment or standing. Map §6 item 45 records only that it is new work. It does not block the contracts: judgments' contract can be written for court decisions and orders, with the kind left to his ruling.
