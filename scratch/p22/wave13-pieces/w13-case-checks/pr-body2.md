`slice/case-checks` with its code (wave 13): from a draft and the record it composes a case, judges it by one table of checks, and tells what makes each check void. It is joined to `app/plane` and `edge/words`.

**What it does**
- **Composing:** `composeCase` states everything the case rests on (findings, legs, documents, calculations, standards, conflicts, the timeline, what was searched, credits, what the team did), or says what is wanted and of whom.
- **Checking:** `judgeCase` and `judgeCaseNow` go by one table with one function for each check. What can't be read is a fault or a want, never a pass. A check that couldn't be made says so (`unmade`) and voids nothing.
- **What voids a check:** `whatMoved`, by the owners' feeds, by how a thing was pinned, or by how it stands now. A thing changed and changed back voids too, where a feed or a pin tells it. Something removed for good is told as `expunged`.
- **Around it:** what owners acknowledge, the composer of a review copy, late disclosures for the docket, what follows a publication, removing, and the rebuild.
- **Beneath:** `slice/review-copies` says whether a comment's words or a reader's name went (`saidExpunged`); `slice/case-evidence` says which document a word is for, and what a case says of an earlier timestamp. `app/plane` fills both slots with a stand-in that has nothing, until `slice/success-records` and `slice/action-dates` are on `main`.

**How it was checked**
- `pnpm check` passed for `slice/case-checks` and `slice/case-evidence` before the merges, and for `app/plane`, `edge/words` and `slice/review-copies` after main (to 890) and pull request 887 were merged in; `pnpm typecheck` passed whole after them. The one conflict, in `tools/world-stances/src/reevaluating.ts`, keeps one starter for each package. Main to 893 was then merged in without a conflict and changes none of those packages, so nothing was run again. `ci` runs the rest.
- Two blind checkers read the package, and two diffs of `slice/case-evidence` that only their writer had read (`0cdfbf774..5e59ae48f`, and after it). Every finding was met; none was rejected. The two commits of fixes (469128f9c, c149c7fb1) were read by no checker.
- Tried by no test: a duty held irreconcilable as a cause; a register's extract in the words on republishing; that judging reads no feed from its start; a tie disclosed under a cover; a notice that throws; calculations owed late; the refusals that void nothing, as faults of the last look; `acceptance_words` for a determination; the preparer's sight of a standard or a calculation; `falsifier_stated`; `cited_again`; a conflict's sides; `archiveUnasked` when true; `sees` and `mayShow` of a calculation, an event, a look and a lens; `acceptance_lapsed`, `calculation_changed` and `source_lapsed` as a feed tells them; a late issue or gap as the docket is told it.

**Contract changes, with who must act:** none must act for any; `docs/engineering/slices/port/owed/w13-case-checks.md`, "Must act", has each.
- `slice/case-checks`: `Wanted`, `CaseNotice`, `CHECKED`, `CaseFault` (`unmade`; `why` may be `null`), `CaseMoved` (`expunged`), `MoveTold`, `MovedCause`, `SlotMoved` (`expunged`), `StatedInCase`, `OutwardActsReader`, `OutwardActsForCases`, `DeterminationsForCases` (`sees`), `CaseChecksStart` (`whole`, `docketSigning`, `provenance`, `text`, `cover`), and comments of `composeCase`, `judgeCase`, `judgeCaseNow` and `acknowledgeForCase`.
- `slice/case-evidence`: `CaseReach`, `ConfirmedHere`. `slice/review-copies`: `Missing`, `StatementFacts`, `saidExpunged`.
- On branches, by hand as they merge this in: `claude/six-success-records` and `claude/w14-action-dates` answer `SlotMoved.expunged`; `claude/w13-case-preparation` gives `cover` and `expunged` in its tests' world; it and `claude/six-case-signing` take up `unmade`, `expunged`, `why: null` and the last look's further faults.

**Decided, for harvest map §6** (technical)

> **A case is judged by composing it again, by one table of checks.** 26 December 2026, by the session under Bob's delegation; wave 13 (items 525, 528, 529). A prepared case is composed anew from its pins and its text held against that, so each check has one function and the record is read one way; what throws is that check's `unmade` fault. A movement told by a feed voids a check though the thing was changed back (`4v8k5m`). A tie its publisher declared to anybody the case concerns is disclosed, though never disclosed to the project (`1ttscf`). A person is looked for by every name the registry holds, in the case's own words and never in what is quoted. `composeCase` writes nothing but the project's secrets for `AsShown`, drawn the first time a project is asked of, which say nothing of a case; its contract says so. *Read by the session:* `k69p2v`'s "without writing anything" is of the case and what was found; an acknowledgment's rung is `reasoned` for all three. *Tradeoffs:* a recheck costs what composing does; words that happen to be somebody's name ("may grant") are taken for them until reworded; a line between bodies that has nothing to do with the case has it judged again; the last look may refuse a case that `judgeCase` finds whole, and its preparer then prepares it again. The other decisions, each with its tradeoff, are on the unit's page.

