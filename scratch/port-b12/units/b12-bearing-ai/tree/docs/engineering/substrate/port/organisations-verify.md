# `substrate/organisations`: blind verification

Verified against the canon entries the package implements (4c80v3 and the groups 9frqtq, pm1rn5, dte1m0, p3t6zb, read leaf by leaf), the entries `contract.ts` cites, the contracts of its dependencies, and the standards groups 8d8r8x, t0er24, sb2bzx and emxdxn. The checks pass: `pnpm turbo run typecheck test --filter=...@civicsmith/substrate-organisations` (33 tasks) and `pnpm exec biome check packages/substrate/organisations`. `canon notices 4c80v3` shows no open notices.

Probes were run in workerd from `/tmp/claude-0/s/637556212764/scratchpad/organisations/probe.cases.ts` over the package's own `test/workers/support.ts`. Results:

- P1: `claimIdentity` with basis `memberWord` and grade `"A"` is accepted and recorded at testimony D.
- P2: `staffingAt` on a person entity is accepted.
- P3: Bo cannot see the document that states the town's sector, yet he sees the check result that depends on that sector, under `PROJECT_B`, a project that concerns none of its inputs.
- P5: two person facts are `PFA-2026-0001` and `PFA-2026-0002`.

Severity: **defect** means behavior breaks a canon entry or a contract promise. **gap** means a missing guard, weak or missing test, or unstated limit. **standard** means a departure from the coding, commenting, test or words-as-codes standards.

## Findings

### V1 (defect): a disclosed tie's id links its disclosures across projects, which defeats the chosen attribution
- **Where:** `src/ties.ts:322`; `contract.ts:946` (`DisclosedTie.tie`).
- **What:** `disclosedTies` answers every disclosure with the tie's own `LineId`, which is the same in every project. A member may disclose one tie at `"name"` to project A and at `"team"`, `"project"` or `"cover"` to project B. A participant of both projects then matches the ids and attributes the B disclosure to the named member. The attribution the member chose for B no longer holds.
- **Evidence:** `out.push({ tie: text(tie.id) as LineId, ... })` for every project. The id is the line's permanent id, not a per-disclosure id.
- **Breaks:** canon g8h2z0 (disclosure at the attribution level the member chooses), canon 1ttscf, and the contract's own promise on `DisclosedTie`: "It carries no handle but at the attribution 'name'".

### V2 (defect): `linesOf`'s page position is the global line counter, so it reveals hidden lines and declared ties
- **Where:** `src/line-acts.ts:204`; `src/lines.ts:263-296` (`linesAt` pages by `seq`).
- **What:** The `next` position is the `seq` of the last line returned. `seq` counts every row of the `line` table: members' declared ties, and lines from documents the caller cannot see. With `limit: 1`, a caller reads the gaps between successive positions. The gaps count the ties and hidden lines recorded between the lines they can see.
- **Evidence:** `next: read.more && last !== undefined ? String(last.seq) : null`. The contract makes `LINE_ID` opaque for exactly this reason: "so a counter tells nothing of the declared ties minted between two lines a caller sees". `contract.ts:118-120`.
- **Breaks:** canon ttfbje (a tie is answered to any other caller "exactly as if none were held") and canon p80hn5.

### V3 (defect): an interest check's result depends on a sector the reader may not see
- **Where:** `src/checks.ts:385` (sector filter); `src/checks.ts:301-308` (`inputSeen` checks lines, events and money facts only).
- **What:** A check end with a `sector` filters by `sectorOf`. That reads the latest `setSector` row whatever its passage, at the scheduler's sight. The sector's basis is not part of the derivation, and `checkResults` never asks whether the reader sees it. A result therefore reveals that an organisation has the sector a hidden document states.
- **Evidence:** Probe P3. The town's sector is set from a restricted document. All three cited lines are visible to Bo. Bo's `checkResults` returns the result, which holds only because the town is "government".
- **Breaks:** canon p80hn5. Also the contract on `checkResults`: "only where the call may see every input cited".

### V4 (gap): check results are not scoped to the project they are read under
- **Where:** `src/checks.ts:327-347`; `src/tables.ts` (`CHECK_RESULT` has no project column).
- **What:** `checkResults` takes a project but filters only by that project's switch. Every result in the team is answered under every project the caller has joined, whether or not the project concerns the people or the lines involved. Switching a check off for project A hides all of its results there, including results that bear on A.
- **Evidence:** Probe P3: the result appears under `PROJECT_B`, whose concerns are empty.
- **Breaks:** The contract (`contract.ts:1441-1443`, "what the checks switched on for it noticed"), and canon 7a88x9 and tzr9r5 (switched per project).

