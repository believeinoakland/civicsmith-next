# Notes on the folds of item 1398
Read only: no test, check, build, map or AI model was run, and nothing was folded. Code: /home/user/w1398 at 7604980430; lines under packages/. All eleven keys start from the canon as it stands now: none is edited in the drafts of 1396 (1397 has no fold file of its own). `mk.py` needs the canon's texts again; don't run it, edit the JSON.

**Retitled:** 50mefr, gc513k, q6hvce (their titles were the old sentences). No package implements them, so no package-keys run is needed. The old titles stand in comments at ui/wizards/src/library.ts:242, :246, :513; they are stale until ui/wizards is next changed for another reason. Nothing in ci compares them (`canon stale` is run by hand). The other eight keep their titles, so the lists in the CLAUDE.md of slice/assistant, slice/run-kinds (72p2gr), substrate/analysis-proposals (vq7txc) and slice/find (r36beb) hold.

## Per row
1. **w872jp** (fold-shell). Borne out: ui/shell/src/weight.ts:14-17; "Reasoned" only where asked, weight.ts:31 (`asAsked`) and `asksReason`. The second is added. Older looseness left: an act with no rung (who may act, your own settings) shows no mark either, and isn't always undone.
2. **21ce86** (fold-shell). ai-accounts/src/ops.ts:22-27, ai-catalog/src/declare.ts:92-98, ai-use/src/ops.ts:23-26. **It widens rulings 485 (1) and (4)** (sessions' readings): reversible "only where an act restores what stood before", and "every other act that decides something and can't be taken back" is reasoned. The ruling of 1398 must say that it narrows them. The ladder came in from the specification and DEC-19/DEC-295; DEC-295 (a mark only on acts heavier than reversible) keeps its sense.
   Owes: slice/determinations (src/determining.ts:115 says "reasoned"; ui/matter/src/making.ts:579 asks no reason). Named once, here, and not under w872jp too, or two notices would ask the same thing.
3. **t6q5xx** (fold-shell) — **missed by the description.** Its table said that a reversible act is "Inline, in one step, undoable", which the widened rung makes untrue. Only that cell is changed. Items 451 and 462 (Bob) are about the password and are untouched. Leave this one out if you would rather not touch the entry: the contradiction then stands.
4. **50mefr, gc513k, q6hvce** (fold-guides). Same words as Bob's question and as edge/words wizard texts. Sources 1398 and 1404. Mark qzxjyzpkm applied.
5. **5cnh6y** (fold-asking). question-keeping/src/raised.ts:178; slice/assistant/src/slots.ts:12 (by the call's own sight). "Whom it worked for", not "at whose request": an exploring run was asked for by nobody. Not in the text: no name either where the run was over the whole record (but to its own member), or where the team's account explored (question-keeping/contract.ts:533-540).
6. **72p2gr** (fold-asking). app/plane/src/asked.ts:222, :233, :242 (`alone: true` for all three kinds of work in analysis), assisting.ts:407 (`suggestionsIn`).
7. **vq7txc**, **qbsdjh**: below.
8. **r36beb** (fold-asking). slice/find/contract.ts:1060-1079 (`around`). Worded "where its text has more, the words around it": a whole column and a match that is all of its text have none. Nor does a match longer than an excerpt.
9. **f49wsh** stands. Item **1274** gets its line by hand in the ruling's file: it is no canon entry.

## vq7txc: verdict, fold it, but not in the proposed words
- **Bob's sense.** K1479 by the map of the old rulings: "unprompted suggestions optional, switched at the level of the account that carries the assistant". (I had no access to the old file; this is the map's summary, not his words.) The entry left "unprompted" out and so said more than he did. Saying "that nobody asked for" brings it back to his ruling; no change of his sense, and no question for him. 1kt4pe ("without being asked") says the same already.
- **Code.** Bears it out: app/plane/src/assisting.ts:407-413 (own request passes, others' only with both on), :444 (handing over), analysis-proposals/src/proposals.ts:449 (`isTheirs`).
- **Fault in the proposal:** "Whoever asks for something, and starts the assistant on it, isn't held to that" has no limit to analysis. It contradicts **dkxewe**, which carries Bob's K1841: writing help, which a member asks for, still works only from what they typed while the switch is off. So mine says "help with an analysis".
- **Wording:** in fold-asking.json. The transitional case (words removed before this landing) is left to the ruling.

## qbsdjh: verdict, fold it in narrower words
- **The proposal is untrue twice.** "When an account leaves a project's list, its other owners are told": not where an owner takes it off the list, since the row itself is deleted (ai-accounts/src/acts.ts:278); then nobody is told, neither the other owners, nor who worked by it, nor the lender. The description's "Not done" names only who worked there. The same holds for the project's own account when removed (connect.ts:724-726).
- **Is that a flaw against the entry? No.** The entry as it stands promises nothing about telling anybody. Nor is anybody moved to another payer unawares: avjdqm has the member asked when the payer changes. It would be a flaw against the proposed sentence, so that sentence is not used. It is an unevenness: whether a member hears of it hangs on who acted. Worth a small change in slice/ai-accounts when it is next opened (keep the row with who took it off, as for a loan); not worth a landing of its own. So "owes" is [].
- **Code for the rest:** loans.ts:207-221, connect.ts:727-728, waits.ts:50-51 (not to whoever ended it), :67-90 and ai-use/src/attention.ts:124-140 (only who was paid for there, once the project has none). "Though not which": only the fact is told.
- **Bob's sense:** item 355 is his (lending, "they pay for teammates' work"); the added paragraph leaves it as it is.
- Not in the entry: accounts of another project or the team opened to projects, for which the same telling to owners holds (acts.ts:178-179).

## What the description says beyond the code or the canon
- qbsdjh as above ("its other owners are told").
- "each step's old title until the fold": the comments stay stale after it too.
- Its rulings 7 and 8 don't say that they change item 485.

## Looked for and not found contradicted
00kyqw (the guide rings the real control), 6mjkke (asked work is the asker's until somebody takes it), 0m0wv0, zdr2jj, n94zrj, mrj45g, 344mh6, fxwaxk, 2044b9, 62q7rj. On leaving a page, on what is shown once, and on who is offered the step to invite, `canon find` found no entry. That there is one question on leaving a page is thus written in no entry; whether it should be is yours.
