# How `intake/file-safety` is split

*Bob approved this on 25 December 2026 (`qy191a3bt`, item 762). Its three contracts are on `main`, bound to their code: [`fs-contracts.md`](../port/owed/fs-contracts.md) has what was decided in them, their sizes as measured, and the plan of the two jobs that build them; where it differs from this drawing, it holds. Both pieces are built: `intake/safe-views` ([`fs-safe-views.md`](../port/owed/fs-safe-views.md)) and `intake/file-tools` ([`fs-file-tools.md`](../port/owed/fs-file-tools.md)).*

*Paper only, 25 December 2026, under ruling 528. Measured from `contract.ts` on `main` (99,472 bytes, bound to its code), item by item, by script. The whole contract was read, and which source file reads which table. The new promises were written out in full to be measured. "In short" and the column "Bound" have the sizes of the contracts as written since; every other figure is of the drafts.*

**In short**
- **Three packages:** `intake/file-safety` **86 KB** (may this file be used, and what was found in it), `intake/safe-views` **23 KB** (the inert picture in which a file is looked at) and `intake/file-tools` **26 KB** (the outside security tools a team chooses).
- Both new ones stand above file safety and use it. It uses neither: the tools fill one new slot in it, and the views call it.
- **Cost to its users: only screens, the root and the words.** Eighteen test worlds, those of `tools/` with them, start file safety by hand, and none has to change for this.
- **Worst cost:** file safety's own cases add their tools through the ops that leave, so they get a stand-in for the slot.
- **One cut isn't enough.** Taking out the views alone leaves 90 KB, the line at which nothing more may be added without a cut, which is where the package stands today.

## The pieces

| Piece | What it holds | Items of today | Assigned | Head, binding and imports | New promises | **Bound** | Source, est. |
|---|---|---|---|---|---|---|---|
| `intake/file-safety` | Whether a file is in use, and whether its bytes are still its own; notes, holds and their release; the threat grade; deeper checks; safe copies; opening the original; the scanner as it stands; who may have a file sent to which tool. 14 tables | 95 | 67.2 | 5.2 | 7.1 | **86** | 280 KB |
| `intake/safe-views` | The safe view of a document's file and of one that waits in the inbox. 2 tables: the views, and the files derived for them | 20 | 12.3 | 6.6 | 0 | **23** | 45 KB |
| `intake/file-tools` | The catalog; adding, testing and removing a tool; its key, budget and use; the one door by which anything reaches a tool; the lists of web reputation; the hourly figures for log tools; a copy left behind. 4 tables | 18 | 13.8 | 7.9 | 0 | **26** | 55 KB |

KB are thousands of bytes, with what binding adds (3 to 5%) in them. The assigned bytes are counted. For the first two the whole contract was drafted and measured; for `file-tools` its frame was. Source is judged by file, the parts every package has written twice. `file-safety` still takes two checkers, being over 75.

**What was asked of the package by others is in these figures:** `keeping` in its start, which the landing of capture's family brings (142 bytes, as measured on its branch, which makes today's contract 99,614). `judgeBytes`, `soundSince` and the daily look are in already. Nothing else is asked: the row in [`OWED.md`](../port/OWED.md) about a feed of unfit files needs nothing, no notice is open, and the contracts drawn for waves 5 to 12 use only what stays. `releaseHold` keeps its name; the other of the pair was renamed.

## Which cut disturbs fewest

| What goes out | `file-safety` then | Users that change | Verdict |
|---|---|---|---|
| Nothing | 99.6 | none | 386 bytes are left; the next change of any size is stopped |
| The views alone | 90.0 | 1 screen | The cheapest, but at the line at once |
| The tools alone, above | 89.1 | 1 screen | The same |
| **Views and tools, both above** | **79.5** | **2 screens** | **Drawn here.** Ten KB of room on the drafts; some 3.5 as written (86.5) |
| The tools beneath, alone | about 83.5 | 1 screen, 13 test worlds and `tools/world` | No slot, but every world must start one more package first: a chain of two or three jobs, and the longest tests there are run again |
| The views, and the tools beneath | about 74 | the same, and 1 screen more | Under 75, so one checker is saved, at that price |
| The views and the safe copies | about 90.3 | 1 screen | A copy is scanned, noted, sent to a tool and made for every file: six promises (5.2 KB) for 4.9 KB moved |
| All that a member looks at or opens (views, grade, opening) | about 86 | 1 screen | Six promises more, and three kinds of item file safety raises name `fileSafetyOf`, which would be above it |
| Holds and notes apart from the scan | not measured | | No clean line: whether a file is in use is worked out from both |

