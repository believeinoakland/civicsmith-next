# Blind check of `slice/contradiction` (contract)

22 December 2026, against commit `8233ddd6`. Read: the package's keys and every entry `contract.ts` cites, the four standards groups, the contracts it rests on (`slice/inquiry` most closely), survey D, and Bob's DEC-84 and DEC-85. No test was run; the package has none, and nothing here can be run, so each finding is from reading, not from a probe. `biome check` on the folder is clean, every citation's title matches the canon, and the declared dependencies are the ones imported. The package has no open notices. No old ids, `TODO`s or foreign SQL were found in `contract.ts`.

V4, V8, V11 and V12 each set aside the words of a settled entry, two of them Bob's own rulings, on the session's authority. The fix is to follow the entry or to ask in the viewer; the notes' "Truly Bob's: none found" does not hold.

## V1 (defect)

- **Where:** packages/slice/contradiction/contract.ts:1372-1403 (unseenConflicts, ConflictUnknown, askToResolve)
- **What:** A project whose members see both sides can never ask to resolve, so the projects are never named in the commonest asymmetric case.
- **Evidence:** Side `a` is the claim of a team question that project O draws on; side `b` is hidden project H's conclusion. H's members see both sides, so `unseenConflicts` (records 'the member may not see') lists nothing for them, and `askToResolve` takes only 'a conflict it is told of' and answers `conflict_unknown`. O asks; H never can; `everyoneAsked` stays false for good and `respondToConflict` never relays. H's members are not told that another asked either: neither `CandidateShown` nor the items carry it. A joint member of both projects is shut out likewise. The old op (R51) refused only a member who sees NEITHER side.
- **Breaks:** pqp2ac ('Each project may ask to resolve it. When every project holding a side has asked...'); Bob, DEC-85 ('the members of each conflicting project are notified')

## V2 (defect)

- **Where:** `packages/slice/contradiction/contract.ts:531-545, 507-528, 586-597, 1130-1144`
- **What:** A conflict between two of the team's own claims can be dismissed for good, as 'a real conflict not pursued now', once anybody judged it `undetermined`.
- **Evidence:** `undetermined` over two claims is a lead (see `Weight`). `flagCandidate` promises 'a duty where both are what the team holds', but where a candidate is already shown it is answered and nothing is written; `proposeJudgment` likewise writes nothing. So no act turns that lead into a duty, `sayOneIsWrong` and `sayHowTheyDiffer` refuse it (`only_a_lead`), and `dismissLead` accepts it with `real_not_pursued`, after which 'nothing raises the same two sides again'.
- **Breaks:** tkdmtt, 034d87, 66gtrm, wb1wff; and flagCandidate's own promise

## V3 (defect)

- **Where:** `packages/slice/contradiction/contract.ts:265-270, 599-605`
- **What:** Hiding a version, a matter of display alone, makes a duty lapse. The notes' decision 21 does not mention it.
- **Evidence:** `lapsed` covers a version 'rejected or hidden' and `SideUnknown` says a hidden version is held by nobody. In `packages/slice/inquiry/contract.ts` hidden is 'a matter of display alone' (VersionListed) and `hideVersion` 'changes nothing it says, and nothing that stands on it'; it takes no reason and is allowed on the version a conclusion stands on. One reasonless, reversible act clears the mark, the To-do and the disclosure of a duty.
- **Breaks:** tkdmtt (leaves only by resolution), qwvnyq (never silent); slice/inquiry's hideVersion promise

## V4 (defect)

- **Where:** packages/slice/contradiction/contract.ts:599-613; docs/engineering/slices/contracts/contradiction.md:34 (21)
- **What:** A duty leaves by lapsing: closed with nobody's resolving act, no reason, and no line in `candidateHistory`. This departs from a canon rule and from Bob's DEC-84 (2), and is recorded as a session decision, with only a technical fold recommended (T6).
- **Evidence:** tkdmtt and DEC-84 (2) say a duty leaves ONLY by resolution. y69pab says a changed side makes a new candidate and 'the old one stays'. Withdrawing a conclusion or moving a version back to `considering` ends the duty; if the new pair is not judged, or its key awaits its test (`same_question`), nothing stands in its place. The old module had no such state (R26). `CandidateAct.did` has no `lapsed`.
- **Breaks:** tkdmtt, y69pab, qwvnyq; Bob's DEC-84 (2)

## V5 (defect)

