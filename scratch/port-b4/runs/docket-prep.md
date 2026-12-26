# Docket and sold standards (`nteejx6fw`): what was found

Read on 26 December 2026: main at ebe363b2, claude/sm-23-e at 3eee6dff (not merged, no pull request open). Everything is by reading; no test or program was run. "E:" is a file as claude/sm-23-e has it.

## Who judges now

- **Whose text a document has in it:** `normsByDocument` of substrate/norms (E: packages/substrate/norms/src/kept.ts:113; contract.ts:1412 `TextIn`, :1425, :1443 `registerTextsRead`). It answers by `document`, `text`, `likeness` (half or more of either's text), `address` or `undetermined`. The last two and `likeness` say "may". `likeness` and what an expunging left are told to the scheduler's call alone, so the asker needs `whole`.
- **What of that holds a document back:** private to E: packages/slice/case-checks/src/unfree.ts. `isHeldTo` :84 (a standard, still answering, not known to be free); `heldToIn` :85 (its own, and of what it was cut or copied from only where a standard was declared from that itself); `standardsIn` :77.
- **Archives:** `archiveOf` :121 and `filesIn` :136 list an archive by `archiveEntries` of intake/gathering, however deep. One file that can't be told gives `null`, and the archive stays behind (`archiveWith` :198). The document cut from it goes on without it.
- **Can't be told:** held to its passages, access undetermined, cited as itself; nobody is told that a file matches one expunged (E: docs/engineering/slices/port/owed/fl23-e3.md, "Decided").
- **The slot `registerTextsRead`** is filled by slice/case-checks' start (E: src/start.ts). Until it is filled no text is known by its words, and no mark is kept.

**A gap on that branch, by reading, not run:** `archiveOf` starts from `travels.container`, the archive a document was *cut from*. A document that is *itself* an archive has none, so its files aren't asked of. `normsByDocument` ties the archive only to a standard's document that was cut from it (`within`, E: src/marks.ts `tieOf`). So a fetched archive that a case relies on, with another copy of a sold text in it, looks to go whole. No case in E: test/workers/documents.cases.ts has it. It goes to Port #23 to mend on that branch. This unit checks it on main, and mends it if it still stands.

## Can slice/docket ask the same holder?

- `normsByDocument`: yes. A slice package may stand on substrate/norms, and docket starts after norms in app/plane (compose.ts:1444, :1956). It needs `norms` and `whole` added to `DocketStart` (contract.ts:218).
- slice/case-checks: no. It stands on slice/docket-signing (its package.json:41), which stands on slice/docket.
- substrate/norms can't hold the rest: listing an archive takes intake/gathering, which is above it.
- **So the rest moves down to slice/renditions.** Both depend on it, it depends on intake/gathering and intake/capture already, and it already lists an archive however deep (`insideOf`, src/carrying.ts:66). Its contract is 52,486 bytes; intake/text, the other candidate, is at 95,285. It starts before norms (compose.ts:1322), so the norms come at the call or by a slot. Its contract's head says "Nothing here judges whether a document may be published" (:32): still true if the item only tells what a document has in it.

## slice/docket today

- Shown: `readFiling` and `filings` (src/reads.ts:52, :96, :126); owed: `filingsOwed` (src/placing.ts:102, :118). All by `barsOf` (src/bars.ts:154) and `documentBars` (:103).
- Prepared, signed and placed: `weigh` (src/publishing.ts:82) waits, `mayPublish` (:264) judges in the turn. slice/docket-signing asks these (src/prepare.ts:165, :210) and judges nothing itself.
- `COPY_BARS.whole` bars nothing. `goesAsCarried` is false for a response, so nothing is asked of its file.
- A receipt is weighed with no document (`going`, publishing.ts): what must be waited for of an archive has to be asked for a receipt too, or its fitting can't be judged.
- Which receipt fits is decided twice: slice/docket-signing src/prepare.ts:315 and slice/docket src/fitting.ts:88, both by the two fields a member states.
- `RECEIPT_BARS` (publishing.ts:123) must not take the bar for a whole copy.
- `filesOwed` is slice/publication's (src/carry.ts:47), not slice/docket-signing's as the notice reads. For an entry it gives the one file, and asks nothing.
- Only the document itself goes on a docket, never the archive it was cut from (`goes`, publishing.ts).
- The published format needs no change: a receipt's `reason` is free text (slice/public-docket contract.ts:583). Its comment names the two reasons there are.
- What senders are told: slice/docket-inbox contract.ts:318-348, src/outside.ts:36; words in edge/words src/words/codes/slice-docket-inbox.ts:59-62, slice-docket.ts, refusals.ts:3508.
- tools/world-docket starts norms with laws, judgments and policies, no standards (src/beneath.ts:837-852).

## A response: the rule, asked of Bob as `qwaed3bzs` (on `yq4kcs`)

Raised by Arch #16, open on 26 December 2026. Option (a) is recommended and built meanwhile; his answer governs, and nothing is folded before it.

| What is in the file | What happens |
|---|---|
| a whole copy of a sold standard, as the document or in it | listed as received, without its text, with the reason; the sender is asked to send it again without it |
| a quotation, however exact | goes as it was sent |
| it can't be told | nothing is refused by itself: a member looks and decides |

Senders are told so before they send. It takes the place of the wider reading that stood here before, by which any tie to such a text was receipted. The rule is of what outsiders send; that a statement of the subject's goes by it too is a session's reading. What the team adds itself (an outcome, a disclosure, an owner's own document) goes by the judgment of a case.

**What exists for "a member looks":** nothing for this. A response states `homeDetails` (contract.ts, `HomeDetails`) by the member's own reading; a like field beside it is the smallest place for the answer.

## Whole copy, quotation or part: what `normsByDocument` tells

**It can't tell them apart** (all E: packages/substrate/norms). `TextIn` (contract.ts:1412) gives `by`, `kept` and `stands`:

- **`likeness`** (src/kept.ts:188) is `isLike` (src/likeness.ts, last function), which is true in two ways: half of the standard's named text is in the file, *or* half of the file is in the standard. A two-paragraph letter that mostly quotes, and a whole copy with a cover, get the same answer.
- **`text`** (kept.ts:187; `tieOf`, src/marks.ts:192) is the same letters as a whole, or a tie by where the files came from: the same bytes, an archive, a file of one, a redacted copy, its original. The last ones say nothing of how much of the text is left in the file.
- **`document`** (kept.ts:193) says that the standard was declared from this file, which may be a letter that quotes one paragraph.
- **`address`** and **`undetermined`** say nothing of what is in it.
- **What it is compared with** is what the norm names: "the passages of its own words as captured" (contract.ts:573), 50 at most. Nothing records whether they are the whole standard. Only where the norm names a document whole is there a member's word that the document is its text.
- **A file with no text read,** and tied to nothing, is left out of the answer like one that holds none. That it wasn't read has to be asked of the text (`printedDetails` of slice/renditions tells `unread`).

**The smallest addition:** in substrate/norms, one field of `TextIn`, `whole: boolean | null`. `normsByDocument` has all it needs in hand at kept.ts:188: the runs of the named text and those of them in the file (`common`), of which `isLike` works out the share and throws it away.

| `whole` | When |
|---|---|
| `true` | the norm names a document whole, and nearly all of that text is in this file |
| `false` | less than half of what the norm names is in it |
| `null` | anything between; nearly all, but of a norm named by passages; a tie by address alone; always where the norm's document is gone |

Two things to mind. `common` leaves out runs that a free text has too, so the share is of what is left. And a run is 16 letters, so each page number or head breaks some: "nearly all" is to be set by trial.

*Tradeoff:* a letter that quotes exactly the passage a standard was declared by waits for a member's look; it isn't refused. A sender of a very long part isn't stopped, as the question says.

**Room:** substrate/norms' contract is 98,777 bytes on claude/sm-23-e. Pull request 941 adds 1,146 to the same file (98,237 on main, 99,383 there), so some 99,920 with both, and git says the two conflict in it. The field and its words need about 300, to be saved in the comments of `TextIn` and `normsByDocument`. The one other place, slice/renditions (52,486), would have to compare the texts itself: a second judgment, so not recommended.

## Contracts, in bytes

slice/docket 89,186; slice/docket-signing 89,129; slice/docket-inbox 40,294; slice/public-docket 70,002; slice/renditions 52,486; slice/case-checks 98,016 and substrate/norms 98,777 (both E:). The last two have almost no room; for substrate/norms see above.

## Files shared

| Who | What they share with this unit |
|---|---|
| claude/sm-23-e (must be on main first) | slice/case-checks, substrate/norms, edge/words `items.ts`, pnpm-lock.yaml |
| 935 | app/plane/src/compose.ts |
| 940 | compose.ts, tools/world-docket/src/beneath.ts, slice/reevaluation/test/workers/beneath.ts, pnpm-lock.yaml |
| 941 | compose.ts, substrate/norms contract and sources, pnpm-lock.yaml |
| claude/sm-b3-k | compose.ts, substrate/norms/src/expunged.ts |
| claude/sm-b4-heads (this session's, nothing changed yet) | slice/renditions and edge/words, by its task |
| claude/sm-b3-find | nothing, by its account; the branch isn't on GitHub, so its files weren't compared |

935, 940 and 941 are the only pull requests open.

## Notices beside it

`nqtfgkrv0` (slice/docket) and `nja4j5qwd` (slice/docket-signing), both on `vkn739`, stand open and aren't this unit's. `n45k6r0ge` (slice/renditions) is closed by claude/sm-23-e's pull request, by its page.
