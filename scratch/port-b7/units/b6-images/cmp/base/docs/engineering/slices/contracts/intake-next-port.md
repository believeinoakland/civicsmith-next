# Acquisition, file safety and sources, before their code: report

22 December 2026, branch `claude/s-intake-next`, from `main` at pull request 185. Contracts only: no implementation, no test written or run. Of the old code only its OCR worker was looked at: it reads a page whole and takes no rectangle, so nothing there shows how one picture reads. The three packages and their users (`slice/find`, `content`, `operations`, `following`, `inquiry`) type-check, Biome is clean on the three, and no citation in them has an old title. The blind check is `intake-next-verify.md`; what came of it is under Fixes. **The exact list for `intake/capture`, and what every other package must change, is in `intake-next.md`.**

Tests kept, dropped, added: none.

## Contract changes

No code uses any of these. The users named are contracts.

| Item | Change | Why | Users |
|---|---|---|---|
| acquisition `kindsTold`, `KindTold`, `KindUntold` | new | how a document is watched and whether its list was read, for the scheduler; kind and format of 200 | operations, find |
| `unitsHeld`, `UnitsHeld`, `ReadingReplaced` | new | a document's units without sight, in batches | find |
| `TextShown.better`, in `textStatesOf` too | new field | why it could be read better | find |
| `TextState` `read`: `overLimit` | new field | whether a reader's limit cut it | find, content |
| `TextRepair` | gains `pictures_now_readable`; `readers_newer` covers a kind refused for want of a reader | `wcnrqy`, `xycnc7` | find |
| `picturesOf`, `PictureShown`, `PictureUnread` | new | a picture beside text, named so that it can be asked for (`x48v7a`) | find, content |
| `RereadWhat` | gains `pictures`; `RereadCost.pictures`; `Again.what` and `Progress.of` gain `pictures` | the request itself | none |
| `RereadRefused` | gains `place_malformed`, `pictures_malformed`, `picture_absent`, `picture_is_page`, `picture_not_readable` | its refusals | the edge |
| `ReadKind` (`picture-words`), in `UnitShown` and `UnitIndexed`; `UnitIndexed.machineRead` | new | a picture's words are a unit of their own; find's note 26 | find, content |
| `linesOf` | takes a page or a picture; `PlaceRefused` and `picture_absent` | the same | none |
| `CitedFacts.pictures`, `ReadingChanged.pictures` | new fields | a picture's chain is its own (`a6w5vr`) | content |
| `interpretCited`; sources `receiveItem` | throw for a member who is away | `kernel/ops`' `CallContext` | inquiry; none |
| file safety `ToolsAsked` | gains `askInstead` (`AskOf`) and `not_the_receiver` | `f36f29` | the edge |
| `askDeeperCheck`, `askSafeCopy` | refuse `not_the_receiver`; `limited_since` in `DeeperCheck.passedOver` and `SafeCopy` | `f36f29`, `72kdx3` | the edge |
| `VerdictNote.carriedFrom` | words: told only to whoever may see that document | `72kdx3` | none |
| sources `Attribution.timestamps`, `TimestampsShown` | new | which timestamps would tell the hour (`trshaz`, `tk2hrm`) | `slice/case-preparation`, `case-signing`, not written |
| `KnockReceipt`, `SourceTold`, `InboxItem`, `SourceUnknown`, `SourceEntry` | words: the id is never published; sight follows material limited afterward; an original no longer leaves for its copy | items 343, 351 | none |

## Notices taken, to close with the pull request

- **acquisition:** `n8k080g53`, `nhgnq9jw6`, `njg9q673b`, `nk27k9dge`, `nsbfptwkh`, `nt856f9dp`, `nxdyzqvf5`, `n1zdqvrf5`, `np845j2f5`, `njsx0k0q8`, `n6j29h7je`, `nftdmn2xk`. Changed something: the encoding's parts, `readers_newer`, a call away. The rest needed nothing.
- **file safety:** `n02va4p88`, `nznzqtvnh` (title), `n6pvgk4ws`, `ngxa8gdv8`, `ns3zpb00b`, `n6hmnk7gs`, `n96envb15`, `nbgmazy1p`.
- **sources:** `n0avbf6hj`, `n6xa0k9kx`, `nexmng4b0`, `ngg2j4sfc`, `nhebqrn0w`, `nwj5kt2ca`.

## Decisions, with their tradeoffs