- **Where:** `packages/slice/contradiction/contract.ts:599-608, 878-911, 915-917`
- **What:** Lapsing outranks resolution, so a stale mark disappears exactly when the member goes on to reject the wrong version.
- **Evidence:** The order that decides is: a side held no longer; the question; the latest act. `sayOneIsWrong` on a claim, then `moveVersion` to `rejected` (the natural next step) gives `lapsed`, and `marksOn` answers 'none for one that is not held'. A project that stands on that version stays there (moveVersion's promise) and now shows it with no mark. The same order loses `held_irreconcilable`.
- **Breaks:** gkan9r (the wrong side is marked stale with its reason), 6nq9zr, 1z5vwa

## V6 (defect)

- **Where:** `packages/slice/contradiction/contract.ts:1580-1601 with 599-605`
- **What:** A case can pin a version whose unresolved conflict has lapsed, and the conflict is then not disclosed, with `whole: true`.
- **Evidence:** The disclosure is to be read at the pinned version. A project may stand on, and pin, a version since rejected or hidden ('A project that stands on it stays where it stands'). Its open duty is `lapsed`, which is neither 'a duty not resolved' as shown nor irreconcilable, and `ToDisclose` has no standing for it. Rejecting or hiding a version before publication removes the disclosure.
- **Breaks:** 1a89rd (an undisclosed one refuses the case), g2hjvc ('at the pinned versions')

## V7 (defect)

- **Where:** `packages/slice/contradiction/contract.ts:1586-1597, 1574-1584`
- **What:** `conflictsToDisclose` does not cover a side that is the publishing project's own conclusion, nor a project's conclusion under a leg.
- **Evidence:** It answers conflicts 'with a side that is the version's claim, or what one of its legs names'. A duty between two projects' conclusions has `conclusion` sides (a different member of `Side`), and `finding` carries no project, so after `sayNoDifference` made it 'a duty of both projects' neither project's case is told of it. The contract also says nowhere whether a mark or a conflict on a conclusion holds for the claim it adopted.
- **Breaks:** 1a89rd, w6sevv, 8hjqyh (a duty on both projects)

## V8 (defect)

- **Where:** packages/slice/contradiction/contract.ts:1590-1592, 1356-1358; docs/engineering/slices/contracts/contradiction.md:37 (24)
- **What:** At publication a conflict with a side in a private matter is left out silently: the publisher is not told, the case does not state it, and `whole` stays `true`.
- **Evidence:** A private matter is a hidden project (wg6fqw), so w6sevv applies to it by its words: 'the publishing act says so'. The notes admit it ('w6sevv read alone would have the case state it... The publisher isn't told'), yet file it as decided by the session, with a technical fold (T4) that would narrow Bob's ruling, and ask no question in the viewer. m9mq7p and 79rgdn protect the matter's content, not the existence of an unnamed unseen record, which `unseen` never attributes. The text also says such a conflict is 'told to nobody', the matter's own member included when they are the publisher, though rule 2 lets them read both sides.
- **Breaks:** w6sevv, 1a89rd; Bob's DEC-85; RULES.md 7

## V9 (defect)

- **Where:** `packages/slice/contradiction/contract.ts:1350-1371, 1390-1396`
- **What:** Whether a member's own private matter counts among the projects 'holding a side' is not said, and either plain reading is wrong.
- **Evidence:** A project holds a side 'where it draws on the question whose claim it is', which a private matter may do with a public claim. Counted: it is among 'each of them' named to the others once it asks, or, never asking, keeps `everyoneAsked` false for ever and so tells the others that one more unseen holder exists. The exception covers only 'a side IN a member's own private matter', not a matter that rests on a side everyone sees.
- **Breaks:** 79rgdn, m9mq7p, pqp2ac

## V10 (defect)

- **Where:** `packages/slice/contradiction/contract.ts:616-625`
- **What:** `run: null` tells every reader that a hidden project exists and looked at these two sides.
- **Evidence:** Every machine judgment comes from a run (kernel/work, 72p2gr), and `run` is `null` only 'where the caller may not learn of the project it was over'. So the null has one meaning: a run over a project hidden from you. Absent and hidden do not answer alike.
- **Breaks:** m8v6tg, 8vc2p7, m3nb22; rule 4 of the package's CLAUDE.md

## V11 (defect)

- **Where:** packages/slice/contradiction/contract.ts:616-625, 507-528; docs/engineering/slices/contracts/contradiction.md:38 (25)
- **What:** What a run over a hidden project surfaces becomes a candidate, a mark and a To-do for the whole team before any member acts.
- **Evidence:** 3b8zze: 'What a run over a hidden project surfaces is that project's thinking until a member acts.' The contract shows the candidate, with the machine's sentence of reason, to everybody who sees both sides. The notes name the conflict with 3b8zze and go the other way as a session decision, with no fold proposed in T1-T7 and no question raised. Slice/inquiry limits both surfaced questions and suggested versions from such runs.
- **Breaks:** 3b8zze, 5cnh6y

## V12 (defect)

- **Where:** packages/slice/contradiction/contract.ts:1483-1487; docs/engineering/slices/contracts/contradiction.md:40 (27)
- **What:** A duty whose other side is unseen can be muted, and is a Noticed item rather than a To-do.
- **Evidence:** `UnseenConflict` tells only of a duty or a plurality. For a duty tkdmtt says it 'waits for the joined members of every project that draws on either side, cannot be muted'; DEC-84 (2) calls it unmutable with no exception, and DEC-85 adds none. The reason given ('they can resolve nothing there alone') is the session's, no canon entry's, and no question was raised.
- **Breaks:** tkdmtt; Bob's DEC-84 (2)

## V13 (defect)

- **Where:** `packages/slice/contradiction/contract.ts:1506-1531, 1048, 799-803`
- **What:** The words of an asking or a response can never be expunged by those who wrote them.
- **Evidence:** `expungeFromCandidate` refuses with `CandidateUnknown` whenever the call 'may not see both its sides', and rule 2 of CLAUDE.md makes no exception for it. Askings and responses are written by members who do NOT see the other side, and 'are removed only by a member taking part in' their project. The two conditions exclude each other in the ordinary case, for words that may hold a person's email address.
- **Breaks:** 9vk4q9, etn4a5 (prompt recorded action); the op's own promise

## V14 (defect)

- **Where:** `packages/slice/contradiction/contract.ts:728-729, 903, 1254, 878-890`
- **What:** Two attributed opinions give no qualifier and no mark, though both sides are to gain one.
- **Evidence:** gkan9r puts 'two attributed opinions' in the dissolved family: 'Both sides stay. Each gains a qualifier'. `Resolution.two_opinions` has no field; `TurnedOut` takes no `said` for it; `SideMark.qualified` requires a `Difference`, which two opinions lack. So a conflict resolved so leaves no trace on either side.
- **Breaks:** gkan9r, 6nq9zr

## V15 (defect)

- **Where:** `packages/slice/contradiction/contract.ts:762-795, 418-427`
- **What:** A member is not shown what the machine judged from, nor why the two were paired.
- **Evidence:** `PairToJudge` gives the judge `through` (the question, entity or passage in words) and each side's `role`. `Pair` keeps `through`; `CandidateShown` has only `key`, and `SideShown` no role. A member reading `same_entity` is not told which entity, nor, for `opposite_roles`, which question or which side supports.
- **Breaks:** qtt0qv ('so a label cannot rest on something the member is not shown beside it'), bt5wc0 ('why they were paired')

## V16 (defect)

- **Where:** `packages/slice/contradiction/contract.ts:963-969, 554-566, 485-491`
- **What:** An AI measured as bad at recommending passes: only 'was measured' is asked, and no pass mark exists for it.
- **Evidence:** `recommendRespects` holds a recommendation 'only where its AI was measured'; `Measured` for recommendation is `named: {count, of}` with no threshold, so 0 of 100 passes. `JudgeUntested` states a mark for judging alone. `Measured` with `of: 0` is not addressed either: zero false conflicts of zero pairs is not above `FALSE_CONFLICTS_MAX`, so an AI tested on nothing may pass. The notes do not say that the recommendation has no mark.
- **Breaks:** nyh9e4 ('once the chosen AI passes'), 74sanv

## V17 (gap)

- **Where:** `packages/slice/contradiction/contract.ts:878-917, 1105-1113, 1467-1468, 1350-1360`
- **What:** When someone who sees both sides finds the visible side wrong, the project resting on it is told nothing: its conflict just disappears.
- **Evidence:** The only marks given to a call that cannot see both sides are `unseen` ones, for a conflict that stands. After `sayOneIsWrong` names O's side, O's `unseenConflicts` drops it, `marksOn` gives no `stale`, `UnseenCode` has no code for an end, and `conflictsToDisclose` omits it as resolved. O may publish a finding the team has recorded as wrong with nothing said. `conflictResponses` then answers `conflict_unknown`, so the exchange is unreadable too. The notes do not mention any of this.
- **Breaks:** 1z5vwa, 6nq9zr ('read wherever the side is shown'), against gmn2hs: the choice has to be made and stated

## V18 (gap)

- **Where:** packages/slice/contradiction/contract.ts:1580-1584; docs/engineering/slices/contracts/contradiction.md (What the packages above do)
- **What:** A finding with more than 200 conflicts, or one unreadable, can never be published.
- **Evidence:** `whole: false` past 200, there is no position to read on from, and the notes say 'a case with whole: false can't be cleared'. The bound, not an undisclosed conflict, then refuses the case, and the notes' list of limits (34) leaves it out.
- **Breaks:** 1a89rd ('discloses and never blocks'); RULES.md 4

## V19 (gap)

- **Where:** `packages/slice/contradiction/contract.ts:271-272, 531-545`
- **What:** The same thing said twice can be made a duty: `SidesOne` covers only an identical side and one passage inside another.
- **Evidence:** Not covered: a question's claim at version v and a project's conclusion on that same v (same words); two projects' conclusions with the same digest, which `same_question` excludes from pairing but `flagCandidate` accepts as plurality; an amount and the passage it was read from; a rule and the passage of its own portion; partly overlapping passages. Flagging the first makes a duty that nobody can resolve except by calling one of two identical claims wrong.
- **Breaks:** qbpers, 66gtrm ('Neither'); 7mtpmt

## V20 (gap)

- **Where:** `packages/slice/contradiction/contract.ts:599-604, 265-270, 1532-1547`
- **What:** What becomes of a candidate when a source is withdrawn or expunged is not stated for passages and rules.
- **Evidence:** The lapse list names a version, a conclusion and a money fact. It is silent on an observation its member withdrew (`ObservationWithdrawn` exists in slice/content), a document held or set aside, and a norm no longer held. `forgetContradicted` removes candidates with a PASSAGE of the document, not those on an amount or rule read from it (which `contestedReader` does count as the document's), nor says what their reasons, which may quote it, become.
- **Breaks:** 2tmbhk, d5kpaf, y69pab

## V21 (gap)

- **Where:** `packages/slice/contradiction/contract.ts:1463-1500`
- **What:** The item kinds are under-specified and offer an act that would be refused.
- **Evidence:** (a) `unjudged` says 'nobody has judged it', but every item is about a candidate, which by definition was judged; nothing raises it. (b) The duty kinds' doors include `sayOneIsWrong`, which refuses a duty between two conclusions with `no_wrong_side`. (c) The tuple's five members are not named, so the root and the words package cannot tell which is the machine's lead and which a member's duty. (d) A plurality both of whose sides are seen is in no kind, and that is not said, while the same one half seen is an item.
- **Breaks:** dn2z24 ('no item offers an act that would be refused'), 0xnnfv, xh1y8s

## V22 (gap)

- **Where:** `packages/slice/contradiction/contract.ts:1236-1262, 705-740`
- **What:** No refusal stops a conclusion naming a kind that cannot fit the two sides.
- **Evidence:** `TurnedOut` accepts `conflict_of_norms` with `reconciledBy: 'higher'` over two amounts, and `obligation_against_act` naming a money fact as the obligation, which `contradictionOf` then hands to slice/determinations as its criterion. `concludeCandidate`'s codes have none for it, and the comment states no condition.
- **Breaks:** 5h32xe, 537qee, gkan9r

## V23 (gap)

- **Where:** `packages/slice/contradiction/contract.ts:1364-1371`
- **What:** A project is told which side is in conflict, not where that side lies in its own work.
- **Evidence:** `UnseenConflict.side` (and the item) names a claim, passage, rule or amount. For anything but its own conclusion, the member is not told which of the project's questions or legs rests on it, though the package works that out to decide that the project holds the side; `ToDisclose` does give the leg.
- **Breaks:** pqp2ac ('and where it lies in its own work')

## V24 (gap)

- **Where:** `packages/slice/contradiction/contract.ts:184-187, 878-890, 915-921`
- **What:** The assistant is refused `unseenConflicts` but is given the same news by `marksOn` and `tensionsOn`.
- **Evidence:** Those admit the assistant, and the mark `unseen` carries the candidate and the member's project. Either the exclusion means something, and the mark must be left out for the assistant, or it does not.
- **Breaks:** The contract's own promise at startContradiction; pqp2ac, r615w4

## V25 (gap)

- **Where:** `packages/slice/contradiction/contract.ts:796-803, 507-528, 330-345`
- **What:** A judgment of 'no conflict' buries a pair with nobody able to read who gave it or why.
- **Evidence:** A member (or the assistant) may propose `unrelated` over two of the team's claims. The candidate then answers `candidate_unknown` to everyone, `Pair.noConflict` is a bare boolean, and `candidates` gives a count. The assistant's later judgment writes nothing over it. A member who might disagree sees neither author nor reason, so has nothing to judge the burying by.
- **Breaks:** xx89t3 and qwvnyq (attributed, never silent), 0xnnfv; n6qh7z forbids showing it AS a tension, not telling how it was judged
