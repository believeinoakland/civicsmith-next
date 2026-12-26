# intake/review: a held copy read over, and released, written anew

*The part of this package in the family's pull request. Branch `claude/w4-review`, at its head; page of what is owed: `docs/engineering/slices/port/owed/w4-review.md`.*

## What it does

`intake/review` is written whole from its contract (harvest map §6 items 528, 529, 530 and 593). It makes of each held copy what it is read by: its digests, the page as it looked, and its links with their verdicts and the edges they make in the record. It lists what is still held; sets aside and restores; shows a reviewer what stands in a release's way; releases one document or a batch, each with its own release; and retires. It keeps what members say of a document: its origin system, a match with a posted copy, a signed account of the capture; and it suggests a held capture for a question. It gives the log two channels of its frontier. `intake/withholding` calls it down as a document is limited, opened, expunged, or has its address cut back.

`contract.ts` is 65,313 bytes. Past 90,000 a contract is cut again.

## How it was checked

- `pnpm check packages/intake/review` passed over the last code, with the branches of `intake/capture` and `intake/gathering` merged in: the test files run over the real packages beneath it. After it only the layout of one test file changed. It hasn't run over today's `main`.
- Checked blind, and what was found is mended, each with a test where the contract promises something of it; what isn't stands below.
- The last mend, `bc45d1d54`: `fitLinks`, `forgetReviewed` and `cutReviewed` join the transaction they are given. The tests' world now calls them in another package's transaction, as `intake/withholding` does.
- The mends that followed the blind check (`a123847f3` and `bc45d1d54`) were read by a second checker. Of its four findings, one is mended with a test (no timestamp shows a version that a watch found changed, on whichever side its bytes were met), one is a comment (`cutReviewed`), and two are the second known fault below.
- Not run with the real `intake/withholding`: this pull request is where they first meet.

## Contract changes, and who must act

- `cutReviewed` -> `intake/withholding`: it takes the context of the member's own call after the transaction (`src/cutting.ts` there won't compile until it is given). It says that a reason which is the address alone is cut, and that verdicts tied to that address go.
- `PageOverBound` -> `edge/words`: it is said of a page that is too large, too.
- `linkVerdicts`, `classifyLink` -> `edge/words`: they can answer why a page's links can't be told, as `linksOf` does. `corroborateCopy` -> `edge/words`: `document_not_in_use`. Each code has words already.
- `PageLink`, `linksOf`, `linkFrontier` -> none: `writtenCut` is new; an edge stays on the version it was first written to, as is now said.
- `Companion` -> none: its comment says what `unavailable` counts.
- `*` -> none: the other items are as the contract had them, now bound to their code.
- What this package took over from `intake/capture`, as that was divided, is told by the family's pages.

## Harvest map §6, a new item (number from the coordinator)

> **`intake/review` is written anew from its contract** (25 December 2026, decided by the session that wrote it, under Bob's delegation, items 208 and 243; none of it Bob's words). (1) A page's copy and links hold as long as they are made of the parts held now, whatever state its making is in. (2) What is judged of a link is told to every reader of its page, so only what all of them may see is weighed. *Tradeoff:* a member who sees more gets no better verdict. (3) A link's edge stays on the version it was first written to, unless a verdict says that the page pointed at another. *Tradeoff:* the edge may name an older version; following each new one would rewrite every page of a site whenever a page they all link to changes. (4) What is said of a link is kept by how it is written, not by its place. *Tradeoff:* two links written alike on a page share it. (5) What repeats what, and which links are a site's furniture, is worked out at each reading. *Tradeoff:* more is read, and nothing goes stale. (6) *Reading:* what a watch showed stands once nobody can tell of it any more, since verdicts are appended and never overwritten. (7) *Reading:* a reason typed on several lines is taken, each break kept as a space. (8) An archive's folder that gives no whole answer is asked again after an hour, then twice as long each time, a month at most. A run makes 25 documents, judges 2,000 links and reads 3 folders.

## Known faults

Each lets a promise fail, so nothing merges until it is mended (items 481 and 525).

