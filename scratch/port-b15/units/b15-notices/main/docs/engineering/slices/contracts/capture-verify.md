# Blind check of the contract of `intake/capture`

22 December 2026, on commit `9d922b4`, against the canon, the contracts it depends on, `RULES.md` and the task. The package has no `src/` and no tests, so none of its behavior could be run: every finding is from reading the contract against its sources. One script compared all citation titles with the canon, and they match. No old id, `TODO` or foreign SQL was seen. Type check and `biome check` were not rerun; the builder reports both pass. 29 findings: 11 defects, 16 gaps, 2 standards.

`defect`: breaks a source or cannot be kept. `gap`: missing or unstated. `standard`: a departure from the standards.

## V1 (defect)

**Where:** `packages/intake/capture/contract.ts:1359-1362 (with 1079-1083, 1108, 1130-1132, 1140, 1532-1535)`

A duplicate tells of a document limited to projects. Two documents 'repeat one another where their rendition digests agree', and what is no page 'has its own bytes' digest for all three'. So whenever the same bytes sit in a limited document and, filed 'as though they were new', in an open one, the later open one is stated to repeat the hidden one. `HeldDocument.repeats` and `AddressVersion.repeats` give its id with no sight condition: the comment puts 'where the call may see that' on the archive, page and original only, and gives `repeats` as 'null for none'. Beyond the id, the open document 'stands under that one and not by itself' in `heldCaptures`, 'is no second item to review' and 'stays held', so an outsider's own capture drops out of their list for no reason they can see. Repetition must be judged only between documents every reader of the later one may see.

**Breaks:** 72kdx3; wtjztg; m3nb22; the contract's own promise at 457-459 and 857-859 ('nothing tells of the other')

## V2 (defect)

**Where:** `packages/intake/capture/contract.ts:851-859 (with 727-740, 1015-1022, 1045-1048)`

The giver of confidential material is named to another project. `finishUpload` answers bytes 'the caller may see the record hold' as a second sighting, and `held_openly` stops this only where the holder is open to the whole team. If A, who sees P1 and P2, uploads for P2 alone a file already held limited to P1, the arrival, with A's words on who gave it, is recorded on the P1 document: P1's members read A's giver, and P2's members, for whom it was brought in, never see the file. `admitPulled` files the same way. Later the P1 receiver alone may open that document (`receivedBy` is one actor), which also publishes A's giver without A. An upload stated for the whole team (`limitedTo` null) of bytes the caller sees only in a limited document is likewise absorbed there and never reaches the team. No refusal or limit in the notes tells of any of these.

**Breaks:** 72kdx3; 170x29; the reason the contract itself gives for `held_openly`

## V3 (defect)

**Where:** `packages/intake/capture/contract.ts:307-309`

The paid cap is applied after the strongest letter is taken: 'the strongest letter among them, then lowered where it is a paid result'. A document first obtained through a paid account and later fetched publicly with the same bytes has a public receipt at B, yet reads C, and so can never be released (`grade_too_low`). The cap belongs to the paid result's own receipt, before the strongest is chosen. `PaidReader` answers by document, so it cannot say which receipt is the paid one, and its `null` ('lowers it too') would lower a public fetch as well.

**Breaks:** h8jsex (the grade is the strongest of the receipts); eamk94 (one rank below 'the grade a public capture of the same page would have')

## V4 (defect)

**Where:** `packages/intake/capture/contract.ts:460-463, 479 (with 149, 366-373)`

A signed-in capture cannot 'go on by itself'. `captureAddress` takes a `signIn` and promises that what is not done within some seconds 'then goes on by itself', through the consumer. `intake/fetch` signs a fetch in 'only in a member's own call' (its lines 273-274, 282-285) and refuses the scheduler's call, for the document, its parts and its rendering alike; provenance refuses the receipt too. So a large document or a page behind a login can never be finished, and no outcome, code or limit says so. `retryCaptureRequest` with a login has the same hole.

**Breaks:** drdgpk ('never unattended'); `intake/fetch` `Order`, `FetchNotCallers`; `kernel/provenance` `ObservationMalformed`

## V5 (defect)

**Where:** `packages/intake/capture/contract.ts:437-443 and docs/engineering/slices/contracts/capture.md (T3, limit 6)`

An application's shell is captured as evidence, against a settled entry, and the notes tell the coordinator that entry is open. The canon has `v4374t` settled: 'A shell is recognized and not captured as evidence ... A page that could not be rendered is recorded as looked at and indeterminate.' The contract files the shell as a document (`Completeness.shell`), answers `outcome: "captured"`, and lets a member release it with only a caution (`shell`, 1636-1639). T3 presents it as '`v4374t` (open)', so a departure from a settled rule would be approved as the filling of a gap. Follow the entry, or raise it as a contradiction with `vpss8v` and fold before the contract relies on it.

