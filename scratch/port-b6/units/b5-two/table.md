# Every answer of the substrate that rests on something that can go with a letter's old file

Walked 27 December 2026 over the exports of every substrate contract, each `removed.ts`/`notes.ts`, and the "Decided" of flb2-p1, p2, q1, q2, h1, h2, join and b5-lastnotes.
"there" = the note is told. "decided" = silent by a decision already written on a page. "code" = I read the code; "contract" = judged from the contract and the owed pages alone, not from the code.

## Silent, and mended (or begun) on claude/sm-b5-two (see left.md for the state)

| answer | what its silence makes a reader believe | where the note goes |
|---|---|---|
| analysis `occurrenceEvidence` -> obligations `Occurrence`, `occurrencesOf`, `occurrenceAt`, `overdueNow`, `arisingIn` (ncxgxxaj9) | a duty that a calculation met is overdue | slot answers `EvidenceRead.removed`; `matchRemoved`, `Occurrences.removed` |
| datasets `rosterSource` -> organisations `staffingAt` (neg6msza3) | no roster names anybody in the office that day | slot answers `RostersRead.removed`; `Staffing.removed`; a mark on each organisation the rows named (`datasets/src/rosters.ts`) |
| the same, a roster of another document matched by a crosswalk of the letter | the roster names nobody of that organisation | the same function |
| obligations `usesOfPower`, `PowerRead.uses` (`powersOf`) | the power was never used, or used less | `removed` of the page, `PowerRead.usesRemoved` (code) |
| analysis `calculationsOf` | nothing was computed over this input or for this project (`staleSince` tells it once only) | `removed` of the page (code) |

## Silent, not mended: beyond the five packages (analysis, datasets, obligations, obligation-forms, organisations)

