# Blind check of the contracts of `slice/determinations` and `slice/action`

22 December 2026. Read against the canon entries the packages implement and cite, the four standards groups, and the contracts of their dependencies. Neither package has code or tests, so nothing was run but `biome check` on both folders, which passes. Every citation's title matches the canon. Findings come from reading; no probe was needed to show a type that can't hold what its comment promises. The notes were read last, to see what the builder had already decided.

Where litigation holds stand, and that they fill the kernel's slot, agrees with the canon: `w16ang` implements `g6bcrb`, `holdCheck` has the type of `HoldCheck`, and it answers `null` when it can't read.

## V1 (defect)

**Where:** `packages/slice/action/contract.ts:506-508, 520, 690`

`KindClaimsNothing` refuses a breach claim on every records request, request for comment or thanking kind, by its kind. A member who finds that the text of such a request does assert a breach, and resolves it as the canon says by treating the act as a breach claim, is refused, and has no other way to record it with its determination or ground.

**Evidence:** `createAction`, `changeWithReason {set:'claims_breach', claims:true}` on kind `request_for_comment` can only answer `kind_claims_nothing`. The doc comment cites v54d2e, which classes by text, not by kind.

**Breaks:** v54d2e (classed by what their text does); v0sc9r (treat the act as a breach claim; nothing refused for wording alone)

## V2 (defect)

**Where:** `packages/slice/action/contract.ts:2026-2044`

`outwardActs` gives a case's risk as the strictest a member stated of the actions that claim a breach. It leaves out the kind's tier, and is `undetermined` only when no action has one. So a kind the profile puts at `not_without_counsel`, stated `file_freely` by a member, is published as `file_freely`; and one action stated `file_freely` beside another nobody judged is published as `file_freely`.

**Evidence:** Compare `TierShown.governs` (418-428), which takes the stricter. The published form drops both the profile's tier and the undetermined one.

**Breaks:** bdt86h (the stricter governs; undetermined is never read as tier 1); pnhs15; 11j3g7

## V3 (defect)

**Where:** `packages/slice/action/contract.ts:1625-1636, 186-215, 324`

A hold on a case can't be placed as promised. (a) `HoldOnAsked` takes 'one being drafted, by its id', but `HoldOn.case` is an `Id<"CASE">`, and a draft has a `DRAFT` id until it is prepared. (b) `ActionStart` holds no publication handle and no reader that resolves a case, its sight or its project, though `placeHold`, `litigationHolds` and `HoldOn` need all three; only the type `CaseUnknown` is imported.

**Evidence:** `case-drafts/contract.ts:110`: 'It is never a case's: a case has an id only once it is prepared.' None of the handles in `ActionStart` (determinations, inquiries, steps, docket, norms, time, entities, organisations, obligations) offers a case's project. The notes name no such need.

**Breaks:** zvg7vw (a case may be held); rab5ae

## V4 (defect)

**Where:** `packages/slice/action/contract.ts:1553-1589, 957-973`

Pressure recorded outside any action can't open a question. `askFromAction` needs an action and `ArisenAsked` an entry; nothing takes a `PressureId`. Nor can such pressure be corrected or said to be none, as `markPressure` allows for a reply.

**Evidence:** `recordPressure` answers an id that only `pressures`, `HoldFromAsked` and `expungeFromAction` accept.

**Breaks:** 756rbf (on a received entry or outside any action, and can open an inquiry of its own); z6r80t (act: open an inquiry from pressure); xh9rrm

## V5 (defect)

**Where:** `packages/slice/action/contract.ts:826-849, 1034-1061`

A reply doesn't say who made it. A response may be a press quote, a report or a decision by somebody other than the addressee, but `ReceivedAsked` and `EntryShown` hold no speaker, and `responsesOf` answers 'every reply of that office'. A newspaper's or another body's words recorded on the action are then listed and counted as the office's.

**Evidence:** `recordReceived` promises to record it 'whoever said it and wherever it was found'; `EntryShown.by` is a sending's means only, and `came` tells only where it was found.

**Breaks:** jz96b0; j7jxx2; ypzfpq (responses of one body shown as facts, with counts)

## V6 (defect)

**Where:** `packages/slice/action/contract.ts:1525-1543`

`acceptForAction` takes no `seen` and has no `ActionMoved`, though it does what `changeWithReason` and `changeAction` do: it replaces the whole list of laws, the risk or the whole list sought. A proposal made before another member changed the laws, taken up as proposed, overwrites that change silently.

