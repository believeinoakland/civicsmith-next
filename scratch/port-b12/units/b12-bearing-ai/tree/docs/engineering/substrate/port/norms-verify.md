# `substrate/norms`: blind verification

Verified blind against the canon (xcrk91 and the keys it implements, every key cited in `contract.ts`, `src/` and `test/`), the contracts of its dependencies, and the standards groups 8d8r8x, t0er24, sb2bzx and emxdxn. The code was judged only against those sources.

## Checks

- `pnpm turbo run typecheck test --filter=...@civicsmith/substrate-norms`: 36 tasks pass. The norms suite also passes when run uncached: 92 cases in workerd.
- `pnpm exec biome check packages/substrate/norms`: clean (32 files).
- The titles of all 112 citations match the canon.
- No TODOs, old ids, old comments or foreign SQL. Nothing reads `Date.now` or `Math.random`, and no promise is left unawaited.

The probes are in `/tmp/claude-0/s/637556212764/scratchpad/norms/probe/workers/probe.cases.ts` and `probe2.cases.ts`. They run with `node --test probe.test.ts` (or `probe2.test.ts`) from that folder, against this worktree's contract and its test support. The lines quoted under "Probe" are the outputs they printed.

## Findings

Severity: **defect** means the code breaks a canon entry or a contract promise. **gap** means something is missing or weak. **standard** means a departure from the standards.

### V1: defect: a version resting on two captures is never in force
`src/inforce.ts:169-174`. The start bound is checked before the captures. A version whose basis is two captures has no enactment date, so its start is unstated (e1j1fb: it never takes an enactment date it does not have). Because of the order, line 169 always answers undetermined `boundNotStated: "start"`, even on or after the later capture's retrieval day, where the captures settle the start.
Probe P1: two captures retrieved 2025-01-10 and 2025-03-10, start unstated, end stated 2030-12-31. The answer for 2025-06-01 is `{"answer":"undetermined","reason":{"boundNotStated":"start"}}`.
Breaks: e1j1fb, z17m3g, 2mgj7s (undetermined is answered only when a needed bound is missing, and here none is). The case at `test/workers/inforce.cases.ts:359` checks only dates up to the later capture.

### V2: defect: an amendment effective at an imprecise event ends the version at the band's first day
`src/inforce.ts:75-78`. A temporal relation whose effective event is dated as a band takes `addDays(days.earliest, -1)` as the version's last day. Every date inside the band then answers `not_in_force`, though the relation may take effect on any day of the band.
Probe P4: an amendment effective at an event dated EDTF `2026-03`. On 2026-03-15 the version answers `{"answer":"not_in_force","reason":{"excludedBy":"end","boundBy":"NRF-…"}}`. The answer should be undetermined.
Breaks: 84kats (an imprecise date is held as a band and never guessed), zdjt3n (not in force only where a stated bound excludes the date), 2mgj7s. For comparison, the period's own end bound handles a band correctly through `first`/`last` (lines 154-188). The relation ends should feed `first` from the band's earliest day and `last` from its latest.

### V3: defect: an undated end event is ignored once a dated temporal relation also ends the version
`src/inforce.ts:178`. The check is `"undated" in end && first === null`. When a dated amendment sets `first`, an end bound resting on an event with no date stops counting, and the version answers in force up to the amendment.
Probe P3: start 2020-01-01, end = an event with no date, and an amendment effective 2030-01-01. The answer for 2025-06-01 is `in_force`, `covered`. The same version without the amendment answers `undetermined`, `eventUndated`.
Breaks: 2mgj7s ("when a bounding event has no date"), wa4gnv.

