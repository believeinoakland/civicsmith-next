`slice/case-checks` with its code (wave 13): from a draft and the record it composes a case, judges it by one table of checks, and tells what makes each check void. It is joined to `app/plane` and `edge/words`.

**What it does**
- **Composing:** `composeCase` states everything the case rests on (findings, legs, documents, calculations, standards, conflicts, the timeline, what was searched, credits, what the team did), or says what is wanted and of whom.
- **Checking:** `judgeCase` and `judgeCaseNow` go by one table with one function for each check. What can't be read is a fault or a want, never a pass. A check that couldn't be made says so (`unmade`) and voids nothing.
- **What voids a check:** `whatMoved`, by the owners' feeds, by how a thing was pinned, or by how it stands now. A thing changed and changed back voids too, where a feed or a pin tells it. Something removed for good is told as `expunged`.
- **Around it:** what owners acknowledge, the composer of a review copy, late disclosures for the docket, what follows a publication, removing, and the rebuild.
- **Beneath:** `slice/review-copies` says whether a comment's words or a reader's name went (`saidExpunged`); `slice/case-evidence` says which document a word is for, and what a case says of an earlier timestamp. `app/plane` fills both slots with a stand-in that has nothing, until `slice/success-records` and `slice/action-dates` are on `main`.

**How it was checked**
- @@CHECKED@@
- Two blind checkers read the package, and two diffs of `slice/case-evidence` that only their writer had read (`0cdfbf774..5e59ae48f`, and after it). Every finding was met; none was rejected. The two commits of fixes (469128f9c, c149c7fb1) were read by no checker.
- Tried by no test: a duty held irreconcilable as a cause; a register's extract in the words on republishing; that judging reads no feed from its start; a tie disclosed under a cover; a notice that throws; calculations owed late; the refusals that void nothing, as faults of the last look; `acceptance_words` for a determination; the preparer's sight of a standard or a calculation; `falsifier_stated`; `cited_again`; a conflict's sides; `archiveUnasked` when true; `sees` and `mayShow` of a calculation, an event, a look and a lens; `acceptance_lapsed`, `calculation_changed` and `source_lapsed` as a feed tells them; a late issue or gap as the docket is told it.

**Contract changes, with who must act:** none must act for any; `docs/engineering/slices/port/owed/w13-case-checks.md`, "Must act", has each.
- `slice/case-checks`: `Wanted`, `CaseNotice`, `CHECKED`, `CaseFault` (`unmade`; `why` may be `null`), `CaseMoved` (`expunged`), `MoveTold`, `MovedCause`, `SlotMoved` (`expunged`), `StatedInCase`, `OutwardActsReader`, `OutwardActsForCases`, `DeterminationsForCases` (`sees`), `CaseChecksStart` (`whole`, `docketSigning`, `provenance`, `text`, `cover`), and comments of `composeCase`, `judgeCase`, `judgeCaseNow` and `acknowledgeForCase`.
- `slice/case-evidence`: `CaseReach`, `ConfirmedHere`. `slice/review-copies`: `Missing`, `StatementFacts`, `saidExpunged`.
- On branches, by hand as they merge this in: `claude/six-success-records` and `claude/w14-action-dates` answer `SlotMoved.expunged`; `claude/w13-case-preparation` gives `cover` and `expunged` in its tests' world; it and `claude/six-case-signing` take up `unmade`, `expunged`, `why: null` and the last look's further faults.

**Decided, for harvest map §6** (technical)

> **A case is judged by composing it again, by one table of checks.** 26 December 2026, by the session under Bob's delegation; wave 13 (items 525, 528, 529). A prepared case is composed anew from its pins and its text held against that, so each check has one function and the record is read one way; what throws is that check's `unmade` fault. A movement told by a feed voids a check though the thing was changed back (`4v8k5m`). A tie its publisher declared to anybody the case concerns is disclosed, though never disclosed to the project (`1ttscf`). A person is looked for by every name the registry holds, in the case's own words and never in what is quoted. `composeCase` writes nothing but the project's secrets for `AsShown`, drawn the first time a project is asked of, which say nothing of a case; its contract says so. *Read by the session:* `k69p2v`'s "without writing anything" is of the case and what was found; an acknowledgment's rung is `reasoned` for all three. *Tradeoffs:* a recheck costs what composing does; words that happen to be somebody's name ("may grant") are taken for them until reworded; a line between bodies that has nothing to do with the case has it judged again; the last look may refuse a case that `judgeCase` finds whole, and its preparer then prepares it again. The other decisions, each with its tradeoff, are on the unit's page.

**Known fault, in `slice/case-document`: n8k331wqm.** Conflicts are looked for one level beneath the case's findings, and nothing in the case tells its reader so (`1a89rd`). The owner is told here (`conflicts_not_looked_for`); the sentence for the reader needs a change of the case's format, which this branch doesn't touch. No case can be published before `slice/case-preparation` and `slice/case-signing` are on `main`. @@FAULT@@

**Left open**
- Composing a case and drawing a copy read twelve team-wide feeds from their start, 500 entries a page, since none tells its end. No promise is broken; the cost wasn't measured. One unit for all twelve is recommended on the page.
- A finding against an office states no office, criteria, cause or effect, since no record holds them; a disclosed tie says that its kind isn't told.
- A leg on a connection derived by `substrate/obligations` or `slice/contradiction` can't be told and holds the case, until the root gives the reader of the dimensions.

**Notices this closes, each read as met:** n94ktr9yw, njt9s1e25, nh7s4k1g3, n6538aa8d, nrqwadcb6, nq3g8n7s6, ne8n4vd3r (in the place of nf6xb9f2p, closed before), n1psj4xka, npg7vb2t8, nxvmjcb0z, n0txc87x1, n2w78vzyw, n9fr7r48z, n7n0bjs54, ng67xycf6. `n457ejwd5` stays with `slice/case-preparation`.

**Open notices this branch lands past, all on flaws of packages it only uses** (as listed @@WHEN@@)
- What an expunged document leaves in a dimension's own tables, mended by each owner: n0yvv2abf, nnkv475yw, nbpt7z43f, nm0cjpkhb, nk29qkpb8, npgyc4c6c, nr991nqsq, nyf25jxyw, n3j4w5ps3, nmk948zbq, n8zddmx2v, n6x6sw42v, nh6ngtmtb. n9451g4j7: a proposed match, which no case states.
- What the assistant is answered of a text kept inside the team: n41ymbjzx, nmsnp2n9k, nb58f9g8b, nx447cpvx, nbxr4md9s, nt6mkta8w, ncve2fek9, nzhc4csvx. This package calls none of those items.
- Movements told to `slice/determinations` too coarsely or not at all: n0cd7hk4d, nehfdky7q, nhekq2s1j, n3bnaecag. Here `nehfdky7q` errs to the safe side: a norm's binding of another body voids the check too.
- nrbh5qnw7 (what a docket put back lacks), nr107z9pb (telephone numbers' shapes, pull request 886), n3nxbtj6b, n7frxafb7, n5fpf425m, and the ten on `slice/filings`' contract: the branch touches none of what they speak of.

**Questions for Bob:** none.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018Bhceer4LJ92To82zpmQx6
