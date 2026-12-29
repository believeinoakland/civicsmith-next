# Splitting `slice/filings`

*25 December 2026, with its contracts written, which are the two packages' now: [`slice-filings.ts`](../../../../packages/slice/filings/contract.ts) and [`slice-counsel-packets.ts`](../../../../packages/slice/counsel-packets/contract.ts). Measured on them. A blind check has read them, and what it found is mended.*

**In short.** Two packages, since what the design and the rulings ask would bring the one contract to some 108 KB bound to its code.
- `slice/filings`, **92 KB** bound: the texts the team sends, from the template to the record of the sending, with the team's templates.
- `slice/counsel-packets`, **34 KB** bound, above it: the packets that brief counsel, and the theories proposed for them.
- Nothing is asked upward and there is no slot between them. The lower one knows nothing of the upper.
- **Worst cost:** four functions beneath are written for the upper one (3.7 KB), and what is proposed is of two kinds of work, not one.

## The pieces

| Piece | Holds | Items of today | Assigned | Formatted | Bound | Source, a guess |
|---|---|---|---|---|---|---|
| `slice/filings` | templates; what the record gives; sentences; texts, their approval, sending and signatures; the hold notice; a member's own words; pointings | 104 | 61,087 | 89,485 | **91,889** | 230 KB |
| `slice/counsel-packets` | packets, their versions and export; theories proposed | 18 | 11,287 | 32,711 | **34,035** | 65 KB |

Bytes. Two items more stand in both, each its own, and four are gone. The contract was 79,486 formatted, 81,905 bound, on `main` at `4cdde6ff3`. The packets are 11 KB of it today, and not the 26 KB of the design, which counted what they use as well.

The lower one has two checkers, being over 75. The halves part at "a text's sentences": 42 KB before it with the head, 47 after. It is 1.9 KB past the 90 at which another cut is looked at, and 8 under the limit: what is added next is weighed against the lines below.

## The lines looked at

| What goes out | The lower one then, bound | Cost | Verdict |
|---|---|---|---|
| Nothing | about 108 (worked out from the two papers, less the second head and binding, the second expunging and what crosses) | | over the limit of 100 |
| **Counsel's packets, with their theories,** as the design names them | **91.9** | four functions beneath, written for it | **drawn here** |
| The packets, and the hold notice and own words as well | about 88 | a member's own words are checked by the sentence check, some eight inside names of which become contract; the notice is no packet | held back: the next line, if anything is added |
| Templates, beneath the texts | about 95, and packets still in | they are made from approved texts, and texts tell of their label: each half would ask the other | no clean line |
| Approving and sending, above preparing | about 95, and packets still in | the judge of an approval is that of preparing; `sent` and `approvedBy` stand on every text read: a slot downward for both | no clean line |

All but the second row are estimates from the sections' measured sizes. Were the lower one cut again, it would be at the third row.

## What crosses

- **To `slice/counsel-packets`:** nine types (`Filings`, `FilingsPage`, `BlankFilled`, `Exhibit`, `VenueStandard`, `FaceDisclosure`, `TemplateUnknown`, `TemplateRetired`, `TemplateNotOffered`), and `exhibitsFor`, `disclosuresFor`, `stampFor`, `briefingOf`.
- **Upward:** nothing. What a text says of packets (`packet_offered`, `counsel_drafts`) is that one can be made.
- **What the four must never do:** answer a shorter list without `withheld`; ask who may see a packet; keep anything.
- **Acts that touch two pieces:** none. No act of one writes in the other, so no transaction is joined. A template that is retired, or whose words go, is read so by a packet at its next look.

## Facts with one holder

By the design's numbers ([`filings-build.md`](../contracts/filings-build.md), §1 and §2).

| Fact | Holder |
|---|---|
| F1, may this call read this text, and act | beneath both: `actionOf`, `sightOf` and `gate` |
| F2, T6, may this call know of this packet, and read it whole | `slice/counsel-packets` |
| F3, what the call may see of what is named | beneath both, by the package of each thing |
| F4, is this a finding to rest on, and does it stand | beneath both: `judgeFinding`, `findingStands` |
| F5, what must be disclosed | `slice/filings`: `disclosuresFor` |
| F6, what the record gives | `slice/filings`: `exhibitsFor`, and the blanks of a briefing by `briefingOf` |
| F7, F8, T2 to T4, T8: what refuses an approval; the sentences; the approvals; the blanks; the To-do | `slice/filings` |
| F9, T5, the label, and how a template stands | `slice/filings` |
| F10, T9, words: held once, under the act that wrote them | each its own acts' |
| F11, what moved | each of what it pins |
| F12, is the project the caller's own matter | `slice/filings`, by `kernel/authority` |
| T1, how a text stands | `slice/filings` |
| T7, how a proposal stands: a pointing; a theory | `slice/filings`; `slice/counsel-packets` |
| the stamp | `slice/filings`: `stampFor` |

## Who uses it, and what each will use

