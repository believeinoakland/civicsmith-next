# `slice/inquiry`: blind check of the contract

22 December 2026, branch `claude/contract-inquiry`, commit `977da7e`. Read: the package's 15 keys, their groups' members and every entry cited, the coding, commenting and words standards (the test standard by its titles, since there is no test), `contract.ts`, the notes and the report. Of the dependencies' contracts, `slice/basis` and `kernel/work` nearly whole, and of the others the items used here. There is no `src/` and no test to judge, as the mode allows. Three probes of my own were run, over `slice/basis`' arithmetic and form, and over the citations. No package test, type check or lint was run; the builder's report of them is taken as given.

39 findings: 15 defects, 22 gaps, 2 standard. The first five matter most to an implementation, V7 to V10 to what members are told.

## V1 · defect

**Where:** `packages/slice/inquiry/contract.ts:1673-1702`

A version that another was derived from can never be expunged. The versions derived from it still name it, `slice/basis` then refuses the whole document (`version_origin_refused`), and the contract's own check that no held version has changed forbids clearing `derivedFrom`. Deriving one version from another is the ordinary case, and no refusal code names it.

**Evidence.** Probe: a basis with versions `first` and `second` (derived from `first`) reads; with `first` taken out, `readQuestionBasis(..., "held")` answers `basis_refused`, `version_origin_refused` at `second`. Fix: `slice/basis` needs a way to hold an expunged origin (a tombstoned name), or the act takes the descendants too and says so.

**Breaks:** 9vk4q9, 2tmbhk, tkrc1g; `slice/basis` `VersionOriginRefused`

## V2 · defect

**Where:** `packages/slice/inquiry/contract.ts:1673-1702 against 479-504, 692-719, 668-673`

What a divided question shows now can never be expunged. The act removes only what is "shown no longer", the rest being "reworded, changed or withdrawn first"; but `rewordQuestion`, `changeLeg` and `withdrawLeg` all refuse `question_divided`, for good. Words or notes that are unlawful to hold stay for ever. The act also names no route for a wait's texts, a held suggestion's words, or the `why` of a surfaced question.

**Evidence.** The refusal lists, read together. No act of the contract changes or removes a wait's `what`/`from`/`note`, or `SurfacedFrom.why`; a suggestion is only set aside, and kept.

**Breaks:** 9vk4q9, 2tmbhk, etn4a5

## V3 · defect

**Where:** `packages/slice/inquiry/contract.ts:334-340, 642-655, 819-845`

`seen` can pass over what a member never saw. `citeLeg`, `withdrawLeg`, `changeLeg` and the other acts take no `seen` but answer the new one. If Ben cites a leg after Ann read the question and Ann then cites hers, the `seen` she is answered covers Ben's leg, which nobody showed her. Her `groupLegs`, `concludeQuestion` or `divideQuestion` with it is accepted, though `Seen` promises "nobody groups, divides, clears or concludes over something they have not seen".

**Evidence.** `QuestionWritten` = `{ question, seen }`, "how it stands now". Fix: an act that takes no `seen` answers none, or takes one and answers whether something else moved meanwhile.

**Breaks:** 343836; contract lines 334-336

## V4 · defect

**Where:** `packages/slice/inquiry/contract.ts:1180-1202, 1132-1169`

A rejected version can come back with a circle, or with what may no longer be cited. The circle check leaves rejected versions out. `moveVersion` back to `considering` or `accepted` has no `circle_found`, and only `target_retired`. `writeVersion` derived from a rejected (or any older) version copies its legs with no refusal of a target at all: no `circle_found`, `target_retired`, `acceptance_absent` or `connection_underived`. The promise that no chain ever closes then holds only by an undeclared failure of the write.

**Evidence.** startInquiry's check (lines 253-255) covers "versions not rejected". Example: A's version v rests on B; v is rejected; B then cites A, which is allowed; v is moved to `considering`.

**Breaks:** hhkkv6, 1zq178, tzstsc, 19f91f

## V5 · defect

**Where:** `packages/slice/inquiry/contract.ts:1526-1560, 2100-2111, 2256-2286`

Concluding on a member's own version also accepts it, and accepting confirms its `rests_on` edges, yet `concludeQuestion`, `concludeFor` and `acceptOwnVersion` have no code for a target retired since the version was written. `moveVersion` to `accepted` does (`target_retired`). So either the record's gate fails without a declared code, or the act that concludes cites what the team retired.

