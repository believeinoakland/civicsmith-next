# Account: six-case-signing-contracts

Done. One paper, one page, committed on claude/six-case-signing-contracts; not pushed, no pull request opened. Nothing under packages/ changed; the canon was not folded; nothing raised in the viewer.
- /home/user/six-case-signing-contracts/docs/engineering/slices/splits/contracts/slice-case-signing.ts
- /home/user/six-case-signing-contracts/docs/engineering/slices/port/owed/six-case-signing-contracts.md

**Sizes** (formatted / bound): source 39,786 / 40,935; paper 47,825 / 48,928. No cut, one checker. "Bound" is by a script that adds the imports and ` = ...Impl`.
**Checked:** type-checked in a scratch copy with every paper on main: no error in the paper, and `openRequestsFor` of slice/action-dates fits the slot. The errors left are the scratch setup's (packages/fleet and a few src files), one known one in the paper of intake/source-parts (`TeamCopyKind`, not on main), and two in main's slice/determinations contract (it imports what wave 12 moved). No name clashes with another contract or paper but the four that every package repeats. No package imports this one, so there are no contracts of users to check.

**Items** (users of all: none in code; edge/words has a package.json line alone; ui/signing a comment). 50 on main: 12 the same, 25 changed, 13 gone, 6 new.
- New: `caseSigningRebuild` (C8); `TextOutlived` (C6); `ThinkingJudgedSince` (C5); `goOnPublishing` (C2); `ThinkingStamp`, `ThinkingMoved` (a judgment never passes to words nobody read).
- Gone: `ZoneReader`, `NoZone`, `LocalTime`, `TimeMalformed`, `TimeNotOne`, `TimePassed`, `TimeRefused`, `NotWaiting`, `movePublishing`, `cancelPublishing`, `HoldsReader`, `registerHolds` (C1, item 82); `OpenRequest`, now taken from slice/action-dates (one name, two shapes on main).
- Changed: `CASE_SIGNING_PACKAGE`, `CaseSigningStart`, `startCaseSigning`, `SigningRef`, `ToSign`, `AlreadySigned`, `whatToSign`, `Signatures`, `SigningMoved`, `PublishRefused`, `SigningStands`, `SigningStamp`, `signCase`, `PUBLISHING_TRIED_HOURS`, `GaveUp`, `StoppedBy`, `signings`, `askToSign`, `THINKING_AT_ONCE`, `ThinkingJudged`, `judgeThinking`, `OpenRequestsReader`, `registerOpenRequests`, `NotPublishedCode`, `CASE_SIGNING_ITEMS`; reasons under "Met" of the page.

**Notices** met on paper, closed by the code: nczn60sdx, nfkf51p9g, n83t174zr, ndjefycm8, nnkqn7m54. None raised since.

**Owed beneath before the code** (words on the page): slice/case-preparation `preparedWithheld` (new) and one sentence on `RecheckDetail`; slice/case-checks `CaseComposed.withheld`. Best made within wave 13's own pieces.

**Technical decisions, each with its tradeoff**
- `stopped` is read before `published`, against the design's T1: a case signed again has the same text, so a stopped signing would read `published`. Tradeoff: every stop must ask the published record in the same turn.
- What is withheld goes by digest (C4, as the task decides). Tradeoff: one more read of slice/case-preparation.
- `ThinkingJudgedSince` also covers an edition published since that withholds another source. Tradeoff: such a case is prepared again though the thing may be harmless.
- Judgments that a thing tells of no source add up over cases, since the last that it tells; by main's words two cases with different sources could never both be cleared.
- After a copy is put back every such judgment is `not_judged`. Tradeoff: owners judge again; otherwise a lost edition's source could be told.
- What was judged and the withheld digests travel for administrators only. Tradeoff: from a reduced copy, thinking reads as closed until judged again.
- A call carries at most 2 GiB. Tradeoff: one more password for each further 2 GiB. The figure rests on the CPU limit, not on a measurement.
- A type is taken from slice/action-dates, which starts later; the reader still comes by the slot. Tradeoff: this contract lands after that one's.
- To whoever is no owner, a stop for an order, a deletion or judged thinking reads `case_not_ready`. Tradeoff: they are told less.
- An undetermined check: refused before signing, with its state; settled by `goOnPublishing` after it.

**For Bob** (decided meanwhile; whoever lands raises it, text on the page), on 28se92: a large case is published only while its signer keeps Civicsmith open or comes back within 24 hours, with the password for each further 2 GB. Options: (a) so; (b) the password once; (c) Civicsmith finishes alone; (d) no limit of time. Costs are on the page. Chosen: (a). Do you agree, Bob? No open question asks it.

**For the next worker:** the canon fold is one body (6b2qe8). The code lands in two pull requests after the job beneath: the contract, then the code with app/plane and edge/words. The scripts are in the scratch folder: build.py (source to paper), names.mjs (what changed), tc.sh (types; it remakes the scratch copy).