### V5 (defect): a grade above what a member's word earns is silently lowered, not refused
- **Where:** `src/identity.ts:171`.
- **What:** When the basis is `memberWord`, the grade is forced to testimony D whatever letter was asked. The rank check then compares D with D and passes. A member who asks for A on their word alone gets a claim at D, with no `grade_above_basis` refusal.
- **Evidence:** Probe P1: grade `"A"` with `{ memberWord }` answers `ok`, recorded `{ scale: "testimony", letter: "D" }`.
- **Breaks:** canon k8hng6 (the member decides the grade, never above what its basis earns) and the contract's `GradeAboveBasis`: "The grade asked is above what the basis earns".

### V6 (defect): the interest checks run (and the tie match) take no budget
- **Where:** `src/checks.ts:508-566` (`runChecks`); `src/ties.ts:404-460` (`matchTies`).
- **What:** `runChecks` walks every current check, every person, up to two hops and the joins, all in one call. It never measures time against a budget or stops early leaving the run due. `matchTies` also walks every project, every tie and every money fact in one call. `substrate/money`'s detectors stop at `BUDGET_MS` and leave the run due (`substrate/money/src/detectors.ts:62-64,512`).
- **Breaks:** The contract on `startOrganisations`: "it evaluates the checks within its budget". Also canon 3xddsj, canon rw0sg1, and the scheduler's shared firing budget (canon vq4ks2, canon cmsynw).

### V7 (defect): staffing stops widening its units past the fan-out without saying it was cut
- **Where:** `src/structure.ts:246`.
- **What:** The loop that gathers an organisation's parts runs `while units.length <= FANOUT`. Once a level pushes the unit count past 1,000, the loop stops and the remaining units are never read. `truncated` is set only from each `linesAt` read's `more`, never from this stop. One inner iteration can also add up to 1,000 units, and each is then read for up to 1,000 `holds` lines.
- **Breaks:** canon vdchws (a cap is stated, never hidden) and the contract's `Truncated` ("says so, never hiding what it left out").

### V8 (defect): a declared tie is a line written without the hypothesis check
- **Where:** `src/ties.ts:49-101`; `contract.ts:861-872`.
- **What:** `registerHypothesisTest` promises: "A line, an identity claim, a person fact or a check naming a hypothesis anywhere is refused `hypothesis_cited`; until the test is filled, such writes are refused `hypotheses_unreadable`". `declareTie` writes a line, and its note may name a hypothesis id, yet it never calls `hypothesisIn`. Its type lists neither code.
- **Breaks:** canon chgaaz and the contract's own promise at `contract.ts:282-286`.

