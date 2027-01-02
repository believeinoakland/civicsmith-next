# T, part 1: kernel/credentials says whose AI works in a run
2 January 2027, by reading alone. Code: claude/sm-b35-s; `slice/assistant` from claude/sm-b36-flow (a64feab00d). Complete by itself; it is built first, before pieces 4a to 4c.

## The form: `issue` stays, one function is added
Settled before was that `RunBearers.issue` takes whose AI. **I advise another form, which Arch may turn down (for-arch.md, 1):** the run keeps whom it is served by, and whoever chose an account says so once.

```ts
/** Whose AI works in a run, by whose list the account stands on that serves it. */
export type ServedFor = NonNullable<CallerRun["of"]>;            // "member" | "project" | "team"

export type RunBearers = {
  readonly issue: (run: RunId) => Outcome<BearerIssued, RunAbsent | RunClosed | RunCredentialEnded>;   // unchanged
  readonly end: (run: RunId) => Outcome<true, RunAbsent>;                                              // unchanged
  /** Takes a run and whose AI serves it from now on, and keeps it with the run. The live bearer stays: each call
   *  admitted with it from here on carries the new `CallerRun.of`, and so does every later bearer, until it is said
   *  anew. Saying the same again changes nothing. */
  readonly serves: (run: RunId, of: ServedFor) => Outcome<true, RunAbsent | RunClosed>;
};
```

Why this and not an argument of `issue`:
- **Three of the four calls choose no account** (`owed.ts:118` closes, `sending.ts:141` looks for an old proposal, `tending.ts:111` judges a waiting run anew). With an argument each needs a word for "nobody's", and the second would need the *last* server, to see what the proposal named. Here they stay as they are and go by the last one that was said.
- **`takesUp` (`owed.ts:236`) issues one bearer for a stretch, and each step in it chooses anew** (`desk.ts:200`, `orders`). With an argument a change of payer ends the stretch and has the worker take up another, and the first step has to guess. Here the bearer goes on.
- No other caller changes: five packages' test worlds call `issue(run.id)`.

*Tradeoff:* the sight of a live bearer can change between two calls. That is so already: sight is read anew at each call (`w62e6h`).

## What is kept, and for how long
- `RUNS` gets a column `served TEXT` (`NULL`: nobody has said yet). It lives as long as the run. Not in `BEARERS`, whose row `end` removes.
- The table changes in place, in its first step: nothing is installed anywhere (item 311, `BELOW.md`). The column travels in an export as the rest of the row does, for administrators, who have the run's project there already.
- `resolver.ts` `aiCredential` reads it in the join that it makes now and fills `run.of`; where it is `NULL` the field is **absent**.
- **Absent means: nobody's AI yet.** `kernel/authority` then gives what it gives today, the run's own project alone and nothing of other projects. So a run from before, one that only waits, and each old test see what they saw.
- `serves` throws (a defect, no code) where it can't be true: `member` for a run whose principal is the team; `project` for a run that isn't over a project.
- Not on `Run` or `runOf`: nobody needs to be told.

## Who says it (`slice/assistant`)
`slice/ai-use` `Chosen` says by whose list the account serves, in a field `of`. What the assistant passes on is that, **but `"team"` where it is `"project"` and the run isn't over that same project:** `useAsked` chooses for a reply by the plan's project, whatever the run is over, and a question may be explored on a project's account. That AI then sees the open work alone. *Tradeoff:* it doesn't see its own project's closed papers there. The other way, one project's AI would read another hidden project.

| Where | What |
|---|---|
| `starting.ts`, after `openRun` | says it where a choice was made before the start (`offered`, `handed.ts:252`, `standing.ts:185`, exploring): `Opening` gets `served: ServedFor \| null`. Needed, since a job searches the record (`desk.ts:142`, `prepares`) before its first AI is chosen |
| `tending.ts`, `judgesAnew`, after `chooses` | says it: a run that waited goes on with whoever serves now |
| `desk.ts`, `orders`, after `chooses` | where it differs from `ctx.run.of`: `serves`, then `enters(state, held, step, true)` again, before anything is composed. `lostSome` there drops what the new AI may not have and begins the step anew. If `enters` answers `null`, the room chosen is given back (`accounts.end(chosen.hold)`) |

- **No loop:** what was lost is gone, so the step begun anew chooses the same account and loses nothing. A payer that changes back and forth costs reads, and these are bounded.
- **A tool still working as the payer changes** keeps its answer with what it rests on; each call to an AI enters first, so the new AI isn't sent it.
- **What the run says** when something was dropped is the sentence that `resultWithout` has today (`no_longer_seen`). One of its own ("The next account may not read what this run has read.") can wait for T's upper part.
- A hidden project on the team's list: `slice/ai-use` passes that account over (T's upper part). Until then authority gives such a run nothing of it, and `barred` ends it.

## Contract items that change
| Item | Change | Who uses it |
|---|---|---|
| `RunBearers` | `serves` added; its head says that the run keeps whom it is served by | `slice/assistant` (contract, `AssistantStart.bearers`; its made-up one in `test/workers/world.ts:167` gets it too), `app/plane` (passes it on) |
| `ServedFor` | new | `slice/assistant` |
| `kernel/ops` `CallerRun.of` | the comment's last words, "as none does yet", go (b36-below §2); no type | with S, while its head may move |

`openRun`, `contextOpen` and `exploringRuns` stay: a run over a project goes on asking that its member has joined it. A member who asks about an open project they haven't joined asks over the record, whose AI then reads all open work.

## Lines, tests, order
- Credentials: 35 lines of code, 60 of cases: `of` absent before; the same bearer carries it after `serves`; the next bearer too; a closed run refuses; the two defects. Assistant: 45 and 80.
- **Without `kernel/authority`'s part it changes no sight,** so it may merge at once and opens nothing. Order: credentials; then `Chosen.of` with the flow's types; then the assistant's three places with 4a.
- Before authority's part each of the three sees the same, so the second `enters` never loses anything.
