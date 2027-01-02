# Sold standards on the docket and within other files (`nteejx6fw`, `nnp66pceb`): what was found

Read on 26 December 2026: main at 4eccae37e, claude/sm-23-e at 4fb2aee06 (not merged, no pull request open). Everything is by reading; no test or program was run. "E:" is a file as claude/sm-23-e has it.

## The rule for a response: Bob's, item 937, `86xy7f`

| What is in what an outsider sent | What happens |
|---|---|
| a whole sold standard, as the file or in it | listed as received, without its text, with the reason; the sender is asked to send it again without it |
| a quotation | goes as it was sent |
| it can't be told | a member looks and decides |

Senders are told so before they send. Folded already. Notices: `nsf5fd8xc` (slice/docket), `ng7ntepf8` (slice/docket-signing), `nvdsjyjxf` (slice/docket-inbox). That a statement of the subject's goes by it too is a session's reading.

What the team adds itself goes by the judgment of a case, and stays behind where that can't be told.

## Who judges

- E: packages/slice/case-checks/src/unfree.ts. `isHeldTo` :92, `heldToIn` :93, the files of an archive however deep `filesIn` :167, the mark that voids a prepared case `markOf` :124, and `heldToPassages` :266 for whoever else publishes (contract.ts:1249-1257, 768 bytes; no user yet).
- The archive that is itself the document is now asked of with its files (`insideOf` :154). The gap told of before is mended there.
- slice/docket stands beneath slice/case-checks, so it asks by a slot, as fl23-e3.md on that branch says too. **This takes the place of moving the judgment into slice/renditions,** which an earlier form of this page had: it moves less, and the docket's tests need no standards.
- `heldToPassages` waits, and gives yes or no. The docket judges again in the turn that places (`mayPublish`, packages/slice/docket/src/publishing.ts:264) and has to know a whole copy from a part. So the slot has two steps, one that waits and one that doesn't, and answers both.

## How a file is known to have files in it

**Intake tells enough; no addition is needed there.**

| File | What tells it |
|---|---|
| PDF | `besideOf` (packages/intake/text/contract.ts:813; src/beside.ts:110) with `link`: an embedded file is of the partition `intra` (packages/found/formats-pdf/src/links.ts:156), one that can't be resolved `undetermined` |
| office file | the same (packages/found/formats/src/office/links.ts:46), and with `active` the kinds `embedded-file` and `object` (packages/found/formats/contract.ts:1095) |
| either, where nobody could look | `lookedFor: false` (packages/intake/text/src/missing.ts:319) |
| e-mail | it has no reader (packages/found/formats/src/registry.ts:376), so nothing of it is read, its own words neither: `textsHeld` (packages/intake/text/contract.ts:326) says `refused`, and why: `no-reader`, format `email` (packages/found/reading/contract.ts:743) |

- So the notice's "judged by its own text" is too kind to an e-mail: it is judged by nothing. Every e-mail counts as one that can't be told.
- `lookedFor` is never true for a web page's links. A page and a plain text carry no files, and are left out.
- intake/file-safety tells attachments of an e-mail exactly (`embedded_file`, src/mail.ts:126-130, :221; kept in its notes). It isn't used: its one read of it, `verdictNotes`, is an op for a session, and the consumer that goes on with a signed placing has none; and an e-mail without attachments is unread all the same.
- Only a file that goes out as itself is in question. A covered copy keeps no attachment (packages/found/redaction/contract.ts:230), and a cleaned copy of a file with one is refused (`embedded-file`, packages/found/images/contract.ts:686).

**Whether to ask at all:** `keptTexts` of substrate/norms (E: contract.ts:1397) is `null` where no text of a reading-room or paywalled standard is held or was. A standard whose access nobody recorded isn't in it; `normsOfKinds` (E: contract.ts:1511) in the scheduler's call lists those.

**Left as it is, for the coordinator to judge:** another file that has no words read, such as a scan no engine has read, goes whole in a case today, though it could be a sold standard itself. That isn't of files within files. The task doesn't take it up for what the team sends out.

## The member's word

- **Kept in slice/renditions,** which both packages stand on already. Members' marks on photos are its like: "none meaning that the member looked and there is nothing to obscure" (`markPhoto`, packages/slice/renditions/contract.ts:459; table `mark`, src/tables.ts:42). It is of the document and not of a draft, unlike the look for home addresses, which is slice/case-evidence's for each draft (`checkHomeDetails`).
- **It says one of three:** no text of a sold standard, a part quoted, a whole one. Three, since what the team sends out needs the first, and a response may go with the second. So one kind of record serves both; the field on the filing that this page had before isn't built.
- **Void** once the document's captured file is another than the one looked at, or once a standard whose text isn't known to be free was declared since (`at` of the norm, E: substrate/norms contract.ts:711). slice/case-checks judges that; slice/renditions knows of no norms.
- **It goes** with its document (`forgetRenditions`, contract.ts:863).

*Tradeoff:* each new standard asks for a new look at every such file, once it is to be published.

