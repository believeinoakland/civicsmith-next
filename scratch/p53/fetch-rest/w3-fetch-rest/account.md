# w3-fetch-rest: account

Committed on claude/w3-fetch-rest in /home/user/w3-fetch-rest; not pushed, no pull request opened.

**Done**
- intake/fetch: 400's change carried over (`SourceAsked`, `SaysAsked`; new `src/sends.ts`; its part of `asking.ts` now in `src/attestor.ts`, of `sign-ins.cases.ts` in `test/workers/signed-in.cases.ts`). New here: `Order.purpose` told to `Mandate.covers` (left out means `capture`), and `Mandate.whyNot`, asked in the run's own call alone (`src/order.ts`). contract.ts is the paper, bound; the paper is out of `splits/contracts`. CLAUDE.md brought up to date. No change of 400's landed in intake/attestations or intake/member-sign-ins.
- kernel/provenance: `recordReceipt` gives each receipt of a document an instant of its own (the next free millisecond), so `cutReceiptAddress` reaches only the arrival given.
- edge/words: words for `address_undirected`, `address_in_confidence`, `varied_spent`, also in slice/import's lists; `FetchPurpose` and `SourceAsked` listed as met by nobody (between packages).
- slice/following and slice/registers: `covers` passes on its third argument, one place in the code and one line of a test each. app/plane and intake/capture needed nothing.
- Page: docs/engineering/slices/port/owed/w3-fetch-rest.md.

**Checks.** Every package type-checks (154 tasks). `pnpm check` of the five changed packages: all passed but one case of edge/words (the two unlisted types); mended, and edge/words passed after. Biome clean, after one line of a test of slice/following was wrapped once its tests had passed; they were not run again for that, so `ci` will. Other users' tests were not run (intake/capture, attestations, member-sign-ins, slice/import, operations): `ci` runs what is affected. By reading, their code takes named fields of fetch's answers, so the added `source` should reach nothing.

**Contract changes**
- intake/fetch: `fetchAddress`, `openVisit`, `fetchPart`, `renderPage` (answers gain `source`), `Order`, `Mandate`, `OrderCode`; new `FetchPurpose`, `NotCoveredWhy`, `SourceAsked`, `SaysAsked`; comments of `Attempt`, `AddressNotCovered`, `BrowserFull`. Users: intake/capture, attestations, member-sign-ins, slice/following, import, operations, registers, edge/words.
- One departure from the paper: the comment on `whyNot` says it is asked in both schemes, as `covers` and `variedFrom` are; an owner that compares addresses exactly would else say nothing of one asked for over the other scheme. Beside that, one long comment line of `openVisit` was rewrapped. No standing paper speaks of `whyNot`, so none was changed.
- kernel/provenance: comment of `recordReceipt`.
- Must act: slice/assistant alone (`Mandate`, `Order`, `OrderCode`). `canon merged --dry-run` says the merge would raise that one notice.

**Notices**
- Met: `nt24c0r7d` (row 32 of faults-now.md). To close once the pull request has a number: `canon notices-done nt24c0r7d --by <number>`. The row in faults-now.md was left as it stands.
- Left open on kernel/provenance: `n317q9hgw`, `nc81j0dzq`, `nzc2vycb5` (item 556). They ask for an export class for a source's tables that kernel/store does not have yet (OWED.md, the row on both). By item 440 an open notice that asks something of the code stands in a merge's way: whoever lands this must decide that these three may wait.
- `canon notices --below intake/fetch,kernel/provenance,edge/words,app/plane` exits 1 with 96 open, nearly all on packages edge/words takes types from. I read only those of kernel/provenance and intake/fetch (which has none). It was not asked for slice/following and slice/registers by name; following has 5 open and registers 9, in that same list.
- Key lists of the five packages are what the canon says.

**Decisions, with tradeoffs**
- `whyNot` is asked first of the address as given, then of its other scheme, and the first reason holds. An owner that answers differently for the two is told by the one asked for.
- A `whyNot` that throws or answers `null` leaves `address_not_covered`: safe, and less told.
- The three new refusals offer no `next` steps, as `address_not_covered` does: capturing it oneself is none of `NextStep`'s; the words say it.
- A receipt's instant may be a millisecond or more later than the clock when several of one document come at once. The alternative, naming receipts by number in a cut and in a page's part, would change the contract for every user.
- Receipts written before this that share an instant are not told apart: nothing is installed, so there are none.

**Tests**: 400's cases carried over unweakened, plus one new case in `order.cases.ts` for `purpose` and `whyNot`.

**Questions for Bob**: none.
**Left to do**: push, pull request, close `nt24c0r7d`, settle the three notices of item 556. For the canon: nothing; `1hxbsq`, `41cj6g` and `g5ypmw` already read as the split leaves them.
