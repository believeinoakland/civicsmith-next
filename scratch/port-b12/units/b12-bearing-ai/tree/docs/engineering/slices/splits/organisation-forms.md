# How `substrate/organisations` is cut again

*Built on 27 December 2026, the day it was drawn (item [1053](../../../harvest/rulings/1053.md)), under ruling [528](../../../harvest/rulings/528.md). The first cut, which took out `substrate/people` and `substrate/interest-checks`, is in [`organisations.md`](organisations.md) and stands on `main`. Measured from `contract.ts` with pull request 1083 in it: 101,238 bytes, 1,238 over the limit. Both contracts were put together by script from that text; as built they came to 71,599 bytes (`organisations`) and 34,504 (`organisation-forms`), and the script shows each of the 165 items in one of them, word for word. The builder read this drawing against the contract and against the cuts of `kernel/record` and `substrate/obligations`; the figures below are the drawing's.*

**In short**
- **Two packages:** `substrate/organisations` **71.5 KB** (every act and read, all its tables) and, beneath it, `substrate/organisation-forms` **34 KB** (what each act and read is asked and answers, and the codes they refuse with). Types alone go.
- **Nobody who uses organisations changes a line,** for it passes the forms on, as `kernel/record` and `substrate/obligations` do with theirs. No code moves, no table, no handle, and a member sees no difference.
- **One job, one pull request, four packages:** the two, and the lists in the tests of `edge/words` and `app/plane`. It may start as soon as 1083 is on `main`, and it waits for no other branch.
- **The cut by offices was looked at first, and isn't taken now.** It leaves organisations at about 93 KB, still over the 90 at which a package is cut again, and it changes eleven packages, their worlds and three branches being worked on. It is drawn below as the next cut.
- **Worst cost:** the source stays whole (303 KB, and 252 KB of tests), an act whose form changes is changed in two contracts, and up to 31 packages' tests run once more.

## The pieces

| Piece | What it holds | Items | **Contract, bytes** | Source |
|---|---|---|---|---|
| `substrate/organisation-forms` | 76 types: what a line says; how a sector and an office are told; every code but those of starting and of the slots; what the acts take from outside; what each read answers, of structure, rosters, members' ties and what was expunged; what the assistant may propose | 76 | **34,131** | none |
| `substrate/organisations` | the start and the handle, the slots with their own types, every op and function, the two lists `LINE_KINDS` and `LINE_ROLES`, export and expunging | 89 | **71,524** | 303 KB, as today |

There are no new promises. `substrate/organisations` falls under 75,000, so one checker reads it instead of two, and it has 18 KB to the 90 at which it would be cut again.

**The line is clean by its rule:** every type goes down, but those of starting (`Organisations`, `OrganisationsStart`, `CoverReader`, `RegistrationRefused`) and those by which a slot is filled (`SlotClosed`, `SourceNameTaken`, `Binding`, `BindingReader`, `RosterAsk`, `RostersRead`, `RosterSource`, `HypothesisTest`, `ProjectConcerns`, `ProjectConcernsReader`). Every function and value stays. So nobody has to judge where a new item goes. By script, no type that goes names one that stays.

## Which cut disturbs fewest

"Then" is `organisations` in KB, estimated but for the two rows of forms and that of offices (92,858 without the new handle). Users are counted by the items they import on this branch.

| Cut | Then | Who changes | Verdict |
|---|---|---|---|
| None, the comments shortened | some 98 | nobody | Comments are 70 of the 101 KB. The docket's gave 3.2 KB, and 1083 has already shortened these. It lasts for one or two additions |
| **The forms, beneath** | **71.5** | **nobody; the lists in two packages' tests** | **Drawn here** |
| Only the forms of a line, of sectors and offices, and the codes | 85 | the same | At the line again soon, and where a new type goes would have to be judged |
| Offices, beneath | about 93 | eight packages in code and three of screens; the worlds of some 30 packages' tests; the tables `seeded_office`, `office_act` | The clean line of the subject, but it gains 8 KB and takes four to six pull requests. The next cut, below |
| Members' declared ties, above | about 80 | `slice/case-checks`, `case-preparation`, `projects`, `ui/settings`, `app/plane`, `edge/words`, and the tests of `export`, `interest-checks`, `case-signing` | Turned down before: a tie is an ordinary line by the canon (`h7483f`), with a line's id, and `readLine`, `withdrawLine` and `expunge` take one. Its narrow sight would hang on a promise between two packages |
| The reads of structure, with the rosters, above | about 91 | `action-keeping`, `filings`, `judgments`, `datasets`, `ui/entry`, `ui/settings`, `ui/subjects`, `app/plane`, `edge/words` | Each asks how a line stands and what was told of it as it went, so `lineView`, `standing` and the notes would have to be offered upward |
| What the assistant proposes, above | about 96 | `app/plane`, `edge/words`, and the 18 packages whose tests start organisations by hand | Accepting one records a line in the same transaction. Little gained |