**Evidence.** Compare the refusal lists of the four; edges, lines 248-250.

**Breaks:** qcd0r4, 1zq178, vtsr1n, 19f91f

## V6 · defect

**Where:** `packages/slice/inquiry/contract.ts:1526-1560, 1636-1669, 2256-2286 against 174-187`

Nothing says what happens when a question set aside is concluded or divided. By `INQUIRY_TYPES`, `deferred` and `dismissed` go only to `open` or to each other, so both moves are illegal; `concludeQuestion`, `concludeFor` and `divideQuestion` declare no code for it.

**Evidence.** The transitions as listed in lines 176-178, against the refusal unions.

**Breaks:** c9dcdt, 19f91f

## V7 · defect

**Where:** `packages/slice/inquiry/contract.ts:2126-2159`

`chainOf` hands out the very origins it says it withholds. "No origin it compared is in the answer", but `FindingResolved.independence` is `slice/basis`' `Independence`, whose `shared[].through` is a list of `Origin` with its `ref`: the person, source or document two sets of reasons share, a confidential source or the author of a hidden account included.

**Evidence.** Probe: `independenceOf` on two grounds sharing a person answers `"through":[{"kind":"person","ref":"ENT-confidential-source",...}]`. Fix: give `OriginsShown`' form, kinds alone.

**Breaks:** 2s39kf, 2x4bv8; `slice/basis` `Origin` ("never published"); contract line 2154

## V8 · defect

**Where:** `packages/slice/inquiry/contract.ts:994-1017, 944-978, 932-940, 2084-2090`

An answer of strength tells more of a withheld leg than `withheld`. `hunches` counts hidden hunches too, so the difference from those shown is their number. `needed` or a ground whose only legs are hidden is still answered, with its letter and `setBy: null`, which tells that a hidden leg supports the claim, on which axis, at what letter and in which set. `beneath` names questions and legs with no rule for one the caller may not see. `VersionStanding.legs` is a whole count with no mark that some are withheld. The header promises "no id, kind, role or number".

**Evidence.** Probe: a visible leg at B in a set, two hidden hunches and a hidden needed leg at C: `hunches: 2`, `needed: {letter: "C", setBy: 3}`. One letter for everyone (choice 22) needs the axis answer, not these parts. `ungraded`, `undeterminedAt` and `origins.shared[].first/second` need the same rule stated.

**Breaks:** aqdamk, m3nb22; contract lines 18-20

## V9 · defect

**Where:** `packages/slice/inquiry/contract.ts:1842-1859, 1067-1090`

A run over a hidden project is told to the whole team. `QuestionOrigin` for a machine's question gives `run` and `why` unfiltered (only instances and questions are left out), and `takeUpQuestion` makes a question surfaced in a hidden project the team's. `VersionListed.suggested.run` does the same for a version suggested on a shared question from such a run, whose words also come from that project's work: choice 19 protects a surfaced question and not a suggested version, which is listed to everybody at once.

**Evidence.** `run: RunId | null` is `null` only for no run; no comment says `null` where the caller may not learn of the project. `suggestVersion` says nothing of the run's context. Fix: `run` is `null`, as `askedIn` is, where the caller may not learn of the project; a suggestion made in a hidden project's run is seen only there until a member acts.

**Breaks:** 2x4bv8, m3nb22, wtjztg

## V10 · defect

**Where:** `packages/slice/inquiry/contract.ts:464-477, 531-544`

`takeUpQuestion` is declared `reversible`, though for a question held to a hidden project it opens it to the team for good. `makeTeamQuestion`, the same effect, is `reasoned` and never undone, asks for a reason and `seen`, and refuses `rests_on_limited`. By taking up, a member opens the words, `why`, legs already cited (`citeLeg` admits a `surfaced` question), notes and history with no warning, no `seen` and no such refusal.

**Evidence.** The two declarations side by side; `Weight.neverUndone` in `kernel/ops`. A leg on a limited question, cited while the surfaced one was limited, would leave a team question resting on a limited one, which `RestsOnLimited` forbids.

**Breaks:** jzwjqt, 343836, m9mq7p

## V11 · defect

**Where:** `packages/slice/inquiry/contract.ts:527-544, 1861-1877, 2229-2255`