| User | Moves to `slice/counsel-packets` | Stays |
|---|---|---|
| `slice/plans` | nothing | `Filings`, `textsOfAction` |
| `edge/words` | the words of packets and of `privileged`, `for_counsels_review`, `no_legal_advice`, `not_for_filing` | the rest |
| `slice/assistant` | `THEORIES_WORK` | `FILINGS_WORK` |
| `app/plane` | its start, `actionOfPacket`, `packetsExpungedUnderHold`, `packetsResting`, the readings, the rebuild | the rest |

No cycle, by script over the contracts on `main` with every paper in their place: neither piece is in its own reach.

## Order

`slice/filings`, then `slice/counsel-packets`, after `slice/action-dates`. In how many pull requests, and by which worlds of tests: [`six-filings-contracts.md`](../port/owed/six-filings-contracts.md), "Owes".

**For Bob:** he was asked of the cut in the viewer, `qwvjn97v8`, and agreed (item 766 (d)). No answer, refusal or screen changes by it.

---

# The full assignment

By script from the contract: 128 items, 127 exported and `ActRefused`, none missing.

## `slice/filings`

- **binding** (15; 5,501 bytes): `FILINGS_PACKAGE`, `FILINGS_READINGS`, `TEXT_ID`, `TextId`, `TEMPLATE_ID`, `TemplateId`, `FILINGS_TYPES`, `FILINGS_TEAM_TEXTS`, `Filings`, `FilingsStart`, `startFilings`, `FILINGS_PAGE_MAX`, `FilingsPage`, `FILINGS_MAX`, `FilingsActId`
- **templates** (20; 13,051): `TemplateUse`, `BlankName`, `TemplateOrigin`, `TemplateSource`, `TemplateVersion`, `TemplateReview`, `TemplateListed`, `TemplateUnknown`, `BlankUnknown`, `CounselOnly`, `CourtPetition`, `TitleTaken`, `TemplateRetired`, `TemplateStarter`, `writeTemplate`, `useTemplate`, `retireTemplate`, `reviewTemplate`, `templates`, `readTemplate`
- **what the record gives for a text** (7; 6,944): `TextPurpose`, `TextNotice`, `Exhibit`, `VenueStandard`, `BlankFilled`, `AccountPoint`, `beforePreparing`
- **a text's sentences** (8; 4,620): `TextCiteAsked`, `TextCite`, `StatedAs`, `ResolutionAsked`, `SentenceMark`, `SentenceUnknown`, `PointedOut`, `SentenceShown`
- **preparing a text** (23; 13,142): `ActionOver`, `RiskUnstated`, `CounselDrafts`, `TemplateNotOffered`, `LanguageMalformed`, `NothingToDocument`, `PrepareRefused` (now `TextPrepareRefused`), `TextAsked`, `TextStatedRefused`, `prepareText`, `TextUnknown`, `TextSeen`, `TextMoved`, `TextSent`, `reviseText`, `FaceLine`, `OutgoingFile`, `Approval`, `Signatory`, `TextListed`, `TextShown` (now `OutgoingShown`), `readText` (now `readOutgoing`), `texts`
- **approving and sending** (18; 10,192): `SentenceContradictedHeld`, `SentenceUnresolved`, `BreachNotClaimed`, `BlankOpen`, `AnswerDayMissing`, `ApproveRefused`, `beforeApproving`, `approveText`, `NotApproved`, `takeBackApproval`, `recordTextSent`, `NotAPartner`, `FingerprintDiffers`, `recordSignatory`, `HoldOver`, `holdNotice`, `checkOwnWords`, `ownWordsChecker`
- **what is proposed** (6; 3,387): `FilingsProposal`, `FilingsAsk`, `FILINGS_WORK`, `askForFilings`, `proposeForFilings`, `openFilingsProposals`
- **removing what may not be held** (1; 1,573): `expungeFromFilings`
- **what members are told** (2; 816): `UnsentCode`, `FILINGS_ITEMS`
- **for the packages above, and slots of others** (4; 1,861): `TextOfAction`, `textsOfAction`, `actionOfFiling`, `filingsExpungedUnderHold`

## `slice/counsel-packets`

- **binding** (2; 243): `PACKET_ID`, `PacketId`
- **briefing counsel** (15; 10,646): `Counsel`, `PacketMatterAsked`, `TheoryAsked`, `PacketAsked`, `CounselMissing`, `PacketMalformed`, `PacketUnknown`, `PacketMatter`, `PacketMarks`, `PacketShown`, `assemblePacket`, `readPacket`, `packets`, `PacketWithheld`, `exportPacket`
- **what is proposed** (1; 398): `setFilingsProposalAside` (now `setTheoryAside`)

## In both, or gone

- In both, each its own: `Written`, `ActRefused`. The theories' half of `FilingsProposal`, `FilingsAsk`, `FILINGS_WORK`, `askForFilings`, `proposeForFilings` and `openFilingsProposals`, and the packets' of `expungeFromFilings`, `actionOfFiling` and `filingsExpungedUnderHold`, are items of their own above.
- Gone: `OwnHiddenReader` (`OwnMatterReader` of `kernel/authority`), `NotOwnHidden` (`slice/project-journal`'s), `registerOpened` (`gate` of `slice/project-stances`), `PointingStands` (the op that sets a theory aside takes no pointing).
