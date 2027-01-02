# `slice/filings`, before it is written: the design

24 December 2026, material for dividing the package and for its builders (harvest map §6 items 482, 497, 528). Read: the contract whole, the canon it cites, `filings.md` and its blind check, `slice/action`'s contract whole, and the items used of the other packages (determinations and projects by their designs). Nothing of this package was ever built but `src/phrasings.ts`, which stands. `action-build.md` didn't stand yet, so what this package needs of action is listed in §5 for whichever package gets it. Nothing was run.

**In short.** One package. Twelve facts need one holder, nine things a table. Of seventeen points of the contract, twelve are settled before code; two may be Bob's (C1, C8). The worst: a member who can't see everything a letter rests on could approve one that the record contradicts, or send it without what it must disclose; a letter that itself cites another team's finding wouldn't say so; a sending taken back would leave the letter "sent" for good; and words expunged in an action would stay in every letter approved from it.

## 1. Facts asked for in more than one place

Two views are never mixed: the caller's (`eyes`, made once a call), for what is *shown*; and what is *so*, from readers that ask no caller.

**F1. May this call read this text? May it act?** `textFor(ctx, id) -> text | unknown`.
- *Form:* a text is always of an action, so it is seen exactly when `actionOf` gives its action. Action judges project, invitation, counsel matter and opening by a published case; none is judged again here. What a case opened is for looks alone, with `tellsOfSource` asked of each act shown.
- *Acts* ask sight first, then contribute, then joined, so that a hidden text gives `text_unknown` and never a position code.
- *Asked by:* every op naming a text or an action; `texts`, `textsOfAction`, items, pointings, `writeTemplate`'s `from`.
- *Never:* a list, count, position or refusal that differs because of a text the call can't read.

**F2. May this call know that this packet exists, and read it whole?** `packetFor(ctx, id) -> unknown | head | whole`.
- *Form:* *unknown* unless the call sees its project and action by its own sight, never by what a case opened, and every matter, challenged finding and piece of pressure of **every version** (C6). *Whole,* for the version asked, if it sees everything pinned there. *Head* otherwise.
- *Never:* how many versions there are, or that a newer one is, to somebody for whom the packet is unknown; `privileged` told of a matter the call can't see.

**F3. May this call see what a text, sentence or packet names?** `eyes.see(ref) -> thing | withheld | gone`, for a finding, determination, entry, piece, norm, entity, clock, pressure. Every answer is built through one `show(...)`, which sets `withheld` by itself.
- *Never:* a cite left out in silence (C4); an id in `BlankFilled.from`, an exhibit, a point or a refusal's detail that the call can't see.

**F4. Is this a finding to rest on, and does it stand?** `slice/determinations`: `judgeFinding`, `findingStands` (its C9). Nothing is judged here, and `held` leaves the start.

**F5. What must everything made from this disclose?** `disclosuresOf(action, cites) -> Disclosure[] | withheld`: the action's own, joined with those of each finding that a sentence or a packet cites itself (C2). One of each finding, by F4's key.
- *Never:* a shorter list for a reader who sees less, without `withheld`; a file made from a list that says `withheld`.

**F6. What does the record give for this action?** `givenFor(eyes, action, purpose)`: blanks, points, exhibits, standard, official responsible, notices. One body for `beforePreparing`, `prepareText`, `reviseText`, `readText`, packets and briefings.
- A blank is filled in one pass: `{{x}}` inside a value is never filled again. A member's fill wins over the record's.
- *Never:* a value invented; a value put into words that some reader of the text may not see (C5).

**F7. What refuses this approval now?** `judge(text) -> refusals`, in one order, for `beforeApproving` and `approveText`; `mayPrepare(action, purpose)` within it is the one body of `PrepareRefused`, for `beforePreparing`, preparing and revising too. Whether the claim of a breach has a ground is action's to answer (C9).

**F8. What are the sentences of these words, and what is wrong with each?** `sentencesOf(words)`, the only splitter; `checked(eyes, sentences)`, the only caller of `checkSentences`, with one `evidenceOf(cite)`; `pointedIn(sentence, language)` over `phrasings.ts` and the profile's own list. Texts, approval, pointings, own words and `ownWordsChecker` use these three.
- `own_doing` is given to the check as `own_reason`. Own words are never given to `pointedIn`.
- `pointedIn` matches whole words, in any case, in the language's primary subtag, and says that no list is held rather than that nothing was found.
- *Names any sentence may use:* the team's, addressee's, partners' and official's; never one the call can't see.