**Evidence:** `changeWithReason` (682-697) and `changeAction` (636-654) ask for `seen`; `Acceptance` carries only `proposal` and `taken`. `layOutReply` (923-931) likewise replaces 'any layout before' with no base.

**Breaks:** 343836 (a write over a stale base is never silently applied); the contract's own `ActionMoved` promise (311-314)

## V7 (defect)

**Where:** `packages/slice/action/contract.ts:1136-1145`

Between the earliest and latest date an uncertain deadline may fall on, a dated entry reads `pending`, as a deadline still to come. The canon wants it to read 'possibly overdue: undetermined', with why. `ClockStands` has no such value, and `undetermined` is defined as a date that can't be told.

**Evidence:** 'Where the date is uncertain it has passed only once the latest it may be has': before that nothing but `pending` fits.

**Breaks:** rctqk2; 8ghvb1

## V8 (defect)

**Where:** `packages/slice/action/contract.ts:1234-1243`

`deadlinesFile` says nothing of an uncertain date, a calendar no member confirmed, or a date that no law sets. It answers only how many entries have no date. A calendar entry on one day then shows as certain what is not, and the other side's stated day as if it were the law's.

**Evidence:** Return is `{file, asOf, undated}`; the doc comment promises only 'pending dates' and the instant it was made.