### V4: defect (sight): passages in documents the viewer may not see are answered on a norm
`src/norms.ts:27-46` and `95-97`. `heldSeen` filters text passages, places searched and a search's answer. It answers a cited entry's `citedBy` unchanged, though, and `normFrom` answers `copy.saysOfItself`, `copy.currentThrough.cites`, the period bounds' `cites` and the basis (enactment passage, captures) as held, whatever the call's sight. `declareNorm` also refuses a restriction only for a restrictable kind, so a team-wide norm can be declared citing a hidden project's document.
Probe P5: Ann enters an ordinance cited from a document restricted to PROJECT_A, its copy and start citing pages of that document. Bo's `readNorm` answers `citedBy`, `saysOfItself[0]` and `period.start.cites`, each naming `DOC-2026-0002` with its extent.
Breaks: p80hn5 (a fact from a document follows that document's visibility). It also breaks the contract's own module promise in `src/norms.ts:2` ("a text passage in a document it may not see is left out") and the `NormUnknown` promise that a hidden document is absent everywhere.

### V5: defect (sight): a restricted successor changes answers and acts for a viewer who may not see it
`src/inforce.ts:248-252` (`supersededEntry`) and `src/declare-norm.ts:382`, also `482-484`. Both count a successor by `SELECT … WHERE supersedes = ?` with no sight check.
Probe P6: a cited policy entry is superseded by a policy restricted to PROJECT_A. Bo's in-force answer changes from `{"textNotHeld":"cited"}` to `{"noVersionDecides":[]}`. When Bo declares his own successor, he is refused `supersession_refused`. His `readNorm` shows `supersededBy: null`, so the two reads contradict each other and reveal the hidden norm.
Breaks: the contract's `NormUnknown` doc (`contract.ts:392`): a supersession link to a restricted norm "is neither answered, applied nor counted by any read or act here, each answer computed as if it were not held". Also jppjc8 ("counted nowhere"). The act side conflicts with w039b7 (superseded at most once). If that cannot be met as written, the contract must say how the act answers; this needs a decision, not only a fix.

### V6: defect (sight): the neighbours read's hub size counts relations the caller may not see
`src/relations.ts:524-525`. `held.length > info.hubBound` and `setSize: held.length` count every standing relation of the kind at the node, before `relationSeen` filters. The same happens for a node that is itself a restricted norm.
Probe P7: an agency decision with three `court_interprets` relations to policies restricted to PROJECT_A (hub bound 2). Bo's `neighbours` answers `{"items":[],"next":null,"hub":{"setSize":3}}`.
Breaks: x1q2wf ("Otherwise it is neither answered nor counted"), jppjc8.

### V7: defect (sight): events named by facts are not part of a fact's sight
`src/facts.ts:587-610` (`namedBy` feeding `factSeen`, the row resolver registered with `kernel/record`), `src/relations.ts:201-207` (`relationSeen`), `src/binding.ts:33-51`, `src/inforce.ts:36-41`, `src/proposals.ts:193-206`. The following are answered without the event's sight being checked:
- an adoption's start event, and its act event in `factSeen`;
- a relation's effective event;
- an override's `until` event;
- a period bound's event. To a caller who may not see it, the event reads as "undated" and its id is named in the reason (`eventUndated`).

`adoptionSeen` checks only the act event. `factSeen` checks none of these, so `heldAndVisible` answers such a fact held and `withdrawFact` accepts it.
Evidence: static reading. Time's `eventOf` refuses an event whose attestations the call may not see (`substrate/time/src/events.ts:56`).
Breaks: p80hn5, and the task's requirement that a `FACT_ID` answer held only when the call may see what the fact rests on.

### V8: defect: proposing again under a request takes over another caller's proposal
`src/proposals.ts:252-259`. When the request already holds an open proposal, it is updated in place, with no check of who proposed it or of the caller's sight of its project. The update replaces the proposal, its project, its proposer and its machine flag, and the existing proposal's id is answered to the new caller.
Probe P10: Ann proposes a norm for PROJECT_A under request 1, and Bo may not read it. Bo proposes under request 1 with project `null`. He is answered `STDP-2026-0001`, and the proposal now reads `by: "bo"`, `project: null`, readable by Bo.
Breaks: s291f9 (the project "is kept unchanged with the proposal"; a proposal is listed only to a viewer who may fully see its project) and 8qs4rb (labeled with its proposer).

### V9: gap (sight): a reading-room text's portions and forces are answered to callers who are not members
`src/reads.ts:195-200` and `217-220`. `readNorm` empties `held.text` and `passages` for a caller who is not a member, but `portions` (passages and quoted requirements) and `forces[].cites` are filtered only by document sight. `portionOf` (`reads.ts:230-244`) answers the same way.
Probe P8: the assistant's `readNorm` of a reading-room standard answers `held.text: []`, yet its portion's passage and the force's `cites` name the document's whole extent.
Also, `textReadable` (`src/norms.ts:20`) treats any `interface` caller as a member, while `isMember` (`src/state.ts`) requires a session. A session-less interface caller reads the text.
Breaks: 5cajqx (the text is answered to no caller that is not a member), and the `readNorm` contract doc.

### V10: defect: a force's citation is not held to the provision's own words
`src/facts.ts:208`. `within(cites, held)` checks the citation against the whole held text, not against the portion's passage at `path`. A force on provision 1 citing provision 2's words is accepted.
Breaks: rv52ck (a provision's force is taken from its own words and cited), and the `recordForce` contract ("the passage of the provision's own words it rests on"). The same looseness applies to an imposition's `by.path` (`facts.ts:431-435`).

### V11: gap (sight): a portion's existence is answered where `portionOf` refuses it
`src/reads.ts:335` (`normsIn` path filter) and `src/inforce.ts:255-256`, `271` and `276` (`holdsPortion`). These test a path with no sight of the portion's passages, so a viewer who gets `portion_unknown` from `portionOf` still gets an in-force answer, and a `normsIn` match, at that path.
Breaks: consistency with `portionOf` (contract: "answers the portion held at it"), and p80hn5.

### V12: gap: a proposal is not taken up "at most once" atomically
`src/proposals.ts:288-381`. The `adopted_as` check, the act (its own transaction) and the marking of the proposal (a second transaction) are three steps. If the marking fails, or the object is evicted between the two transactions, the norm or fact is made while the proposal stays open, and it can be taken up again.
Breaks: dt3xpm ("at most once"), and kr2j97 (each act as one transaction). The act and the uptake should commit together.

### V13: gap: the contract promises restriction detail it never carries
`contract.ts:593`. `RestrictionRefused`'s doc says "the detail carries the record's code when it refused". `declareNorm` is an op, and `src/declare-norm.ts:519` refuses `restriction_refused` with no detail. `DetailRefused`'s doc already notes that an op's refusal carries none.
Breaks: xh1y8s (the doc comment states the item's promise). Either the promise or the code has to change.

### V14: gap: an imposition's citation outside the law's text is refused with the wrong code
`src/facts.ts:435`. A citation outside the imposing law's held text is refused `passage_unknown`, whose contract meaning is "lies in no document the call's sight may see". No code in `recordImposition`'s list means "not part of the law's text".
Breaks: xh1y8s and 19f91f (a code's meaning is its declaration's).

### V15: gap (tests): items and codes untested or tested weakly
- `projects_unreadable` (`releaseNorm`) and `own_words_required` (`acceptNormsProposal`) are never asserted.
- Many codes are asserted once only. These include `held_malformed`, `period_inverted`, `portion_held`, `force_unknown`, `effective_missing`, `release_not_owner`, `through_past_retrieval`, `proposal_adopted`, `text_unnamed` and `registration_malformed`.
- No case covers:
  - an in-force answer on or after a later capture (V1);
  - an imprecise effective event (V2);
  - an undated end with a relation end (V3);
  - the sight of `citedBy`, copy, period or basis passages (V4);
  - in-force or supersession against a restricted successor (V5);
  - the hub size under sight (V6);
  - an unseen event on a fact (V7);
  - re-proposal by another caller (V8);
  - portions and forces of a reading-room text (V9);
  - a force citing outside its provision (V10).
- Registration closing is tested only after `openNorms`. Nothing tests that a layer's `KindRegistration` objects, held by reference, cannot change the core after opening, or a registration naming one kind or role twice (accepted silently, `src/relations.ts:91-109`).

Breaks: sb2bzx 2nzkzj (each promise proved by a test), and the task's rule that every contract item and refusal code is tested.

### V16: gap (sight): a norm answers the id of the proposal it was adopted from to anyone
`src/norms.ts:103`. `Norm.proposal` is answered without the sight `readProposal` applies (full sight of the proposal's project). A viewer outside the project learns that a proposal was made for a project and gets its id. `HeldProposal.adoptedAs` is withheld the other way.
Breaks: s291f9.

### V17: gap: the open notices on xcrk91 are not taken
`canon notices xcrk91` still shows all eight notices as open: five requirement moves (n6r6980bz, nacj3vdne, neqx8hdg2, nj7n4tkz8, nt6wyrr11) and three contract changes (nqhef2cdz `EntityKind`, nazcejww2 `InstrumentKey`, nazra7z2b `InstrumentKeyUndetermined`). The code needs no change for any of them: it cites none of the moved determination entries, `BODY_KINDS` rightly leaves `proceeding` out, and keys come from `found/passages`. But the task said to take them, and none is marked taken.

### V18: standard: a package-wide entry is cited on a declaration
`src/tables.ts:21`. `// canon:xcrk91` (the package's own entry) is cited on the `NORM` table.
Breaks: s6cae3 (entries that govern a whole package are cited once, in its `CLAUDE.md`, not on each declaration).

## What holds

The owed items are done:
- `startNorms`' refusal detail is `kernelCode`;
- the contract names `NORM_BUNDLE`;
- `found/passages` supplies extents, portion paths and keys;
- `FACT_ID`'s resolver gets the call's context and uses `heldAndVisible` through `NormsState.sees`, apart from the events in V7.

Other things that hold:
- A restricted norm is absent from `readNorm`, `normOf`, `normsIn`, `normsOfKinds`, `versionsOf`, `relationsOf`, `relationsAt`, `whomItBinds` and `binds` (adoption acts).
- Registration closes at `openNorms` (`kinds_closed`).
- The commitments slot closes at the first call served.
- Binding answers at the adoption-band boundaries are correct (`binding.ts:90-99`).
- The neighbours read's undetermined marking conforms to `kernel/dimension`'s promise.