## What crosses, and who holds each fact

- **`organisations` rests on the forms, and they on nothing of it.** The forms take types alone from `found/civil-time`, `kernel/dimension`, `kernel/grammar`, `kernel/ops`, `kernel/store`, `substrate/entities`, `substrate/contracts` and `substrate/money`, on all of which `organisations` rests already. With the forms put in by script, 194 packages: no circle in what they run on, and the name is used nowhere yet.
- **Only `organisations` takes from the forms,** and `edge/words` for its lists. Everybody else goes on taking each item from `organisations`.

| Fact | Holder |
|---|---|
| whether a line is held, stands, is withdrawn or may be seen; whom a tie is told to; which office is read in another's place; what is told of a line that went | `substrate/organisations`, as today |
| what a request and an answer hold, and what each code means | `substrate/organisation-forms` |
| the rule "an office" (the table at the head) | the head of `organisations`: `OfficeState` names it |

**Tables, scopes, keys and expunging: untouched.** All tables stay in the one package, team-wide in the meaning scope: a line and what is kept of it once expunged, sectors, offices, ties with their items and marks, proposals. So `expunge`, the consumer `organisations-expunged`, the secret behind `source_key`, the marks (`lines_went`, `ties_mark`) and the export classes stay with what they are tied to, in one transaction. The id kind `LIN` is registered by `organisations`; only the type `LineId` goes down.

## The name, and the canon

`substrate/organisation-forms`, by `kernel/record-forms`, `substrate/obligation-forms` and `slice/case-check-forms`. The entry, folded as `7vbye9` beneath `prhh8k`, with the package at level 4 of `q74d9r` and `substrate/organisations` at 5:

> **`substrate/organisation-forms`: what each act and read of organizations is asked and answers**
> What a line says, with its kind, ends, basis and grade; how a sector and an office are told; what each act takes, what each read answers, and the codes they refuse with. It keeps no table and does nothing: whether a line is held, stands or may be seen, and which office is read in another's place, is `substrate/organisations`' alone, which stands above it and passes its items on.
> *Why:* Together with `substrate/organisations` it passes the size that a contract is held to.

To the body of `4c80v3` was added: "What each act and read is asked and answers stands beneath it in `substrate/organisation-forms`, whose items it passes on." No rule changes.

## Who changes, and when it may land

| Package | What changes |
|---|---|
| `substrate/organisation-forms`, new | `contract.ts`, `CLAUDE.md`, `package.json`, `tsconfig.json`: no `src/`, no tests, as `kernel/record-forms` |
| `substrate/organisations` | the contract, its `CLAUDE.md`, one dependency and one reference. No file of `src/` or `test/` |
| `edge/words` | one dependency and one reference; in `test/read.ts` and `test/unmet-types.ts`, the entries of the types that went; `test/bound.test.ts`. No word and no key of a word |
| `app/plane` | one line in `test/names.test.ts`, the packages that aren't started |

The other 45 or so packages that name `organisations` change nothing. **One pull request, four packages, of the five that item 528 allows.**

**Open branches** (27 December 2026, some 12:00 UTC):

- **1083 (`claude/sm-28-b`)** changes this contract, so it lands first. 1074 is on `main`.
- **`claude/br-3b3`, `claude/br-3b3-r`, `claude/br-7a2`, 1060 (`claude/br-3b`):** none changes a file of `organisations` that `main` lacks. They meet the cut only in the lists of `edge/words`, a line beside a line. Any order will do. `br-3b3` takes `officeReadings`, `lastOfficeAct` and `seededOffice` from where they are.
- **1081 (`claude/sm-b8-packets`), `claude/sm-b8-plans`, `claude/sm-b8-replies`,** and later `claude/six-assistant`, `ui-action`, `ui-matter`, `ui-ai-panel`: the same lists, and one line of `app/plane`'s. Whoever comes second takes `main` in.

So it may land the moment 1083 has, and best at once, since nothing may be added to `organisations` until then.

## What the builder must watch