Only the first four and the tools beneath were measured on drafts or from them; the rest counts a new function at the 870 bytes the README found.

## What crosses

| From, to | Names | What must be written |
|---|---|---|
| file-safety, to safe-views | `FileSafety`, `FileUse`, `FileAsked`, `DocumentUnknown`, `FileUnknown`, `NotMade`, `DerivedOpened`; `judgeBytes`, called | 1 to 3 |
| file-safety, to file-tools | `FileSafety`, `ToolId`, `AsData`, `ScannerAbsent`, `ScannerUnreachable` | 4 to 6 |
| up, from file-safety | none but `OtherFiguresReader`, `ToolTroubleCode` and `CopyLeftCode`, whose uses leave with them | |

For the views, 3.1 KB:

1. `fileToView`: a file, held or not, with whether it is in use, for a member who may see its document.
2. `viewedFiles`: the files as they are, and as the scanner is told of one, for the drawing of views. The root gives them to `intake/safe-views` alone. So `rawFiles` of capture still goes to one package.
3. `viewMade`: counts a view for the log tools, in the transaction that keeps it.

For the tools, 4.0 KB:

4. The slot `registerOutsideTools`: which tools of a kind are on, sending one something, and the name of a copy left behind. Until it is filled no tool is on and nothing is sent, which is then true.
5. `lookUpAgain`: once a reputation tool is turned on, every address is looked up again; and `armFileSafety`, which has the alarm set for it once that has committed.
6. `figuresOf`: this package's own figures of an hour.

**What the slot must never do:** send a file to a tool that is off or spent, or a limited document's file to an outside company unless its receiver asked. It asks all that again after its last wait, as `sendTo` does today, and counts the call before it is made.

## Acts that touch two pieces

| Act | How it stays one act |
|---|---|
| A view is made | `safe-views` writes; `viewMade` joins its transaction |
| A view finds bytes that aren't the file's | It shows `file_altered`, and asks `judgeBytes`, which reads the file and withdraws it in one commit. Today the view withdraws it itself; ruling [654](../../../harvest/rulings/654.md) already has every other package ask |
| A deeper check, a safe copy, the weekly scan or a lookup uses a tool | `file-safety` calls the slot. The call is counted there, in a transaction of its own as today; the note and any hold are written in `file-safety` when the answer comes |
| A scanner's answer names a copy left behind | `left` joins the transaction that writes the note |
| A tool is turned on | `file-tools` writes; `lookUpAgain` joins |
| A tool is removed | `file-tools` alone. Notes and holds name the maker's tool and stay |
| A document is expunged | Each registers its own forgetter with `intake/withholding`; one that throws undoes the whole |
| An inbox item is pulled or cleared | `forgetWaiting`, of `safe-views` alone |

## Facts with one holder

| Fact | Holder |
|---|---|
| is this file in use; are its bytes its own | `file-safety`, worked out at each question |
| what was found, and which hold stands | `file-safety` |
| who may have this document sent to an outside company | `file-safety`, by `intake/withholding` (`ToolsAsked`) |
| is this tool an outside company's, is it on, is its budget spent | `file-tools` |
| may this be sent, as the file is about to go | `file-tools`, in its one door |
| what was last said of an address | `file-safety`; the lists themselves lie with the scanner |
| what a view shows, and that there is one | `safe-views` |
| the figures of an hour | each package its own; `file-tools` puts them together and sends them |

## What changes inside

- **Work.** `file-view` goes to `safe-views`; the copies it also made get `file-copy`. `file-forward` and the lists go to `file-tools`; `file-signatures` asks for signatures while there are none. Each piece clears the derived files it put: `view-clear` is new.
- **Derived files.** A view's bytes lie under the package that keeps them, so `safe-views` gets a space of its own.
- **Items.** `FILE_SAFETY_ITEMS` keeps three kinds. A tool in trouble and a copy left behind become `FILE_TOOLS_ITEMS`.
- **The key of a tool,** `TOOL_KEY`, is `file-tools`' own. The fourteen starts in tests give file safety `secrets` and `figures`: both stay in its start, unread, and `TOOL_KEY` with them (0.5 KB, counted above), until each world drops its lines when it is next opened.
- **`AsData` stays,** though eighteen contracts take it from here and it has nothing to do with files. Moving it would open all of them for no gain.

## Who uses it, and what each will use