**Breaks:** ppmm1n; 3x3dej (the other side's deadline is never presented as a legal one); swbmf2; qmmacp

## V9 (defect)

**Where:** `packages/slice/action/contract.ts:1692-1706`

`beforeReleasing` tells of holds the caller may not see. `elsewhere` says outright that an unseen hold covers some of it, and `freesInbox: false` tells a member who sees no other hold that one stands somewhere. Placing a hold on a hidden project therefore changes an outsider's answer.

**Evidence:** The file's header (12-16) promises that such an action's holds are 'left out of every list, count and refusal'. Notes 31 decides a like tradeoff for administrators alone, and not this one, which any member meets.

**Breaks:** yw3b6b; m3nb22 (creating or changing a hidden project leaves an outsider's answers unchanged)

## V10 (defect)

**Where:** `packages/slice/action/contract.ts:1387-1406`

The short form an invited member sees gives the project's own words. `ActionOutline.to` leaves out only the press form, so an undetermined addressee carries `why`, a member's reasoning (`Written`, with its act and draft mark). It also lists planned actions: `state` may be `planned`, while the read promises 'nothing prepared, weighed or planned'.

**Evidence:** `Exclude<Addressee, {is:'press'}>` keeps `{is:'undetermined', why: Written}` and `{is:'audience', described: Written}`.

**Breaks:** 7cvd5p (excludes the project's own content and analysis); 9k444v

## V11 (defect)

**Where:** `packages/slice/action/contract.ts:650, 1156-1160, 1295, 1557, 436-441, 478-480 (with 1811-1844)`

Words that `expungeFromAction` promises to remove 'wherever they show' have types that can't show them removed. Required strings with no `null`, act or draft mark: `ClockShown.says`, `ActionListed.name`, `LawShown.citation`, `PressureShown.note`, `OverrideGround.cites`, `what` and `when`, and partners' and addressees' `role`. What a proposal drafted of a date or a citation also loses its machine-draft mark.

**Evidence:** `Written.words` (302-303) is `null` once expunged; these fields are not `Written`, and no text says what they read afterwards.

**Breaks:** 2tmbhk; d5kpaf; 9vk4q9; 711200

## V12 (defect)

**Where:** `packages/slice/action/contract.ts:766-784, 995-1001`

`recordSent` may take a receipt with nothing that shows it, but `EntryShown.receipt.held` is always a `HeldAs`. An implementation would have to make up what shows the receipt, or pass the letter off as proof that it arrived.

**Evidence:** `ReceiptAsked` has no `held`; `recordReceipt` (895-900) asks for one beside it.

**Breaks:** 6yqh7m (receipt is a fact, how and when); 687gyk

## V13 (defect)

**Where:** `packages/slice/determinations/contract.ts:1018-1033`

The doc comment of `CureShown` states the opposite of what is meant: 'One whose curing determination is live no longer says so in `stands`.' Read as written, every good cure reads `stands: false`, and `breachEnded.cured` is never true, so no escalation could end on a cure.

**Evidence:** Lines 1018-1020.

**Breaks:** gvzb94 (cures); xh1y8s (the comment is the promise)

## V14 (defect)

**Where:** `packages/slice/determinations/contract.ts:803-805, 846-864, 980-990`

An assessed extent has no unit. `measuredIn: 'time'` doesn't say hours, days or months, and `count` doesn't say of what. The member can't state it, and `consequencesOf` adds 30 (days) to 4 (hours), or closures to inspections, as one total 'of one state, unit and currency'. No code refuses a computed figure whose own unit or currency differs from `measuredIn`.

**Evidence:** `ExtentAsked` assessed is `least`, `most`, `how`, `restsOn`; `ConsequenceTotal` is keyed by `measuredIn` and `currency`. The old code refused `UNIT_MISMATCH` (`consequences/index.mjs:769`).

**Breaks:** 34yx72 (states the measure); the package's rule 3 (no total over two units); 5f7ksw

## V15 (defect)

**Where:** `packages/slice/determinations/contract.ts:1174-1187, 1094-1097; packages/slice/action/contract.ts:2081-2085`

The team's own act passes as evidence of a success's cause when it is given as a question. Evidence is a piece or a question, and the reader answers only which 'is the document of something the team sent'. A question whose answer rests only on the team's own letter reads as evidence other than its own act. `OwnActsReader` also speaks of 'an action' as evidence, which `Evidence` can't name.

**Evidence:** `Evidence = {piece} | {question}` (292); `ownActsReader` promises an answer for documents alone.

**Breaks:** 6zes3v; zs5006

## V16 (gap)

**Where:** `packages/slice/action/contract.ts:529-548, 656-660, 1331`

Whether a reply is owed is never asked at the start and its first value is stated nowhere, yet `ActionShown.replyOwed` is a plain boolean. If it starts true, a press release or a letter to an audience moves to `awaiting`, and silence can be recorded as non-response before anybody said that a reply was owed.

**Evidence:** `ActionAsked`'s comment says what risk and laws start as, and not this. `boolean` can't say that nobody stated it.

**Breaks:** 5j4vm2; 3c0nw4 (never a default); 8ghvb1

## V17 (gap)

**Where:** `packages/slice/action/contract.ts:901-909, 163-170, 359-361`

What a taken-back entry undoes isn't said. If the only sending is taken back, the action stays `awaiting`, though `planned` means that nothing was sent and no move leads back to it; whether `AddresseeFixed` still holds is unsaid. The dated entry it carried (`next`), and one whose basis is that entry, have no state in `ClockStands`: 'no date runs from it' fits neither `nothing_owed` (a canceled event) nor `undetermined`.

**Evidence:** A sending recorded on the wrong action can't be fully put right.

**Breaks:** 59z3wa; c9dcdt; the contract's own promise ('counts for nothing from then on')

## V18 (gap)

**Where:** `packages/slice/action/contract.ts:716-726, 852-855, 1873, 1225-1227`

Ending an action silences the member's own reminder: 'Ending it leaves its dates as they stand and reminds of none of them.' The item's text makes no such exception, so the two disagree. Whether a late reply recorded on an ended action reopens it is also unsaid: 'It moves the action to `active`' is unconditional, while 720 speaks only of `active` and `awaiting`.

**Evidence:** dt26kx has no exception for an ended action; resolving is a member's act.

**Breaks:** dt26kx (fires as asked); 6yerxn; mqv3vn

## V19 (gap)

**Where:** `packages/slice/action/contract.ts:564-582, 1209-1212`

`beforeStarting` promises to show 'how long the law leaves' for a breach claim with no determination, and can't. A rule's date counts from an anchor, and a proposed date counts 'from what its correspondence holds'; an action not started holds none, and `ActionAsked` names no event or day. Every such date reads undetermined exactly where the window matters.

**Evidence:** `DueAsk`'s rule form needs `anchor: {at} | {event}`; `BasisAsked` has no event.

**Breaks:** c1m51v (the window is shown beside the refusal)

## V20 (gap)

**Where:** `packages/slice/action/contract.ts:1811-1815, 1573-1589`

What an expunging does with material that belongs to no action or project isn't said. The confidential ground waits 'while a litigation hold covers the action', which says nothing of pressure recorded for the whole team. The canon has such material counted as covered while any hold stands in the team, so a builder could remove it under a standing hold.

**Evidence:** `expungeFromAction` takes `{pressure}`; `recordPressure` takes `project: null`.

**Breaks:** 5qbxm3 (last sentence)

## V21 (gap)

**Where:** `packages/slice/action/contract.ts:1697-1707, 1659-1664`

`beforeReleasing.frees` can't name most of what a release frees. It is a list of `HoldOn` (action, entry, case, project), while a hold covers the documents an action's correspondence names, determinations, policies and everything limited to a project.

**Evidence:** The comment promises 'what it covers that no other hold covers, by kind'.

**Breaks:** 7vkb7r; the contract's own promise

## V22 (gap)

**Where:** `packages/slice/action/contract.ts:1659-1664, 1771-1774`

Two readings of a hold's reach disagree. A hold on a case covers 'what a hold on its project covers', so another case of that project is covered; `publicationHeld(project, B)` answers for a hold 'on either', so a hold on case A doesn't stop case B. And a hold on one action covers every document its correspondence names, while a hold on its whole project isn't said to: a public document cited only by the project's action is kept under the narrower hold and purgeable under the wider.

**Evidence:** Compare the two doc comments.

**Breaks:** rtryvj; rab5ae; 6v3f9w

## V23 (gap)

**Where:** `packages/slice/action/contract.ts:418-428`

A kind the profile puts at `not_without_counsel` reads as governed by `undetermined` until a member states a risk. Nothing is stricter than that tier, so it already governs; `undetermined` hides that counsel must file.

**Evidence:** 'and `undetermined` while the member's is'.

**Breaks:** bdt86h (the stricter governs); 372vkk

## V24 (gap)

**Where:** `packages/slice/action/contract.ts:1355-1370, 1284-1303; packages/slice/determinations/contract.ts:658-673`

Filters and marks can tell of what is withheld. `actions({restsOn})` and `determinations({finding})` aren't said to answer nothing for something the caller may not see: given a hidden determination's id, a visible action that rests on it is listed, which an unknown id would not do. `basisMoved` likewise tells that an unseen determination moved, beside a flag that promises not to say what.

**Evidence:** Neither doc comment says that a filter naming something unseen answers as an id that names nothing. The notes list `basisMoved` as a risk and settle nothing.

**Breaks:** yw3b6b; m3nb22

## V25 (gap)

**Where:** `packages/slice/action/contract.ts:1034-1061`

`responsesOf` promises that 'what one reply led to is shown and not counted', but `ResponseShown` has no field for it.

**Evidence:** Fields: entry, action, asked, came, decided, fee.

**Breaks:** ypzfpq (a chain of responses is shown, never counted)

## V26 (gap)

**Where:** `packages/slice/action/contract.ts:2046-2067`

`OpenRequest` gives how many claims were answered, not what the reply answers, and speaks of one reply where several may have come. A score of '3 of 5' beside an office's reply is what the canon avoids by a line of fact.

**Evidence:** `answers: {answered, of}`.

**Breaks:** havbwy (and what any reply received answers); 37bgcp (nothing rates a reply)

## V27 (gap)

**Where:** `packages/slice/action/contract.ts:785-794, 755-764`

`recordSent` can refuse with `AddresseeRefused`, and no text says when. If it is for an action whose addressee is still undetermined, a letter that did go out can't be recorded, against the contract's own rule 1.

**Evidence:** `AddresseeRefused` (354-358) is defined only for naming an addressee, an outlet, a partner or a copied office.

**Breaks:** package rule 1 (recording what happened is never refused for what it was); xh1y8s

## V28 (gap)

**Where:** `packages/slice/action/contract.ts:1092-1095, 1075-1079`

`LawMissing` is defined for any date that rests on a rule; `ClockAsked` says that only a records request's must name a law. Under the first, a date on a complaint is refused where the second allows it.

**Evidence:** The two doc comments.

**Breaks:** 70tr0q (a records request's due date); 3x3dej

## V29 (gap)

**Where:** `packages/slice/action/contract.ts:1885-1886, 1867-1869`

When a member leaves, only a project's owners are told of their dated entries. For an action made in no project nobody is told, though the contract allows such actions and routes a passed date for them to everybody.

**Evidence:** `MemberLeftCode`'s text.

**Breaks:** fvhdxe

## V30 (gap)

**Where:** `packages/slice/determinations/contract.ts:991-1003, 1308-1315`

`AllAddressed` has overlapping meanings, and escalation ends on it. Every part addressed with one cause unproven is both `addressed` and `undetermined`; an undetermined part nobody spoke of is both `not_addressed` and `undetermined`. A part that measures zero, which a team records to say there was no harm, reads `not_addressed` until somebody also states that no harm was 'addressed'.

**Evidence:** The notes (22) settle the first overlap; the contract, which is the promise, doesn't.

**Breaks:** esbb23; zxxqde; 28jaft; xh1y8s

## V31 (gap)

**Where:** `packages/slice/determinations/contract.ts:536-545, 898-911, 965-978`

What a superseded determination's consequences, statements and cures become isn't said. They stay with the old id, `reviseConsequence` refuses there, and `breachEnded` of the new one answers `none_recorded` and uncured. Correcting one word of a cause would undo the recorded harm of a breach under escalation.

**Evidence:** No text in `supersede`, `recordConsequence` or the notes.

**Breaks:** cyhzyr (one act: determination, consequences, escalation); esbb23

## V32 (gap)

**Where:** `packages/slice/determinations/contract.ts:1191-1244`

A carried outcome that stops being true goes on waiting. `NothingToCarry` judges only at the act, and covers replaced, ended or unaddressed: not a cure that no longer stands, nor harm put right under a determination now undetermined or superseded. Nothing says that `outcomesCarried` drops or marks one replaced or ended later, so an owner could be offered it for publication. Nothing says either how this package learns that an edition states one, on which 'waits no more' rests.

**Evidence:** `OutcomeCarried` has no standing. The notes say that neither `slice/case-document` nor case preparation has a place for it.

**Breaks:** c4q48b; e2accy

## V33 (gap)

**Where:** `packages/slice/determinations/contract.ts:1034-1037`

`linkCure` refuses an act 'that did not come after the breach' and says nothing of two acts whose order can't be told, since an event's date may be a band or unknown. A builder may refuse or accept.

**Evidence:** `NotACure`; events hold uncertain dates (`substrate/time`).

**Breaks:** 8ghvb1; gvzb94 (from a later act)

## V34 (gap)

**Where:** `packages/slice/determinations/contract.ts:149-171, 343-346`

`HeldCases.findings` has no place for case preparation's `untold` (others hold the finding and their state can't be told), so the root must drop it. The member is told `not_held`, as if no check had been made.

**Evidence:** `heldFindings` on `origin/claude/contract-case-preparation` answers `{held, untold}`, 'never passed over in silence'. The notes say that the shapes match.

**Breaks:** 8ghvb1; pqeqn9

## V35 (gap)

**Where:** `packages/slice/determinations/CLAUDE.md:7-15; packages/slice/determinations/contract.ts:209-223`

The package registers a consumer and its canon entry doesn't implement `5mwm51` and `d9hd76`. The notes see it and leave it unfolded, so a later change to those groups raises no notice here.

**Evidence:** determinations.md, T1; survey G, C7.

**Breaks:** harvest map item 235; s6cae3

## V36 (gap)

**Where:** `docs/engineering/slices/contracts/action.md:1-103`

The package entry implements whole groups, and the contract and notes are silent on who meets these of their rules: p5wx7g, xhkyqk, n32n8k, y8zgab, rdj7v6, tanrdb, m9aq1r, 9m5wf6, 1fheh6 (policy); gyxb5n, a99j6g, w37m75, dt313m (risk); fbybmj, v0sc9r, 00ss3p, mvz62j (text); v15c7p, x5da1t, 6hx4m9, epyb3b, dj0mga. Most look like `slice/filings`' or `slice/plans`', but nothing says so. Also `substrate/policies` and the case reader (V3) are missing from what other packages must offer.

**Evidence:** No citation in either contract and no mention in the notes, by search.

**Breaks:** s6cae3; the task (what other packages must change; the sorted list)

## V37 (standard)

**Where:** `packages/slice/action/contract.ts:1092-1117, 1120-1133`

Small faults in the lists of codes. `stateClock` names `TextMalformed` and `EntryUnknown` twice, already in `ActRefused` and `ClockRefused`. `settleClock` needs a reason for a waiver and `acceptForAction` for the laws and the risk, and no code's comment says which is answered when it is missing (`TextMalformed` covers a blank text, not an absent one). A date settled by mistake can't be put right (`ClockSettled`), and no text says so.

**Evidence:** Lines cited.

**Breaks:** xh1y8s (refusal codes listed once; each code's meaning on its declaration)
