# Item 1261 in substrate/office-acts: the paper (stage 1), 30 December 2026
Read at b01b11a74. Notices npew2w5we (5qbxm3) and nsdaxann7 (b386fv), whole. No code written, no test run.

## 1. Every field in which a machine may send text (`proposeToOfficeActs`, `StatementProposal`; `proposalFrom`, src/shapes.ts)
| Field | |
|---|---|
| request | held to a form (`parseProposed`); put in by the run |
| act.power, event, obligation, occurrence | held: looked up (`actsThere`); one that isn't there for the run is `act_unknown` |
| says.part, says.decided, said | held to closed lists (`oneOf`) |
| says.on.value, precision, zone | held to a form: `bounds`, `isCalendarDate`; a zone the runtime knows |
| words | held to the cited document: from a machine only where its text holds them exactly (`cited`: `inText` must be true, else `words_not_there` or `texts_unreadable`) |
| cites (document, extent) | document seen and in use, passage inside; an extent's own texts are notice n8qqnrppr |
| why | **free B**: "" allowed from a machine from now on; from a member blank stays `text_malformed` |

No whole. So no suggestion vanishes by this unit: what it says is the document's own words. `OFFICE_ACTS_FREE_WORDS = freeWordsOf<StatementProposal>({... why: "beside"})` in src/declare.ts, exported by contract.ts. Any other key is refused (`keysAre`).

## 2. Every place that tells one
"All" = may see all that the run had read by then. "Not all" = sees act, document and the run's project, and not all else.