| User | Moves | Stays |
|---|---|---|
| `ui/intake` | to `safe-views`: `safeView`, `askSafeView`, `waitingView`, `askWaitingView`; `SafeView`, `ViewShown`, `SheetSeen`, `WaitingView` | the rest |
| `ui/settings` | to `file-tools`: `toolCatalog`, `securityTools`, `addSecurityTool`, `testSecurityTool`, `removeSecurityTool`; `SecurityTool`, `ToolOffered` | `scannerState`, `fetchSignatures`, `ScannerShown` |
| `app/plane` | two starts; `safeViewBytes` and `waitingViewBytes` at its door; `registerWaitingFiles` and `forgetWaiting`; the tools' secrets and the other packages' figures | the rest |
| `edge/words` | the codes, the ops and two kinds of item, divided | the rest |
| `intake/acquisition`, `interpretation`, `text`; `slice/content`, `docket`, `following`, `import`, `operations`, `registers`, `case-preparation` | nothing | all: use, reading, the feed, holds |
| `slice/case-drafts`, `contradiction`, `find`, `inquiry`, `standing`, `steps`; `tools/world` | nothing now; two lines of their world, when next opened | all |
| the contracts that take `AsData` alone; `slice/restore` | nothing | all |

No cycle: with both put in by script, 171 packages on today's `main`, no circle in what they run on, none with the tests' uses added, and no new package name used elsewhere.

## Order, and in which wave

Three jobs: **one for the contracts,** read against the whole of today's by somebody else, and **one for each piece.** Nothing of it needs a name first, since each piece's users change in its own landing.

1. `intake/safe-views`, with `file-safety`, `app/plane`, `edge/words` and `ui/intake`. It moves `view.ts`, `kinds.ts`, part of `derived.ts` and the cases of views.
2. `intake/file-tools`, with `file-safety`, `app/plane`, `edge/words` and `ui/settings`. It moves `tools.ts`, `tool-rows.ts`, most of `lists.ts` and the cases of tools. The cases of `file-safety` that add a tool get the stand-in here.

Each lands by itself, five packages at most, and `main` is whole after each. The code is moved, not written anew.

- **Best beside wave 5,** after capture's family has landed (wave 4), which changes file safety's start and its cases. `intake/inbox` has landed, so three comments of its contract, which name `forgetWaiting` and `waitingView` as file safety's, wait for its next change.
- **No later wave waits for it.** Until both have landed nothing more goes into `file-safety`.
- Five tables change owner. That is free while nothing is installed.
- **Where each would be cut again:** `file-safety` at 90 KB: the tools' slot turned round, beneath it, if it is the slot that has grown; else the safe copies, whose line is poor. The two others are small.
- *Canon to reword:* `jz11mv`, whose body names safe views and the tools; and two new entries in `ywmjnp`, with the keys divided (`mmht2j`, `2ssvay`, `cvskqv` to the views, most of `gg7971` to the tools). No rule changes.
- *Tests worth writing first:* with the slot empty nothing is sent and the grade counts no list; a tool turned off, spent or barred while a file is on its way gets nothing; a view of altered bytes withdraws the file through `judgeBytes`.

*For Bob:* nothing; he approved it (`qy191a3bt`). No member sees a difference.

## The full assignment

Every one of the 133 exported items, by the section it stands in today, each in exactly one piece (checked by script: none missing, none doubled). Bytes.

| Section of today | Bytes | `file-safety` | `safe-views` | `file-tools` |
|---|---|---|---|---|
| binding | 10,049 | 8,953 |  | 1,096 |
| which file | 1,511 | 1,511 |  |  |
| whether a file may be used | 9,837 | 9,837 |  |  |
| whether stored bytes are still those captured | 1,872 | 1,872 |  |  |
| reading a file | 3,436 | 3,436 |  |  |
| verdict notes | 5,820 | 5,820 |  |  |
| the threat grade | 3,153 | 3,153 |  |  |
| scan holds | 7,055 | 7,055 |  |  |
| a file's safety, whole | 4,091 | 4,091 |  |  |
| opening the original | 2,405 | 2,405 |  |  |
| the safe view | 7,618 | 350 | 7,268 |  |
| the safe view of a file that waits in the inbox | 5,020 |  | 5,020 |  |
| asking an outside tool | 7,786 | 7,786 |  |  |
| the safe copy | 4,572 | 4,572 |  |  |
| the team's tools | 12,303 | 212 |  | 12,091 |
| the scanner, for administrators | 2,546 | 2,546 |  |  |
| when a document goes | 559 | 559 |  |  |
| what members are told | 3,671 | 3,076 |  | 595 |
| **all** | 93,304 | 67,234 | 12,288 | 13,782 |

### `intake/file-safety`