1. **A picture's words have a chain of their own and change nothing else of the document.** *Tradeoff:* a document has several chains; the other way, one picture read marks every citation of the report stale.
2. **Pictures are asked for by the op that reads again,** with one cost, one reason, one consumer. *Tradeoff:* the first reading of a picture is called "again".
3. **The request covers office files' pictures as well as a PDF's,** by the container's member. *Tradeoff:* the OCR worker must open such a file.
4. **A picture's cap is undetermined,** since the engine was measured on pages. *Tradeoff:* a clear scan pasted in a report has no letter.
5. **A picture in which no text was found stays unread, saying so.** *Tradeoff:* a report with photographs never reads as whole; the other way claims that it holds no words.
6. **Index units are never given of a document out of use,** not even to rebuild the index. *Tradeoff:* after a restore it is found again a little late.
7. **Who may not ask is told whom to ask in the read (`ToolsAsked`), not in the refusal,** since a refusal carries codes and ids alone.
8. **An outside company's tool is told by its own statement:** it is none where it is on the organization's servers and the catalog's code names no company that receives the file. A generic tool, whose recipient is in free words, always counts as one, and the weekly scan passes such a tool over for limited material. *Tradeoff:* a team's own ICAP scanner checks limited files only as their receiver asks.
9. **Nothing is sent of material limited after the ask,** and no asker is kept to judge by. *Tradeoff:* its receiver asks again.
10. **Sources says which timestamps are safe, not the package that prepares the case,** since only it sees every giver. A document with one named and one withheld source shows the day-end one alone.

## Questions, technical but for the third; each recommendation is followed meanwhile

1. **`jnzxdh`, `xn4v9a`:** tier 3 runs "when a page has no text layer", and the worker reads "one page per call". *Recommended:* fold: "or when a member asks for one picture that stands beside a document's text", and "one page, or one such picture".
2. **`trshaz`, for a document that also came from no person** (someone gave it, then the system fetched it). Its first timestamp, or a day-end one, would tell that somebody gave it, which the case otherwise never says. *Recommended:* show only one asked for an arrival no person gave, or by a member's later act; else say what is said of a document with no timestamp at all. Fold a sentence; `intake/fetch` must record which arrival each was asked for.
3. **`72kdx3`, limiting afterward:** a refusal because something outside rests on the material can tell that a project the member can't see cites it. *Recommended:* accept it, naming only what they see: the rule can't be kept without it. *Now Bob's:* it changes what a member is refused and told, and another session raised it in the viewer on 22 December (`qqns9h8cy`, on `72kdx3`), with the same recommendation. It is `intake/capture`'s and `kernel/record`'s to build; nothing in these three contracts waits on it.
4. **`f36f29` and a tool on the organization's own servers.** *Recommended:* it is no outside company, and the weekly scan with an outside company's tool passes over limited material (decision 8); a clause there for each.
5. **`f79d4s` with `dv0gxq`:** a document held only over `http` earns C, so it can't be released, as an archive's copy can't. It follows from both; Bob may not have seen it when he chose to fetch such sites. *Recommended:* tell him; ask nothing.
6. **`0ndpa4`** (settled) refuses "an embedded image cited as text", since "a chain covers a container's text parts, never its media"; `x48v7a` (later) has every part searchable and citable, a picture beside text included, and `a6w5vr` gives text read off an image a chain of its own. The contracts follow the later two. *Recommended:* fold `0ndpa4`: refused "while no engine has read it". Until then `slice/content`'s `place_without_text` stands as it is.
7. **`72kdx3`, another giver:** may a member limit material another member brought in as well? *Recommended:* no (`brought_by_another`); add a clause. And its open redacted copies are limited with it, what cites them counting as resting on the material.

None is Bob's but 3, which is already before him, so there is no `FOR-BOB-intake-next.md`. For him to know: 5 above, and limits 1, 2, 6, 8, 10 and 11 of `intake-next.md`.

## Fixes

From `intake-next-verify.md`: 12 findings, 12 fixed, none rejected. There is no code yet, so no test could be written; the packages and their five users type-check.

- **V1** fixed: the weekly scan passes an outside company's tool over for a file of a document limited to projects (`startFileSafety`, `ToolsAsked`, `SecurityTool.everyFile`).
- **V2** fixed: `ToolsAsked` says how each part of `Handling` is read; words typed always count as naming a company, and `not-stated` sub-processors name none.
- **V3** fixed in the contracts, fold needed: `CitedFacts` says how it stands to `0ndpa4`; question 6 here and the row for `slice/content` name the entry and `place_without_text`.
- **V4** fixed: no place but the picture's own gives its words, the whole document, a slide and a paragraph included (`passageText`, `CitedFacts`).
- **V5** fixed: words once read stand, `triedSince` tells a later try that gave nothing, and `pictureTriesOf` answers every request.
- **V6** fixed: an earlier timestamp is spoken of only where one is held, and what is said with no day-end one is stated.
- **V7** fixed: the same words as for a document with no timestamp; judged by which arrival one was asked for, never its date. `intake/fetch` must record that.
- **V8** fixed: `KindTold.entries` gains `in_part`; such a list is compared by substance alone, in `compareCaptures` too.
- **V9** fixed: `UnitsPosition`, a place in the document's order that names no unit; `next` in place of `more`.
- **V10** fixed: a picture's words reach a search, the picture's own place and `textReader`; never `contentOf`, `documentsNaming` or `compareCaptures`, each of which says so.
- **V11** fixed: `pictures_now_readable` only where asking may read one of them.
- **V12** fixed: item 18 covers redacted copies; the other giver's refusal has a proposed code, is limit 10, and is question 7.

