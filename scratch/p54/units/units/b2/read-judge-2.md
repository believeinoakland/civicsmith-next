# B2's judge, second reader (3e44238c8f, 4ce3aa0cf1, and the whole of 4aec47ac25..4ce3aa0cf1). One commit of mine: a0e856bb87. NO TEST WAS RUN
Types of obligations, datasets, analysis and ui/subjects pass with their tests; biome clean; key lists as the canon says. My commit was read by nobody but me: it needs a reader.

## The two commits
- 3e44238c8f: right. `withdrawn` is laid over the staleness of the very reading; where a calculation is stale to all, analysis tells nobody of `withdrawn`, so nothing turns. The limit's condition is right, and is widened now (below).
- 4ce3aa0cf1: right; Arch said yes.

## For the JOINT, first
**packages/substrate/analysis/test/workers/limit-unfound.cases.ts of claude/br-b2-joint (unit 2's) fails with my commit as it stands.** It expects of a limit that can't be told (`doubted`) `[no, true]`, "nobody can tell". By Arch's rule it is `[no, null]`. That file isn't on my branch, so I couldn't change it. Nothing else of it turns: my world registers its own limit reader only after the case's `before`, and a case's own comes first.

## Mended (a0e856bb87)
1. **Arch's rule (left-judge 2).** A limit of which it can't be told gives `meets: null`, in place of met and of missed: the duty is "undetermined" once due, "because what was worked out for it doesn't say whether it is enough". Page and tool had it already. *Tradeoff:* a duty whose rule is a poor scan stays undetermined until somebody confirms the limit. **There is no act yet by which anybody can confirm one:** the limit is asked of once, as the norm is declared, and vouching for the text (`attestText`) changes nothing. The only way out today is to declare the norm again as a correction, citing a readable copy. Notice nvcdx4787 on `registerLimitReader` of substrate/norms. Arch should know this before the landing.
   analysis' test world now finds every limit unless a case says otherwise (`fakes.limits`); else the older cases that measure a duty by a target (evidence, event-withdrawn, event-row-lost, event-lost, event-lost-since, stale-for, limits, behind-stale, withdrawn-paper) would all have turned.
2. **A reading that never ended** (new with `keySeen`). A duty reads overdue beside a stale calculation; its acts are frozen in a table, which so rests on a key; a second calculation over that table is accepted as evidence of the same duty. Whoever reads the duty asks that calculation, it asks the table, the table asks the key, and the key asks the duty's evidence, and round again: an error for everybody, the hourly pass too. The key now answers no where it is asked within itself (`askedStale`), which takes nothing from the right answer, since the calculation that it is about was there before the table. Case added to obligations' seen-with.
3. **left-judge 5.** When the letter that dates a passed-over version is expunged, the table stays for whoever never saw that version. Before, whoever expunged it was told that the table would stay, and it went. No case for it. A calculation over such a table still goes for everybody (analysis expunged.ts `restingOn`): hides only.

## Looked at and left
- **left-judge 3 can't happen.** Whoever sees a calculation set against a norm sees the norm's text and the target with each passage cited for it (`thresholdSeen`: `isMeasure`, `targetCites`), and `targetInText` is told wherever the target is. A norm's limit comes from a policy or a commitment alone, and neither keeps its text inside the team. So nobody reads "met" for not being told.
- **left-judge 4 isn't worth a line.** The case's shape (case-facts calculation-shape.ts) carries no target's reading, and no letter says one (filing-facts `calculationTold`).
- **A figure that can't be told:** the judge keeps to Arch's word. It counts, `meets` stays as worked out, and the mark beside it on the page is drawn without looking at met or missed. But a duty that such a figure met reads "met" on the duty's own page with no mark there, only on the calculation that it links to; and a finding that cites the duty isn't held back by it. Nothing of that is new here.

## Live readers above, by the types
`standsOn`, `SeenWith`, `keySeen` are asked by datasets alone; `countedThrough` and `datasetsOutside` by analysis and app/plane, which read ids (`statedByIds`; a key is "apart"). The union in behind-kinds.ts is no run-time answer, so no slice reads it.
| Who asks | By whose sight | Holds |
|---|---|---|
| question-reading duties, judge, gone; filing-facts worked-out; plans laying, phases, removed; understanding sources; the assistant; ui/subjects due-met | the call's own | yes: a state by its own sight; `undetermined` is one that each takes already |
| question-reading `dutyRead`, `standsForAll`; case-evidence duties; case-checks ended | the whole record beside the readers', or the project's own | yes: where these differ it says so, or counts for nothing |
| plans promises (`everyDutyMet`) | the whole record | yes; a promise met by a limit that isn't known keeps a phase waiting |
| reevaluation duties; the list of changes | recorded, by reading | yes, since 3e44238c8f |
| due-met's words for a calculation | own | `meets` null is told as "unjudged", never as what met it |

Read in their code: question-reading duties.ts, filing-facts worked-out.ts, plans promises.ts, case-checks ended.ts, reevaluation duties.ts, understanding sources.ts, ui/subjects due-met.ts. Of question-reading judge and gone, plans laying, phases and removed, case-evidence and the assistant I saw only where and with whose context they ask, not what each does after.

## left-judge, "first"
1. `seeing`: each id is needed. A relation takes both norms and its passage (`relationSeen`); a passed-over version its own id; an undoing its cited documents. What decides for everybody stays in `documents`, `events`, `norms`; I found nothing of it in `passed`.
2. The first cause alone: hides only. 3. Sound, but for 2 and 3 of "Mended". 4. A second pass adds no row: each reading finds its own last change. 5. Right: a comparison with a limit that isn't the norm's says nothing of the norm.

## Traced, not run
- withdrawn-figure, both cases: readings {}, {A}, {stale}, {A, stale}; Bo is in the first, Ann in the last. Three rows of one instant, of three states. Sound.
- obligations seen-with: sound; with my four lines too.
- datasets seen-with: HSO 4/21 gives both versions the key HSO-4/21 (test-port-ellery.ts:836). Policy, limited to A, released by Ada, its owner. Sound.
- covered-by: "!" sorts before letters; sound. limit-in-text: sound.
- unfound: four more policies of one citation, as the case had four; 0.25 meets 0.1 and 0.15, and not 0.3 and 0.35.

## A copy of the scheduler's context
Nothing here gives one to a package that keeps answers by call. `onceInCall` is asked by slices alone (action-keeping, case-checks, determinations, escalation, norm-answers, success-records), and none of them stands beneath obligations, analysis or datasets, whose only source of evidence is analysis. What those keep by context (`WeakMap` in analysis, datasets, money, ties, obligations' `listedBy`) takes a copy. `withSight` with evidence was in use before.

## Runs due besides left-judge.md's
By `once` first: analysis unfound and, at the joint, limit-unfound. The suite of analysis is due whole, since its support.ts changed.