Some limited questions can never be made the team's. The act admits "the member who asked it", or an owner once the asker has left. For a question the machine surfaced in a member's own private matter and that member took up, `askedBy` is `null`, so there is no asker to admit and none who left: `not_the_asker` for everybody. Who counts as asker is also not said for a question made by dividing or opened by another package.

**Evidence.** `QuestionListed.askedBy`: "`null` for one the machine surfaced"; `takeUpQuestion` leaves it limited where the project is the member's own matter.

**Breaks:** m9mq7p, 79rgdn

## V12 · defect

**Where:** `packages/slice/inquiry/contract.ts:2229-2255 against 415-435; 2256-2286, 2100-2111`

A question opened through another package skips the warning about a private person. "A question a member's act opens is opened as `openQuestion` opens one", but `OpenedFor` has no `acknowledged` and `openFor` no `person_unacknowledged`, nor `capability_missing`. So a contradiction, requirement or proposal naming a person in no public role becomes a question with no warning at the act. `concludeFor` and `acceptOwnVersion` also lack `capability_missing`.

**Evidence.** The argument types and refusal unions of the three items.

**Breaks:** q7x94s, bc7et1; contract line 2244

## V13 · defect

**Where:** `packages/slice/inquiry/contract.ts:1034-1051`

`whatIf` is offered so that a member "looks before they group": it answers the strength of any grouping before anyone has authored one. The canon asks for the structure before the strength is shown, and says that the member is asked for consequences, never for the structure. `strengthOf` likewise shows every letter while the structure is `not_stated`, with nothing said of how the page meets the order.

**Evidence.** The doc comment's own words. The "if this leg were wrong" half (`without`) is what the entry asks for; `grounds` before any grouping is what it forbids. Fix: allow `grounds` only once a structure is stated, or raise the change to the entry.

**Breaks:** 7t05mf; vcecev ("Structure authored before strength is shown")

## V14 · defect

**Where:** `packages/slice/inquiry/contract.ts:1458-1475, 1493-1514`

The conclusion of a limited question is put under the wrong lens. `applyStatement` reads a question limited to a project under that project's lens, the claim of its own conclusion included. A question's own conclusion is made "under the team's adopted statements alone". `OwnConclusion.lens` does not say which it is.

**Evidence.** `slice/bias` cites the entry on `lensFor` for a `null` project. The entry is not cited here. Fix: the claim is always judged under the team's lens; or the entry is changed first.

**Breaks:** ys7v6q

## V15 · defect

**Where:** `packages/slice/inquiry/contract.ts:1438-1447`

`AppliedHere` promises "the project whose lens it was in force in, `null` for the team's" and has no such field. For a limited question the reader cannot tell whose lens a recorded statement came from.

**Evidence.** Fields: `statement`, `effect`, `fingerprint`, `by`, `at`.

**Breaks:** e0bzrd, xh1y8s

## V16 · gap

**Where:** `packages/slice/inquiry/contract.ts:1564-1576, 1596-1615, 692-719`

Three acts that overwrite a judgment take no `seen`. `reopenQuestion` may undo a newer conclusion than the one the member read (concluded, reopened and concluded again meanwhile). `setQuestionAside` may dismiss a question whose words or legs just changed. `changeLeg` rewrites role, letters, hunch mark and note together, so of two members changing one leg the later silently undoes the earlier. The rule given ("one that judges a question as a whole takes `seen`") covers the first two.

**Evidence.** Refusal unions: none has `question_moved`. CLAUDE.md, rule 7.

**Breaks:** 343836

## V17 · gap

**Where:** `packages/slice/inquiry/contract.ts:662-719, 1132-1169 against 817-845`

A published finding can be regrouped without being reopened. `groupLegs` refuses `in_published_case`; `changeLeg` moving a leg to the other side takes it out of its set, `withdrawLeg` then `restoreLeg` puts it back in no set, and `writeVersion` groups at will, all with no such refusal and, for the first two, no word that the grouping changed (`regrouping_unexplained`).

**Evidence.** The refusal unions; "leaves its set of reasons" (line 695), "in no set of reasons" (line 676).

**Breaks:** ddfese, 7t05mf

## V18 · gap

**Where:** `packages/slice/inquiry/contract.ts:675-690, 1365-1384, 1391-1419, 1132-1169`