1. **Every item word for word,** moved by a script that then shows each of today's items in exactly one contract; only the two heads are new. Start from `main`'s contract as it is then, not from this page.
2. **`CandidateNamed` isn't exported.** It goes with `OrganisationsProposal`, which alone names it, and isn't passed on. `PassageAsked` is `substrate/money`'s: the forms import it, and `organisations` goes on passing it on.
3. **`Staffing` names `RosterAnswer`,** which takes `RosterEntry`, `TableKey` and `RosterNotReadCode` along; `RosterAsk` and `RostersRead` stay with the slot.
4. **Comments that tell how something behaves go down with their type,** above all `LineEnd` (who is answered a tie), `HolderAt`, `DisclosedTie`, `TieNoticed` and `RemovedForGood`. They are said once, there. Both heads say so: whoever changes the behavior changes that comment in the same pull request.
5. **`edge/words`:** in `READ_AS`, `ValidityAsked` goes to the forms and `Binding` stays. In `unmet-types.ts`, `RegistrationRefused`, `SlotClosed`, `SourceNameTaken` and `proceedingLinks` stay; `ExpungedDespiteHold`, `LineExpunged`, `SignatoriesUnread`, `CandidateNamed` and `BoundAsked` go. One line in `TOLD_AS` serves for the rest: `test/bound.test.ts` now takes the ops and the kinds of item of the package it names, too, as those that refuse with the codes and say them. So no refusal is listed by hand, and what was read of a refusal that several packages declare goes on being asked of organisations. Refusals still name `substrate-organisations`.
6. **The key lists** of both packages are made anew (`canon package-keys`), after the entry is folded. 25 of the 92 entries cited in the contract go down whole, among them `8b4704` (Line), `xj5pn0` (Capacity, of a post) and `xw2sj3` (Two-part grade).
7. **The unit's page** says `substrate/organisations` * -> none: every item is as it was, 76 types moved and all but one passed on.
8. **Read blind once,** the two contracts against today's. No behavior changes, so no test is added.

## The next cut: `substrate/offices`

For when `organisations` nears 90 again. Of the 14 items on how an office stands, 7.1 KB, the four types are already beneath by then, and `organisations` would end near 65 of today's KB.

- **What goes:** `seedOffices`, `seededOffice`, `officesAsHeld`, `confirmOffices`, `correctOffice`, `officeReadAs`, `officesReadAlike`, `officesReadFor`, `officeReadings`, `lastOfficeAct`, the rule at the head, and the four types with them. With a start, a handle, codes and an export of its own, about 11 KB (estimated).
- **It stands beneath `organisations`,** on `substrate/entities` alone: nothing about an office asks for a line. The one tie the other way is in matching members' ties (`src/ties.ts`), which counts a corrected office and the one it really is as one; `organisations` would ask `officeReadAs` of it. No circle.
- **Tables:** `seeded_office` and `office_act`, with their export classes, change owner. That is free only while nothing is installed. Expunging touches neither, for they hold ids, a profile's entry and who acted. Sectors stay: a sector rests on a document, and its act moves `linesMark`.
- **Who changes:** in code `slice/action-keeping`, `action`, `determinations`, `breach-effects`, `case-checks`, `escalation`, `app/plane` and `edge/words`; the screens `ui/entry`, `ui/settings` and `ui/subjects`; the tests of `slice/action-dates` and `filings`. The six slices take a second handle at their start, so the worlds of the packages above them change too (`filing-templates`, `case-preparation`, `case-signing`, `success-records`, `litigation-holds`), with `tools/world`, `world-actions` and `world-determinations`. And whoever starts `organisations` by hand, 18 packages' tests and two worlds of tools, gives it the new handle.
- **Pull requests:** four to six of at most five packages: first a name that passes the items on; then the users, in three or four; last the code. It would meet `claude/br-3b3` in the very lines that ask for readings, and Port B's plans in the worlds, so it waits until the rebuild of item [995](../../../harvest/rulings/995.md) is in.

*For Bob:* nothing. It follows what he agreed to for `kernel/record` and `substrate/obligations` (item [770](../../../harvest/rulings/770.md)).

## The full assignment

Every item of today's contract in exactly one piece, by script. Bytes, without the blank lines between items.

