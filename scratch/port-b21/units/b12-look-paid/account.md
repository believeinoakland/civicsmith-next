# Account: b12-look-paid (item 1199, piece 1)

Branch claude/sm-b12-look-paid, pushed at 408ba5369. Commits to read: 0657daa17 (ai-accounts), 75ec55ff4 (ai-use), 0a541cb5d (ui/ai, edge/words, app/plane), e378cb0e9 (bearing.md); then the merges of ai-capable (a288b5554) and main.

## Every read that shows use, limits, alerts or attention, and what it answers of a look

"Case" says a case in look.cases.ts looks at it; the rest is by reading the code.

| Where | Who | Answers now |
|---|---|---|
| ai-use `aiUse {account}` | who pays | nothing of looks, nor that there are any (case) |
| ai-use `aiLooksCost` | who pays | one sum a month, by how many months back in the team's days; no name, day, AI or count (case) |
| ai-use `aiUse {mine}` | the holder | their own lines, by day, account and AI (case); nobody else's (case) |
| ai-use `aiAttention`: limit, alert | who pays | `member: null` for everyone's limits (case). Each member's: only members with calls of their own (case) |
| `aiAttention`: loan_limit | the lender | looks never count to a loan: no lent account serves one |
| `aiAttention`: free_amount_used | the team | the plan's amount, by nobody |
| `aiAttention`: looks_on | who pays | the account, once an AI is tested (case) |
| `aiAttention`: another_model | administrators | the AI, the model and the instant of the first such call, which may be a look's. No name |
| `aiAttention`: objection, `AiAccount.opening` | who pays | the statement, the AI's reply, when. It can be a look's first call. No name |
| `aiAttention`: no_credit, reconnect, stopped; `AiAccount.health` | who pays | the trouble and since when. No name |
| ai-use items in the queue | who pays | none is of a look (case) |
| ai-use `myAi` budgets | a member | their own use only; looks never in it |
| ai-use `estimate`, own steps | any member | looks left out, so they bend no estimate |
| ai-use `choose` refusals | a member at a limit | that the account is at its limit; not by what |
| ai-use `costOf(act)` | no op of this package; the assistant's seam | by account and AI, no name. Pieces 2 and 3 should show no one a look's act |
| ai-use counts sent to Civicsmith | Civicsmith, where the team shares counts | calls by AI and day of the whole copy, looks among them. No name, no account |
| ai-accounts `ownersAi`, `ofCaller`: limits' `used`, `unstated`, `byMember` | who pays | the sum used, of a limit in calls their number; `byMember` without looks (case) |
| ai-accounts `ownersAi` | others of the project | the limits set, never what is used |
| ai-accounts `aiChanges` | who pays | who switched the use, that the statement was made. No look |
| ai-accounts removed accounts | who pays | the account; `aiLooksCost` still answers for it |
| ui/ai limits, attention, yours, project, providers | as the ops above | nothing of their own |
| tables `use_hold`, `ai_call` | no export (`never`) | `whose` read in `looks.ts` (mine) and `calls.ts` (judging) alone |

**What stays:** who watches a limit in calls, or a limit that covers this use alone, sees how many calls there were, by the day. The design accepts the daily difference; it names nobody.

## Where I left the design

1. `looks_on` is told once an AI is tested, not at once, and so needs no row.
2. The AI is told again only ahead of a look, not at the account's next call. The design left that open.
3. A limit on each member's own looks is refused. The design didn't have it.
4. The default is worked out at reading and never written to a row, so setting another use freezes nothing.
5. An objection to the new statement is told beside an earlier one already marked seen (`toldOfLooks`).
6. No cost figure on the screen: only what makes it grow, and the month's sum.
7. The sentence shown for an empty list of use now reads "There is no use to list", since "wasn't used" could be untrue.

## For pieces 2 and 3

- `chooseToLook(ctx, {holder, projects, act, room, reads})`: the scheduler's call alone; give every project the document is limited to. The act's id must name no document. A retry under the same act stays with its payer.
- The hold keeps one project. **Judge "no AI" of all of them again right before sending;** `credential` sees only the one kept.
- `credential` gives a look's hold to the scheduler alone, and nothing once the holder is deactivated.
- The statement must go out as a call of its own, as today: its reply is shown to who pays, so no text of a document may come with it.
- `looksTested` is `app/plane`'s; piece 3 can be given the same answer, to want no wake.
- The refusal at a limit is `payer_not_agreed` where another owner's account would have served, else `limit_reached`.

## Not proved, or worth a reader's eye

- That the scheduler can open a member's own sign-in in a provider's program for a look isn't tried: piece 2.
- `count` records the statement as this release words it. A call sent by the release before and reported after the update would be recorded with the new words, and that AI would then not be told again. It takes an update between one first call and its report. I left it: the mend is in what `slice/assistant` reports.
- The built-in AI's team account has the use on as any does, so looks would take from its free daily amount.
- `ui/ai` was not looked at in a browser. Its case reads the words drawn.
- `n0meam9te` (`fxg4qc`, slice/ai-use) asks for the fourth exception, which this builds. It may be closed too; it was not in my unit, so pr.md does not list it.