**Breaks:** v4374t (settled); 4wqggq; RULES.md 4

## V6 (defect)

**Where:** `packages/intake/capture/contract.ts:2139-2142 (with 2125-2130)`

Expunging can leave unlawful material in the store with nobody told. The bytes go 'unless another document is of the same bytes', and this contract itself makes second homes the expunger may not see. A member who expunges an open copy as unlawful to hold is answered `expunged`, while the same bytes stay in a document limited to a project hidden from them; `DocumentExpunged` does not say so and no feed (compare `expungedUnderHold`) tells the receiver, that project's owners or the administrators. The caller must not be told, but someone who may act must be. `approveRedaction` with `destroyed` or `off_store` has the same silence.

**Breaks:** etn4a5 ('Silent retention is never the answer'); 25dvvb

## V7 (defect)

**Where:** `packages/intake/capture/contract.ts:1319-1322, 1295-1297 (with 350-364, 1170-1179)`

A limited archive can show itself through a file the team holds openly. When a file cut from it has bytes already held in an open document, the entry is `already_held`, and by `AlreadyHeld` 'the arrival is a second sighting of them: an observation of the document that holds them'. `observationsOf` then shows every member a new dated observation of that document that nobody they can see made. `finishUpload` refuses exactly this for a whole file (`held_openly`, 'an arrival recorded there would show the team who gave them'), but nothing is said for the files inside, which are cut later by the consumer, when no refusal is possible. State that a sighting from limited material is recorded nowhere open.

**Breaks:** 72kdx3; m3nb22

## V8 (defect)

**Where:** `packages/intake/capture/contract.ts:2080-2088, 2095-2116 (with 2025-2029)`

An original can be destroyed before anyone could look at its redacted copy. The waiting copy is a file of its own, to be judged for safety (`filesArrived`, `waiting_copy`), and until then nothing captured is read. `approveRedaction` has no refusal for a copy not yet judged or judged unsafe, and promises only that the copy is 'judged for safety and released like any other' afterwards. With `destroyed` or `off_store`, which `original_open` forces for every open original, the only usable evidence is irreversibly gone if the copy then stays out of use. Refuse approval until the copy is in use.

