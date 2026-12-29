# br-route: work that members ask for

The paper is [`asked-work.md`](../../contracts/asked-work.md); this unit built its parts 1, 2 and 4.

## Owed by others

- `slice/plan-replies` (Port B): once both are on `main`, `PLAN_WORK` has a row in `packages/app/plane/src/asked.ts`: it is there since 1231, with `plan_closed` for a plan closed since.
- `ui/feed`, `app/plane`, `ui/home`, `edge/words`: part 3: what was asked stands beside its button, by `asked_of_thing` of `ui/feed`. A request that concerns no project is told to others there alone, so until then nobody but its asker meets it.
- `slice/assistant` (Port B), none of it needed by what stands: `runOfRequest` can't say that the run it names was cut short; nothing tells beforehand whether `assistantRoute` would take a request, so `app/plane` works out the project a second time (`projectFor` of `src/asked-runs.ts`); a request keeps one run for good, so a member whose run broke off, or who left what it would take unanswered, marks the request done and asks anew. Notices stand on `assistantRoute` and `runOfRequest`.
- `ui/home`: a run's item (`run_waits`), and a request whose run waits, lead to no page and don't open the panel. A notice stands on `queue`.

## For the canon

- The texts of §10 of the paper that are marked for parts 1 and 2; and for part 4 those of its pull request, since `72p2gr`, `8q441g` and `6mjkke` say "not built yet".

## Must act

- `intake/interpretation` * -> none: of `ReadingProposed` the comment alone: the request a call asks by is given back to it.
- `kernel/credentials` * -> none: comments alone, which tell of one more use.
- `ui/feed` * -> none: `app/plane` gives `sharedWith`, `mayBeAsked` and `lastJoined`, which the start newly takes, and `ui/home` draws the new item and acts, both here; the others that depend on it use none of what changed.
