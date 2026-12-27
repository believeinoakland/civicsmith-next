# Blind check of acquisition, file safety and sources (contracts)

22 December 2026, branch `claude/s-intake-next` at `e191575e`. Contracts only, so there is no code and no test to judge. Two probes were run, of `found/passages` and of `fleet/file-scanner`'s catalog. No package's tests were run. Paths are under `packages/intake/` unless said.

| Id | Severity | Where |
|---|---|---|
| V1 | defect | `file-safety/contract.ts:1111-1116` |
| V2 | defect | `file-safety/contract.ts:1112-1116` |
| V3 | defect | `acquisition/contract.ts:1990`, `:1420` |
| V4 | defect | `acquisition/contract.ts:1983-1988`, `:2017-2032` |
| V5 | defect | `acquisition/contract.ts:1423-1424`, `:690-727`, `:776-777` |
| V6 | defect | `sources/contract.ts:1291-1301` |
| V7 | gap | `sources/contract.ts:1294-1298` |
| V8 | gap | `acquisition/contract.ts:489-502` |
| V9 | gap | `acquisition/contract.ts:2105-2119` |
| V10 | gap | `acquisition/contract.ts:1006-1034`, `:2046-2050`, `:1954-1966` |
| V11 | gap | `acquisition/contract.ts:264-272` |
| V12 | gap | `docs/engineering/slices/contracts/intake-next.md:49-56` |

**V1. A tool that works on every file sends limited material to an outside company with no member asking.** `ToolsAsked` calls a tool an outside company's unless it is on the organization's own servers *and* names no company that receives the file. Only what a member asks for is held to that. `addSecurityTool` lets a tool work on every file on `ownServers` alone (`not_own_servers`, `:1401-1403`), and `file-scan` (`:158-160`) scans every file each week. *Evidence:* the catalog's `defender-storage` is a scanner with `ownServers: true` and recipient "Microsoft Corporation" (`packages/fleet/file-scanner/src/tools/catalog.ts:246`). So a machine sends it a file that a project's member may not send by hand. *Breaks:* `f36f29`; this contract's own definition. Either the routine scan passes over a limited file for such a tool, or the definition changes and says why.

**V2. "Names no company that receives what it is sent" can't be judged for a generic tool.** Its `Handling.recipient` is `{ said }`, free words of an administrator (`packages/fleet/file-scanner/contract.ts:597-598`), and `subProcessors` is `not-stated` for every tool on own servers in the catalog. The contract doesn't say how either is read. *Breaks:* `f36f29`; a promise must be one an implementation can keep. State it: for instance, words typed count as naming a company, and what `not-stated` counts as.

**V3. The contract admits what a settled entry refuses, and cites that entry for it.** `0ndpa4` (settled): "an embedded image cited as text is refused", because "a chain covers a container's text parts, never its media". Here a picture that is a container's member is "searched and cited as any, at the picture's place", cited as text. `slice/content` still refuses it by name (`place_without_text`, `packages/slice/content/contract.ts:199-203`). Neither the questions of `intake-next-port.md` nor the row for `slice/content` in `intake-next.md` names `0ndpa4` or that refusal. *Breaks:* `0ndpa4`. It needs a fold ("refused while no engine has read it"), and the row for content must name the code.

**V4. A citation of the whole document changes its text and is not marked stale.** `passageText` gives "the units it covers" and leaves a picture's words out only for a page or a rectangle of one. The whole document covers its pictures (probe: `extentRelation` of the document to a picture cited as text is `narrower`). A slide or paragraph that shows one isn't spoken of. Yet `citedFacts` judges every place but the picture's by the document's chain, "which no picture's reading moves", and `ReadingChanged` names the picture alone. So reading one picture changes the words behind an unchanged address, and the answer's one `cap` leaves out a machine's undetermined words. *Breaks:* `yvq76s`, `h9qzv4`, `hcymyz`, and `readAgain`'s own "nothing else changes". Say that no place but the picture's own ever gives its words.

**V5. A picture read once and then tried again without success has no truthful state.** `readAgain` says that a try which reads nothing "changes nothing but what is said of it (`PictureShown`)". `PictureShown.words` is either `read`, with its unit, or `unread`, with none. So either the words stand and are called unread, or the failed try is told nowhere. `RereadWhat` meanwhile says that what was read before "is replaced". `readingsOf` sends the reader to `picturesOf` for who asked for each, and that holds one `asked`: the second request erases the first, and a failed one after a success is lost, though `readAgain` promises "a failed attempt's too". *Breaks:* `s4czbj`, `ksyp4z`.