The mark of a hunch can be lost without clearing it. `clearHunch` is said to be the only way off, but nothing says that the mark goes along when a leg is narrowed, moved to a newer copy, restored after being withdrawn ("judged as a new one is"), taken into a version or carried by a division. Withdrawing a hunch and citing the same passage again with a stated D also ends the debt with no showing that anything supports it.

**Evidence.** `restoreLeg` takes no `hunch`; `narrowLeg` and `adoptNewerCopy` say what becomes of the letters and not of the mark. Fix: say that the mark always stays with the leg, and that a leg withdrawn as a hunch comes back as one.

**Breaks:** nemf46, crekvg, h3n85m; contract lines 694, 721-723

## V19 · gap

**Where:** `packages/slice/inquiry/contract.ts:727-733, 1879-1904, 901-930`

A hunch cleared as `holds_without` "stays on the question, listed as a hunch that was cleared", but no read lists it: `BasisShown.legs` are the basis' legs, `QuestionShown.hunches` those it holds, and only the history has the act.

**Evidence.** The types, read field by field.

**Breaks:** crekvg, 45sfcp

## V20 · gap

**Where:** `packages/slice/inquiry/contract.ts:847-930, 623-631, 559-566`

What connection a leg earns is said for passages alone. For the other seven kinds (another question, a published or imported finding, a standard, a calculation, an occurrence, a derived connection) nothing says which bounds are read, nor whether a member may state D there: the exception speaks of "the passage". `slice/basis` bounds a leg on a finding by its own connection letter, so two implementations would grade the same question differently. How a leg is earned is this package's stated duty.

**Evidence.** `ConnectedThrough` "for a passage alone"; the notes, 18, speak of a law only as a passage. `BoundKind` has `held_text`, `trigger`, `assertion` and `weaker_end`, none mentioned here.

**Breaks:** 8r795h, 2sj13a, 4r3bz2, fh4g7b

## V21 · gap

**Where:** `packages/slice/inquiry/contract.ts:559-566, 585-589`

A member's D on connection is accepted where the record "cannot tell", and then never counts. An untold bound leaves a content leg inert whatever letter stands beside it. The member is let state a letter that does nothing, with no word of it.

**Evidence.** Probe: `own.connection` of `edge: null` and `stated: D` answers `{"state":"inert","why":"not_established"}`. Fix: say that a D stated so stands as the only bound, or refuse it where the record cannot tell.

**Breaks:** 55n1ah, wpkmfe; `slice/basis` method, step 1

## V22 · gap

**Where:** `packages/slice/inquiry/contract.ts:874-899, 994-1017, 1493-1514`

A strength may rest on what is gone and not say so. No item says what each `LegCondition` does to what the leg counts (a withdrawn edition, an acceptance ended, a passage out of use, a question set aside). `StrengthShown`, `OwnConclusion` and `QuestionListed` carry no condition, so a letter resting on a withdrawn edition reads like any other, and only `readQuestion`'s and `readVersion`'s legs tell. `concludeQuestion` does not tell the member either.

**Evidence.** Only `Earned.withdrawn` is settled, by `slice/content`. `chainOf` says "as things stand" and no more. Fix: a table of conditions against `unread`, inert or still counted, and the conditions beside a strength.

**Breaks:** z5zsfd, zj8j2j, 75741y, 656z9m

## V23 · gap

**Where:** `packages/slice/inquiry/contract.ts:2139-2163`

`chainOf` leaves each caller to hide what the call may not see, and does not say what that is. `whole` is one flag over the chain, joining "could not be read" and "is not seen"; no finding, leg, ground or hunch is marked. Projects, case preparation and determinations would each have to resolve the sight of eight kinds of target again, against rule 1 of the package.

**Evidence.** `Chain`, `FindingResolved`, `HunchHeld`: no sight field. Fix: mark each leg and finding `seen: boolean`, and keep apart what could not be read.

**Breaks:** aqdamk; CLAUDE.md, rule 1

## V24 · gap

**Where:** `packages/slice/inquiry/contract.ts:2113-2125`

`ChainAsked.credits` is keyed by content address alone. The same bytes held as two documents give one address in each, so one level of credit covers two passages with different sights and, for observations with the same words, different authors.

**Evidence.** `slice/content` `PieceNamed` (contract.ts:218-222) names a piece by document and address for this reason. Key by both, or by the leg.