**What nobody outside learns:** the want, the bar and the word are members' alone. A case that wants a look isn't signed. After a word that such a text is in it, the case says what it says of any document whose text isn't known to be free: cited as itself, access undetermined.

## Whole copy, quotation or part

`TextIn` (E: packages/substrate/norms/contract.ts:1414) can't tell them apart:

- `likeness` (E: src/kept.ts:237; `isLike`, src/likeness.ts:178) is true where about half of the standard is in the file, *or* half of the file is in the standard. A short letter that mostly quotes, and a whole copy, get the same answer.
- `text` (kept.ts:236; `tieOf`, src/marks.ts:207) is the same letters, or a tie by origin, a redacted copy among them, which says nothing of how much is left.
- `document` says that the standard was declared from this file, which may itself be a letter with one paragraph of it.
- `address` and `undetermined` say nothing of what is in it.

**The smallest addition** is one field in substrate/norms, `whole: boolean | null`, from the share that `isLike` works out and throws away. That a norm names a document whole is known since 4fb2aee06 (`isAll`, kept.ts:115).

*Tradeoff:* a response that quotes exactly the passage a standard was declared by waits for a look. It isn't refused.

## slice/docket, slice/docket-signing, slice/docket-inbox today

- Shown: src/reads.ts:52, :96, :126. Owed: src/placing.ts:102, :118. Both by `barsOf` (src/bars.ts:154) and `documentBars` (:103).
- Prepared, signed, placed: `weigh` (src/publishing.ts:82) waits, `mayPublish` (:264) judges in the turn. slice/docket-signing asks these (src/prepare.ts:165, :210).
- `COPY_BARS.whole` bars nothing, and `goesAsCarried` is false for a response, so nothing is asked of its file.
- A receipt is weighed with no document (`going`), so what must be waited for has to be asked for it too. `RECEIPT_BARS` (:123) must not take the new bars.
- Which receipt fits is decided twice: slice/docket-signing src/prepare.ts:315 and slice/docket src/fitting.ts:88.
- Only the document itself goes on a docket, never the archive it was cut from (`goes`).
- The published format needs no change: a receipt's `reason` is free text (slice/public-docket contract.ts:583).
- What senders are told: slice/docket-inbox contract.ts:318-348, src/outside.ts:36; words in edge/words src/words/codes/slice-docket-inbox.ts:59-62, slice-docket.ts, refusals.ts:3508.

## Size of the unit

One worker would hold seven contracts, some 550 KB, with their sources and tests: too much for a limit of 500,000 tokens and of five packages. So it has two `parts`, one after the other on one branch:

1. slice/renditions, substrate/norms, slice/case-checks (edge/words with them): some 250 KB of contracts.
2. slice/docket, slice/docket-signing, slice/docket-inbox (with one comment of slice/public-docket, the filling of the slot, app/plane, edge/words): some 220 KB.

That each stays under 500,000 tokens is an estimate from these sizes. `check` stays `blind`: one checker reads both parts. If that proves too much, `halves` by the same line is the way.

## Contracts, in bytes

slice/docket 89,186; slice/docket-signing 89,129; slice/docket-inbox 40,294; slice/public-docket 70,002; slice/renditions 52,486; slice/case-checks 98,866 (E:); substrate/norms 98,992 (E:).

**substrate/norms passes 100,000 without this unit:** pull request 941 adds 1,146 bytes to main's 98,237, and claude/sm-23-e is at 98,992, so the two together come to about 100,140 (added up, not merged). Whoever merges second has to shorten it: p2-norms-shorter.md has 1,036 bytes, and 1,340 in reserve. This unit adds about 300, and claude/sm-b4-p2 about 900.

## Files shared

| Who | What they share with this unit |
|---|---|
| claude/sm-23-e (must be on main first) | slice/case-checks, substrate/norms, edge/words |
| 935 | app/plane/src/compose.ts |
| 941 | compose.ts, substrate/norms contract and sources, pnpm-lock.yaml |
| 946 (claude/sm-b3-find) | edge/words/src/words/refusals.ts |
| 948 (claude/sm-23-b2) | edge/words; slice/case-judging, if the want needs a word there |
| claude/sm-b3-k | compose.ts, substrate/norms/src/expunged.ts |
| claude/sm-b4-heads | slice/renditions and edge/words, by its task |
| claude/sm-b4-p2 | substrate/norms, by its task |

935, 941, 946 and 948 are the only pull requests open; 940 has merged.

## Notices

- Closed by this unit if met whole: `nteejx6fw`, `nsf5fd8xc`, `ng7ntepf8`, `nvdsjyjxf`.
- **`nnp66pceb` holds four reports,** and this unit meets only the last. The others: the form of a finding against an office; a text that no leg names (claude/sm-23-e); the words of a look at a kept text. It closes with this unit only if main meets those by then.
- Beside it, and not this unit's: `nqtfgkrv0`, `nja4j5qwd` (`vkn739`), `njtd3tgv7`, `n9v8469zv`, `n45k6r0ge`, `nxh1d8dm8`.
