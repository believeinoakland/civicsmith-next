# br-3b-1: stopped a second time at the token limit; a fresh worker goes on, on claude/br-3b (all pushed)
Merged in: origin/claude/br-1a at 015c62479 (its third round, taken in). NOT merged yet: origin/main past #1033 (1034 to 1037), the newest claude/sm-b6-effects. canon.sh here runs `canon` in the worktree, tsc.sh the type check of the package.
decided.md: 1, 3, 4, 5 (as br-1a built it), 6, 7 are in the code; 2 but for its last sentence ("documents were removed for good since the act's day", told to whoever lays): not built.

## Built (packages/slice/norm-answers/src; compiles with the contract; NOTHING RUN, NO TEST)
The second worker read the first one's code and mended it (see "Mended"). New since:
- `standing.ts` (rows laid, left out, removed), `unread.ts`, `removed.ts` (`lostOf`, `holds`, what ends a hold), `outcome.ts` (`workingOf`, with `trial` rows; `Part` for each question and for `ACT_DAYS` "" and `RULE` "in_force"), `noted-row.ts`, `noted.ts` (`note`: removals, history, feed, places; asked before AND after each write), `named.ts` (`PairRefused`), `reading.ts` (`normShown`, `isWithheld`, `reachesOf`, `runReadNormAnswers`), `laying.ts` (`runLay`, `runReadBeforeLaying`, `mayBeLaid`, `acted`, `piecesTaken`, `piecesMay`, `questionIn`, `keepAct`).
- `state.narrowed(mayGo)`: a State by which only documents that may go count; `counts.ts` alone asks it. `normStatement` = `workingOf` by both states, compared.
- found/jurisdictions: a system's `whose` (validated; three systems of Port Ellery; one assertion in shape-and-combine.test.ts). NOT CHECKED: run `pnpm check` of it. Its two Port Ellery lists fail br-1a's new `readList` until br-1b's lander rewords them (texts in ../br-1a/left.md); tests here need them, so put them in if that isn't merged. Oakland: none marked, no source was read.
- Contract: `stillPartOf` on `Shows` and `NormStatement` (br-4a and br-4b to be told); rules "a removal gives no outcome" and "which list" as decided.

## Not built, in this order
1. `leaving.ts` (`leaveOut`): `reads_there` and `checked` by the comments of `ReadsThere` and `LeftOut` (`mayHold`, `placesIn`, `readLaid`; a look: an item in `held[].named`); `accusingWords`; reason by determinations' `textOf` (bound `NORM_ANSWERS_MAX.reason`); a thing whose document the call isn't told of is `nothing_to_leave_out`; 1000 bound counts only what counts here. `asking.ts` (`askForMissing`, by `opener`; pattern: determinations' `questions.ts`).
2. The ops in `declare.ts` (makers `act`, `look`: slice/determinations' `declare.ts`), `start.ts` (`provide`, there too), `rebuild.ts`; `normsRead`, `keepNorms` (`note` with `did: false`), `normNamed`, `daysOfAct`, `normsHeld` (mark = `sealed(stoodBy, last CHANGED position of the pair)`; `wasBroken` from HAD); bind the contract's `declare const` items to src/ as tools/template does.
3. `statement.ts`, `consumer.ts` (pattern: determinations' `consumer.ts`: feeds owe a round over PAIR, a batch a firing, one whole round a day), `feed.ts`, `expunging.ts`.
4. `edge/words` (NotReadCode with `words_unknown`; NotStated with `other_body`; LeftOutWhy; refusals), `app/plane`.
5. `CLAUDE.md` with canon:keys (entry `twrmqr`), turbo.json, test/, scripts, devDependencies; tests of the task and of the paper's section 8; `pnpm check` once.
6. The paper (determinations-answers.md): decided.md's tradeoffs and those below. Only the merge touched it this time.

## Mended in the first writer's code
- `forceOn` missed that the version in force, or the fact that bounds it, rests on a document that doesn't count: both are asked about now.
- A day from which an event was put off was read from the whole record, so a hidden notice could take a day away: read as the whole team sees it now. Tradeoff: a notice limited to this project leaves both days, so the act's day isn't known.
- A document out of use counted (`textsHeld` "held"): `countsHere` says no now.
- `hadFrom` took any system of the profile for the body's own: `whose` alone now.

## Weak points: judge each
- An answer about the rule (in force, binds, overridden) is held too when a document that told of it goes (`RULE`): more than the contract first said, since a repeal expunged would else give an outcome. Its documents: `ruleDocuments`.
- `isEnded` reads every document of the record to compare texts, though only while something is held and a new document was laid. Documents not read whole can't be compared and are passed over: a copy of what was left that lies unread in the record isn't known again.
- The digest holds `why` codes too: two bad documents with one code read alike, a bad one and none don't.
- A passage whose words can't be read now (its file gave way) is `unread`, not `removed`: the way out is to leave it out.
- Two spellings merged (events, offices): what was noted isn't compared, so a loss between the last noting and the merge is held.
- `corrected` of the calendar is asked ten years either side of the act.
- A widened passage counts as machine-read where any unit of its document is, so a member checks whole sentences.
- Term searches of looks aren't kept in `answers_found`. `LaidShown.brought` is `null` always.
- `standsIn` places stand with the whole unit's extent. `unitsHeld` of intake/text says it is for the text index alone: its comment needs this package named.
- `laid_already` and the bound count by what counts here; a thing laid that counts here no more still gives way.

## For others
3b-3 takes `norms.ts` out of slice/determinations; 3b-3 and 3b-4 change `CureShown.by` and `linkCure`; br-4: `RuleStated.none` needs `other_body` and `other_citation`. The first writer's paper commit 52647db1f is read by nobody but its writer still.
