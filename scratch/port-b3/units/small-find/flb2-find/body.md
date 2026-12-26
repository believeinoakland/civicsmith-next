A document may hold a text that is kept inside the team: that of a standard had in a reading room or behind a paywall (`5cajqx`). Its words were already withheld from the assistant, but not whom that text names: a search by `about`, and the lists and pairs of possible contradictions, still told it. And an amount shown by its digits, where its print isn't given, lost that its source calls it approximate (`y0t5qf`). This mends both.

**What it does**
- `slice/find`: to a caller that is no member, a document that holds a kept text is undetermined in `about`, and in `-about:`, unless the rest of it names the entity: in every lane that asks a document, in the counts, in the tally's scope and in `countValues`. "Find in this" gives no person whom only a kept text names.
- `slice/contradiction`: a name that stands only in a kept text joins no pair, puts no candidate about an entity, and is left out of the fact `entities`, which says so by `membersOnly`. What joined two passages, one of them in such a document, is `null` to that caller always, whatever it was. `~` stands before the digits of an approximate amount whose print isn't given.
- `slice/contradiction-acts`: such a pair is given to no caller but a member, and counted for none. `askForJudgments` refuses it by a new code, `pair_members_only`, since the request may be handed to the assistant; a member judges it by `proposeJudgment`. The assistant's recommendation on a candidate whose joining it isn't told is held only where its AI passed for each key that may be kept from it.
- `edge/words`: the words for `pair_members_only`.

A member, signed in, is answered as before, but for that refusal and the `~`.

**How it was checked:** `pnpm check` on the four packages (`slice/find` before the last fixes, which don't touch it); biome on them; type-checks of `app/plane`, `ui/document`, `slice/case-checks`, `slice/reevaluation` and `slice/assistant`, and of `ui/find` before the last fixes. One new case in each of the three slices: `sight.cases.ts`, `holding.cases.ts` and `pairing.cases.ts`. A reader who didn't build it checked it; the four findings are fixed in cfce15903, which was read again before this was opened. `main` was merged in once: no conflict, and no package that both sides changed, so nothing was run again. No test shows which keys an AI must have passed for, since no AI passes at recommending yet (`RESPECTS_NAMED_MIN` is `null`).

**Contract changes, and who must act:** nobody, on any; the merge raises no contract notice.
- `slice/contradiction`: `RespectFact.membersOnly` and `PairStanding.membersOnly`, new, each may be left out. Comments alone: `AboutAsked`, `SideShown`, `pairsStanding`, `CandidateShown`.
- `slice/contradiction-acts`: `PairMembersOnly`, new, a refusal of `askForJudgments`; no screen asks for judgments yet. Comments alone: `pairsToCompare`, `KeyReport`, `JudgeUntested`.
- `slice/find`, comments alone: `DocumentField`, `countValues`.

The page is `docs/engineering/slices/port/owed/flb2-find.md`.

**Decisions, as the text of a §6 item** (technical, by a session under Bob's delegation, items 208 and 243; readings, none of it Bob's words)

> **Whom a kept text names is told to members alone** (26 December 2026). In `slice/find`, `slice/contradiction` and `slice/contradiction-acts`. (1) *Reading* of `5cajqx`: that a kept text names somebody is kept with its words. (2) *Reading* of `8vc2p7` and `8ghvb1`: that something may be left out is said by the document alone, whether or not the kept text names anybody. In a search the document is undetermined and not left out, since `-about:` would otherwise say that it doesn't name the entity. (3) A reference that a later reading no longer gives is kept wherever any text of its document is. (4) What joined two passages, one in such a document, is never told to a caller that is no member, though the open text shows it too: told of the others, a silence would tell of the kept text. (5) A pair that only a kept text joins is put in no request for judging; the whole asking is refused, and doesn't say for which pair. (6) `slice/contradiction-acts` rests on `pairsStanding` and asks nothing itself. (7) Where the joining isn't told, the assistant's AI must have passed for every key it may have been.
>
> *The main tradeoff:* the assistant is told less than the open text would allow. A search by `about` gives it every document with a kept text that it may see, marked and counted apart; and its list about a question leaves out a candidate that is of it only by such a joining.

**Left open**
- A request for judging made before its text was kept stands as it was made: it names the pair and its key, and no words. The assistant may read it still, and `pairsToJudge` then answers it `null`. No contract promises otherwise.
- On a candidate that a member put side by side, an AI must have passed for the hidden keys too, which is stricter than is needed there.
- 940 changes two of the same files, `packages/slice/contradiction/src/sight.ts` and `packages/slice/contradiction-acts/test/workers/world.ts`: whichever merges second merges the other in.

No known fault of this change's own.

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