**Known faults:** none. The one this unit raised, n8k331wqm (a case told its reader nothing of findings beneath its own that weren't looked through for conflicts), was mended in `slice/case-document` by pull request 893, which is merged in here.

**Left open**
- Composing a case and drawing a copy read twelve team-wide feeds from their start, 500 entries a page, since none tells its end. No promise is broken; the cost wasn't measured. One unit for all twelve is recommended on the page.
- A finding against an office states no office, criteria, cause or effect, since no record holds them; a disclosed tie says that its kind isn't told.
- A leg on a connection derived by `substrate/obligations` or `slice/contradiction` can't be told and holds the case, until the root gives the reader of the dimensions.

**Notices this closes, each read as met:** n94ktr9yw, njt9s1e25, nh7s4k1g3, n6538aa8d, nrqwadcb6, nq3g8n7s6, ne8n4vd3r (in the place of nf6xb9f2p, closed before), n1psj4xka, npg7vb2t8, nxvmjcb0z, n0txc87x1, n2w78vzyw, n9fr7r48z, n7n0bjs54, ng67xycf6. Met by what the slots promise and how the case is judged, with the reasons on the page: n7e1g96ge, nx91ycmhc, nnzwed7d9. Asking nothing of the code as it is (`vkn739`, item 881; a member may cover any place, and no word says that every number is found): n8x5n1ce5, n5kqtt54r, nnexyey5p. `n87qzr6va` (this package's share is met) and `n457ejwd5` stay with `slice/case-preparation`.

**Open notices this branch lands past, on what it doesn't touch** (as listed on 26 December, 17:00 UTC)
- What an expunged document leaves in a dimension's own tables, mended by each owner: n0yvv2abf, nnkv475yw, nbpt7z43f, nm0cjpkhb, nk29qkpb8, npgyc4c6c, nr991nqsq, nyf25jxyw, n3j4w5ps3, nmk948zbq, n8zddmx2v, n6x6sw42v, nh6ngtmtb. n9451g4j7: a proposed match, which no case states.
- What the assistant is answered of a text kept inside the team: n41ymbjzx, nmsnp2n9k, nb58f9g8b, nx447cpvx, nbxr4md9s, nt6mkta8w, ncve2fek9, nzhc4csvx. This package calls none of those items.
- Movements told to `slice/determinations` too coarsely or not at all: n0cd7hk4d, nehfdky7q, nhekq2s1j, n3bnaecag. Here `nehfdky7q` errs to the safe side: a norm's binding of another body voids the check too.
- The changed requirement `vkn739` (item 881, a number written just as figures), each for its own package: n04n9c37c, n4v1a2xx0, n5bvm445r, n63npa5s1, n990hegzh, n9kde17j9, nb021mxsq, nbcp6gg6e, ndxj3sn5p, neh36vsrc, nja4j5qwd, nk7v8fv17, np0cg8nfd, nqtfgkrv0, nrbc6ntyd, nvvxm9m1n, nwa6p886w, ny0rka9bc. And nwjgwyrq1: abbreviations beside a number, found by `found/jurisdictions`.
- More of what the assistant is answered: n07h8sw8j, n4v6swqf7, nbnvd8dr9, ny5j1sk55, nh2xfqeqs, n6zrg9fhd. Of these this package calls `readWorkbook` alone, for a member, and takes from it who wrote a method note.
- `slice/determinations`, which fills no slot here yet: nmv8bna9w, nscep1k0p, n21zcw8gs, nn1h913mj.
- `slice/filings`, the ten on its contract: nycr84pmv, nn26qb5gn, nd769mwqm, n4n4mt5xs, nb42zqkk4, nhhkz177h, n04wdshqh, nt6ptzn01, n0eydwcsg, ntgfk1rjj.
- n6h98r47s (how `slice/case-preparation` tells a case as held; its own unit meets it), nrbh5qnw7 and nq3q1vx5b (what a docket put back lacks), n6nye132s (what a mechanical write may remove), n3nxbtj6b (`substrate/calendar`), n5fpf425m (`slice/watches`).
- Two on packages changed here, each waiting for other code: nskt0cra0 (`app/plane` registers three consumers that come with `claude/sm-22-j`) and nh596912c (`edge/words`: "Corrects" or "Follows", once a norm's record says which, item 882; so n9znwb0vy and nyy9xds6b too).

**Questions for Bob:** none.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018Bhceer4LJ92To82zpmQx6