- **What lies beside a document that a member captured there and then is never listed** (`adjacentFrontier`, `0jk819`). `archiveFolder` of `intake/fetch` refuses the scheduler's call for an address named in a member's own call. Its flaw notice is `nsw2rrypj`; it is that package's to mend, and nothing changes here.
- **A link from a page that the call can't see keeps a document from being limited** (`72kdx3`), **and outlasts its retirement** (`gse9ge`), which leaves the page marked for re-evaluation. Flaw notice `nk12mkxt0`. `fitLinks` and `retireDocument` can't withdraw it. The family's to mend once `main` is merged in: the item of `intake/capture` over `withdrawEdges` of `kernel/record`, which its page describes, called by `fitLinks` and `retireDocument`; the steps and the two cases are on this piece's page, "Owed by others".

- **To settle before the merge: a match's reason that is a paid result's address and nothing more stays whole when the address is cut back** (`cutReviewed`). The coordinator's word to this unit was that it stays, but `qy0j95h3k` tells Bob that it is cut, "as your rule already says" (`pv4be6`). By the question, the code lets that promise fail. Either the reason is cut, for which the record must be able to change the reason on the edge `matches_posted`, or the question's text is put right.

## Left open

- A signed account that is a paid result's address and nothing more stays whole when that address is cut back. The coordinator decided it, and Bob is asked: `qy0j95h3k`, on `pv4be6`. Until he answers, the comment of `cutReviewed` ("a reason or other words kept here") says more than the code does; it follows his answer.
- No act takes a mistaken match back; meanwhile the posted copy can't be retired (`gse9ge`). The contract promises none. Asked of Bob: `qymjc1j19`.
- `documentStanding` doesn't tell what a member said of a batch as they released it. It is recorded with each document and exported, as `jxh2ye` asks. Recommended: a field `batch`.
- `kernel/store`: an export class for rows that go in a complete copy and are only named in a reduced one (item 556 (f)). `account_words` is never exported until then; there is no complete copy yet.
- Nothing registers a watched reader yet, so no verdict rests on watching.
- `app/plane` and `edge/words`: what each needs, the new sentences too, is on the page.

## Notices met: close these with the pull request

Each was read.

- `n3e0y2cwa` (`forgetReviewed`): the three items join the transaction.
- `nvqsn9tdr` (`c3bj1m`), `n0p1h86ra` (`8fe7av`): this package holds both; no verdict rests on a web archive's copy. So `n37hemscx` and `n881bme8q` on `intake/capture`, which wait for this word, can be closed too.
- `nqc6qbts6` (`ybn987`): the family's list; nothing is asked of the code.
- `n9n5sk9q0` (`digestsOf`, raised on `intake/capture`; row 29 of `faults-now.md`): a document cited and never captured answers `nothing_captured`.

The merge will raise one on `intake/withholding` (`cutReviewed`), to be closed at once if that piece passes the context, and two on `edge/words`, as stated above.

## Notices left, and why

`canon notices --below intake/review` names these too, on packages that this one uses:

- `nk12mkxt0` (`intake/capture`, `setDocumentEdge`): the second known fault; it closes only with that mend.
- `nsw2rrypj` (`intake/fetch`, `archiveFolder`): the first known fault.
- `nbcbp264x` (`intake/fetch`, `RenderLoad`): asks for the instant an archive took each load of a page. It is `intake/gathering`'s to use; this package renders nothing.
- `nckq250j3` (`fleet/browser`, `Load`): asks for the instant an archive took each load, for `intake/fetch` to read. This package renders nothing.
- `n1stn6078` (`kernel/store`, `closeRestoration`): closing a large copy in several calls. A job of its own there; this package's rebuild doesn't close a restoration.

## Questions for Bob

`qymjc1j19`, on `sp88mx`: may a member take back a mistaken match between a document in hand and a posted copy? Nothing waits for it.

`qy0j95h3k`, on `pv4be6`: does a signed note that is only a paid result's address stay whole when the address is cut back? The code follows the coordinator's decision, that it does. What it says of a match's reason isn't what the code does (Known faults).

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
