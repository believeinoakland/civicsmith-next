# Slice survey E: publication, public reading, the checker, import, the weekly seal

Written 22 December 2026 to prepare the contracts of `slice/publication` (`jc4gqp`), `slice/public-read` (`cjkatt`), `tool/case-checker` (`pwyvbf`), `slice/import` (`vesff0`) and `slice/network` (`q92c9v`, its weekly seal only). Read-only on the canon; no test was run. Sources: the canon by key; `docs/specs/13-publication-and-import.md` ("spec 13"); `docs/harvest/HARVEST-MAP.md` ("map", §6 items as "item n"); `docs/harvest/SPLIT-DESIGN.md`; the merged contracts `packages/*/*/contract.ts`; `FOLLOW-UPS.md`; the old repository's `bio-plane/src` ("old", file:line), its requirements ("req", module R-number), `build/rulings.md` (K-numbers) and `docs/development/DECISIONS.md` (DEC-numbers). Line counts are `wc -l` with comments. "(inference)" marks a reading of mine that no source states. §9 says what was not read.

**In one paragraph.** The old publication cluster is 21 modules, about 39,800 lines (`case-checker`'s embedded program aside), held together by at least 13 registered providers because every part both reads and writes the published record. The canon's scopes undo most of the knot: a package lives in exactly one scope (`x5344y`), and this work spans pure text, the corpus, a project, the team-wide record, the published record and the head. Once the **published record** is a package of its own that knows nothing of how a case was prepared, it sits near the bottom of the tier; inquiry, understanding and action can import it directly, and most of the old cycles disappear. I propose splitting `slice/publication` into eight packages (§2.1), leaving import and public-read whole, and a small pure package for the grading method below inquiry, without which the standalone checker cannot be standalone. I found no question that needs Bob (§7).

## 1. Dependencies

### 1.1 What the old modules import from each other

From a scan of `import` statements (tests and the embedded checker program excluded).

| Old module | Imports in this group | Imported by, outside the group |
|---|---|---|
| `case-grammar` | none | none (14 users, all here) |
| `case-catalogue` | case-grammar | none |
| `case-checker` | case-catalogue, case-grammar, public-read | filings |
| `publication` | case-carriage, case-grammar, case-tensions, corpus-export, public-read | conformance, filings, monitoring, queue-producers |
| `case-tensions` | case-grammar | queue-producers, affordances |
| `case-carriage` | accepted-work, case-grammar | scheduler |
| `case-disclosures` | case-carriage, case-checker, case-grammar, case-import | none |
| `case-account` | case-checker, case-disclosures, case-grammar | none |
| `case-inputs` | case-account, case-grammar, public-read, publication, publish-schedule | action-replies, consequences, filings |
| `case-authoring` | account, carriage, checker, disclosures, grammar, inputs, tensions, network-notices, publication, publish-schedule, ratification | none |
| `ratification` | catalogue, grammar, tensions, network-notices, publication, publish-schedule | action-holds |
| `review` | account, authoring, grammar, inputs, tensions, publication, ratification | notice-producers |
| `case-check` | authoring, carriage, publication | conformance, filings |
| `docket` | grammar, tensions, publication | action-holds, filings, queue-producers |
| `public-read` | grammar, docket, publication | setup, control-plane, filings |
| `case-import` | accepted-work, checker, grammar, docket | conformance, monitoring, queue-producers |
| `accepted-work` | none | basis-versions, citation, strength, reevaluation, conformance, filings |
| `project-stage` | none | link-sweep |
| `network-notices` | docket, project-stage, public-read, publication | machinery-producers, scheduler |
| `corpus-export` | none | queue-producers |

### 1.2 What the new packages must use

Proposed names are in §2.1; the five canon packages are in bold. "Pure" packages are `kernel/grammar` (ids, hash, canonical JSON), and foundations.

| Package | Intake and slices | Substrate | Kernel | Foundations | Evidence |
|---|---|---|---|---|---|
| `slice/case-document` | the grading method (§3, C2) | none | grammar | signatures, calc, passages | `ndm7nh`, `pmnrez`, `fp4kz9`; old `case-grammar` imports only record-grammar, calc-grammar, setup-words, `strength/method` |
| **`tool/case-checker`** | case-document, grading method | none | grammar | signatures, calc, passages | `k08bds`; old `check.mjs:21-40` |
| **`slice/publication`** (the published record) | case-document | none | store, ops, record (row kind, feed), instance (team slug), scheduler | signatures, runtime-limits | `3a0xv6`, `34qcye`, `md8pv8`; old `publication/index.mjs` tables |
| **`slice/public-read`** | publication, case-document, case-checker (serves its program) | none | store, ops, instance, credentials (owners' keys), scheduler | none | `gpxv9c`, `0htb0r`, `nb52nx` (`rzvbxt` holds all four groups) |
| `slice/published-copies` | `intake/capture` | none | provenance (fetched or received), store, ops, scheduler | images, formats-pdf, runtime-limits | `k8jkfx`; `m7q03v` lists "a member document's cleaned copy" as periodic work; old `case-carriage/index.mjs:845-1417` |
| `slice/case-drafts` | publication (the edition a draft stands at), inquiry (concluded questions), `intake/capture` (inbox) | none | store, ops, record, authority, work | none | `ssfg40`, `7zn1nq`, `tdqc2j`, `w2wh7f`; old `review`, `case-inputs`, `case-account` |
| `slice/case-preparation` | case-document, case-drafts, publication, published-copies, inquiry (findings, bar, strength, basis version, accepted work), understanding (record contradictions, hunches), bias (lens), content, `intake/capture` (sources, consent), `intake/acquisition` (text and its wholeness), find (what was searched) | organisations, money, time, analysis, entities, norms (criteria) | record, ops, authority, provenance, work | passages, calc | `36t8tj`, `m61k20`, `s6dgdk`, §2.6; old `case-disclosures` imports 28 modules, `case-authoring` 28 |
| `slice/case-signing` | case-preparation, publication, case-document, `intake/capture` (waiting withdrawals) | organisations (`tieAttestation`) | ops, authority, credentials (`keyStanding`), store, scheduler | signatures | `wmxcpj`, `jp8djv`, `ebenw9`; old `ratification` |
| `slice/docket` | publication, `intake/capture` (captures, inbox), understanding (contradictions found after signing) | entities, organisations (the subject) | ops, authority, credentials, store | signatures (`docketStatement`) | `2enhfn`, `r23y9v`, `9q422r`; old `docket` |
| `slice/export` | none | none (reads export classes through the store, §3 C1) | store, ops, instance | none | `z5v5c4`; old `corpus-export` |
| **`slice/import`** | case-checker, case-document, inquiry (the team's bar; fills its accepted-work slot), bias (the importer's own lens), `intake/capture` (fetch a watched docket; the governor) | none | store, ops, authority, provenance (`ImportedEdition`), scheduler | signatures, calc | `nwsy0m`, `f5vcfd`, `y1wem8`, `pvj60k`; old `case-import` |
| **`slice/network`** (seal) | publication (which cases a project published), `intake/capture`'s host governor | none | record (`changesForProjection`), store, scheduler | signatures (`timestampRequest`, `parseTimestampResponse`) | `t3ek38`; old `network-notices/seals.mjs` |

**On packages outside this group (the coordinator joins these).** `slice/inquiry`, `slice/bias`, `intake/capture` and `slice/content` must be complete before `case-preparation`. `slice/find` is needed only for "what was searched" (`fzgj82`). `slice/understanding` is needed for the contradictions a case must disclose (`1a89rd`) and for hunch debt (`h3n85m`): the map puts understanding in wave U, after publication's wave 6, and says the tensions read "waits for U" (map 726). With both before the beta, build understanding first; an unread contradiction must refuse, not pass (old `TENSIONS_UNDETERMINED`, req case-disclosures R1). `slice/action`, `slice/operations` and `slice/assistant` sit above all of this group.

### 1.3 Cycles the old division would carry, and proposed cuts

| # | Cycle | Evidence | Cut |
|---|---|---|---|
| A | publication ⇄ public-read | publication calls public-read's case-file assembly; public-read reads publication's tables (`publication/worker.mjs` is public-read's by ownership) | Building and storing the case file is a **write**: it goes to publication. Public-read only serves. |
| B | publication ⇄ docket ⇄ public-read | docket reads editions; public-read serves docket; publication takes docket's court-order stamps (`registerOrderSource`) | Signed public docket entries and stamps are rows of the published scope, written through publication's append function. Docket imports publication; public-read imports publication only. |
| C | preparation ⇄ review ⇄ acknowledgments ⇄ account | review runs the pre-flight; authoring reads drafts, grants and comments through `registerReviewProvider` (publication R23, seven doors) | `case-drafts` is lower. It declares one slot, "what a publication would still refuse for this draft", which `case-preparation` fills (`g13t55`). |
| D | signing ⇄ preparation | authoring runs `caseRatifyPreflight`; ratification reads the prepared case | Preparation owns every check that holds before a signature (`k69p2v`). Signing calls the same check function again and adds only signature, key and delivery. |
| E | publication ⇄ inquiry | a leg may rest on a published case at an edition and is no stronger (`wv1dww`, `656z9m`, `sxt8qr`); old publication imports inquiry | The published record imports no inquiry: it stores frozen values handed to it. Inquiry imports publication. **No slot.** |
| F | import ⇄ inquiry | strength, citation and basis-versions read accepted findings (`accepted-work`, a module that exists only to hold this seam, K1273); import reads the team's bar | Inquiry declares a slot "accepted finding of an imported edition, in force" (`tzstsc`); import fills it. Preparation and action read it through inquiry, so one slot replaces `accepted-work`'s registration. |
| G | understanding ⇄ publication, docket, import | withdrawals, new editions and publisher moves raise re-evaluation (`evhzgm`, `4k6wt1`, `39qx6c`); preparation reads contradictions | Publication offers a paged feed of **moves** (new edition, withdrawal, court order); import offers the same shape for imported editions. Understanding reads both. Nothing here imports understanding except preparation and docket, which are above it. |
| H | preparation, signing ⇄ network | the case names the project's notice; signing opens the seals (`openSeals`) | Network reads publication's feed of editions and opens seals itself; signing knows nothing of it. The notice reference waits for the notices, after the beta (item 82). |
| I | preparation, signing ⇄ action | open requests for comment, carried outcomes, litigation holds, replies to the docket | Action imports docket, publication and preparation. Preparation declares one slot, "open requests on this case" (item 82: waits for action). The hold reader is needed only by scheduled publishing, after the beta (`rab5ae`). |
| J | checker ⇄ public-read | the checker registers its two public reads | The checker is pure and registers nothing; public-read imports it and serves its program and specification. |
| K | capture ⇄ this group | the inbox holds recipients' comments and docket submissions (`tdqc2j`, `9e8382`); drafts and docket act on them | Capture owns the inbox and declares a registration of **kinds of waiting material**; `case-drafts` and `docket` register theirs. Capture imports none of them. |

After these cuts five slots remain (C, F, I's one, K, and public-read's slot for later public reads such as notices), against at least 13 providers in the old code.

### 1.4 Levels within the group (inference)

Counting only this group's packages; other slices interleave where named.

| Level | Packages |
|---|---|
| 0 | `slice/case-document`, `slice/export` |
| 1 | `tool/case-checker`, **`slice/publication`** |
| 2 | `slice/public-read`, `slice/network` (seal; needs capture's governor), `slice/published-copies` (needs capture) |
| after inquiry and bias | `slice/case-drafts`, `slice/import` |
| after understanding and find | `slice/case-preparation`, `slice/docket` |
| last | `slice/case-signing` |

Publication's record, its checker, its public door and export can be built **before inquiry**, in parallel with intake. That is the main scheduling gain of the split.

## 2. Per package

### 2.1 The proposed split of `slice/publication`

Why split: scope first, then size. `x5344y` allows one scope per package, and this work needs five plus one pure part. The canon entry `jc4gqp` would keep its key for the published record and lose the groups moved to the new entries.

| Package | Scope | Holds | Old lines drawn on | Canon groups |
|---|---|---|---|---|
| `slice/case-document` | none, pure | the case document's format: write, parse, check; the case file's manifest and paths; the complete edition's rendering; the sentence-by-sentence check's pure part | `case-grammar` 3,185; `case-catalogue` 1,015; `case-checker/account` 343; `answers/sentences` 311 | `m61k20`, `0htb0r` (formats), `qzjhpx` (as text), `x4f8n3` (the judgment) |
| **`slice/publication`** | published | editions, findings' editions, edges, carried files, docket entries, stamps, manifests; the commit functions; building the case file; the feed of moves | `publication` 3,788; `publication/worker` 962; `public-read/casefile` 339; `ratification/casefile` 148; about 300 of `case-carriage` (R1-R3, R8) | `34qcye`, `kabevt`, `cy8hws`, `fp4kz9`, `m6fqwb` |
| `slice/published-copies` | corpus | marks on a photo, the covered copy, the cleaned copy of a member's document, the queue | about 1,000 of `case-carriage` | `k8jkfx` (rule), part of `gmhdxy` |
| `slice/case-drafts` | project | drafts, grants, comments, the statement's acknowledgments and writer, drafts of the account and of what changed | `review` 1,727; about 1,000 of `case-inputs`; `case-account` 925 | `smf146`, `7zn1nq`, `pkszen` |
| `slice/case-preparation` | project | preparing a case, its disclosures, attribution levels, every check before signing, the pre-flight, checked and held | `case-authoring` 3,121; `case-disclosures` 2,447; `case-check` 423; about 450 of `case-tensions`; about 400 of `case-carriage` (R4, R5, R13, R19-R21) | `nh5h20`, `5fgybq`, `8vyyc6` (the publication side), `s6dgdk` |
| `slice/case-signing` | project | the ceremony, both signatures, the publisher's choice for hidden thinking, held references, publish at a set time (later) | `ratification` about 3,300 after removals below; `publish-schedule` 682, deferred | `wmxcpj` |
| `slice/docket` | meaning (team-wide) | filings, standing, placing an entry in public, withdrawal, court orders, the required core, revision flags | `docket` 1,661; about 250 of `case-tensions` | `56sarz` |
| `slice/export` | head (its log) | the verified export, its log, the open-standard rendering | `corpus-export` 1,126 | `z5v5c4` |

**The narrow seams**, in the order they carry risk:

1. **Preparation → signing:** one value, `PreparedCase` (case id, edition, document text and digest, the findings and evidence with their pinned versions, the materials by digest and form, and `relied`, the versions each check read), and one function, `recheck(prepared)`. Signing never reads how a check works.
2. **Signing → publication:** `commitCaseEdition` and `commitFinding`, each one transaction in the published scope. Publication verifies the signature, the document's digest and its well-formedness again itself, so no caller can publish what does not verify. It never reads another scope; it is given what it stores.
3. **Docket → publication:** `appendDocketEntry` and `appendStamp`, each taking a signed entry.
4. **Publication → everyone:** typed reads (§2.3) and the feed of moves.

**What leaves this group altogether.** `ratification/release.mjs` (289) and `retire.mjs` (109) are the bulk release and retirement of captured documents (collected → verified → retired). The canon puts them under Intake and capture (`d44hbf`, `p8n46s`, `1h6m8e`), and nothing about them concerns a case: they go to `intake/capture`. The re-fetching of reused page parts at signing (`ratification/finding.mjs:225-300`) is a fetch, so if kept it is a capture op that signing asks for; no canon entry requires it, so drop it until one does (T11). `project-stage` (381) has no home here: §2.9.

**Alternative, if eight is judged too many.** Merge signing into preparation (same scope; about 10,200 old lines) and published-copies into `intake/capture`, leaving six. I recommend against the first: the one irreversible act deserves a package small enough to read whole, and its only broad dependency would be on preparation. The second is defensible, since `m7q03v` already lists the cleaned copy under capture, but capture is already the largest package in the tier (map 372: about 26K old lines for the two halves).

### 2.2 `slice/case-document` (new, pure)
- **Offers.** Types of the case document; `writeCaseDocument(facts)`, `readCaseDocument(text)`, `checkCaseDocument(document)` answering codes; the case file's manifest, its paths and part digests; `completeEdition(facts)`; `checkAccount(sentences, evidence)`; the published version of the format and of the checks (`zsn27p`, `pmnrez`).
- **Only one format version.** Bob, 8 October 2026: "there are no published cases as yet" (K2309). The new repository has none either. The old grammar carries eight document formats, four case-file formats and goldens for each; write version 1 with a version field and carry none of the old. This removes a large share of the 210 exports (inference: a third or more).
- **Words.** A signed document is text, and stays in the language it was signed in (`g368nz`), but packages return codes and words are bound at the edge (`19f91f`). The document's own words are part of the signed format: if the word list changed, the same facts would hash differently. So the format's fixed words live here, versioned with the format, and are the stated exception (T3).
- **The grading method inside it.** `zsn27p` and `78563s` ("so a grade can be recomputed by hand") need the method's version and text: from the pure grading package (C2).
- **Old surface really used:** by-name block readers and line writers, one pair per block. Replace them with one typed document; narrowness comes from there.

### 2.3 `slice/publication`, the published record (`jc4gqp`, settled; map REBUILD, wave 6)
- **Tables** (published scope): `cases` (id, project), `case_editions`, `edition_findings` (role, version, frozen strengths and grounds), `finding_editions`, `published_edges`, `published_files` (digest, reference, path, kind, capture), `edition_files`, `docket_entries`, `edition_stamps`, `case_files` (manifest and build state). All append-only but `case_files`' build state. The store already makes this scope unreachable to expunging (`expunge`, `7jqj2r`), so **nothing private may ever be stored here**. In particular the old `published_held_references` (`publication/schema.mjs`) must not come: a reference to unpublished evidence "is never part of what is published" (`eehfxf`); signing holds it in the project's scope.
- **Commit functions** (not ops): `commitCaseEdition`, `commitFinding`, `appendDocketEntry`, `appendStamp`.
- **Reads:** `caseEdition`, `editionsOfFinding` (old `publishedEditionsOf`), `casesOfProject` and `hasPublished`, `targetOf` (is this id published, at which edition), `restingCaptures` (for monitoring), `fileByDigest`, `movesAfter(position, limit)`, `docketOf`, `stampsOf`.
- **Registers.** A row kind with `kernel/record` for a case edition, so a leg can cite it (`t5sg25`: a citation names an edition) and a cascade can start from it. A scheduler consumer, `case-files`, that builds or finishes a case file (§5). It therefore implements `5mwm51` and `d9hd76` (item 235).
- **Case ids** are drawn opaque: `dcw5xt` says an id carries no count. The old `CASE-2026-4783` counted.
- **Slots it fills:** `substrate/time`'s `registerTimelineSource` with the team's published editions (§3); the `published` flag of organisations' `ProjectConcernsReader`.

### 2.4 `slice/public-read` (`cjkatt`, settled; map RESHAPE, wave 6)
- **Offers**, all to the stranger's class, look only: a published case at an edition; the list; verify a digest; bytes of a carried file or a part of a case file; a case's docket and its feed; the checker program and the specification; the team's public page. The old op names: `publishedcase`, `publishedbytes`, `publishedmanifest`, `verify`, `docketpublic`, `docketfeed`, `casechecker`, `casefilespec`.
- **It also holds the team's public identity** (`nb52nx`, through `rzvbxt`): display name, web domain and its verdict, logo, what kind of team, owners' public keys. `kernel/instance` holds only the slug, the zone and the fiscal year. These are administrators' acts (`y830vm`), as dated append-only rows in the published scope. The owners' keys are held by `kernel/credentials` in the head, so they are copied to the published scope when a key's standing changes (T6). The domain check is a scheduler consumer (`j9bded`), so public-read also implements `5mwm51` and `d9hd76`; the canon does not yet link them.
- **Not here:** building the case file (cut A); an unsigned document or a review copy (`b3sx20`), which are project-scope reads served by `case-drafts`.
- **Court orders:** one pure function decides what stamps withhold (old `courtorders.mjs`, 79 lines). Apply it once, in the only function that returns published bytes or text; the old code applied it in several places.
- **Size.** 4,220 old lines fall to about 2,000 once the worker, the container and case-file building leave and one format remains (inference).

### 2.5 `slice/case-drafts` (new; map DEFER, wave C)
- **Tables** (project scope): drafts, grants, comments, acknowledgments, account drafts, what-changed drafts.
- **Ops.** Members: write a draft, comment, acknowledge the statement (reasoned), take up a proposal, record what waits in the inbox (`tdqc2j`), export the copy (`5fbtte`). Owners alone: issue and revoke a grant, with no administrator in their place (`w2wh7f`). Assistant, propose only: a draft of the account, flags on its sentences, a draft of what changed (`581nzs`, `pkszen`). Stranger, look only: read a copy by a grant's secret, presented as an argument, as item 229 decided for the join link; and send a comment to the inbox.
- **`kernel/work`:** it asks for account drafts, sentence flags and what-changed drafts, and receives them in its own ops (item 231).
- **Dropped.** The group's approval rule before signing (`approval_rules`, `case_approvals`; old ratification R49-R50, review; D60, 9-10 October 2026): spec 13 withdrew rule 55 by recency, on Design Requirement 12's wording approved 17 December 2026 (item 36). "No approval of a member's work by named members". Carry none of it. The standard details beside a case (`case-inputs` R20-R28) rest on `e21jw9`, open: T10.

### 2.6 `slice/case-preparation` (new; map REBUILD and RESHAPE, wave 6; `case-check` wave C)
- **Ops.** An owner: prepare a case; run the pre-flight, a dry run that writes nothing (`k69p2v`); check and hold (`v3y5jf`). A contributing member: choose an attribution level for their own observation or attested capture, with a reason (`g7jv8z`; `tbxv97`: no screen is recorded). No op admits the assistant's class except look.
- **Reads:** `preparedCase`, `heldCheck(case)` with its state computed at the read and never expiring (`m6s7s4`, `4v8k5m`), `heldFindings(finding)` for action's determinations (`pqeqn9`), `recheck`.
- **Checks, as one table.** The old checks are spread over `case-disclosures` `case-authoring`, `ratification` and `case-catalogue`. Make each a row: name, what it reads, refusal code, and the versions it relied on. The pre-flight lists every failing row; preparation answers the first; signing re-runs them all; the held state compares `relied`. That one table replaces the old "lapsed since" machinery (`case-carriage` R19-R21), which had to reconstruct what changed.

| Check | Canon | Reads |
|---|---|---|
| caller is an owner; a person's session; not a counsel matter | `ben2x2`, `9exrp4`, `k8qf1p` | authority; inquiry or projects |
| at least one relied-on finding; each meets the bar; unset axis in words | `jy8w2s`, `k1dpv8`, `a9zqec` | inquiry |
| no uncleared hunch the case leans on; the refusal lists every leg | `h3n85m` (item 141) | inquiry, understanding |
| unresolved record contradiction disclosed; never blocks once disclosed | `1a89rd`, `dj60qc` | understanding |
| material presentable and whole; photos and members' documents as copies | `mcngya`, `rjqgja`, `k8jkfx` | capture, acquisition, published-copies |
| route and authority stated for every capture; undetermined author stated | `r6x1v0`, `8v01kw`, `b89akp` | provenance (its gate check exists) |
| file-safety verdict clear | `81qzj2` | capture |
| a source's consent; no withdrawal waiting in the inbox | `877fx6`, `jp8djv`, `yt47r5` | capture |
| anonymous testimony or evidence beside an independent leg | `dd0nv6`, `2s39kf` | inquiry's grading, attribution |
| every person named has a recorded basis, everywhere a case names one; the missing one is named to the publisher only | `277yj4`, `0pq0q9`, `t404bk`, `da63c0` | organisations |
| relied-on calculation current and bound, or disclosed | `s6dgdk` | analysis |
| each signer's attestation of no undeclared tie | `ebenw9` | organisations |
| statement of what was left out, fresh; what changed, after the first edition; acknowledgment of the lens, fresh | `23zjx3`, `kjhgd2`, `1m777p`, `r61a2m` | drafts, publication |
| every sentence of the account and of the case's statements about itself | `x4f8n3`, `pemzc2`, `cfrjxc` | case-document's pure check |
| accepted work still in force | `tzstsc` | inquiry's slot |

- **The unsigned document** as a record bundle or a row: T4.

### 2.7 `slice/case-signing` (new; map REBUILD, wave 6)
- **Ops**, all attested, interface class only: sign the case document; sign a finding and its evidence. Each states what becomes permanent. Order: `zy2tx8`, `g3tgmx`.
- **The commit crosses scopes, so it is ordered, not atomic** (`SPLIT-DESIGN` §7.4: "I believe publication does not need it"; item 211). (1) Recheck in the project and team-wide scopes, recording `relied`. (2) One transaction in the published scope: the act. (3) Consequences, each idempotent and retried by a consumer: bind the named draft (`cs1yvh`), link held references whose target is now published, open thinking if chosen, close the held check. The published row is the marker; if step 3 is interrupted, the next run finds an edition without its consequences (`5mwm51`).
- **A retry** with the same signature answers the same edition; a different one is refused (old ratification R3).
- **Hidden thinking.** `hcfewr` and `98qhc1`: see §4 and T5.
- **Signer and deliverer** are two recorded facts (`2dg6xp`). A key's standing is asked of `keyStanding` at the act; `0m1gtg`: the capability governs the surface, the key the authority.
- **Deferred:** publish at a set time (item 82). Keep `recheck(prepared, at)` taking an instant, so it can be added without a new contract.

### 2.8 `slice/docket` (new; map DEFER, wave C)
- **Two halves, two scopes.** What members file to the team's record, their reasons, marks of pressure and declined entries are team-wide and never public ("In our record only", `cn9keg`). What an owner places in public is a signed row in the published scope, through publication. The split enforces the third shelf by construction.
- **Ops.** Any member: file (`x05w58`), mark pressure. An owner, attested: place in public, take back, grant and withdraw standing (`ta9082`), withdraw an edition (`4b2epr`), record a court order. Stranger: submit, to the inbox only (`9e8382`).
- **Feed items:** the required core as an owner's tasks (`8p0q9n`).
- **Revision flags** (a pinned finding was revised since an edition) come from `case-tensions` R2-R3: derived from publication's reads and the record's change feed.
- **Before import is complete:** a withdrawal is what import's re-evaluation rests on (map 730).

### 2.9 A project's stage: not in this group
`tg3dnr`: the stage is "always computed from the questions the project holds and what it has published". It reads inquiry and publication and is read by operations' link sweep and by network's notices. `FOLLOW-UPS` and the handoff already speak of a `slice/projects`, which the canon does not list; if the coordinator creates it, stage, readiness (`dcwvjr`, which will read "not yet evaluated" for the two middle rungs), and the closing act belong there. Otherwise put it in inquiry, with publication imported. Recommend `slice/projects`.

### 2.10 `slice/export` (new; map RESHAPE, wave 6)
- **Op:** a full export, operator's class only (`cvdzrd`: root of trust, not administrator status). Reads: a page by table and index; the log, to administrators (`pg8wrt`). The rebuild of the published record needs no op: it is public-read's files (`rpzs7r`).
- **Behaviour to keep** (old `tables.mjs`, 160 lines, clean): the table list read fresh at each export; a never-exported table named without rows; a derivable table as its rule; pages of at most 1,000 rows or 256 KB, each fingerprinted over table, owner, index and rows; tombstones in place of removed rows. Notices bounded to the newest 200 (`ztvy8h`).
- **Needs the store** (§3 C1). It replaces "reads 11 foreign tables through a generic pager" (map 724) by one kernel read, so no table is exposed for export.
- **The open-standard rendering** (`wj58gn`; old `render.mjs`, 409 lines) reads events, people and money through the substrate's typed reads. It adds three substrate dependencies to an otherwise kernel-only package: build it second, as a separate file set, or leave it to a later level.
- **Scopes:** each scope exports its part (`4e3p4d`). One caller, five reads.

### 2.11 `tool/case-checker` (`pwyvbf`, settled; map RESHAPE, wave 6)
- **Offers** `checkCaseFile({ parts, documents, keys, lens })`, pure, answering per finding `recreated`, `recreated_in_part` with what is missing, or `did_not_recreate` with what differs (`q6r1jt`); `reweigh` under another lens (`w6wxhr`, `9bwc6m`); and the standalone program, one file run offline.
- **Order of checks** (`k90vzg`): fingerprints and signatures; each passage found where it is said to be; each grade recomputed by the stated method; the bar; the same publication checks.
- **It opens no table.** The map's "unmeasured" note (map 737) is settled: `case-checker/*.mjs` holds no SQL; the 6.7 MB `program.mjs` is the generated program embedded as a string. Do not commit the generated program: build it in CI and serve it as a published file by digest. The old embedding also cost idle memory (K4616: the plane's idle fell from 86 to 50 MB when bundles were made pure ASCII).
- **Why it was 6.7 MB** (inference from `build-program.mjs`' header: the program carried the whole word table). In the new design it needs only the format's words.
- **Tier.** The canon files it under slices. It needs `kernel/grammar`, so it cannot be a foundation. It may import only pure packages: a test should refuse any other import, since a stranger's program must not carry the store.

### 2.12 `slice/import` (`vesff0`, settled; map RESHAPE, wave I)
- **Scope.** Spec 13:482 says imported documents and findings are "team-scoped records naming the read-only project created on import as their focus". So: meaning scope, with the project as a focus, and the bytes in the captured store by digest. The old code held it all in 21 tables of its own.
- **Ops** (members, reasoned where they decide): import a case file; complete a missing document; accept findings or the whole case with one reason, never one that did not recreate (`hb48e3`); withdraw an acceptance; flag and clear an issue; watch and stop watching. `y1wem8` and `p8cfbw`: the importer's own lens on each finding.
- **Fills** inquiry's accepted-work slot; offers `movesAfter` to understanding; registers a consumer that reads watched dockets (`pvj60k`). The old code had `monitoring` read them (K1339, approved by Bob in K1366 "as drafted"). That placement was a build detail of the old modules; the new consumer can live in import and fetch through capture's governor, which avoids operations importing import. What Bob approved in substance stands: only a verified new edition or withdrawal raises re-evaluation; any other entry reaches only the member who set the watch (`pvj60k`).
- **`72gswq`:** a docket that cannot be read says so.
- **Defer within the package:** rerun (`qgyxh3`; old R29-R30, about 230 lines), described "only in prose" (`zp4ajy`).
- **Split?** No: 2,701 old lines, one scope, one subject. `accepted-work` (263) disappears into the slot.

### 2.13 `slice/network`: the weekly seal only (`q92c9v`; map DEFER but its R14 in wave C, item 82)
- **What must be right on day one,** because "a week left unsealed can never be sealed later": what counts as work, the leaf, the padding, the salt and the week.
- **Kept from the old construction** (`seals.mjs:1-24`): a leaf per member act of `{bundle, digest, operation, at, salt}`, never its author; random slots among a fixed number, padded with dummies, so the root says neither what nor how many; one root per week over every project's seal; one timestamp for the instance. `t3ek38`: "The seal reveals nothing until opened."
- **Reads** `changesForProjection` on each project's hold; the `Change` row carries actor, class, instant and version, so members' acts are told from the assistant's (`mdtadz`). Acts made in team-wide scopes while working in a project carry no project: they are not counted (T8).
- **Tables:** project scope cannot hold a root over all projects; use the head scope for the week's root and token, and the project scope for leaves and salts. One package has one scope, so: head for all, with leaves held as private rows (T8).
- **Tables hold salts:** a leaked salt opens a seal. Export class: never.
- **No instance signing key is needed** for the seal; it is for the monthly attestation, after the beta. No kernel contract offers one today.
- **Two consumers** in the old code; the beta needs one, `working-on-seal`.

## 3. Slots to fill, and changes needed below

**Slots from FOLLOW-UPS' table that this group fills.**

| Slot | Filler | Note |
|---|---|---|
| `registerTimelineSource` (time), "the team's own acts" | `slice/publication`: `publishedLane(publication)` | must be `TimelineSource`; published editions only, dated by publication |
| organisations' `registerProjectConcerns`, its `published` | composition root over `publication.hasPublished` | entities and money facts come from inquiry or projects |
| obligations' `registerTriggerSource` | none from this group | a subject's docket reply starts no obligation the canon names |

**Changes proposed.**

| # | Where | Change | Why | Who relies on it | Item |
|---|---|---|---|---|---|
| C1 | `kernel/store` | On a table's declaration: an export class (exported, administrators only, never) and, for a derivable table, what it is derived from. A read for one consumer the composition root names: every declared table of a scope with its class, and its rows in key order from a position; and tombstones by table. | `j69h1r`, `p3qz7g`, `pz0s2d`. No read of declared tables exists (`kernel/store/contract.ts`). FOLLOW-UPS item 8 called the class optional; with a separate exporter that imports no owner, it is not. `organisations`' `EXPORT_CLASSES` is keyed by kind of record, not by table, so it cannot drive a table export. | export | 264, FOLLOW-UPS 8 |
| C2 | a new pure package below inquiry | The grading method: strength's arithmetic, its versions and its text, and `recomputePair` (old `strength/method.mjs` 434, `arithmetic.mjs` 212). Inquiry uses it over the record; case-document and the checker over a file. | `k08bds`, `zsn27p`, `k90vzg`. A package's only export is its contract, so importing inquiry's would put its store and ops in a stranger's program. | case-document, checker, import, inquiry | 270's pattern |
| C3 | `found/passages` (or a pure file of C2's kind) | The content address: `contentAddress(document digest, extent)`. | The checker recomputes it (old `check.mjs:27`, `contentIdFor`). Item 271 left it with `slice/content`, which registers with the kernel, so a pure program cannot import it. | checker, content | 271 |
| C4 | one port, in `kernel/store` or given by the composition root | The published file store: put by digest, head, read a range. Same shape as capture's for captured bytes; the two stores never mixed, and never shared between instances (`ye16js`). | Only a probe and a `PartReader` exist (`provenance`). Spec 13:503 names the old gap: the published store was not separate per team. | publication, public-read, published-copies | new |
| C5 | `kernel/record`, the cascade | Causes `edition_superseded` and `edition_withdrawn`; or a ruling that `upstream_retraction` ("retraction or re-issue of something published upstream") covers both. I recommend the ruling: no contract change. | `39qx6c`, `evhzgm`, `4k6wt1` | publication, import, understanding | 282 |
| C6 | `intake/capture`'s contract (not yet written) | Kinds of waiting material registered by other packages; "is a withdrawal waiting that names any of these sources"; "what may be shown of this source to the public, at this instant"; attestations and co-attestations of a capture. | `jp8djv`, `f5684r`, `yt47r5`, `pzvs1j` | preparation, signing, drafts, docket | 69 |
| C7 | `slice/inquiry`'s contract (not yet written) | The accepted-work slot; a finding at a version with its legs, strengths and grounds; the bar and a declared counsel matter, if projects does not hold it. | `tzstsc`, `fzgj82`, `k8qf1p` | preparation, import | 270 |
| C8 | canon links | `public-read` implements `5mwm51`, `d9hd76` (domain check); import the same (docket watch); each new package of §2.1 gets its entry and links; bulk release and retirement stay with capture. | item 235 | — | 235 |

**Already offered; do not ask again.** Covering a photo, cleaning a document and stripping metadata: `found/images` (`coverAreas`, `cleanDocument`, `stripMetadata`), needing the PDF opener from `found/formats-pdf`. Signing statements and verification: `found/signatures` (`caseRatifyStatement`, `ratifyStatement`, `docketStatement`, `noticeStatement`, `verifySshsig`, `timestampRequest`). An imported edition as a route: `provenance`'s `ImportedEdition`. The check that a capture has its route and authority before publication: `provenance`, already registered. The one-signature order and session: `kernel/ops`' attested rung.

**Exposed tables.** None proposed. Public-read shares publication's scope, so an exposure would be allowed (`egtn5n`), and the old code gave one (publication R40). But each public read starts from one case, one finding or one digest, so typed reads serve it (`rr33zf`). Re-open only for the list of published cases if a measurement asks.

## 4. Protections

### 4.1 Who may do what

| Act or read | Admitted | Never |
|---|---|---|
| prepare, hold, sign, place on the docket, withdraw, choose what thinking opens | an owner of the project, in their own session | an administrator in the owner's place; the assistant; the operator's bearer token |
| write a draft, read a project's drafts | a member with the project's edit permission; joined participants read | an invited member (skeleton sight) |
| choose an attribution level; disclose a tie | that member alone | the publisher, an administrator |
| read an unsigned document or a review copy | standing in its project, or a live grant | everyone else, answered exactly as for a case that does not exist (`b3sx20`, `yw3b6b`) |
| read what is published | anyone | — |
| full export | the root of trust | an administrator (`cvdzrd`) |
| draft the account or what changed | assistant's class, as a proposal | any op here that accepts, signs or publishes (`kh3511`) |

### 4.2 What may never pass through a case, and where to stop it

The **last line** is publication's commit, which stores only what the signed document lists. It cannot tell a secret from a fact, so each of these must be stopped in **preparation**, tested there, and tested again end to end by searching every published byte and answer for a planted value.

1. **A hidden project's thinking.** Default closed. The document may hold the project's opaque id (`fzgj82` names the project; ids carry no count, `dcw5xt`) and never its title, its participants, its other questions or its drafts. Attribution at the level "the project" prints the same opaque reference. Refusals from publication reads must not say that a hidden project has a prepared case: "is this finding in a prepared case" is fenced; "in a published case" is public.
2. **What "searched" and "left out" reveal.** The case states what was searched (`fzgj82`). Rows of the observation log are fenced by project (item 62), and a member's leads are never counted (item 111). List only looks made in this project; state others as a sentence, not a number.
3. **A confidential source.** The identity is withheld as "Withheld" with a reason (`wf89sa`); a pseudonym is a detail too, so "an unnamed source" (`yt47r5`). Leaks to close: the capture's receipt and hops (`Received` by upload or doorbell; the capturing member); the attesting member at team or project level (`2s39kf`: "The answer never names the member"); an original file's metadata; the file name; the held reference; the capture's address; the text of a comment; the archive the document came in (old `case-carriage` R8 withholds the container of a cleaned document). A withheld source is not hidden if its document's digest is also listed under another case where it is named: check by digest across editions (inference).
4. **A withdrawn consent.** Read at preparation, at signing inside the check, and in any later scheduled run; a waiting withdrawal holds (`jp8djv`). What crossed stays (`f5684r`, `ngdkqw`).
5. **A member's declared tie.** Its sight is the member and administrators (items 198, 279); the publisher may be neither. So preparation cannot read a contributor's tie and must not refuse in a way that reveals one. The case prints (a) each signer's own ties, read in the signer's own call through `tiesConcerning`, at the level the signer chooses, and (b) ties contributors have already disclosed to the project (`disclosedTies`), at their level. A contributor with an undisclosed match is told by organisations' notice (`tieMatches`), never through the case. See T7. The attestation's time is recorded; its absence is named to that signer only.
6. **A confidential policy or any restricted bundle.** `readBundle` sight applies in preparation under the preparer's call. The document travels whole and the source is withheld (OPEN-QUESTIONS line 401). The handoff's stated limit, `readFile` answering a norm bundle's passage references to anyone who sees the bundle (item 298), must be closed before preparation reads norms' files.
7. **A counsel matter:** never published or used as evidence (`k8qf1p`). Refuse where the owning project, or a finding's project, is one; name the finding only to someone who may see it. Old: publication R78, before every other refusal.
8. **A private person:** `da63c0`, `10edsg`, `0pq0q9`. The check covers the docket too: a reply naming one is listed without its text (`ytjbfz`).
9. **Bias:** the printed lens cites only public material and "states how many citations are withheld, never which" (`6n229v`). That is the one count the canon allows here.
10. **Photos and members' documents:** never the original, and never by digest: the original's digest must not be served even as "known" (old public-read `#copiedOriginals`). A copy whose marks changed since preparation refuses the commit.
11. **Unpublished ids** (`eehfxf`): scan the outgoing document, edges, manifest and docket entry for any record id not published by this act.
12. **Withheld by a court order:** the stamp applies to bytes, to text inside the case page, to each part of the case file, and to verification by digest. The digest answers "withheld by order", not "unknown" (complied with "never silently", `0dzqr5`).

### 4.3 The published door
- Every public op is in the stranger's class, takes a selector only (`qsmmrd`), writes nothing, and reads the published scope only (`gpxv9c`, `3a0xv6`). A package test should run public-read with a store that has no other scope.
- A draft's secret is separate from the public door: stored as a hash, read-only, dead on revocation, and a dead secret is "indistinguishable from one that never existed" (`9p0qcr`), in time as well as text. It comes in the request's body, never its address (old case-inputs R5, public logs).
- A refusal by the system is never shown as a finding about the case (`9wmqq4`); "could not read" is its own answer.
- Submissions and comments from strangers: cap by the door's caller digest (`CallerSource`), under Bob's standing direction on protective limits (K1881), reported as done.
- Another team's case file is hostile input: bound part count, sizes, nesting and rows; parse through one reader; never render its text as markup; never follow an address in it without capture's governor. Its lens and bar never travel as this team's (`962bct`).

## 5. What the platform forces

- **Subrequests.** The old post-commit block and sweep were sized against the script's 10,000 subrequests: the heaviest tick, an edition of 1,000 findings and about 5,000 files, measured 7,205 (`build/plan/diagnosis-R6-g54-cause.md`). Two subrequests per file, so an edition over about 4,900 files must be built across several runs. Persist progress per file.
- **The case file cannot be built in the signing request.** Two live editions were left complete with no case file because the block after the commit failed silently (same diagnosis, probable cause an ended invocation or a store error, "PROBABLE, not proven"; three injected faults reproduced the state). Design it as a consumer from the start: the edition is committed; "being prepared" is a public state; every attempt records its outcome; a material the store has confirmed lost stops it.
- **Parts of at most 64 MiB,** one manifest in each, and a file over the bound alone in its part (old public-read R5; `m6fqwb`: split, never trimmed). Import holds the same bound per part. In a 128 MB isolate a 64 MiB part must be streamed or read in pieces, not held twice.
- **Bound values:** 2,098,176 bytes (item 264). The old document was capped at 1.5 MiB. `kernel/record`'s inline limit is 1 MiB (`INLINE_MAX`), so a document held as a bundle goes over it on a large case and must use `LargeFile`; its text then needs an extra read at every check (T4).
- **Cleaning and covering** decode whole images or PDFs: in the background, a few at a time, with the largest inline case 2 MiB (old `COPY_NOW_MAX_BYTES`). `found/runtime-limits` should hold the figure.
- **Export:** nothing in memory but the page being built; each page fetched alone and resumed.
- **At level 2** the ceremony touches published, project, corpus and meaning objects. Hence no cross-scope transaction, and `relied` versions rather than locks. Between recheck and commit a change can land; the edition pins what it rests on by digest, so the case stays true to itself, and the change raises re-evaluation as any later change does. Consent is the exception: re-read it last, and make the window's length a stated limit (inference).

## 6. Mode and tests

| Old module | Map | Proposed | Reason; what to carry |
|---|---|---|---|
| `case-grammar`, `case-catalogue` | RESHAPE | REDESIGN | one format, one typed document. Carry the hard cases, not the goldens: quoting, exact numbers, tensions, lens, materials with two captures of one source (`g47-attest`), a reference on several rows (`g50-path`) |
| `publication` | REBUILD | REBUILD | carry `invariants`, `published`, `services`, `g54-casefile`, `g47t-registry` (which capture a token stamps) |
| `case-carriage` | RESHAPE | RESHAPE, split in three | carry `hold`, `archive`, `marks`, `documents`, `withdraw`; drop `since` for `relied` |
| `case-tensions` | RESHAPE | RESHAPE, split in two | `attribution`, `relation` |
| `case-authoring` | REBUILD | REBUILD | `preflight`, `fences`, `counsel`, `identity`, `statement`; about 8,000 test lines, many of the old document's exact text: rewrite those |
| `case-disclosures` | RESHAPE | REBUILD | 28 imports: the check table replaces the shape. Carry the cases of `captures`, `photos`, `people`, `tensions`, `hunch`, `seam` |
| `case-inputs` | RESHAPE | RESHAPE | the acknowledgment rules are subtle: carry `statement` whole. Outcomes and open requests wait for action |
| `case-account` | DEFER, C | RESHAPE | `judgment`, `drafts` |
| `case-check` | DEFER, C | REBUILD, small | `state`, `hold` |
| `ratification` | REBUILD | REBUILD | carry `case-commit`, `finding-commit`, `preflight`, `r8-chain`, `r10-chain`, `provenance-gate`; `release` and `retire` go with capture; drop `approvals` |
| `publish-schedule` | DEFER, later | DEFER | item 82 |
| `review` | DEFER, C | RESHAPE | `doors`, `copy`, `until`; drop `approvals` |
| `docket` | DEFER, C | RESHAPE, split by scope | `place`, `court`, `file`, `reads` |
| `project-stage` | RESHAPE | RESHAPE, in `slice/projects` | `stage` |
| `public-read` | RESHAPE | RESHAPE | `convert-fence`, `court-orders`, `obscured`, `archives`; case-file building to publication |
| `corpus-export` | RESHAPE | LIFT for the pager and verifier, over C1 | `tables`, `verify`, `whole-rows`, `invariants` |
| `case-checker` | RESHAPE | RESHAPE | `check`, `lens`, `trace-register`; the battery of tampered files is the most valuable test in the group |
| `case-import`, `accepted-work` | RESHAPE | RESHAPE; `accepted-work` ends as a slot | `import`, `accept`, `watch`, `calculations`, `real` |
| `network-notices` | DEFER but R14 | LIFT `seals.mjs`; the rest DEFER | `seals`: with fixed vectors, so a seal made in the beta opens later |

Add one end-to-end test the old tree has only in pieces: publish from one instance, check with the standalone program, import into a second instance, accept, withdraw at the source, and see the re-evaluation.

## 7. Questions

**None for Bob.** Each apparent one is answered in the record; what I checked is given.

**Technical, for the coordinator.**

- **T1. Split `slice/publication` into the packages of §2.1?** Checked: `x5344y` (21 December 2026) allows one scope per package; map 725 ("fold into publication") and `jc4gqp` (one entry) are earlier and speak of modules, not scopes. *Recommend:* yes, eight; signing separate. The cost is seven new contracts, against one contract no one could hold in view.
- **T2. Where does the pure grading method live?** `6dcx6m` calls foundations pure with no words; the method also has a published text. *Recommend:* a pure package at the slices' tier, below inquiry, holding codes, arithmetic and versions; its text goes with the case document's words. Ask the surveyor of inquiry for one joint answer.
- **T3. The case document's words in a package below the edge?** `19f91f` against `g368nz`, `pmnrez`. *Recommend:* yes, as part of the versioned format, with an entry folded as the one exception. The page around a case still takes its words at the edge.
- **T4. Is the unsigned case a record bundle or a row?** Spec 13:490 has the checks "register with the check gate", which judges bundles; the old code kept rows. *Recommend:* a bundle of type `case` in the project's scope: history, audit, feed and `judge` come free, and preparation's checks register once. Over 1 MiB use `LargeFile`. The signed text is copied to the published scope.
- **T5. What does "open the rest of the project's thinking" open, and until when?** Entries: `hcfewr`, `98qhc1`, `50fjkk` (provisional), item 66, item 57. They speak of an act at publishing, with the choice the publisher's; none says it covers what is thought later. *Recommend:* what the project holds **at the signing** (lines ruled out, hunches cleared, notes), composed once, source details withheld as in the case, and written either to the team-wide record or into the signed edition. One composer serves both choices. No change to `kernel/authority`'s sight, and later work in a hidden project stays hidden. The alternative, making the project readable to the team from then on, would also open what is written afterwards and needs a new kind of sight. A line to Bob when it is decided is enough.
- **T6. The team's public identity: head or published scope?** Spec 13:483 left it open as design. *Recommend:* published, owned by public-read, so the door reads one scope. Owners' keys are copied on change by a consumer. A copy that lags would show a revoked key as good, so the page states when it was read.
- **T7. Whose ties does a case disclose?** `1ttscf` says a case concerning the entity discloses "the tie"; `ebenw9` binds "each publishing member"; items 198 and 279 keep a tie from the publisher. *Recommend:* §4.2 (5): signers' own, plus what contributors disclosed. The contributor is warned by organisations' notice, privately.
- **T8. What counts as a week's work, and where are seals held?** `mdtadz`: "real work by members on the project". *Recommend:* changes by the interface class in the project's own scope, plus publication's acts for it; head scope; leaves never exported. State that work in team-wide records does not count, so the level understates and never overstates.
- **T9. How is a confidential source's published grade lowered?** `qbvmsv` is open; `0ntazy`, `nwmb6j`; Bob's words fix only that it never equals a named source's (item 32). It belongs to inquiry and the grading method. *Recommend:* one letter below what the same facts earn from a named source, computed by the method from a recorded fact ("source withheld") so the checker recomputes it; at D there is no lower letter, and the leg counts only beside an independent one, which `dd0nv6` already requires of a relied-on finding.
- **T10. How does the standard metadata map onto the case document?** `e21jw9`, open; item 174 removed the classification. *Recommend:* point of contact is the team's public page, never a member; status and links to challenges are the docket. No new field, so the old "case details" are not carried.
- **T11. Re-fetch reused page parts when signing?** No canon entry found by search; the old code did it without gating on the result. *Recommend:* drop from signing; if wanted, a capture consumer records it.
- **T12. A finding signed before its evidence** (`zmshqf`, open). With held references (`eehfxf`) and publication's append of a later edge, the link appears when the evidence is published. *Recommend:* settle it so; it follows from `eehfxf`, and old ratification R16 did it.
- **T13. Whose act is "their own act"** (`wa5cnn`, open)? The docket rules answer it: "Only the submitter redacts its own material" (`yq4kcs`) and the team trims nothing (`ytjbfz`). *Recommend:* the third party's.
- **T14. Does the published skill file still have a role** (`xp0ddz`, open)? Not needed for any contract here. *Recommend:* leave open; the checker's and the checks' versions are what a case states.
- **T15. A grant's link at level 2.** A stranger presents a secret and no project; the project's scope must be found. *Recommend:* the link carries the grant's opaque id and the project's opaque id with the secret; the recipient is entitled to both.
- **T16. Is a source's own history exported** (`m99y27`, open: "A reading named to Bob, not his ruling")? *Recommend:* build it as never exported, the safer default, and leave the entry open; loosening later breaks nothing.

## 8. Build risks

1. **Preparation is the largest unit in the tier** (about 6,800 old lines, reads from some fifteen packages). Its contract cannot be finished until inquiry, bias, understanding and capture's source reads are. Write the check table first and give each check a fake reader.
2. **The sequence after the commit.** Every defect in the old live test came from there. Treat each consequence as a consumer with a durable state.
3. **Checker drift.** If the publication checks and the checker's are two implementations, imports will fail on true cases. One function, in case-document, called by both (`k08bds`).
4. **Presentability is a chain, not a flag:** bytes, whole extracted text, its fingerprint, timestamp tokens tied to the right capture (K4677), and the archive a member document came from.
5. **Sight in refusals.** Each check that names a finding, a contradiction's other side, a person, a tie or a source has its own rule on who may be told. Put "who is told" in the check table, and have the blind verifier probe it.
6. **The seal is urgent and easy to defer.** Each week before it runs is lost for good. It needs only the kernel, a timestamp fetch and the head: build it early.
7. **Import before the docket** leaves accepted findings that cannot be re-evaluated. Keep the map's order: docket, then import.
8. **The new repository has no published-file store yet.** C4 blocks publication, public-read and copies; decide it with capture's survey.
9. **Volume of old tests:** many assert the old document's exact bytes. Budget rewriting, not porting.

## 9. What was not read

The old modules' code was read in part: headers, schemas, method lists, and whole for `courtorders`, `seals` (first part), `corpus-export/tables`, `reference`, `build-program`; the rest from requirements, some only to their first part (`publication`, `ratification`, `case-authoring`, `public-read`, `review`, `case-import`). Tests were listed by name, not read. Line shares marked "about" are estimates from method positions. The contracts of `intake/*`, `slice/inquiry`, `bias`, `understanding`, `content` and `find` do not exist yet; what this report asks of them is inference from the canon and the old code. The outside platforms and the stewards (spec 13 rules 157 on) were left to distribution.