| answer | what its silence makes a reader believe | the mend |
|---|---|---|
| money `authorityChain`, src/flows.ts `authorityChainRun` (code) | no authorizing event is held toward a payment (`held: false`) | `eventsRemoved(state.time, ctx, { event }, "party")` for each event of the chains, and for each event reached, as `removed` of `AuthorityChain`. A few lines; money's contract has 147 bytes left. Reader: ui/subjects src/money.ts |
| ties `overlaps`, src/overlaps.ts (code) | two people never served in one place | ties doesn't import organisations. The slot that gives the overlap kinds (`registerOverlapKinds`) or a new one must answer `linesConcerning(...).removed` of both. The person's page tells it of the lines already |
| money `followFlow`, src/flows.ts; traverse `explore`, `walk` (contract) | no payment or no connection leads there | a walk has no room for a note (flb2-p1 decided it for a contract's joins, told at either end). At least the first node's own (`factsWent({ party })`) could be told by `followFlow`. To be decided |
| entities `entityByIdentifier` (code: src/removed.ts notes identifiers on the entity alone) | nobody holds this number (`found: "none"`) | the entity isn't known to the asker, so a mark of the space and value is needed, keyed by a secret as datasets' `edition_mark`. Its callers in the background (table rows, follow-readings, registers) keep nothing of it |
| time `eventsFor`, `statementsOf`, `timeline`, `eventsConcerning` (contract) | nothing happened about this body in these days | `eventsRemoved({ concerning })` exists and does it in a line each, about `party`; flb2-p2 decided that an event which went is told on the letter (`datesRemoved`), before that function existed. time's contract has 275 bytes left |
| calendar `placingsIn`, `placingsOf` (contract) | nothing was placed in this stage; the contract says itself that nothing tells of one left out | `readInstance` and `instancesFor` tell it of the same stages; `eventsRemoved` for each placing's event would do it here |
| norm-binding `whomItBinds` commitments, from obligations' `commitmentsReader`, src/handle.ts (code: `commitmentOf(...) === null` is skipped; whether it is null once the clause went was NOT checked) | no contract commits to this norm | the slot answers `removed` as the two above, by `passagesRemoved` of each duty skipped |
| policies `discretionOf`, src/reads.ts (code) | the provision is mandatory, or its force was never confirmed (`null`) | `Norm.removed` of the norm tells it, which `readPolicy` gives; the read itself doesn't, and no package outside policies was seen to call it |
| obligations `stateKnownOn` (code: calls `transitionsFor`'s like) | nothing was known that day | the list's `Occurrences.removed` tells it; nothing outside obligations reads it yet |
| obligations `heldUses` -> datasets `freezeUses`, patterns; app/plane src/offices.ts:171 | an office used its power less | the first two keep what they read, so must not hold a note; what app/plane shows of it was not read |
| obligations `everyDutyMet` | not every duty is met | the system's own question, answered to nobody; the member's `arisingIn` tells it |

## Silent by a decision, or owed nothing

| answer | why |
|---|---|
| obligations `powersOf` (the powers themselves), `transitionsOf` | flb2-q2: the list `obligationsOf` is the one place |
| obligations proposals; ties, time, norm-binding, money, organisations, analysis proposals; people `samePersonCandidates` | a proposal nobody decided goes untold (arch) |
| norms `normsIn`, `versionsOf`, `namesOfNorms`; entities `entitiesByAlias`, `subjectsNamed`; contracts `contractsOfKind`; judgments `proceedings`, `judgmentsIn`; law `laws`; standards `standardsByDesignation`; policies `policiesInFamily`; ties `themes` | a search tells nothing (arch, flb2-p2); each norm in it carries `Norm.removed` |
| norms `forcesOf`, `portionsOf`, `knownThroughOf`, `relationsOf`, overrides | `Norm.removed` covers each (code, `besideRead`) |
| time `sequence`; ties `asserted`, `stepSourcesOf` | flb2-p2, flb2-q1: told by the event, by `connectionsOf` |
| datasets `drawsHeld`, `readDraw`, sets, `readMoneyIngest` | flb2-q2: absent with what they were drawn from |
| money-sums detectors, patterns `patternResults`, organisations `tieMatches`, `calculationForCase`, `staleSince`'s marks, `moneyMoved`, `linesMark` | kept or published, so must hold no note; the next run replaces them |
| calendar `dueDate` | flb2-h2: its callers keep it; `proposeDeadline` tells |
| a document expunged whole | nedtcxjvg, everywhere |

## There

| package | answers |
|---|---|
| entities | `readEntity`, `concerns`, `namingDocuments`, `relationsOf` (a member's relation stays, its cited passage told), `declaredReach` follows it, `referencesRemoved` |
| ties | `connectionsOf`, `connectionFrom`/`EndMentions`, `readTheme` |
| time | `readEvent`, `whoWasSent`, `datesRemoved`, `eventsRemoved` |
| norms | `Norm`, a bound, `inForce`, `versionInForce`, `inForceAt`, `isMeasure` |
| norm-binding | `binds`, `bindsAt`, `bindsWithout`, `whomItBinds` (adoptions, impositions); `adoptionsOf` by `binds` |
| judgments | the facet, `standing`, `stillStanding` |
| law, standards | `readProvision`; `editionInForce`, `editionAt` |
| contracts | `readContract`, `clauseAt`'s duty, `contractValue`, `debtService`, joins, parties |
| money | `moneyOf` with `factsRemoved`, `readFact`, `statesOf`, `readSet`, `setsOf`, `fundTypeOf`, `standingFactsOn`, `factsAttributed`, `factsWent` (for `factsConcerning`; slice/projects still to ask it, nghpmpx7h) |
| money-sums | `summable`, `reconcile`, `contractChecks`, `flowChecks`, the share |
| calendar | `readProgression`, `readInstance`, `instancesFor`, `overdueRaised`, `proposeDeadline`, `expectedMeetings` |
| obligations | `readObligation`, `obligationsOf`, `occurrencesOf`, an occurrence's trigger and match, `setAgainst`, declaring and revising |
| organisations | `linesOf`, `structureAt`, `holderAt`, `careerOf`, `partiesOf`, `proceedingLinks`, `staffingAt`'s lines, `sectorRemoved` |
| people | `identityOf`, `personAt`, `personFactsRemoved` |
| datasets | `readTable`, `tablesHeld` (standing, editions), `tableValidOn`, `tablesRemoved` |
| analysis | `readCalculation` (`targetRemoved`, `figuresRemoved`), `staleSince` |
| interest-checks | `checkResults`, `checkNoticedBy` |

Not looked into: judgments `checkCitations` (whether a citation reads "not held" once a judgment read in a letter went; the norm's row stays), law `ranks`, organisations `officesAsHeld`, people `sourceLinksOf`, calendar `localFact`/`factsDue`.