| Section of today | Bytes | Goes to `organisation-forms` | Stays in `organisations` |
|---|---|---|---|
| ids | 377 | **51:** `LineId` | **326:** `LINE_ID` |
| binding | 4,145 |  | **4,145:** `ORGANISATIONS_PACKAGE`, `Organisations`, `CoverReader`, `OrganisationsStart`, `RegistrationRefused`, `startOrganisations` |
| the slots organisations declares | 7,172 | **1,510:** `RosterEntry`, `TableKey`, `RosterNotReadCode`, `RosterAnswer` | **5,662:** `SlotClosed`, `registerPositionReader`, `Binding`, `BindingReader`, `RosterAsk`, `RostersRead`, `RosterSource`, `SourceNameTaken`, `registerRosterSource`, `HypothesisTest`, `registerHypothesisTest`, `ProjectConcerns`, `ProjectConcernsReader`, `registerProjectConcerns` |
| what organisations offers the slots of lower packages | 2,337 | **264:** `SignatoriesUnread` | **2,073:** `lineReader`, `partyReader`, `lineKinds`, `overlapKinds` |
| organisations and offices | 1,802 | **1,802:** `Sector`, `SectorHeld`, `OfficeAct`, `OfficeState` |  |
| lines | 7,429 | **6,868:** `LineKind`, `Capacity`, `LineBasis`, `LineEnd`, `Attribution`, `Line` | **561:** `LINE_KINDS`, `LINE_ROLES` |
| codes | 5,796 | **5,796:** `ArgumentsMalformed`, `TextMalformed`, `ContactInText`, `VocabularyUnknown`, `EntityRefused`, `LineSelf`, `ValidityMalformed`, `EventUnknown`, `PassageUnknown`, `DocumentNotInUse`, `PassageOutside`, `PassagesUnreadable`, `CitationRefused`, `BasisRefused`, `AmountRefused`, `HypothesisCited`, `HypothesesUnreadable`, `LineUnknown`, `LineWithdrawn`, `NotAMember`, `NotOwnTie`, `ProjectUnknown`, `ProjectNotConcerned`, `ProjectPublished`, `CoverAbsent`, `TieDisclosed`, `ProjectsUnreadable`, `NotAnAdministrator`, `DateMalformed` |  |
| what organisations' acts take from outside | 1,477 | **1,413:** `DateAsked`, `BoundAsked`, `ValidityAsked`, `LineBasisAsked` | **64:** the line that passes on `PassageAsked` of `substrate/money` |
| acts on lines | 14,295 | **2,505:** `SourceLineRow`, `RowsOver`, `LineExpunged`, `SourceRowRefusal`, `SeededOffice`, `OfficeReading` | **11,790:** `recordLine`, `withdrawLine`, `importSourceLines`, `setSector`, `sectorsOf`, `sectorRemoved`, `seedOffices`, `seededOffice`, `officesAsHeld`, `confirmOffices`, `correctOffice`, `officeReadAs`, `officesReadAlike`, `officesReadFor`, `officeReadings`, `lastOfficeAct` |
| reads of lines and structure | 8,470 | **3,155:** `Truncated`, `Structure`, `HolderAt`, `ProceedingParties`, `Staffing` | **5,315:** `readLine`, `linesOf`, `structureAt`, `holderAt`, `holderOf`, `partiesOf`, `partiesFor`, `proceedingLinks`, `careerOf`, `staffingAt` |
| what the packages above read here | 5,643 | **969:** `LinesConcerning`, `LineSeenBy` | **4,674:** `linesConcerning`, `peopleWithLines`, `sectorsFor`, `sectorRemovedFor`, `linesMark`, `linesAboveMark`, `lineSeenBy` |
| what organisations answers to a search | 1,675 |  | **1,675:** `LINE_TYPE`, `ORGANISATIONS_LOOK_MAX`, `ORGANISATIONS_FIND_FIELDS` |
| members' declared ties | 16,383 | **4,413:** `TieAttestation`, `TieDisclosure`, `ShownAs`, `DisclosedTie`, `TieNoticed`, `OwnTieCode` | **11,970:** `declareTie`, `tiesOf`, `tiesConcerning`, `attestTies`, `tieAttestation`, `discloseTie`, `tieDisclosuresOf`, `disclosedTies`, `tiesMark`, `tieMatches`, `TIE_ITEMS`, `registerTieItems` |
| expunging and export | 10,456 | **1,615:** `DemandKindUnlisted`, `RemovedForGood`, `UnderHoldPosition`, `ExpungedDespiteHold` | **8,841:** `expunge`, `linesRemovedOf`, `linesExpungedUnderHold`, `EXPORT_CLASSES`, `ORGANISATIONS_READINGS`, `organisationsRebuild`, `linesResting`, `linesOutside`, `linesListed` |
| what the assistant proposes | 5,931 | **1,603:** `Candidate`, `CandidateNamed`, `OrganisationsProposal`, `ProposalUnknown` | **4,328:** `proposeToOrganisations`, `openOrganisationsProposals`, `acceptOrganisationsProposal`, `setAsideOrganisationsProposal`, `ORGANISATIONS_WORK_KINDS` |
| **all** | 93,388 | **31,964** | **61,424** |

Beside these: the forms' head, imports and section lines; and in `organisations` its head with two lines more, its imports, the list of what it passes on (1.4 KB) and the section lines.
