# What acquisition, file safety and sources changed before their code, and what others must change

22 December 2026, branch `claude/s-intake-next`. Contracts only; nothing was run. Read with `acquisition.md`, `file-safety.md` and `sources.md`. `intake/capture` was read as `main` and `claude/s-capture` have it, and not edited.

## 1. What `intake/capture`'s contract must change

Names are proposals. "Internal" means: no context, no sight, never shown to a member.

**For `slice/operations` and `slice/following`**
1. `StandingOrder.formats: readonly FormatKey[] | null` (`null` takes any). A file of another format, or of one that can't be told, is not filed: `NotCaptured.why` gains `"format_not_taken"`, with the format found (`null` where untold). It is judged on the whole file as it came, since a ZIP-based format shows only at its end, by its structure and never by its name; the bytes are then dropped. The look is recorded, as one that brought nothing in.
2. `StandingOrder.archives: "may" | "not_yet"`: whether a web archive may be asked, on the act's own count of failures, in place of `intake/fetch`'s, which counts everybody's. A member's own capture keeps fetch's. It needs fetch first (section 3).
3. An internal read: of the documents given (200 at most), how many still wait for a member: at `collected`, not set aside, and no repeat of an earlier document, which is no item to review (`heldCaptures`). `null` where that can't be read, never 0.
4. An internal read: for documents given (200 at most), each one's address, whether it was cut back, and the projects it is limited to (`null` for open); `null` for one not held. It must still answer inside the transaction that removes a document, when a `DocumentForgetter` asks: capture deletes its own rows after the forgetters have run.
5. An internal read: whether a document captured by a member's own act since an instant is held at an address. An act of a watch, a request, a sweep, a follow or a run is none of these.
6. Comments only. `HeldDocument.source`: `null` also where a project alone has looked and found it the same. `WatchedReader`: its verdict is told to every reader of the page, so what fills it reads watches made for the whole team alone. "Given up for its redacted copy" is gone on `claude/s-capture` already.

**For `slice/find`**
7. A function that takes a context and 200 documents at most and answers what `heldDocument` answers of each, `null` for one the call may not see.
8. An internal read: for documents given, the facts find keeps of them: name, address, whether it was cut, state, whether set aside, when it entered. The issuing body stands in `kernel/provenance`'s receipts, not here.
9. An internal feed of the documents whose facts changed with no write to their bundle: an address or a name cut (`cutPaidAddress`), a statement of the source's, a second sighting. Setting aside belongs in it unless it is a write to the bundle. Limiting and opening are in the record's own feed.

**Item 343** (after `intake/fetch` has it, section 3)
10. It tells `oweAttestations` that a person gave the arrival: for `given` and `pulled`, a second sighting too, and for a redacted copy made of such a document. Never for the other ways. It does not ask whether the source is withheld.
11. A file cut from an archive a person gave is owed no second timestamp by itself; its archive is.
12. `GradeNote.owed` gains `"day_end_timestamp"`, as fetch's `Attestations.owed` does. `coAttested` is unchanged. The document's screen shows both, the second as asked after the day had ended.

**Item 348**
13. (a) `captureAddress` and `Purpose` say that an attempt made outside any project, and that brought nothing in, is told to the whole team: address, when, and who (`c486z7`). `claude/s-capture` reports that the log's look does this; the contract's words don't say it. The refused request itself stays as `captureRequests` tells it.
14. (b) `GradeNote` gains `unprotected: boolean`: the receipt it rests on came by `http`. Such a receipt's letter is C, no higher than an archive's (`f79d4s`), and a stronger receipt still wins. Fetch must first say so of a connection. *What follows, for Bob to know:* a document held only so can't be released (`dv0gxq`), as an archive's copy can't.
15. (c) to (f) ask nothing of capture.

**Item 351**
16. (c), `8rmqvz`: done on `claude/s-capture` (`OriginalKept` and its codes are gone). Left on `main`'s contract until that merges.
17. (d), `f36f29`: an internal function for `intake/file-safety`: takes a context and a document, and answers `null` where the document is open; else whether the caller could open it to the team now, as `openToTeam` judges, and whom to ask: the member who brought it in, the projects whose owners may (those the caller sees), or that it can't be told. `LimitedDocument.mayOpen` is the same judgment, in a paged list. For a file of an archive it is judged on the file's own document.
18. (e), `72kdx3`: one act beside `openToTeam`: takes documents, projects and a reason, and limits each, an archive with every file cut from it, and each open redacted copy made from any of them.
    - A redacted copy is a document of its own (`8rmqvz`) and names what it came from, so left open it would tell the whole team of the material. It is limited in the same act, to the same projects, and what cites the copy counts as resting on the material. One already in a published case so refuses the act.
    - Admitted to the member who brought it in, and only where every arrival of the document is theirs: another who brought the same bytes for the whole team is not overruled. The canon doesn't state this: it needs a new code (proposed: `brought_by_another`), and is limit 10 of section 4.
    - Refused: `PublicNotLimited` (fetched, from their own browser, or said to be posted), as at the upload; `HeldOpenly` where another document holds the bytes open; `LimitRefused`'s other codes; and a new code where something outside those projects rests on it.
    - What rests on it is what cites it in the record, whoever sees that. The refusal names only what the caller sees, but the code alone can tell that something they can't see cites it (question 3 of `intake-next-port.md`; before Bob as `qqns9h8cy`).
    - "Once opened it is never limited again" leaves `openToTeam`'s comment, and `kernel/record`'s "it is never widened or narrowed".
    - The answer says that others may already have read it, for the screen.
    - `LimitedDocument` and `HeldDocument.limitedTo` need no change. A copy already open stays open.
    - It comes after `kernel/record` (section 3).