Contract changes made here, with their users by contract (no contract imports any of them; `slice/find`, `content` and `operations` are to use them):

| Item | Change | Users to be |
|---|---|---|
| acquisition `PictureShown` | `read` gains `triedSince` | find, content |
| `pictureTriesOf`, `PictureTry` | new op and type | the edge |
| `KindTold.entries` | gains `in_part` | operations, find |
| `unitsHeld`, `UnitsHeld`, `UnitsPosition` | takes and gives an opaque position; `more` is `next` | find |
| `contentOf`, `documentsNaming`, `compareCaptures`, `textReader`, `passageText`, `citedFacts`, `readAgain`, `TextRepair` | words | content, find, following, operations; `substrate/ties` is given `textReader` |
| file safety `startFileSafety`, `ToolsAsked`, `SecurityTool` | words | the edge |
| sources `TimestampsShown` | words | `slice/case-preparation`, not written |

## On landing (22 December 2026)

`main` was merged in with no conflict: neither side changed a package the other did. The whole tree type-checks with it, and none of the three packages cites an entry by an old title. No test was run: the three packages have none yet, and `ci` runs the others'. What `main` brought asks one more thing of acquisition: `slice/registers` has it leave a document that is a register's kept file (`rowPlaces`' `holds`) out of the record's text. Not made here, since it is not settled what acquisition then says of such a document's text; it stands with the other changes asked for in `registers.md`. No change listed in `intake-next.md` was made for another package: each belongs with others in the same package, or needs one that comes first.

## For harvest map §6, the next item

**What intake's next three contracts decided before their code** (22 December 2026, decided by the session under Bob's delegation, items 208 and 243; `../engineering/slices/contracts/intake-next-port.md`). (a) *Pictures beside text* (`x48v7a`, `a6w5vr`): one is read when a member asks, by the op that reads again, with the cost shown and a reason. It is named by its place, in a PDF or an office file, its words are a unit of their own, cited there alone, and its chain is its own, so no citation of the rest of the document goes stale. *Tradeoff:* a document has several chains, and a name that stands only in a picture is found by a search, not among the documents that name it. (b) A picture's words have an undetermined fidelity until the engine is measured on pictures, and one in which no text was found stays unread, saying so. *Tradeoff:* a report with photographs never reads as whole. (c) `0ndpa4` refuses an embedded image cited as text only while no engine has read it, since `x48v7a` and `a6w5vr` are later; tier 3 (`jnzxdh`, `xn4v9a`) also runs for one picture a member asks for. Both to fold. (d) *Outside security companies* (`f36f29`): a tool on the organization's own servers, whose catalog statement names no company that receives the file, is not one; a tool whose recipient is in an administrator's own words always is. On limited material the weekly scan passes such a company's tool over, and nothing is sent of material limited after the ask. *Tradeoff:* a team's own scanner joined by the generic tool checks limited files only as their receiver asks. Two clauses to fold. (e) *Timestamps on an unnamed source's material* (`trshaz`): `intake/sources` says which may be shown, since it alone sees every giver. For a document that also came from no person, only one asked for an arrival no person gave, or by a member's later act; else the case says what it says of a document with no timestamp at all. *Tradeoff:* a case may show less than is held. A sentence to fold, and `intake/fetch` records which arrival each was asked for. (f) *Limiting afterward* (`72kdx3`): not where another member brought the same material in as well, since the one who gave their word decides and the other gave none; the open redacted copies made from it are limited with it, since each names what it came from. *Tradeoff:* the first member must ask the other. A clause to fold. What a member is told where a project they can't see relies on it is Bob's, and is before him (`qqns9h8cy`). (g) A document out of use is never given to the search index, not even to make it again after a restore. *Tradeoff:* it is found again a little late. *For Bob to know:* a document held only over plain `http` earns at most C (`f79d4s`), so it can't be released (`dv0gxq`), as an archive's copy can't.