### V9 (defect): sequential ids for person facts and identity claims count what the caller cannot see
- **Where:** `src/declare.ts:43,47`; `contract.ts:126-133`.
- **What:** Person facts are seen as their cited document is seen. Identity claims are seen as both their documents are seen. Both take sequential ids (`PFA-2026-0001`, `-0002`, ...), so a reader can tell from gaps how many facts and claims rest on documents they may not see. The dimension's other facts that rest on documents take opaque ids: lines here, time's events, money's facts and norms' facts. `substrate/time/src/declare.ts:40`, `substrate/money/src/declare.ts:39`, `substrate/norms/src/declare.ts:53`.
- **Evidence:** Probe P5.
- **Breaks:** canon p80hn5 (a fact follows its document's visibility). The contract states this form itself, as "the old record's form" (see V20).

### V10 (gap): a person as of a date is cut at the fan-out with nothing said
- **Where:** `src/structure.ts:298`; `contract.ts:1229` (`PersonAt` has no `truncated`).
- **What:** `personAt` reads at most 1,000 `holds` and `belongs_to` lines and drops the `more` flag. It has no way to say the answer was cut.
- **Breaks:** canon vdchws.

### V11 (gap): a career is read whole, and its page position shifts
- **Where:** `src/structure.ts:208-226`.
- **What:** `careerOf` reads every line from the person with limit `Number.MAX_SAFE_INTEGER` on every page, then sorts and slices by offset. The read is unbounded on a member's everyday read. The `after` position is an index into a list re-sorted at each call, so a line recorded between pages shifts every later item: one is repeated or skipped.
- **Breaks:** canon rw0sg1. `Page` positions are expected to be stable.

### V12 (gap): staffing takes any entity, not only an organisation
- **Where:** `src/structure.ts:240`.
- **What:** `staffingAt` checks only that the entity exists. A person, an office or a proceeding is answered as an "organisation".
- **Evidence:** Probe P2: `staffingAt` on a person answers `ok`.
- **Breaks:** The contract (`contract.ts:842-849`, "Takes an organisation"). `EntityRefused` covers "of a kind the field does not take". Compare `setSector`, which checks `ORGANISATION_KINDS`.

### V13 (gap): `holderAt` says "no line covers" where a line may cover
- **Where:** `src/structure.ts:103`.
- **What:** When no line is in at the date but some line is undetermined there (for example, a holder's line whose end is not stated, read after its start), the answer is `no_line_covers`. That is the same answer as an office nobody ever held. A line that may cover the date is reported as none covering it. The contract's union has no reason for this case.
- **Breaks:** canon s2den0 and canon 8ghvb1 (undetermined is first-class and says why).

### V14 (gap): any member who sees an item may expunge it
- **Where:** `src/expunge.ts:57`.
- **What:** The only authority check is `isMember`. The contract and canon put expunging under "the same authority as release and redaction". Organisations is given no reader of that authority, so any member may expunge another member's identity claim, a person fact or a machine-written line. The tests check only that a member without a session is refused.
- **Breaks:** canon etn4a5 and the contract at `contract.ts:1290-1294`.

### V15 (gap): `importSourceLines` answers `held` with an id the caller may not see
- **Where:** `src/line-acts.ts:127-135`.
- **What:** A row whose system and key a standing line already holds answers `{ held: <LineId> }` from a plain `SELECT`, with no `lineView` for the call. A line bounded by an event outside the caller's sight is then named to them. Unlike `readLine`, nothing here withholds it.
- **Breaks:** canon p80hn5.

### V16 (gap): a "corroborated" basis earns B without anything to check
- **Where:** `src/identity.ts:77`.
- **What:** Any two visible passages and any free-text `fact` earn B. Nothing ties the fact to "the same post, license or filer number" true at both documents' dates. Only the passages' visibility is checked.
- **Breaks:** canon ff5qgg and canon dsw1m7 (a grade is earned from its basis).

### V17 (gap): an organisation's sector cannot be read
- **Where:** `contract.ts:358-373`; `src/offices.ts:59-62`.
- **What:** `setSector` writes sectors, and checks read them internally (`sectorOf`). No contract item answers an organisation's sector, or its history, the earlier acts the contract says are "kept". The basis of the governing act is never shown with it.
- **Breaks:** canon kk7x03 (every organization carries a sector) and the contract's `SectorHeld` promise.

### V18 (gap): seeding offices is neither atomic nor safe when two calls interleave
- **Where:** `src/offices.ts:93-115`.
- **What:** Each office entity is created through `createEntity`, a separate write. Its `seeded_office` row is then inserted in another transaction whose outcome is ignored. Two calls interleaving at the awaited `call` both find no row and both create an entity. The second insert then hits the primary key, and `runIn` throws, leaving an orphaned office. A failure partway through also leaves the offices created so far without the rest. Any `createEntity` refusal is reported as `text_malformed`.
- **Breaks:** canon qq5zxc (idempotent seeding by the system rule), canon kr2j97 (an expected refusal is a code, never an exception) and canon 19f91f.

### V19 (gap): proposals and seeding misreport the code `createEntity` refused with
- **Where:** `src/proposals.ts:114`; `src/offices.ts:100`.
- **What:** Every refusal other than `text_malformed` becomes `arguments_malformed` (proposals) or `text_malformed` (seeding). Codes such as a refused alias or a kind are lost. The contract says a person is taken up "each refusing as that act does".
- **Breaks:** `contract.ts:1487-1490` and canon 19f91f.

### V20 (standard): comments carry the old record's history
- **Where:** `contract.ts:126,132,138` ("sequential, the old record's form"); `src/declare.ts:139,153` ("as the old record held it").
- **What:** These comments justify a choice by what the old code did. That is history, not a technical reason or a canon entry. Per canon pz5jfw, ported code is recommented: the reason is a canon key or a technical reason, never the old record.
- **Breaks:** canon 253mer and canon pz5jfw.

### V21 (standard): the package composes English for members
- **Where:** `src/checks.ts:344`.
- **What:** `CheckNoticed.denominator` is composed as `"<member's denominator>: <count>"`, or `"... : not counted"`. "not counted" is an English word chosen by the package, not a code bound at the edge.
- **Breaks:** canon 19f91f (packages return codes; words are bound only at the edge).

### V22 (standard): contract doc comments list refusal codes
- **Where:** `contract.ts:282-285`, `contract.ts:293-295`, `contract.ts:316-318`.
- **What:** The doc comments of `registerHypothesisTest`, `registerSourceReader` and `registerProjectConcerns` enumerate the codes other items refuse with (`hypothesis_cited`, `hypotheses_unreadable`, `sources_unreadable`, `projects_unreadable`). That is a second list that nothing keeps current.
- **Breaks:** canon xh1y8s.

### V23 (standard): checks reach other packages' ids and vocabularies by copy
- **Where:** `src/checks.ts:304-307` (`id.startsWith("EVT-")`, `"MNY-"`); `src/checks.ts:52-86` (local copies of time's `Role` list and money's `MoneyKind` list).
- **What:** An input's owner is chosen by the text of a foreign id's prefix, not by an item of the owner's contract. The two closed lists are copied by hand: the compiler checks that each copied value belongs to its list, not that the copy is complete. A value added to either list is silently refused as `vocabulary_unknown`.
- **Breaks:** canon rzqj80 (every use of another package names an item of its contract) and canon 3ztqd4 (one home for a fact).

### V24 (gap, tests): refusal codes and answers never exercised
- **Where:** `test/workers/*.cases.ts`.
- **What:** No test exercises the code `own_words_required` (`acceptOrganisationsProposal`), the code `nothing_to_expunge` (`expunge`), the answer `read_truncated` (`holderAt`), or the `truncated` flag of any structure read. Also untested: `memberWord` with a grade above D (V5), and a roster source's refusal beside held lines in a person's staffing.
- **Breaks:** canon 2nzkzj (each contract promise proven) and canon sb2bzx.

### V25 (gap, tests): sight is tested on `readLine` and `linesOf` only
- **Where:** `test/workers/lines.cases.ts:157-172`; `test/workers/structure.cases.ts`.
- **What:** No case shows these reads withholding a line from a document the caller may not see: `holderAt`, `structureAt`, `staffingAt`, `careerOf`, `personAt`, `partiesOf`, `proceedingLinks`, the dimension read, `samePersonCandidates` and `identityOf`. No case shows a line withheld because an event bounding it is out of sight (`resolveValidity`). V2, V3 and V15 have no case either.
- **Breaks:** canon p80hn5 and canon ttfbje, and every level so far has had a sight leak.

### V26 (gap, tests): the row resolvers that take the call's context are untested
- **Where:** `src/start.ts:96-107`.
- **What:** The resolvers registered with `kernel/record` for `LIN`, `IDC` and `PFA` answer "held" only when the call may see what the row rests on. That port item is owed by this work. No case cites one of these rows through the record, and none shows a declared tie or a hidden-document line resolving as not held.
- **Breaks:** The owed port item (record's `RowResolver` with `CallContext`) and canon 2nzkzj.

### V27 (gap, tests): a role's dates at their bounds are untested
- **Where:** `test/workers/structure.cases.ts:45-67`.
- **What:** `holderAt` is asked only on dates well inside or outside lines. No case covers a line's first or last day, a handover where one line ends the day before the next starts, a same-day handover (both lines in: `lines_overlap`), or an instant asked against day-precision bounds in the zone. Civil time answers these inclusively (verified in plain Node), but nothing pins the package to that.
- **Breaks:** canon s2den0 and canon n8z056.

### V28 (standard): CLAUDE.md's contract summary omits an item
- **Where:** `packages/substrate/organisations/CLAUDE.md` ("The contract").
- **What:** The summary names `holderOf` but not `partiesFor`, the handle read `substrate/judgments` uses (`contract.ts:792-800`).
- **Breaks:** canon s6cae3 and canon pg6v0z (CLAUDE.md names its contract).

## Checked and found sound

- Declared ties are lines on the member's handle, sourced to their testimony at D. They are answered only to their member and administrators in their own sessions, never to the assistant's class. They never reach `linesOf`, the structure reads, the line reader, the party reader, the dimension read or the checks.
- Only the member discloses a tie. Administrators get `not_own_tie`.
- Withdrawal is by the tie's member or an administrator.
- Source links are read only by the members they name.
- `startOrganisations` refusals carry `kernel` and `kernelCode`.
- `MoneyFact.period.period` being `null` is handled: such a fact is placed at no moment, and no order is read from it.
- Clock and randomness come in through the start, and no module-level mutable state was found. Every promise is awaited.
- Nothing brought over names an old id, `TODO`, `FIXME` or `XXX`.
- Every statement goes through the store handle with declared tables.
