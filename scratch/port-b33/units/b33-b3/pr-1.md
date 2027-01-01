# A paper's own day, and published cases (B3, builder 1)

Branch claude/sm-b33-ownday, on item 1418's head (c2ed6d424). `intake/interpretation` and `app/plane`. `fleet/agent` is as it was at c2ed6d424: a change to it was made and taken back (ruling 4).

## What changes for a member
- Sentences that answer a question come with their paper's day also where nobody has cited the paper: a meeting's day for an agenda or minutes, the day that a staff report bears. Before, such a paper counted as having none. Where a date that is held differs from it, no day is told. A policy's day isn't told this way, since it is the day on which the policy takes effect.
- The assistant can use a case that the team has published, also where its question is limited to a project kept from AI. Before, one such case took away the whole list of published cases.

## Rulings
1. **The day that a paper's reader found is told where the head of its text, as the file shows it, gives that day by the rule by which drawn dates are found.** So "February 31" gives none, nor does a date line that the file hides. *Tradeoff:* a day that first stands more than some 20,000 characters into a paper isn't told until somebody cites the part.
2. **Nothing is drawn or kept by it (`f49wsh`).** *Tradeoff:* it is worked out at each asking, of 28 papers at most in one search.
3. **Of a paper some of whose text is kept inside the team, an AI is told no day found.** *Tradeoff:* stricter than for a drawn day, which `substrate/time` tells as before.
4. **What an AI thought after an empty text goes back to it, as before; the empty text alone is left out.** Read on the provider's pages on 1 January 2027, tried on no AI (item 1135): a turn whose calls are being answered has to have all its thinking ("Required. Send every thinking block of the turn in progress", thinking/reference/blocks), and dropping part of a run of it is refused. Its guide for moving to these models says in three places that a text of white space alone isn't compared by the check of what stands before a thought. *Tradeoff:* the public page on that check doesn't name such a text among what it leaves out; should it be compared after all, an AI with `binds` has the thought dropped and isn't refused.
5. **An AI is given a published case as any stranger reads it (item 1421; Arch #46's reading of Bob's answer, for Bob to overturn):** the ids of its questions and the project's id in the signed text included, no draft and no later version. Nothing is said of a question being limited or of a project kept from AI, and the code has no branch for that. *Tradeoff:* whoever keeps a project from AI and wants nothing of its subject worked on by one has to limit its papers too.
6. **"Marked otherwise" is the team's own setting, and it holds for a published case as it stands:** `barred` (slice/assistant src/runs.ts) ends the run at the worker's next request, and no account is presented for a call (`team_kept_away`). Read in the code, no test added. No new mark.
7. **A published case is given to an AI whatever papers its signed text names, limited ones too.** That text stands in the answer as one string (`EditionShown`, slice/public-read contract.ts), and no other field of it has a paper's id, so no paper is judged by it, as none was before. The one act of the three whose answer may name papers by themselves is `imported_findings`, where they are judged as any other's are. *Tradeoff:* none new.

## For the folds (item 1408)
- `c93069` ("A project's 'no AI' covers what is its own; material it shares follows the team's setting"): to add, "A published case is read by an AI as by anyone, also where its question is limited to a project that says 'no AI'." What the code does NOT do: no mark on a single published case, and none is built (item 1421). Packages that still owe something: none for this sentence. See "To tell" in left-1.md.
- `f49wsh` (a dated fact is drawn out only for a capture a member cites or requests): unchanged and still true. Owes: none.

## Notices
- `n69k9gkve`: met.
- `n0tbg9zbq`: shown to be no fault, with no change of code. Part 1: ruling 4. Part 2: a listed AI with `binds` has such thinking dropped by its provider, and a team's own AI is never offered the search.
- `n30maq06q`: met, but for its second "should" (the id isn't given), not done: the id is in the published page and is its public address.
- `contract.ts` of `intake/interpretation`: 99,978 of 100,000 bytes. Eight sentences went out, each said elsewhere in the file. docs/engineering/slices/port/owed/sm-b33-ownday.md says that nobody must act.

## Old cases
None found untrue by reading, in the two packages, `slice/assistant` and `substrate/time`; named.test.ts:77 stays true.

## Runs
Types of the three packages and of what they reach: 210 tasks passed; `app/plane` alone once more after `named.ts`, passed.
New cases, each file once by `pnpm once`, all green at the first run: intake/interpretation/test/own-day.test.ts (3), app/plane/test/named.test.ts (4, one of them new). No suite. One more file ran, of the change to `fleet/agent` that was taken back.
`biome ci` 0 errors; `package-keys --check` right; `canon merged --dry-run` names none of these items.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emx3MQYzRVYUWQzNnZ
