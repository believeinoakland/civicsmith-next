A document may hold a text that is kept inside the team: that of a standard had in a reading room or behind a paywall (`5cajqx`). Its words were already withheld from the assistant, but not whom that text names: a search by `about`, and the lists and pairs of possible contradictions, still told it. And an amount shown by its digits, where its print isn't given, lost that its source calls it approximate (`y0t5qf`). This mends both.

**What it does**
- `slice/find`: to a caller that is no member, a document that holds a kept text is undetermined in `about`, and in `-about:`, unless the rest of it names the entity: in every lane that asks a document, in the counts, in the tally's scope and in `countValues`. "Find in this" gives no person whom only a kept text names. In a document that holds one it reads a table again for each page, and starts over a document that comes to hold one between two pages, or of which more is kept and the match last given is gone. A header below a table's first row is still told. A kept unit is counted nowhere in the lane of passages.
- `slice/contradiction`: whatever is kept of a pair a side's document of which holds a kept text is for members alone, whole: the candidate or judgment of no conflict and all that is on it or came of it. One function says so, `isMembersOnly`, by the two sides' documents and by nothing kept of the pair; every op, list, count, mark, item, relationship and id asks it, through `seesWhole` or by itself. Any other caller is answered as if there were none, and is told `membersOnly` where what is asked about is in such a document, whether there is one or not. A name that stands only in a kept text joins no pair and puts none about an entity. `~` stands before the digits of an approximate amount whose print isn't given.
- `slice/contradiction-acts`: `pairsToCompare` works out afresh what joins two sides now, and gives such a pair with `membersOnly` in place of what was judged of it. `proposeJudgment` answers it `candidate`, `proposal` and `already` as `null` with `membersOnly`, whether one stood or this one was made. `askForJudgments` refuses a pair that only a kept text joins by a new code, `pair_members_only`, since the request may be handed to the assistant, and `askForRespects` a candidate over such a document. `mayHandOver`, new, tells whoever hands a request on whether it may be, as it does.
- `edge/words`: the words for `pair_members_only`.

A member, signed in, is answered as before in everything, but for those two refusals and the `~`.

**How it was checked:** `pnpm check` once, after the last change and the fourth merge of `main`, on `slice/find`, `slice/contradiction`, `slice/contradiction-acts`, `edge/words` and `ui/document`: 60 ran, 0 failed. Type-checks of every package that depends on one of the first four: 0 failed. Four blind readings, whose findings are each met here; the rule of this last commit, which takes the place of the finer one that they were found in, no one has read blind. One case in `holding.cases.ts` and one in `pairing.cases.ts` ask every op and reader as the assistant of a pair before it was ever judged and after it was judged, recommended on, dismissed, reopened and taken up, and the answers are equal; so are those to a proposal. `sight.cases.ts` keeps a header below the first row, a header between two pages, and a text of a document whose table is longer than one page reads.

**Contract changes, and who must act:** `slice/assistant` alone, on `mayHandOver`, which its route is to ask as it takes a request; the merge raises that one notice.
- `slice/contradiction`: `membersOnly`, new, may be left out and is given to no member, on the answer of `candidates`, `SideMarks` and `PairStanding`. `raiseCandidate` answers `CandidateRaised`, new. `pairsStanding` is begun once for a call, and takes `forAnyone`, as `candidateToActOn` does; `slice/contradiction-acts` alone uses these. Comments alone: `CandidateShown`, which states the rule, `CandidateUnknown`, `NoneShown`, `AboutAsked`, `SideShown`, `conflictsToDisclose`, `contestedReader`.
- `slice/contradiction-acts`: `PairMembersOnly`, new, a refusal of `askForJudgments` and `askForRespects`; `Pair` may have `membersOnly`; `proposeJudgment` answers `CandidateRaised`. `mayHandOver`, new. Comments alone: `pairsToCompare`, `KeyReport`.
- `slice/find`, comments alone: `DocumentField`, `countValues`, `FoundInThis`, `FoundAs`.

The page is `docs/engineering/slices/port/owed/flb2-find.md`.

**Decisions, as the text of a §6 item** (technical, by a session under Bob's delegation, items 208 and 243; readings, none of it Bob's words)