| Place | Today | After: all | After: not all |
|---|---|---|---|
| `openOfficeActsProposals`, open | whole, by what it names | the same | the same with `why` "" |
| the same, `aside: true` | with who, when, reason, and `taken` | the same | `why` "", the reason `null` unless the caller wrote it |
| of one taken up since | the original proposal | the same | `why` told where the taker left it as told (section 3), else "" |
| its page length and `next` | by what is named | the same | the same: nothing vanishes by words |
| `after` | sees document, words, project; **not the act** | also the act | the same; an id never told is `position_malformed` before and after its words go (the row stays) |
| `acceptOfficeActsProposal`, `setAsideOfficeActsProposal` | `proposal_unknown` by what it names | the same | the same; no refusal differs by the hidden why (section 3) |
| `Statement.proposal` (`readOfficeActs`, `saidOfActs`, `stateOfAct`'s answer) | id or `null` by the run's project alone | id | `null` too where the proposal's document or words are kept from the call, or it is gone |
| `ActRead` otherwise, `removed`, `officeActsResting`, `not_looked_for` | nothing of a proposal | the same | the same |
| `already_said` | names statements only | the same | the same |
| export (`OFFICE_ACTS_READINGS`) | the table, `exported`, whole team's copy | the same | - |
| `officeActsExpungedUnderHold` | files that gave way | also the forgetter's tombstones (`over` null) | to the holds' package alone |

`Statement.proposal`: the contract says already that it is `null` "for a call that may not see that proposal"; the code asked the project alone. A statement taken up in an edit that cites another document so told the id of a proposal whose document is limited. Mended with this.

**Who reads the proposals** (searched all of packages/, tools/):
- ui/subjects, Power (`askProposed`), and ui/projects, the list of what was set aside (`offices`): section 5.
- app/plane src/tools.ts: `listed(openOfficeActsProposals)`, only for a run to find what it sent itself. With `free` given, slice/assistant answers "unasked" rather than "none" once a source of the run is gone (src/sending.ts), as for the others.
- slice/assistant `counted`: hides whole suggestions only; none here.
- substrate/datasets and, through it, analysis and like-cases: `saidOfActs` alone, and read no `proposal` of a statement. No package of slice/ reads them. ui/feed tells the asking, not what came back.

Shape: src/told.ts, new, holds `tellingTo(state, ctx)`: a row gives `null` or `{ proposal, aside? }`, by `proposedIn` (moved there) and then `proposalsTold`. `openRun` waits for occurrences between rows, so it first gathers the rows whose act is there, then reads them again by id and tells them all in one turn, with a new `tellingTo`: nothing that went while it waited is told.

## 3. Every act on a proposal
- **Take up.** The member takes what they were told. In the transaction `takeUp` reads the row again and tells it anew: `null` is `proposal_unknown`, as for one whose file gave way. What is kept is `uptakeKept(held, told, taken)`; it is worked out there and not before the wait, else words that the forgetter took meanwhile would be written back.
- **Edited, or in their own words.** `why` may be "" where the member was told "" (else no edit of a silent one would be taken: Power sends `why` along as it read it); a blank one where they were told words stays `text_malformed`. Where they were told "", a `why` they send isn't kept (decision 1). So the answer is the same for one the AI gave no reason for and one whose reason is hidden.
- **Set aside.** Judged again in the transaction. The reason is kept, and told as in section 2.
- **Withdraw** is of a statement, the member's own: unchanged. **Expunge**: no act of a member removes a proposal or its words here, so point 1 of 15:16 has nothing to refuse, and no history tells of a removal.
- **Whose the why is after an edit** (point 2 of 15:16): `taken` is handed to `proposalsTold` only where the call sees the document the edit cites, what was read there still stands (`taken_at`), and its words are given to the call. Otherwise the why is judged as the AI's. Taken as proposed names nothing more.
- **Statements stay** whatever goes of the proposal's words (point 3): no column of `said` holds the why.
- **Rows from before**: no column is added. As proposed counts as the member's; an edit is judged by its content, the why nearly always left as it was, so the member's; rows with proposal JSON `null` are told to nobody, as now. No real AI has worked for a team.

## 4. The forgetter (`forgetOfficeActsWords`, src/expunged.ts, given at `startOfficeActs`)
- By `forgetsWords`: rows with `machine = 1`, that proposer, `made_at >= from`. `left = withoutFreeWords(FREE, proposal, taken)`; `taken` is passed as `null` where the document its content cites no longer stands. `rows.put(PROPOSAL, { id }, row, { proposal: left, aside_reason: null })` where either changes. Never `take`: nothing is whole. Rows with proposal `null` are passed over but for a reason still there.
- Goes: `why`, open, set aside, or taken up where it isn't the member's; why it was set aside, of every such row. Stays: act, part, the document's words, passage, who and when, `uptake` with the member's own content, the statement.
- Under a hold: asked of the whole store. For confidentiality everything stays and `hold_in_place` is answered; the words are hidden all the same, since the source is gone. For the other three grounds it goes and the feed tells of it.
- Stands empty after: a `why` of "" and a reason of `null`, told as from an AI that gave none.
- A stop midway: one transaction, so all or nothing; asked again it finds nothing.
- The document that a proposal cites, expunged, or its file: as today (`take`), in its own transaction. Whichever runs first, the other finds less.
- To know: a why left as it was in an edit is the member's when the forgetter runs, and stays; if the document of that edit is expunged later, it is the AI's again, told to nobody, and stays stored till another source of that run goes. The same is accepted in slice/understanding (findings-words-9).

## 5. Screens
- **Power** (ui/subjects src/power-proposed.ts:186): `explained(why)`: says "No explanation is shown." already for "". The same file on claude/br-joint-39 is identical. The change form sends `content.why` = "" along: taken after this. Nothing to change.
- **Projects** (ui/projects src/aside-kinds.ts:475-483): `explained(why)`, and the reason by ui/shell src/kit/aside.ts:17 `explained(reason)`: says it already. Nothing to change.
- No other screen shows one, and no notice is needed. edge/words: no new code or type.

## 6. app/plane, tables, sizes
- app/plane src/tools.ts, the row of `proposeToOfficeActs` (635): `free: OFFICE_ACTS_FREE_WORDS`, and the import. src/holds.ts and compose.ts: unchanged (the feed is there; `work` is given).
- Table `proposal`: declared key `[]` becomes `["id"]`, as in money (only what `expunge` may name; the column is UNIQUE already). No column, no migration.
- src/model-uses.ts: why may be an empty text where there is nothing to say.
- Contract: 46,151 bytes, about 1,200 more; nothing shortened. Texts touched: the constant, `StatementProposal.why`, `Statement.proposal`, `proposeToOfficeActs`, `openOfficeActsProposals`, `acceptOfficeActsProposal`, `setAsideOfficeActsProposal`, `officeActsExpungedUnderHold`, `startOfficeActs`, `TextMalformed`.
- Package CLAUDE.md: a paragraph on `src/told.ts` and the forgetter. docs/engineering/slices/port/owed/sm-b18-acts.md: Met and Must act. b16-why.md is rewritten on that very line by joint 39: I add one line of my own and leave theirs.

## 7. Cases
Old ones made untrue: **none found**, by reading test/workers/*.cases.ts here, ui/subjects test 4021-4110, ui/projects test, app/plane test/tools.test.ts 184-186.
- sight.cases.ts:167-168 (edit with a why of the member's own) and :151-160 (reason `null`): hold.
- sight.cases.ts:171 (`proposal` of statements `null` to Bo): holds, by the project.
- sight.cases.ts:81-99 (file gives way while taken up): holds, `takeUp` refuses by `tellingTo`.
- test/workers/support.ts: `registerRunReads` (true till a case says otherwise), a hold a case can place, `work` in `World`.
- The worlds of datasets, analysis and tools/world-analysis start this package over a real work kernel, once each, and propose nothing here by a machine: the forgetter registers.
Bo doesn't see the project of the assistant's run, so "not all" is Ada, who sees every project, with reads set to false for her.

New, test/words.test.ts and test/workers/words.cases.ts:
1. Ann is told the why, Ada the same suggestion with ""; set aside by Ann with a reason: Ann reads it, Ada `null`; set aside by Ada: she reads her own. Ada takes one up as proposed: the statement is held, and the set-aside list still says "" to her and the why to Ann.
2. An edit by Ada with `why` "" is taken; a `why` she types there isn't told to anyone; the same blank edit by Ann, who was told words, is `text_malformed`.
3. An edit by Ann that leaves the why and cites a document of the project: told to Ada, who sees it; to one who sees the first document alone, "" and the statement not at all. (A member's sight without the project needs a run over no project: added to support.)
4. The forgetter: from an instant on; hold_in_place for confidentiality, gone for unlawful_to_hold, `false` the second time and for another name; open, set aside, taken as proposed, edited; the statement stays; the feed tells each.
5. An AI may give no why, a member may not.
6. `after` with the id of one whose act is no use any more is `position_malformed`; `Statement.proposal` is `null` where the proposal's document is limited and the edit's isn't.
7. The forgetter runs while a member's taking waits (`fakes.texts`): what is kept holds no words.

## 8. Decided, that no ruling says
1. **Where a member was told no reason for a suggestion, whatever reason they send back with an edit isn't kept, and they aren't told so.** *Tradeoff:* a reason they typed on purpose is lost; no read has ever told one, and else a page opened earlier would bring back words that went for good or that they may no longer see.
2. **A suggestion of what an office said stays, with the document's own words, for everybody who sees the act, the document and the run's project;** only why it was taken for that is hidden. *Tradeoff:* that an AI looked at this document for this act is told, though what else it had read is not.
3. **A reason that a member left as it was in an edit counts as theirs only to who sees the document that the edit cites, while that stands.** *Tradeoff:* somebody told the reason before may read "No explanation is shown." later.
4. **A statement names the suggestion it was taken up from only to who may see that suggestion's own document.** *Tradeoff:* others see it as a member's own, though the wording began with an AI.
5. **A suggestion whose act isn't there for the caller is no place to read on from.** *Tradeoff:* where a link is taken back between two pages, the list has to be read from its start.
Nothing here is Bob's to answer. Canon text to ask of Arch: the last paragraph of `5sn82d` still names "why something was proposed of an office's acts" as not built; that clause goes, and what an office said and decided joins the list of what is built. No new key.
