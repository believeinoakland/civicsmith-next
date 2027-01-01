# ui/question, all four parts written

Branch claude/ui-question, committed and not pushed. origin/main at 3d75da316 is merged in (957 and 966 are in it). `pnpm check` of ui/question, edge/words and ui/interface passed whole; the last commit after it changes two comments alone (titles of canon entries), so ci runs ui/question again. Biome ended clean.

## Built
- Package ui/question: one screen, Question (`vcecev`), at `/app/question/<question>` and `/app/question/<question>/<project>`, joined in ui/interface; words `screen.question.*` in edge/words. CLAUDE.md says what is where, and rules 1 to 23.
- Parts 1 to 3: head, strength, legs, tension, what-if; citing, another team's findings, grouping, narrowing, newer copies, waits; readings, hunches, themes, what relies on it, what cases froze, second look, steps, checks.
- Part 4: concluding.ts (one form, for a project or for the question itself), office.ts (whether it is a finding against an office: asked, answered, and shown once kept), concluded.ts (taking it back; what the project decided before), changing.ts (take up, narrow, divide, open to the team, set aside for the project or the team, reopen, remove words for good).
- Tests, plain Node: question 13, evidence 14, thinking 15, concluding 16.
- Canon: `a76290` folded under `5nqts2` (change cv04cm9p3; file docs/canon-index/population/rulings/fold-431-question.json), implements `vcecev`, sources §6 items 431 and 493; `package-keys` written. `canon fold` refuses its default role, builder; it was run `--as architect`, as the task has this fold done with the architecture skill.
- Drawings compared at desktop and phone, light and dark, each state in one or more of them: ui-drawings.md. Rows met and owed: owed/ui-question.md. Must act: none; `merged --dry-run` raises no notice.

## Contract changes, notices
Contract changed: none after part 1. Notices taken: none is on this package.
`canon notices --below ui/question` listed 13 open in the way (before `nrqgnx3d7`, below) of the merge, all on packages beneath. On items this package uses: `nr5373ct1` (`CauseId`, slice/reevaluation: two members can get different ids for one fall, on which recording a second look rests), `nawfrsjzb` (`search`, slice/find: what its texts for a model say), `n59dfs6yy` (`readTheme`: what was taken out of a theme). Nothing here works round them. The others are on items not used here: `n6818t4c7`, `nd40xjwgh`, `nzyzy66w2`, `nq7gh8sab`, `n58czv8kk`, `nfrv3a7h8`, `n990hegzh`, `nk34awmqs`, `nqh5zx0ct`, `n7rk0wb7r`.

## Decided in part 4, with the tradeoff
- No reading is chosen beforehand to conclude on. Tradeoff: one more press than the drawing.
- Why a member concludes: neither op takes a reason. For a project the comment is labeled "Why you conclude this, or any comment", and may be empty; the question's own conclusion has none.
- The cause is written or ticked "Not established"; neither is asked for again. ui/document lets it be left empty.
- Where the office isn't asked, the question stands folded, and leaving it unanswered sends `null`.
- `office_duty_unnamed`: the rule is asked for beside the ticks, naming the leg the refusal tells.
- What is still held as a hunch in the reading chosen is said before the act; the act still judges.
- Whether a contradiction handed its question back is told by no read, so the way there stands beside the form and the act refuses. Tradeoff: some learn it only at the press.
- `question_earlier` can't be seen in what is read: the refusal's own words say it.
- Dividing: up to 20 parts, each with the question's subjects ticked to begin with, since connection grades rest on them. It isn't offered where something is withheld or another question rests on it, with why.
- Setting aside for the team stands on the team's address alone, only once it is read that no project draws on it, and never for a published finding.
- Taking up a surfaced question, opening it to the team, reopening for the team and setting aside for the team are no acts of `vcecev`'s list; the task, or the state shown ("No member has taken it up yet"), asks for them here.
- Removing words: with nothing ticked, all that the question no longer shows goes (slice/citing takes an empty list so). Its contract doesn't say so (I read it in two lines of its src/expunging.ts): flaw notice `nrqgnx3d7` raised on `expungeFromQuestion`.
- The court notice stands once over "More you can do", and over concluding, taking back and returning. Tradeoff: several places at first.

## Decided in parts 1 to 3, with the tradeoff
- A leg on another team's finding is found by listing cases and editions, since no read takes an edition's id: a request for each case, 200 at most.
- One line looks for anything citable, 8 of each kind listed. A `derived_connection` can't be cited here.
- Sets of reasons are worked out from answers and read back; answers that fit no grouping are asked again.
- The first 60 things cited are read at once; the strengths of the newest 20 readings; themes of the first 25 documents, once asked.
- ui/feed is imported for the types of two ops, as ui/interface does, though its contract says only the composition root imports it.
- A hunch joins only what the question cites or is about; four at most stand side by side. One kept here can't be tied to a note afterwards.
- A suggested reading citing something limited is taken up as "edited", the only form that can say so.
- A second look is recorded at one cause or at all. Suggestions are read 200 at a time for the whole team and filtered.

## Ops the canon gives to no screen, built nowhere
slice/steps: day, reminder, waits, costs, looks, products, rewording, deleting. slice/understanding: taking back the hunch of a member who left. substrate/ties: making a theme. slice/inquiry: `tieSubjects`. slice/project-stances: leaving a question, `applyInProject`.

## Questions for Bob
None.

## For whoever lands it
- slice/import has no read by an edition's own id; `openSuggestedVersions` and `openStepProposals` take no question. No notice was raised for these.
- Parts 2 and 3 read some lines under src/ of slice/import, slice/import-keeping, slice/citing, ui/settings, ui/document and ui/shell; part 4 read parts of ui/document's src for the form.
- ui/projects (claude/ui-projects) changes the same lists; whichever lands second merges them.