**F9. Does this version carry the label?** `labelOf(version)`. A team's version is `starterBorn` or not, fixed when it is written, by its `from` and the earlier versions of its template, through texts too. Where it is, or is a starter's own, the reviews of the profile and of the team are put into one value of the profile's shape, and `needsLawyerReview` answers once.
- *Never:* two answers joined by hand; a day read in another zone than the team's.

**F10. Whose words, and are they gone?** `written(act, slot, eyes)`. An act holds what a member wrote in one row for each slot: words, notes, title, a reason, each resolution, each fill, a review, counsel's name, a theory, a challenged statement. The record's documents, its notes, search and items hold act and slot, never a copy. The one copy is the approved file's `text`, needed for its stamp, kept in a slot of the approval.
- Words that are another package's (a claim, a norm's text, an entry, an override's reason) are kept nowhere but in an approved file; a packet holds ids and standings and reads the words anew (C6).
- *Never:* "none was given" for what was removed.

**F11. Did what this rests on move, and since when?** `movedSince(baseline, eyes) -> boolean`. A baseline is a digest for each thing: the action's risk, laws, addressee, claim, rests and dates; each cited finding's and determination's standing. A version keeps one for `basisMoved`, an approval one for `approved_basis_moved`, a packet version one for `moved`. Taken from readers that ask no caller; told only of what the call sees.
- `TextSeen` is these digests as the caller sees them, the version, and the pointings (C7).

**F12. Is the project hidden and the caller's own?** `ownMatterReader` **and** the position of owner or joined, asked first: the reader answers `true` for an id that names no project. Both users: `checkOwnWords`, `ownWordsChecker`. *Never* told in a log, a refusal's detail or a count.