**Breaks:** 2s39kf, 72kdx3

## V25 · gap

**Where:** `packages/slice/inquiry/contract.ts:353-360, 509-523, 531-544, 1874, 867-872`

A limited document may be a subject of a limited question, and opening the question shows it. `subject_unknown` refuses such a document only while the question is not limited. After `makeTeamQuestion` or `takeUpQuestion`, `about` and `LegShown.through[].subject` name it to everybody; neither says that a subject the caller may not see is left out. "What it rests on keeps its own sight" speaks of legs.

**Evidence.** `Subject`, `QuestionListed.about`, `Question.about`, `ConnectedThrough.subject`: no rule of sight.

**Breaks:** wtjztg, m9mq7p, aqdamk

## V26 · gap

**Where:** `packages/slice/inquiry/contract.ts:444-460`

`surfaceQuestion` adds to "the question already surfaced" without saying that it must be one the call may see. Otherwise the same words raised in two runs answer `already: true` and join, telling one run of the other's hidden question and adding instances there. `openFor` says it ("that the call may see"). Nor is it said what happens when that question was dismissed, divided or taken up, or when instances pass 200.

**Evidence.** The doc comment, against line 2243.

**Breaks:** m3nb22, 2x4bv8, w4t96y

## V27 · gap

**Where:** `packages/slice/inquiry/contract.ts:13-15, 449, 1067-1090; docs/engineering/slices/contracts/inquiry.md:32, 56, 111`

A question surfaced from a hidden project's run is held to that project. The settled entries name one exception to the team's sight, a question asked in a member's own private matter, and say "every other question is the team's from the moment it is asked". The contract adds a second by the session's own decision, before the canon says so. The reason (2x4bv8) is sound, but members would meet it, and the notes answer "Truly Bob's: none" while calling it one of the two nearest.

**Evidence.** m9mq7p, ws55pr and wtjztg as shown today; the notes, 19 and T2. Fix: fold the exception under the delegation with its reason, or raise it, before anything is built on it.

**Breaks:** m9mq7p, ws55pr, wtjztg

## V28 · gap

**Where:** `packages/slice/inquiry/contract.ts:1132-1169, 1067-1090`

An account that left out a leg its author could not see is not marked. `withheld` is answered once, to the author; `VersionListed` holds nothing of it. The leg left behind may be the one that cuts against the claim, or the weakest. The version then reads stronger than the basis it came from, and is accepted and concluded on with no word to those who can see the leg.

**Evidence.** `writeVersion` answers `withheld`; `versionsOf`, `readVersion` and `versionStanding` have no field for it. A mark shown only to those who may see the leg would tell nobody else.

**Breaks:** 7t05mf ("never strengthened by omission"), 1vfvys

## V29 · gap

**Where:** `packages/slice/inquiry/contract.ts:1171-1202, 1283-1317, 1053-1065, 1132-1169`

The life of a suggested version is not closed. `moveVersion` may take one into consideration, which writes it to the document: is it then decided, still open, and taken up how? `acceptSuggestedVersion` afterwards, edited, would write a second one. `moveVersion` on one set aside has no code, though it "is never taken up" and other rejected versions move back. And `version_name_refused` and `versions_over` count suggestions the caller may not see, so they tell of them.

**Evidence.** `VersionUndecided` covers only a suggestion "no member has decided on". `openSuggestedVersions` leaves out one that names what the call may not see.

**Breaks:** b386fv, ak61a3, m3nb22

## V30 · gap

**Where:** `packages/slice/inquiry/contract.ts:1214-1256, 1286-1307, 600-603`

`suggestVersion` and `acceptSuggestedVersion` (whose legs may be edited) declare no `legs_over`, though a version holds at most `LEGS_MAX`. Nor is it said what an assistant's `limited: true` gets, "which only a member says".

**Evidence.** The refusal unions against `LEGS_MAX`.

**Breaks:** 19f91f; contract lines 602 and 1218

## V31 · gap

**Where:** `packages/slice/inquiry/contract.ts:2021-2047`

The notice of a newer copy may have nobody to go to. It goes "to the member who cited it alone". A leg of a machine's version accepted as proposed is the machine's (`by: machine`), and a citing member may have left the team. In both cases the passage changed under a live leg and nobody is told.