**Breaks:** 81qzj2; b1pq6n; jxjkb9 (approval is a member's act on something they could see); 8rmqvz

## V9 (defect)

**Where:** `packages/intake/capture/contract.ts:1822-1833 (with 108-138)`

`declareOrigin` cannot give its own refusal. `system_unknown` means the system 'is none the team's jurisdiction profiles know', but `CaptureStart` is given only `systemOf`, which maps an address to a system, and no reader of which systems the profiles know. No implementation can judge it.

**Breaks:** hwj2wk; the contract's own promise

## V10 (defect)

**Where:** `packages/intake/capture/contract.ts:649-657, 539-542, 691-699`

Which member a run works for cannot be known here. `withdrawCaptureRequest` admits the member for 'a run that is theirs', and `paused` turns on 'the member it was for has left'. For a run's request the contract holds only a `RunId`; `RunReader` answers whether the call may see the run, which others on the same project may too, and `CallerRun` in `kernel/ops` names no member. As written, either any member who sees the run may stop it, or nobody may. The registered reader must also answer whose run it is.

**Breaks:** The contract's own promises; rrsk3k; dn5xhj

## V11 (defect)

**Where:** `packages/intake/capture/contract.ts:1161-1168, 1359-1362`

A source that goes back to an earlier text is hidden by 'repeats'. A later copy that repeats any earlier one is 'never' newer. With A, then B, then A with a new token, the last is stated to repeat A and is left out of `newerDocuments(B)`, so the record answers that nothing newer than B is held, though the publisher now serves something else. Repetition should set a copy aside from 'newer' only when it repeats the version just before it. What is answered for B when the return is byte-identical, and so only an observation of A, is not stated either.

**Breaks:** pr6j14; 78jct7; xrm1nx

## V12 (gap)

**Where:** `packages/intake/capture/contract.ts:366-373, 522-524, 501-512, 701-722`

A capture begun through `captureUnder` cannot be followed by anyone. It may answer `going_on` with a request's id, to be 'read, finished or stopped by the request's id', but `AskedBy` has only `member` and `run`, so a sweep's, watch's or follow's request cannot be stated; `captureRequests` lists none of them; `withdrawCaptureRequest` admits none; and the only feed of ends, `runRequestsEnded`, is for runs. `slice/operations` and `slice/following` must fall back on `looksUnder`, which no comment or note says, and which names no request. Also, no item 'finishes' a request.

**Breaks:** What the packages above need (`slice/operations`, `slice/following`); y1p6hn; 3ztv17

## V13 (gap)

**Where:** `packages/intake/capture/contract.ts:934-949, 1001-1013, 1077-1109`

The knocker's note is taken and never answered. `Pulled.note` is the only mention of it: `HeldDocument`, `reviewForRelease` and every other read leave it out, provenance's `UnnamedSender` holds only the receipt, and the notes ask nobody to carry it. So it does not travel with the capture, labeled as the knocker's words. It is also missing from `OpeningTells`, though opening a pulled document would show the team words that may identify the sender; so are the file's name, an in-person account's device and setting, signed accounts, set-aside reasons and flagged removals.

**Breaks:** jgsbj4; 72kdx3

## V14 (gap)

**Where:** `packages/intake/capture/contract.ts:1970-2008, 2080-2084`

Nothing tells a reader of a redacted copy what was withheld and why. The removals by class and reason are answered only by `redactionsOf`, of the original, which a reader of the copy often may not see or which is gone; for the copy, `HeldDocument` has only `redactedFrom`, `null` to them. The comment sends it to 'its provenance', which has no such route (the notes ask for one) and no field here answers it. State the read, or the exact provenance item it waits on.

**Breaks:** ebkgzt ('the released document declares what was withheld and why'); 8rmqvz

## V15 (gap)

**Where:** `packages/intake/capture/contract.ts:1170-1179 (with 1130-1141, 1143-1158)`

Two reads cannot state what other items produce. `ObservationNoted.route` is a fetch's route, `upload` or `doorbell`: a second sighting by a file cut from an archive (`already_held`), one made or obtained in person, or a file of an imported case (`admitImported` answers `AlreadyHeld`) has no value. `AddressVersion.by` is `publisher`, `archive` or `stated`, but `heldAt` also answers for a capture's digest, whose document may have no address at all (handed over, pulled, in person, cut from an archive, a redacted copy); nor is it said what `at` is for a `stated` one.

**Breaks:** 047g5p; 52ezj9; d69vjg; vxq35y

## V16 (gap)

**Where:** `packages/intake/capture/contract.ts:413-433`

`CaptureLimits` cannot fill the add screen. The canon states documents at 100 MB or 5,000 pages and spreadsheets at 50 MB or about 1 million rows; the type has bytes alone for `pdf`, `text` and `sheet`. `found/runtime-limits` holds the page figure (`document.pages`, 5000), so a file under its bytes and over its pages is accepted with no statement beforehand and read in part later.

**Breaks:** 63h1kb; rvqh7x

## V17 (gap)

**Where:** `packages/intake/capture/contract.ts:375-378, 815-830, 840-845, 866-882, 961-978, 985-997`

`over_limit` from an upload, a pull or an import says neither the limit nor the size. An op's refusal carries only its code and items (`OffendingItems` in `kernel/ops`), and `admitPulled` and `admitImported` add no detail. The limit that applied is the kind's 'its first bytes show, whatever its name says', which the caller does not know, so the edge cannot tell the member which limit was passed. `NotCaptured` carries both for a fetch.

**Breaks:** rvqh7x and 63h1kb ('with its size and the limit'); s3h044

## V18 (gap)

**Where:** `packages/intake/capture/contract.ts:277-278, 980-997`

Every file of an imported case gets 'a fetched copy's' letter, B, whatever the publishing team earned for it. A file they held at C or received becomes B here and may be released, where the canon adjusts the grade for what is only inherited. The item carries no citation and the notes do not raise it.

**Breaks:** t036mr ('with the grade adjusted accordingly'); 3zf49n

## V19 (gap)

**Where:** `packages/intake/capture/contract.ts:1505-1529, 1532-1537 (with 207-213)`

What a hidden question leaves behind in `askedFor` is not settled. A purpose the call may not see is 'left out whole, with no mark', but each entry is `Purpose` and an `asker`. An entry with both halves `null` and an asker still tells that this member captured it for something hidden, and how many did. Say that an entry whose every half is withheld is absent. The same is unsaid for `captureRequests`' 'those paused whose purpose they may see': when one half is seen and the other is not, and when a request had none.

**Breaks:** ceh9dm ('no title, no asker, no count'); 2x4bv8

## V20 (gap)

**Where:** `packages/intake/capture/contract.ts:1045-1058 (with 1038-1043)`

Opening is refused against the canon's plain grant, and is undefined for an archive. `72kdx3` lets the receiver open the material later; `openToTeam` refuses for good once the bytes are held openly elsewhere, so the limited document, its passages and what cites it stay hidden though its receiver has chosen to open it. Limit 18 lists this but not as a departure from the entry. For an archive, which opens 'with every file cut from it', nothing says what happens when one file, and not the archive, is held openly elsewhere: refused whole, that file left limited, or both opened.

**Breaks:** 72kdx3; c9w4tj (nothing in a set half-runs without saying so)

## V21 (gap)

**Where:** `packages/intake/capture/contract.ts:1532-1535, 1517-1530`

A held repeat can no longer be reached. It 'stands under that one and not by itself', but `HeldCapture` has no field for the repeats under it (only `filesHeld`, for archives). Where the earlier document has been released, set aside or retired, it is not in the list for anything to stand under, and the repeat, still `collected`, shows nowhere. `releaseDocuments` also has no word on a repeat, while `digestsOf` says it 'stays held'.

**Breaks:** 1zj258; bav9kq ('never silently parked')

## V22 (gap)

**Where:** `packages/intake/capture/contract.ts:627-632, 659-668`

Nothing here lets a paused request be shown before or after the member goes. The entry on pausing has whoever removes a member shown first what will pause, and the paused work appear as a To-do. There is no read of the unattended requests of a given member, and no feed of those paused; `captureRequests` shows them only to a member who looks. The notes ask `kernel/notice` for a kind but name no item to fill it from.

**Breaks:** zk9t2b; harvest map §6 item 310

## V23 (gap)

**Where:** `packages/intake/capture/contract.ts:726-740`

A `given` arrival may state both an address and custody, or neither, and no rule or code says what is recorded. Provenance takes exactly one `Locator`: an address, or 'in hand' with custody notes. With both, one is lost or refused; with neither, an in-hand locator has no custody.

**Breaks:** sp88mx; `kernel/provenance` `Locator`

## V24 (gap)

**Where:** `packages/intake/capture/contract.ts:741-749, 808-830, 866-882`

A hand-over from the member's own browser is judged only at the end. Its ticket lasts an hour (`beginOwnBrowserFetch`), an upload may take seven days, and `beginUpload` does not list `hand_over_absent`, so a member may send up to 500 MB and only then be refused, with no way to restate where the file came from but a new upload. Neither the check at the start nor the limit is in the notes.

**Breaks:** qpt20g; RULES.md 4

## V25 (gap)

**Where:** `docs/engineering/slices/contracts/capture.md ('Refusals and limits a member would meet')`

The list for Bob leaves out limits the contract has: a capture for a question in the member's own private matter is refused `purpose_unknown` (told only as choice 4); a redacted copy of limited material may be opened to the team only by whoever could open the material (`not_the_receiver`, contract 2087-2088); an archive is held to a number of files and a depth of nesting (`archiveFiles`, `archiveDepth`), which `w55c14` does not state, and a page to a number and volume of parts; a posted copy that a member only stated, or that is limited, cannot be matched (`not_posted`); a login cannot be used for a request made for later.

**Breaks:** The task ('every refusal or limit a member would meet that the canon does not state'); RULES.md 4

## V26 (gap)

**Where:** `packages/intake/capture/contract.ts:593-609, 602`

`requestCapture` cites `crkvxx`, 'A session never plants a request: the assistant proposes one and a member writes it', directly above an op by which the assistant records a request that no member writes and that 'never waits for a member's approval'. `rf0e22` and `rrsk3k` do allow it, so either `crkvxx` speaks only of named requests, and is miscited here, or two settled entries conflict. The notes raise neither.

**Breaks:** crkvxx; rf0e22; jjnbmj

## V27 (gap)

**Where:** `packages/intake/capture/contract.ts:1420-1424, 1441`

`PageLink.verdict` is answered without sight. `linkVerdicts` leaves out a verdict 'that rests on a capture the caller may not see', but `linksOf` gives 'the latest verdict on it, null where nothing is held', whose `rests` lists digests. State that both choose among the verdicts the caller may see, and that a hidden target reads as nothing held.

**Breaks:** 6ptqqv; m3nb22

## V28 (standard)

**Where:** `packages/intake/capture/contract.ts:329, 400, 1229, 1231, 1301, 1334, 1415, 1438`

Codes are typed as plain `string`: `partsNotHeld.why`, `NotCaptured.reason`, `PagePart.kind` and `why`, `EntryState.why`, the archive's `refused.why`, `Furniture.basis` and `PageLink.refused`. The closed types exist in the packages imported here (`SourceReason`, `FailureReason`, `CoolingOff` in `intake/fetch`; `PartReason`, `RefusedScheme`, `RefusedLocator` in `found/html-capture`; the entry verdicts in `found/formats-container`). As strings, a code without words compiles at the edge.

**Breaks:** 19f91f ('a map typed over every code a contract declares')

## V29 (standard)

**Where:** `packages/intake/capture/contract.ts:145-162, 268-270, 1077-1105`

Entries that a change would reach are not cited where they bind: `amzw46` (a claim expires by itself) and `rmtktn` (consequences before the record) on `startCapture`, which promises how each consumer claims and completes; `s4na5x` (a file in an archive is part of it, not derived) on the `container` basis and `cutFrom`.

**Breaks:** jjnbmj