Not repeated here: the points of item 345 (`browser.md`, "`intake/capture`: what must change with it").

## 2. What reading a picture beside text asks of others

The design: the picture is named by its place, a page and rectangle or a member of the container; it is asked for through `rereadCost` and `readAgain`; its words are a unit at that place, cited as text, with a chain of their own (`a6w5vr`). So the document's reading, its chain and every citation stay as they were. Were the engine's step put in the document's own chain, one picture read would mark every passage of a report stale.

| Package | Change |
|---|---|
| `found/reading` | (a) `ReadingPurpose` gains `{ read: "pictures"; pictures; held }`, whose steps are OCR steps alone, one picture each, then `land`. (b) `OcrWorkerStep` gains the picture, `null` for a page. (c) `ReadingPiece` gains `pictures`: each one's place, its unit, lines, producer, chain, legibility, or why it is unread and the worker's code. (d) `HeldReading` gains the pictures already read, which a `whole` reading keeps where the page or part still shows a picture there, and gives up by name where it doesn't. (e) `Counters`: a picture read leaves `owed`; one the engine found nothing in, or nothing legible, is `skipped`, as a page is. (f) `PageRecord.unreadPictures` counts those still unread. (g) `beginReading` refuses a place that shows no picture, and one that is a page's whole content. (h) `composeChain` makes a picture's own chain: its pixels, then the engine with no letter. The document's chain leaves pictures out. |
| `fleet/ocr-worker` | `PageRequest` may name one picture: a rectangle of the page, or a member of an office file's container. The answer's lines are in that picture's own pixels, and `cap` is `null` for a picture until its engine is measured on pictures. New refusals: no picture there, several there, inline, encrypted. `found/images`' `cropImage` and `imagePixels` already do the PDF half |
| `found/formats` | `UnitKind` gains `picture-words` (says `document`), so that `slice/find` and `slice/content`, which name that type, can hold one: acquisition's `ReadKind` adds it meanwhile. `Unread`'s `picture-unread` names the picture's container member where there is one; today it gives only the paragraph, slide or cell |
| `slice/content` | Judges a picture cited as text by `CitedFacts.pictures`; its `place_without_text` refuses "an image inside a file cited as text" by `0ndpa4`, and must refuse only one that is not among them (after the fold, question 6 of `intake-next-port.md`); on `ReadingChanged.pictures` marks only pieces of that picture; its comment "how the whole was read is part of every address" leaves a picture's words out |
| `slice/find` | Takes `machineRead` and `picture-words`; `repair` has one more word (`pictures_now_readable`), which most office files and reports with photographs will show in a copy with an OCR worker |
| `found/passages`, `found/text-chain` | nothing: the place (`image`, cited as `text`) and the chain exist |

## 3. What must come first, elsewhere

- **`kernel/record`** (`72kdx3`): an act that restricts a held team-wide bundle to projects, in its owner's transaction, with who may do so asked of the owner as a release is, and refused, or answered, with what cites it from outside those projects. Its feed reports the change as a release is reported. Find, file safety and sources follow that feed.
- **`intake/fetch`**: the day-end timestamp (`unnamed-source-time.md`, seven points); an order's own word on whether an archive may be asked, and the fallback's figures as set (a read); `http` where a site offers nothing better, said of the connection (`f79d4s`).
- **`intake/fetch`, for `TimestampsShown`:** `TimestampHeld` says which arrival it was asked for, as recorded when it was owed: one a person gave or one no person gave, a later try keeping what it was owed for; or a member's later act. An arrival no person gave is owed one of its own where the only one held or owed was for a person's.
- **`slice/case-document`, `tool/case-checker`:** nothing new. A document that also came from no person, with no timestamp that may be shown, is stated as one that has none (question 2 of `intake-next-port.md`).
- **`kernel/authority`:** nothing. That a project is active, asked with no caller, is there now.

## 4. Refusals and limits a member would meet that the canon does not state

*Pictures.* 1. A picture beside text is read only when somebody asks, with a reason and the cost shown; 200 at a time by name, or all that are unread. 2. A picture in which the engine finds no text stays unread, with that said, so a report with a photograph stays "in part" although somebody had it looked at. 3. Its words carry an undetermined fidelity. 4. A picture standing in a web page's own markup can't be asked for, nor one in an encrypted file or of a kind not decoded. 5. A copy with no OCR worker reads none. An AI is not offered for them: `t9nges` is about a page that is a picture.

*Outside companies.* 6. A tool on the organization's own servers may still be used on limited material by anyone who sees it, if the catalog's statement names no company that receives the file. One in the organization's own account with a company, as Defender for Storage, and every generic tool, whose administrator states the recipient in free words, count as an outside company's: on limited material only the receiver may ask for them, and the weekly scan passes them over, so such a file is checked by the team's own scanner alone. 7. A check asked for while the material was open sends nothing once it is limited; its receiver may ask anew. 8. On limited material, that an outside company's tool was used tells its readers that its receiver asked, though nobody's name is kept (`dzsrsj`).

*Search and watching.* 9. After a restore, a document that is out of use is searched again only some time after it returns, once find has made its index anew.

*Limiting afterward.* 10. A member can't limit material that another member brought in as well. 11. Limiting it limits the open redacted copies made from it.

*A picture's words.* 12. They are searched and cited at the picture's place alone: a citation of the page or the whole document doesn't show them, and a name that stands only in a picture is found by a search, not among the documents that name it.