**Evidence.** `acceptSuggestedVersion`: "as proposed, the version stays the machine's". `activeMember` is among the start's readers and not used here. Fix: the member who accepted it; and a stated fallback.

**Breaks:** 07z04q, 0tm14p, rmtb4v

## V32 · gap

**Where:** `packages/slice/inquiry/contract.ts:2194-2214, 509-523, 1673-1702`

What stands on a question is not told of two changes. Tying or untying a subject changes what every passage earns, in frozen versions and published findings too; `QuestionChanged.what` has no value for it. Expunging a version promises that a project standing on it "is told", and the feed only has "a version's state". `tieSubjects` also asks for no reason though it can lower or raise a concluded finding.

**Evidence.** `what: "words" | "state" | "conclusion" | "basis" | "version"`, with the comment above it.

**Breaks:** z5zsfd, frcdtw

## V33 · gap

**Where:** `packages/slice/inquiry/contract.ts:1704-1719`

`questionsExpungedUnderHold` answers no ground, no member, and not whether the hold stood or could not be asked. When the ground is that the material is unlawful to hold, whoever placed the hold and the administrators are to be told; the holds' package cannot tell which entries those are.

**Evidence.** The like item of `slice/content` (contract.ts:1018-1032) gives `ground`, `by` and `hold`.

**Breaks:** 5qbxm3

## V34 · gap

**Where:** `packages/slice/inquiry/contract.ts:1936-1961`

The question's history leaves out what the canon puts in it: every set-aside and restore of a document captured for the question. It also has no act for a wait set or answered, or for a suggestion set aside.

**Evidence.** `QuestionAct.did`. `intake/capture` offers `asideActsOf` "for the question's own history"; `QuestionShown.documentsAside` is described as the documents set aside now.

**Breaks:** 46dfe4, 5sa174

## V35 · gap

**Where:** `packages/slice/inquiry/contract.ts:642-655, 804-808, 1539-1545, 692-719`

Texts that a machine may have drafted carry no draft mark: a leg's note, why a set of reasons is enough, a falsifier. The falsifier is in the signed bytes of a published case, which names the parts that began as machine drafts. Questions, rewordings and versions do carry the mark.

**Evidence.** `kernel/work` `DraftMark`: "Every package that keeps text a machine may have drafted keeps this mark, or `null`, beside the text". Harvest map §6 item 310.

**Breaks:** 0xnnfv; `kernel/work` `DraftMark`

## V36 · gap

**Where:** `packages/slice/inquiry/contract.ts:1724-1788, 1732-1743`

A member cannot read back the reminder they asked for: no item answers it, `WaitShown` included, though it is "seen by them alone". And a reminder's To-do "leaves by `answerWait`", which ends or moves the wait for everybody. Answering a wait already `ended` has no code, and `until` with `over: true` is not said to be refused.

**Evidence.** The types and refusal unions of the three acts.

**Breaks:** sfza3r, fa7ast

## V37 · gap

**Where:** `packages/slice/inquiry/contract.ts:261-285`

The consumers do not say how work beyond a batch is ordered by what it serves (an objective's open gap, an aspiration, then the longest waiting). Only the last is cited (`n8zqgv`), and the start takes no reader that could tell. `d9hd76` is a key of the package.

**Evidence.** `InquiryStart`; `slice/bias` has `registerWorkOrder` for this.

**Breaks:** d9hd76, pnt2q9

## V38 · standard

**Where:** `packages/slice/inquiry/contract.ts:241-246 against 1780-1788, 2049-2058`

The general rule on callers contradicts items. "Every authored op a session of a member who holds contribute", but `remindMeOfWait` "needs no capability"; "every op that looks admits a member's session and the assistant", but `newerCopiesNoticed` refuses `not_a_session`. Whether the assistant may ask for a notice addressed to one member is left open.

**Evidence.** The two sentences against the two refusal unions.

**Breaks:** xh1y8s

## V39 · standard

**Where:** `packages/slice/inquiry/contract.ts:1391-1393, 1458-1460, 1879-1881, 1136-1138, 1562`

Comments left unwrapped after an edit (165, 182 and 137 characters where the file keeps about 120), one broken short, and a sentence that does not read: "in no published case that nobody has reopened it since".

**Evidence.** Counted by script. All citation titles were compared with the canon by the same script: none differs. No old id, TODO or process text was found.

**Breaks:** xh1y8s, 253mer