> **Whom a kept text names, and what is kept of a pair over it, is told to members alone** (26 December 2026). In `slice/find`, `slice/contradiction` and `slice/contradiction-acts`. (1) *Reading* of `5cajqx`: that a kept text names somebody is kept with its words. (2) *Reading* of `8vc2p7` and `8ghvb1`: that something may be left out is said by the document alone, whether or not the kept text names anybody. In a search the document is undetermined and not left out, since `-about:` would otherwise say that it doesn't name the entity. (3) A reference that a later reading no longer gives is kept wherever any text of its document is. (4) *Reading* of `5cajqx`, `8vc2p7` and `m3nb22`: to a caller that is no member, whatever is kept of a pair a side's document of which holds a kept text is for members alone, whole: the candidate, its judgments, recommendations, history, raising and take-up, the questions it came to, and what any reader, count or feed says of it, whether something open joins the two or not. None of it is given, counted, or refused otherwise than for a pair that never was. So it is of two claims that rest on one passage of such a document. The caller is told that the document holds a text for members, the same whether there is a candidate or none. (5) What joins two sides now is worked out afresh and told; whoever proposes a judgment there is answered the same whether one stood or not. (6) A pair that only a kept text joins, or a candidate that is for members alone, is put in no request; the whole asking is refused, and doesn't say for which pair. What comes back for a request made before is refused as for one that was never formed, and whoever hands a request on asks as it does whether it still may be. (7) `slice/contradiction-acts` asks nothing itself, and goes by `slice/contradiction`.
>
> *The main tradeoff:* the assistant isn't told of candidates over the open part of a document that also holds a kept text. It may so propose again what a member has settled, which writes nothing. A search by `about` gives it every document with a kept text that it may see, marked and counted apart.
>
> *Why whole:* a finer rule told a candidate over such a document while something open joined the two. A candidate carries traces of its past in its questions, dates, order and counts, and each of four readings found another by which it told what the kept text names.

**Left open**
- No route hands a request to the assistant yet. The one that will must ask `mayHandOver`; `kernel/work` leaves room for it, so no notice stands there.
- In a word-processing table nothing tells which row a kept cell is of. Where the header row is below the first, and more kept paragraphs of the table stand right before the header than there are columns before it, the assistant isn't told that header, though it isn't kept. It is told that a text is left out (`notRead`).
- In a table of more than 12,000,000 characters, in a document that holds a kept text, the assistant is told each amount and date by itself, and not a bare number under a currency's header; `notRead` says so of the kind.

**Open notices, each read; this pull request closes none** (item 533)

On packages that this changes, changed requirements that ask nothing of what is touched here:
- `neay7gyvc` (`slice/find`, `vkn739`): a telephone number written just as a figure stays readable in what is published. A search publishes nothing; the one place that cites it is a test that such a number is left out.
- `n175gtpax` (`slice/contradiction`) and `nbtqrtpws` (`slice/contradiction-acts`), both `nh6ewp`, the published form of a finding against an office: the first cites it nowhere, and the second only hands over the two sides (`contradictionOf`).

On packages beneath, which this doesn't change; each is a job of its own there:
- Kept texts, the same subject, from other sides. `nzyzy66w2` (`keptFrom` doesn't know a redacted copy of a kept document): what this mends holds for such a copy once `keptFrom` does. `nmsnp2n9k` (`resolutionsFor` of `substrate/entities`), `n9mqv0s0c` (`slice/looks`), `ng824g28q` (`slice/register-imports`): other reads. `nteejx6fw` (`slice/docket`): a sold standard filed whole.
- What stays of an expunged document: `nnkv475yw`, `nyf25jxyw`, `n3j4w5ps3`, `nbpt7z43f`, `n8zddmx2v`, `npgyc4c6c`, `nr991nqsq`, `nm0cjpkhb`, `n0yvv2abf`, `nh6ngtmtb`, `njqwzy8gz`, `n9v8469zv`, `nxh1d8dm8`, `nzxggwxxq`.
- A passage taken out of a document that stays: `nd40xjwgh`, `npcgem4bx`, `nesz30c95`, `n4fh9ga3g`, `nzqt6b68z`.
- The changed words of `vkn739`: `n990hegzh`, `np0cg8nfd`, `neh36vsrc`, `ndxj3sn5p`, `n4v1a2xx0`, `nvvxm9m1n`, `n04n9c37c`, `n5bvm445r`, `ny0rka9bc`, `nja4j5qwd`, `nqtfgkrv0`, `nrbc6ntyd`, `n63npa5s1`, `nb021mxsq`, `n9kde17j9`.
- The published case and determinations: `nnp66pceb`, `njtd3tgv7`, `npry4jngr`, `nzpfy7hjd`, `n3fd68j9k`, `n9xwqhfc7`, `nmv8bna9w`, `nn1h913mj`, `n45k6r0ge`.
- The texts of filings, waiting for their contract job: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj`.
- Other subjects: `nnnrew9xp` (closed days of offices), `nqh5zx0ct` and `nq7gh8sab` (table cells without their headings), `nkx9tt3h6` (a duty's occurrences for the scheduler), `n9451g4j7` (what a proposed match of two people shows).

No question for Bob.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcecCfEwXP3qA4Usms1a