One function each, too: whether a kind has a venue (tier 2's advice hangs on it); and the stamp, `stampFor(action, bytes, credit)` (C10).

## 2. What goes through several states

**T1. A text's version.** A text has versions 1 to *n*; each is *latest* or *earlier*, and holds approvals of its own (T2).

| From | Act | To | With it |
|---|---|---|---|
| none | `prepareText` | version 1, latest | template named, blanks, baseline |
| latest, not sent | `reviseText` | earlier; *n*+1 is latest | the template it began as goes on; To-dos of earlier approvals leave; those approvals stand |
| any approved version | `recordTextSent` | **the text** is sent, by that version and entry | in one commit with action's entry; every To-do leaves |
| sent, the entry taken back in action | none here: worked out | not sent (C3) | what stood before stands again, To-dos too |

- *Sent* closes `reviseText`, `approveText`, `takeBackApproval` and a second sending. Nothing else leads out of it.
- The action's end closes preparing, revising and approving, and not recording what was sent. Its reopening opens them again.

**T2. One member's approval of one version.**

| Stands as | Moved by | To |
|---|---|---|
| none, taken back | `approveText` | standing: file, stamp, fingerprint, baseline |
| standing | `takeBackApproval` | taken back, for good, with why |
| standing | `approveText` by the same member, the basis moved since | taken by the later one (C11) |
| standing | a newer version | standing still, for that version alone |
| standing | what it rests on moves | standing; the To-do then says `approved_basis_moved` |

`approvedBy` counts members with a standing approval **of the version shown**; `TextOfAction.approvedAt` the first still standing of **any**. No two approvals wait for each other.

**T3. A sentence.**

| Reads | Leaves it |
|---|---|
| clean | a pointing, a list or a name found later: pointed out |
| pointed out | the member's words that it stands; that it claims a breach; a rewriting |
| resolved | a reason that came after the resolution: pointed out again (C7) |
| not borne out | a cite; a rewriting; stated as other than fact; or why it stays, in the words of whoever approves, who is asked where a figure, a day, a name or a quotation in it is in nothing it cites |
| says a number from one to nine, over a cite that isn't known to hold no count by race, sex, age or the like from a list not known to have been public | only a rewriting, or another cite; no reason |
| contradicted | only a rewriting, or a cite taken away; no state, statement or resolution |

A mark goes with its sentence's words, letter for letter, into the next version only as the member gives it back. Two equal sentences are one, with one mark.

**T4. A blank.** Filled by record, member, profile or team; open (`not_recorded`, `undetermined`, `withheld`, `yours_to_fill`, `not_for_all` by C5). Open ones refuse approval. The next version keeps the sources of those filled before (C11).

**T5. A template and its versions.** Version: in use, or out; either way by `useTemplate`. Template: standing, or retired, for good, which takes every version from offer and stops writing. A version whose words are expunged is out and can't be put in use. A starter is always in use while its profile is active; `useTemplate`, `retireTemplate` and a new version refuse it.
Label (F9): on; off, by a lawyer's `no_concerns` of the whole; on again, by a lawyer's anything else, of the whole or a part, later or the same day. A new version begins anew.

**T6. A packet.** Versions only. Nothing ends one. `counsel` and `for` may differ between versions; the packet's action and project stay as the first made them (C6).

**T7. A proposal.**

| Kind | Open | Leaves |
|---|---|---|
| pointing | shows on each version that has the sentence | resolved there, by a mark; it returns in a later version that has the sentence with no mark. Never set aside |
| theory | in `openFilingsProposals` | taken, by the packet that names it; set aside, for good |

A theory taken in one version of a packet is named again by its later ones and stays taken (C6). `Wording.drafted` and `machine` come from the proposal as held, never from the caller.

**T8. The To-do.** Worked out at each read, for each standing approval of the latest version, to who approved it: not sent, action going on, member active and still seeing the text. Nobody else is told when the member has left: another who sends approves for themself.

**T9. Words.** Held; expunged, for good. Expunging a version empties its slots, its marks' reasons, fills and each approval's file; the digests, stamp, who, when and "sent" stay. An expunged version can't be approved, resolved, briefed from or made a template of; recording that it was sent still can, `asApproved` then `undetermined`.

**What a copy put back knows.** Kept: texts, versions, approvals with files, templates, reviews, packets, tombstones. Lost: proposals, the salt of `seen` (each page is read once more), so pointings nobody resolved; one that was resolved keeps its reason with the mark. The feed of what went under a hold is read from the tombstones by an order that travels, so no position is given twice.

## 3. One spelling

- **Words:** Unicode's composed form (NFC), line ends as `\n`, kept so as they come in. **The fingerprint** is of exactly these bytes, in UTF-8: a partner's copy must come to the same.
- **A sentence:** its words after the blanks are filled, trimmed at the ends. A mark or pointing is compared with that alone (C11).
- **A template:** one that reads as a `TMPL` id is the team's; any other is a starter's name, letter for letter. A version is that name **and** its number, and for a starter the digest of its words (C12).
- **A title:** NFC, trimmed, spaces joined, letter case ignored, starters' included.
- **A cite:** `{ arm, ids }`, never a bare string; a finding's key is determinations'. **A piece:** document **and** address.
- **A language:** the tag as `isLocale` takes it; lists by its primary subtag in small letters.
- **Pressure:** its arm with its id. **A day:** the team's zone, one function.
- **The approved bytes:** one canonical JSON writer, the kernel's; `text` is stored, never made again.
- **"The document holds the approved words":** both reduced to letters, digits and marks, spaces joined. `true` or `undetermined`, never false.

## 4. Where two acts meet

Every act: read and judge (this may wait), then in the transaction read again without waiting, compare, write.

| Pair | Must come of it |
|---|---|
| two `reviseText` | the second `text_moved`; nothing blended |
| `approveText`, and `reviseText` | whichever is second: the approval `text_moved`; the revision lands, the approval standing for the earlier version |
| `approveText`, and a determination falling, the action ending, its risk rising or a pointing arriving | `text_moved`, or approved and told by the To-do; never a file whose lines don't fit what stood in the commit |
| two `recordTextSent` of one text | the second `text_sent`; action has one entry |
| `recordTextSent`, and `takeBackApproval` | sent first: `text_sent`; taken back first: `not_approved`, and no entry is written |
| `prepareText` from a version, and its retiring or taking out | refused, or a text that says `retired` |
| two versions of one template | both land, with their own numbers; of a packet, the second `packet_moved` (C6) |
| a theory put in two packets, or put in and set aside | one lands, the other `proposal_unknown` |
| expunging, and any act | none writes back words it read before |
| expunging a text, and a hold placed | the hold is asked in the act's own turn (`askHold`), once for each bundle, before anything goes |
| the stake or identity changing, and an approval | the file says what stood in its commit |

## 5. What the contract contradicts

**Settle before code: C1 to C12.** `edge/words` has every new code.

- **C1. Possibly Bob's: approving what one can't see.** `Approval.file` must carry "everything the action discloses" (`mdja54`, `tytt9b`, `hy2tqr`), and "a statement of fact the record contradicts is never approved". Both are read under the caller's sight. A member who can't see a cited finding would get "not borne out" in place of "contradicted", and a file without its disclosure. *Add* `TextWithheld = "text_withheld"` to `ApproveRefused`: "The text rests on something the caller may not see, so it can't be checked for them, nor say all it must. Somebody who sees it approves it." It is the like of this contract's own `packet_withheld`. *Cost:* in a rare case the member who wanted to send can't. Judging without their sight instead would have them sign what they can't read. Until it is decided, build it so.
- **C2. A text's own cites disclose nothing.** `FaceLine`: "everything the action discloses of what it rests on"; `PacketShown`: "what the action discloses". A sentence may cite a held or accepted finding that the action doesn't rest on, and a packet may have no action. Canon: "Everything resting on accepted findings names them." *Should stand,* in both: "everything the action discloses, and what each finding cited here discloses". `Disclosure`'s `checked_not_published` and `another_team` are made here from `RestsOn`.
- **C3. A sending taken back.** `TextListed.sent`: "once one is recorded as sent"; `TextSent`: "The text was recorded as sent. Another is prepared." Action's `takeBackEntry`: "counts for nothing from then on". So a sending recorded on the wrong text closes it for good. *Should stand:* "`sent` is `null` again while its entry is taken back, and the text then stands as before." The same for `TextOfAction.sentAt`.
- **C4. A cite the caller may not see has no form.** `TextCite` has three arms, all with ids; and `reviseText` wants every mark anew, so a colleague who sees less would strip a cite or be refused. *Add* the arm `{ withheld: true }`, given back in its place to stay what it was, as `slice/case-drafts`' `CiteKept` does it.
- **C5. A blank can tell a colleague what they may not see.** "Withheld from the caller" is judged for who prepares; the words are then read by everybody who sees the action. *Add* to `why`: `not_for_all`, "not every reader of this text may see it; the member may write it in". It is filled by itself only if visible to every reader (the project's members, or for none, the team): judged by how the source is limited (`wholeRestriction`), and "can't tell" is no. Determinations and action answer for their own records.
- **C6. Packets.** (a) A version is "read whole" by who sees all of it, yet nothing says how a packet with two versions about different matters is seen. *Should stand,* on `PacketUnknown`: "a matter that any version is about". (b) `PacketAsked` with `packet` also takes action and project: *add* "which are then the packet's own, or `packet_malformed`". (c) A next version takes no base, so a colleague's theories vanish unseen (`343836`): *add* `seen: number | null`, the version read, and `packet_moved`. (d) `TheoryAsked.proposal` in a second version is no longer open and would be refused: "one that an earlier version of the packet took stays so". (e) *Add:* "A version pins what it holds; the words of others are read anew, and one removed since says so", so that no packet keeps what another package expunged. (f) The record's own reads may tell of the packet's bundle by its edges, since a bundle's restriction asks for *one* of several projects. So a packet's bundle has an edge only to what is of its own project or open to the team; other pins are rows, with a resting reader registered for them (`OWED.md`, "Limiting material afterward").
- **C7. What came after the member looked.** `TextMoved` names version, basis, risk, laws, addressee and dates. A pointing that arrives between reading and approving isn't there, and `resolved` would cover a reason nobody had seen. *Add* "or a sentence was pointed out". `SentenceShown.resolved` "covers the reasons that stood when it was given; one that came later waits".
- **C8. Possibly Bob's: what a purpose is, for a team's own template.** "A starter template that its profile gives for the purpose `account` or `chance_to_fix` is offered for a text of that purpose alone, and any other for one that is the action's own." `TemplateListed` doesn't say the purpose, and a team's template can't have one. So a team that improves the starter's offer to fix would find it offered only for other texts, and never for an offer to fix. *Add* `purpose: TextPurpose["for"]` to `TemplateListed` and to `writeTemplate`'s new template, where `from` a starter keeps that one's. *Recommend* deciding it so: it carries out item 443.
- **C9. What the start and action lack.** `FilingsStart` *adds* `stake: StakeReader`, `jurisdiction: () => Jurisdiction` (days), and the handle that answers `barOf` (`slice/project-stances`, by `projects-build.md`): the stamp needs bar and stake, and `stake_unread` can't arise without a reader. `ownHidden` becomes authority's `ownMatter` (that design's C12); `held` goes. **Asked of `slice/action`,** or of whichever package of its division holds them, each at once and by the call's sight: `entryOf`, `clockOf`, `pressureOf`, `litigationHoldOf`, each `(handle, ctx, id) -> shown | unknown` (today an entry, a clock, pressure or a hold is found only by paging a list); and `claimStands(actions, action) -> "determination" | "override" | "ungrounded"`, asking no caller, or this package would judge `7tkt9r` a second time from a `rests` that leaves some out.
- **C10. Two stakes, one place.** `InBandStamp.matterStake` is one, and a matter may have two: the project's (`declareStake`) and the action's (`ActionShown.stake`). `rhyyaf` and `xn8hzq` want what was declared shown. *Should stand:* the stamp carries the project's; *add* to `FaceLine` `{ line: "stake"; says: Written }`, the action's own, first of the lines.
- **C11. Small.** (a) `TextShown.blanks`: "its blanks still open", while the type has values and `0c0fxw` says "every filled blank names its source": say "its blanks, open and filled". (b) Approving again after the basis moved is said nowhere: "the same member's later approval of a version takes the earlier one's place", with `Approval.replaced: boolean`. (c) `SentenceUnknown`: "the words as they stand once the blanks are filled; a mark on a sentence as the template has it is taken as of the filled one". (d) `sent.asApproved` needs the document's text, often read only later, and waits: worked out on `TextShown`, not in a list. (e) `nothing_to_document` and `basisMoved` go by what is so and by what the call sees, in that order. (f) `answerBy` must name a pending date of this action when the text is approved, else `answer_day_missing`.
- **C12. What can't be said to be removed, or to be gone.** `9vk4q9`, `etn4a5`: "Silent retention is never the answer." `Approval.file` and `text`, `TemplateListed.title`, `Counsel` and a professional's name in `TemplateReview` have no empty form, and `expungeFromFilings` "removes those words … an approved file's among them". *Should stand:* each `null` once removed, `removed: boolean` on `Written`, and an approval's act among what can be named. And a starter whose profile moves on: `readTemplate` answers "every version", while a profile holds only the present one. A review and a text name version **and** digest; one no longer held reads `needsReview: true` and `since: "later_version"`.

**Asked of others**
- **C13. Words expunged in an action stay in approved files.** `expungeFromAction` removes them "wherever they show". `FaceLine`s copy an override's reason and a stake, into stamped bytes. A machine may not expunge, so it must be the same member's act. *Add* to `slice/action`, beside `registerBundleAction`, a slot `registerWordsCopied(actions, name, empty)`, with `empty(tx, acts, ground)` called in that act's own transaction; this package empties each file that prints them. *Without it* the action's page must name the approved texts, for the member to expunge.
- **C14.** `judgeFinding` takes a project, and a text may be of none: determinations says what `null` answers (published and accepted findings, never held ones).
- **C15.** `slice/plans` and `slice/escalation` change nothing. `registerRemovedUnderHold`, `registerBundleAction`, `LitigationHold`, `PressureAt` and `recordHoldNotice` are taken from wherever action's division puts them; this package then depends on that one too, for the hold notice and the defense packet.
- **C16.** `registerOpened` stays, its reader asked for `tellsOfSource` alone (F1).
- **C17.** The canon: only C1 touches a text; if it is decided so, `vfprv3` gains the exception.

**Known faults.** `faults-on-main.md` has none of this package's own. Legal organizations nobody has re-read (V11) are shown in a packet with that mark. No notice is open.

**`OWED.md`, each row taken in:** starter templates read with their purposes and blanks (F6, C8, T5); the label on a team's template made from one (F9), whose words `edge/words` still owes; own words (`registerOwnWordsChecker`, now in `slice/project-recall`: F8, F12); `phrasings.ts` used as it is (F8) and **measured on real letters after the finder works**, once, by its own small unit and only on letters the team may use; `readText` shares its name with `intake/acquisition`'s op: rename it `readOutgoing`, before code, since two ops of one name don't start; the bundle's resting reader (C6 f).

## 6. How it is divided for building

**One package.** At 79 KB, some 86 after §5, one reader can hold the contract. The one clean line is counsel's packets, as a package **above**: about 26 KB of contract, using `givenFor`, `disclosuresOf`, `stampFor` and the briefings among the templates, which would then become contract (some 6 KB). Not recommended now; if a builder is compacted, take it out first. Templates can't go beneath: they are made from approved texts, and texts tell of their label.

| Section | Holds | Source, KB |
|---|---|---|
| 0. Spine (lead) | tables, bundles, F1, F3, F10, §3, the wrap of an act, positions, T9 with expunging, feed of holds | 45 |
| 1. Templates | F9, T5, starters read from the view, the library | 35 |
| 2. What the record gives | F5, F6, F11, `stampFor`; venue, standard, notices | 45 |
| 3. Sentences | F8, F12, T3, pointings of T7, own words | 40 |
| 4. Texts | F7, T1, T2, T4, T8; signatories, hold notice, readers for others, search | 50 |
| 5. Counsel | F2, T6, theories of T7, export | 40 |
| 6. Joining | `edge/words`, `app/plane` | small |

**Shared, and written first:** section 0, and the signatures of 2 and 3. **Order:** §5 written and read against the whole contract by somebody who didn't write it; 0; then 1, 2 and 3 side by side; 4; 5; 6. **Size:** about 255 KB of source and 160 KB of tests (a guess, by the design of determinations, whose contract is as large).

**Beneath it first:** the code of determinations with its C9, of action or its parts with C9 and C13, content, import, and `project-stances` for the bar. **Sections 1 and 3 can be written before them,** on `found/jurisdictions`, `slice/case-document` and stand-ins.

**To be settled before code:** where a held finding's claim and legs are read, for `evidenceOf` (by `slice/inquiry` at the version pinned, it seems); what `actionOf` answers in a transaction for what a case opened; whether a bundle's edge to a thing limited elsewhere shows in `dependentsOf` (C6 f); which of the profile's deadlines bind a claim, for a packet, and how each is computed with no action; what `Contents` says of a document whose text isn't read yet (C11 d).

## 7. The tests worth writing first

1. **T1 and T2 walked together** with two members and two versions: approve, revise, send an earlier version, take the entry back, send again; after each `sent`, `approvedBy`, `approvedAt`, the To-do.
2. **A member who sees less,** in one action resting on, and citing by itself, one thing of each kind they can't see: every read, refusal, item and list; approving (C1); and revising without losing a cite (C4).
3. **F5:** a held and an accepted finding, cited by the action, by a sentence, by a packet with no action: each file says so.
4. **F2 over two versions** about matters of two hidden projects, with four callers; the answers of "unknown" equal those for no packet, `versions` and positions included, and the record's own reads asked for the bundle.
5. **`judge` against `beforeApproving`:** for each code of `ApproveRefused` one text, the two answering alike; and each code again where the cause comes between reading and approving.
6. **F9:** a table of reviews (who, whole or part, what found, order, same day, profile or team) by origin (nothing, starter, template of a starter, text begun as one, three removes).
7. **T3:** a sentence contradicted stays so by each `as` and each resolution; a pointing after a resolution waits; two equal sentences; no list for the language.
8. **Expunging:** one word put in every slot, in an approved file and in an action's override; then every table, version, file, search text and item searched, under a hold and without.
9. **Own words:** nothing changes in any table, feed, item or log; an id that names no project is refused as somebody else's is.
10. **The fingerprint and the stamp:** the same words typed with other line ends and other composition have one fingerprint; the stored `text` checks against its stamp after the stake, the bar and the action have moved.

## Decided by the coordinator (Port #11, 24 December 2026, under items 208 and 243)

- **C1: `text_withheld`,** as `packet_withheld` has it already: the same rule for the same reason. *Tradeoff:* an approver who may not see all of a text has to ask somebody who may.
- **C8: a team's own template takes a purpose.** *Tradeoff:* one more thing asked when a template is made.
- **C9 and C13** are taken in by [`action-build.md`](action-build.md), C13 in another form: `empty` is a promise, called in the same member's call before the action's own words are removed, and not inside its transaction, since a hold's answer covers only the rows of the bundle it was asked of.