- *binding:* `FILE_SAFETY_PACKAGE`, `FILE_SAFETY_READINGS`, `FileSafety`, `FileKeyReader`, `FileSafetyStart`, `RegistrationRefused`, `startFileSafety`, `AsData`
- *which file (whole):* `FileAsked`, `DocumentUnknown`, `FileUnknown`, `WORDS_MAX`, `WordsMalformed`, `PositionMalformed`, `SAFETY_PAGE_MAX`, `SafetyPage`
- *whether a file may be used (whole):* `HeldWhy`, `HELD_WHYS`, `UncheckedWhy`, `NextTry`, `FileUse`, `useOf`, `useReader`, `SafetyFeedPosition`, `UseChange`, `useChangesAfter`
- *whether stored bytes are still those captured (whole):* `BytesJudged`, `judgeBytes`, `soundSince`
- *reading a file (whole):* `FileNotInUse`, `readForUse`, `objectForUse`, `CaptureUnknown`, `CaptureOver`, `captureReader`
- *verdict notes (whole):* `NoteId`, `NoteResult`, `ActivePart`, `VerdictNote`, `verdictNotes`, `FindingKind`, `explainFinding`
- *the threat grade (whole):* `ThreatReason`, `ThreatGrade`
- *scan holds (whole):* `HoldId`, `HoldFinding`, `ReleaseWord`, `HoldRelease`, `WarningEnded`, `ScanHold`, `standingHolds`, `HoldUnknown`, `HoldReleased`, `SameMember`, `releaseHold`, `NotYourWord`, `takeBackRelease`
- *a file's safety, whole (whole):* `OriginalOpens`, `OpeningWarning`, `ScanNotFresh`, `OriginalWithheld`, `FileSafetyShown`, `fileSafetyOf`
- *opening the original (whole):* `WarningsUnconfirmed`, `ScanPending`, `OriginalOpened`, `openOriginal`
- *the safe view:* `NotMade`, `DerivedOpened`
- *asking an outside tool (whole):* `ToolId`, `ToolAsked`, `AskOf`, `ToolsAsked`, `NoTool`, `ToolsChanged`, `DeeperCheckId`, `DeeperCheck`, `askDeeperCheck`
- *the safe copy (whole):* `SafeCopy`, `NoVerdict`, `askSafeCopy`, `safeCopyOf`, `safeCopyBytes`
- *the team's tools:* `ScannerUnreachable`, `ScannerAbsent`
- *the scanner, for administrators (whole):* `ScannerShown`, `scannerState`, `SignaturesRecent`, `SignaturesUnderWay`, `fetchSignatures`
- *when a document goes (whole):* `forgetDocument`
- *what members are told:* `HoldPlacedCode`, `AddressListedCode`, `SecondWordCode`, `FILE_SAFETY_ITEMS`
- *New promises, as written out:* `FileToView`, `fileToView`, `ViewedFiles`, `viewedFiles`, `viewMade`; `OutsideTool`, `NotSent`, `OutsideTools`, `OutsideToolsRegistered`, `registerOutsideTools`, `lookUpAgain`, `armFileSafety` (since the drafts), `figuresOf`

### `intake/safe-views`

- *the safe view:* `ViewLimits`, `VIEW_LIMITS`, `NoView`, `DrawingFailed`, `SheetSeen`, `ViewShown`, `SafeView`, `safeView`, `askSafeView`, `safeViewBytes`
- *the safe view of a file that waits in the inbox (whole):* `ItemUnknown`, `NothingWaits`, `WaitingFileReader`, `WaitingFilesRegistered`, `registerWaitingFiles`, `WaitingView`, `waitingView`, `askWaitingView`, `waitingViewBytes`, `forgetWaiting`
- *Its own:* `SAFE_VIEWS_PACKAGE`, `SAFE_VIEWS_READINGS`, `SafeViews`, `SafeViewsStart`, `RegistrationRefused`, `startSafeViews`

### `intake/file-tools`

- *binding:* `TOOL_KEY`, `OtherFigure`, `OtherFiguresReader`
- *the team's tools:* `HandlingSeen`, `ToolOffered`, `ToolCatalogShown`, `toolCatalog`, `SecurityTool`, `securityTools`, `MONTHLY_BUDGET`, `ToolNotAdded`, `SecretsUnready`, `addSecurityTool`, `ToolUnknown`, `testSecurityTool`, `removeSecurityTool`
- *what members are told:* `ToolTroubleCode`, `CopyLeftCode`
- *Its own:* `FILE_TOOLS_PACKAGE`, `FILE_TOOLS_READINGS`, `FILE_TOOLS_ITEMS`, `FileTools`, `FileToolsStart`, `RegistrationRefused`, `startFileTools`
