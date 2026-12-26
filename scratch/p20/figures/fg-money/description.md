<!-- What claude/fg-money brings to the pull request of claude/fg-money-sums. Everything here is of substrate/money alone. -->

**What it does** (`substrate/money`, the third of the five jobs that divide it; `docs/engineering/slices/splits/money.md`, item 770, `qcy604rqg`; for items 714 and 715)
- A fact holds its standing in its source's words, with the passage: `FactStanding`, asked by `recordFact` and by a proposal, read from a table's row or its table, corrected by `stateStanding`. A source that says nothing leaves it undetermined, never final.
- Members say whether facts state one figure or several (`sayWhetherSame`); `statesOf` answers the states of a figure in the order of the sources' own dates, and what may be one payment though nobody has said so. `readFact` and `moneyOf` show both.
- For the package above: `standingFactsOn`, `factsAttributed`, `setsIncluding`, `moneyMoved`, `hypothesisNamed`.
- What adds, reconciles, checks and detects has left for `substrate/money-sums`, with its seven tables and ten ops.
- A member's reason that begins with a web address is refused by every act here that keeps one (`nyps14279`).

**How it was checked.** `pnpm check packages/substrate/money`: passed. Three new cases on standings and figures (`test/workers/figures.cases.ts`), and lines in the older ones. Two workers read the contract against the code blind, and wrote probes: nine findings, seven of them different, all mended. Biome is clean. `src/together.ts`, apart from `moneyMoved`, has no test in this package: the case of `substrate/money-sums` proves it. (FOR THE WRITER: say whether that case was written, and that `edge/words` and the users were run.)

**Contract changes, and who must act** (`packages/substrate/money/contract.ts`, 88,467 bytes)
- 39 items removed -> `substrate/money-sums` has them; their users took them from there in 762. `edge/words` moves its list of types, and the faults told in a refusal of sums, checks and detectors.
- `MoneyFact`, `recordFact`, `MoneyProposal`: `standing` -> whoever calls `recordFact` (`ui/find`, `ui/subjects`, seven worlds) gives one, `null` where nobody looked, in this landing. `slice/export` renders it with its words, at its next job.
- `FactRead`, `FactListed` (`moneyOf`), `FactLabel`: states, `mayBeOne`, standing -> `ui/subjects` shows them (`claude/fg-money-shown`).
- `AdoptedBinding`, `BoundRow`: fields that may be left out -> `substrate/datasets` gives them (`claude/fg-money-worlds`).
- `statesOf` new -> `slice/contradiction`, `substrate/analysis` ask it whether two facts are one figure.
- `factsResting`, `MONEY_READINGS` -> `app/plane` gives `parametersResting` of `substrate/money-sums` beside it, in this landing.
- `moneyMoved(money, whole)`: the second argument isn't in the paper of 758; both papers now have it -> `substrate/money-sums` takes `whole` at its start; `app/plane` gives it already.
- `MoneyStart`: `scheduler` and `contribute` may be left out, and nothing reads them -> the 19 worlds drop them (`claude/fg-money-worlds`).
- `TextMalformed`, and `setAsideMoneyProposal` refuses by it -> `edge/words` words it for `money`, in this landing.
- New codes `not_one_figure`, `same_standing`, the axes and the fields `standing`, `standing_words`, `standing_passage` -> `edge/words`, in this landing.

**Technical decisions,** as the text of an item of harvest map §6 (a session, under Bob's delegation; readings, none of it Bob's words):

> **How `substrate/money` tells a figure's standing and its states** (25 December 2026; for items 714 and 770). (1) *Reading:* what two facts concern tells them apart only where each names an event, line or entity that the other, naming some, doesn't. *Tradeoff:* a member is asked somewhat oftener. (2) Two identifiers of one space are compared in its normal form; written in different forms they stay open. (3) *Reading:* labels of one body written alike with other numbers are two periods; one not placed is no period but a year beginning in its own year or the one before. (4) An older act holds where a later one that said more was parted. (5) A fact resting on another takes no standing from it: it is `not_read` until somebody says. (6) `factsResting` tells also of a fact whose standing is its table's, and `factsOutside` says `loses` where a standing's passage goes. *Tradeoff:* a list may be long. (7) A page's position names the figure it ends in and the states told of it. *Tradeoff:* it grows with a figure split over pages, and where a member parts that figure between two pages, a state may be told twice. (8) A fact withdrawn after it stopped being like those it linked joins them again if they are alike. (9) `moneyMoved` is given the scheduler's own context, since a body's year is found by names that `substrate/entities` answers only to a call. (10) A reason that begins with a web address is refused by the code that stands, `text_malformed`. *Tradeoff:* one sentence names several causes. The reason a machine proposes isn't refused for it: the member's own takes its place.

**Left open,** in `docs/engineering/slices/port/owed/fg-money.md`. For the canon, at the landing: the sentences of `nj9e72` on a money fact's standing and the linking of its states are untrue. No question for Bob.

**Known faults:** none of `substrate/money`'s own. (FOR THE WRITER: `nr029gaa8` and `nheebkqav`, below, are open.)

**Notices this piece meets**
- `nyps14279`: whole, by this piece.
- `n0c2es38f` (`bb0wwv`), `n21gtft5q` (`kxjqs9`), `njtvb6013` (`j09xnc`): the package is what they say, once both parts land.
- `nhrzwvrfq` (`47tz5j`), `nz8g80ceq` (`qgypzy`), `nnnyqjjdc` (`0f45ks`): held, told and linked here; "never added together" is `substrate/money-sums`'.
- `ngz3jr6be` (`dk2vmd`): the list, by `moneyOf`; the calculation is `substrate/money-sums`'.
- `nj7ym24xh` (`nj9e72`): asks nothing of the code; the entry is reworded after the landing.
- Not met here, but by `substrate/money-sums`: `nzc6x7mf5`, `n43dzpdyh`, `n4xxr2m4m`, `n532rdwbh`, `naqnf57ex`, `nhjsz7z7t`, `nyegd1jvc`, `n14t40wmy`, `n1t7s6dg0`, `n30564cdd`, `nge3j8k0e`, `nk8rfxazz`, `n60g49h67`, `nn9f6q2k8`, `ngz58rq3z`.
- In the way of the merge and on packages this piece doesn't change: `nr029gaa8` (`substrate/time`, `chooseGoverning`), `nheebkqav` (`substrate/calendar`, `placeInStage`). Both are the flaw of `nyps14279`, and small; `packages/substrate/money/src/shapes.ts` (`memberReason`) shows the mend.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emhh9YZu8pKScEPNya