**V6. `day_end` has a case state something false, and leaves out what it must say with no such timestamp.** "It is said that an earlier one is held" is unconditional. The first request can fail for good (`intake/fetch`'s `oweAttestations`), and `unnamed-source-time.md` says "The first is said only where one is held". Nor does the comment say what `trshaz` requires where no day-end timestamp is held: the case says that it has none it can show, and the earlier one is not put in its place. *Breaks:* `trshaz`.

**V7. `since` tells what it means to hide, and rests on a token's date.** (a) Where no timestamp fits, "it is said that none can be shown". That differs from a document that simply has none, so for a document cited as fetched it tells that a timestamp exists and is kept back, which only a person's giving causes. `Rests` promises that a case "tells nothing of anyone who gave it as well". The words must be those used where none is held at all. (b) "Asked at that instant or later" admits a retry of the request owed for the person's arrival. A retry a day later repeats that arrival's hour, and `fj0ceq` says that which one a timestamp is "is never judged from its date". *Breaks:* `tk2hrm`, `fj0ceq`, `Rests`.

**V8. A list read only in part is told to the scheduler as `read`.** `contentOf` says when the kind's reader was given part of the text alone (`ofPart`), and `TextLookBound` has `text_given_in_part`. `KindTold.entries` has only `read`, `not_yet` or a reason, and says that only a list with a reason falls back to substance. So a watch compares the membership of a cut list, and entries past the cut read as gone. *Breaks:* `602wa6`, `6x5p7p`; what `slice/operations` asks ("whether its list could not be read").

**V9. `unitsHeld` has no answer for a position whose unit is gone.** Reading a picture again replaces its unit while the document's reading, and its id, stay the same. The position is a reading and a unit, so `reading_replaced` doesn't apply, and the unit read on after no longer exists. Numbers aren't promised to follow the document's order (the order is of place, and a picture's unit lands late), so an implementation can't work out where to go on. The rebuild then skips or repeats units. *Breaks:* `88715r`. Give a position that holds without its unit, or refuse for it too.

**V10. Whether a picture's words count in what the document says is left open.** Nothing says whether, once read, they reach the kind's reader (`contentOf`, `documentsNaming`), the values `textReader` looks for, or `compareCaptures`. If they do, `contentOf` changes while "nothing else of the document changes: not its reading". If they don't, a name that stands only in a picture is never found by `documentsNaming`, though the document may read as `whole`; and `textReader`, `null` only where "some of it is unread", would answer that a value is absent when it stands in the picture. Two captures of one address, one with its picture read, may also compare as different. *Breaks:* `x48v7a`, `8ghvb1`.

**V11. `pictures_now_readable` can stand for good.** It is given where a document "shows pictures beside its text that nobody read and this copy can". A photograph the engine looked at and found no text in is still one nobody read (`PictureShown`: `owed: false`). By these words the document stays on the list of repairs, and a member is offered the same request each time. `RereadWhat` has the right test ("and asking may read"). *Breaks:* `wcnrqy`.

**V12. The list for `intake/capture`, item 18, is short in two places.** (a) Limiting afterward takes "an archive with every file cut from it", and what rests on the material is only "what cites it in the record". A redacted copy made from it is a document of its own (`8rmqvz`) and cites nothing, so it stays open to the team, naming what it came from, and no rule says whether it is limited too or stops the act. (b) Refusing where another member also brought the same bytes in is no part of `72kdx3`. It has no code there, and section 4, which lists such limits for Bob, leaves it out. *Breaks:* `72kdx3`; the task's "exact list".

## Looked for and not found

- A read without sight that a member's call reaches: `unitsHeld`, `citedFacts` and `readingsAfter` take no context and say that they apply no sight. `kindsTold` and `textStatesOf` answer `null` for what the call may not see, as for what isn't held.
- A batch that tells of a limited document by a count or a refusal: none. More than 200 throws whatever is asked.
- A picture's words given as a page's: only V4.
- A machine asking a tool for a limited file: only V1. A knock's file goes to no outside tool.
- What operations, find and following ask of `intake/capture`: every point is in section 1. Items 343 and 348 are whole there.
- The notices: all twelve, eight and six open ones are named as taken. No citation has an old title (`canon stale --local`).
- Workers safety, old ids, TODOs, foreign SQL: nothing.
