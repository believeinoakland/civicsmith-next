# Acquisition, file safety and sources, before their code: report

22 December 2026, branch `claude/s-intake-next`, from `main` at pull request 185. Contracts only: no implementation, no test written or run. Of the old code only its OCR worker was looked at: it reads a page whole and takes no rectangle, so nothing there shows how one picture reads. The three packages and their users (`slice/find`, `content`, `operations`, `following`, `inquiry`) type-check, Biome is clean on the three, and no citation in them has an old title. No blind check was made. **The exact list for `intake/capture`, and what every other package must change, is in `intake-next.md`.**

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
8. **An outside company's tool is told by its own statement:** on the organization's servers, and naming no company that receives the file, it is none.
9. **Nothing is sent of material limited after the ask,** and no asker is kept to judge by. *Tradeoff:* its receiver asks again.
10. **Sources says which timestamps are safe, not the package that prepares the case,** since only it sees every giver. A document with one named and one withheld source shows the day-end one alone.

## Questions, all technical; each recommendation is followed meanwhile

1. **`jnzxdh`, `xn4v9a`:** tier 3 runs "when a page has no text layer", and the worker reads "one page per call". *Recommended:* fold: "or when a member asks for one picture that stands beside a document's text", and "one page, or one such picture".
2. **`trshaz`, for a document that also came from no person** (someone gave it, then the system fetched it). Its first timestamp, or a day-end one, would tell that somebody gave it, which the case otherwise never says. *Recommended:* show only one asked at or after the public arrival; else say that none can be shown, and nothing of an earlier one. Fold a sentence; `slice/case-document` needs that third statement.
3. **`72kdx3`, limiting afterward:** a refusal because something outside rests on the material can tell that a project the member can't see cites it. *Recommended:* accept it, naming only what they see: the rule can't be kept without it.
4. **`f36f29` and a tool on the organization's own servers.** *Recommended:* it is no outside company (decision 8); a clause there.
5. **`f79d4s` with `dv0gxq`:** a document held only over `http` earns C, so it can't be released, as an archive's copy can't. It follows from both; Bob may not have seen it when he chose to fetch such sites. *Recommended:* tell him; ask nothing.

None is truly Bob's. For him to know: 5 above, and limits 1, 2, 6 and 8 of `intake-next.md`.
