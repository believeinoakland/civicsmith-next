# `p14-feed`: the feed's code, its words and its start

## Met

- `ui/feed`: "Its code". It is started last by `app/plane`, which no longer answers `/api/items`.
- `ui/interface`: "Each package of screens adds its screens there": of it, `openItems`; the rest of the row stands.
- The task feed; the owner of questions: "Tell every administrator of a pending signing key"; the check for question runs stands, and is `slice/inquiry`'s.
- `ui/feed`, in `p14-feed-needs.md`: both its points, the reader of keys pending and the code for an owner proposed.
- `ui/feed`, in `w2-authority.md` and `w2-members.md`: `app/plane` makes the two readers of `kernel/members` with that package's root, and the rest with authority's; `ui/feed` declares `kernel/members`, whose ops it calls.

## Owed by others

- `kernel/credentials`: an act by which a member alone approves or turns down a key. `set_key_status` is open to the operator too, so a key pending can't be a To-do (`7e02jj`) and is a Status item.
- `slice/projects`: a project's bundles are taken to cite whatever they hold an edge to that isn't severed (`src/above.ts` of `app/plane`). Until it has code no project stands above anything.
- `ui/home`: the queue's screen. The row on the security level's item, which opens Security at the last 24 hours, is that screen's.

## Must act

- `kernel/provenance` `determineAuthority`, `TaskAnothers` -> none: it refuses `task_anothers`, naming the holder, where the document's task is another's. The refusal is worded in `edge/words`, and `ui/document` shows it as it shows any.
- `kernel/provenance` `registerTaskJudge`, `TaskJudge`, `TaskJudgeRegistered` -> none: new, called by `ui/feed` alone as it starts.
- `kernel/provenance` `authoritiesRecorded` -> none: a new reader, every authority recorded of a document with who and when, which `ui/feed` alone uses, to tell who resolved a task whose document came in again.
- `ui/feed` * -> none: `app/plane`, `edge/words` and `ui/interface` alone import what changed, and are brought into step here.
- `app/plane` `Paths`, `PATHS`, `ItemsAsked` -> none: nothing but the walks asked at `PATHS.items`, and they ask `read_feed` now.
- `kernel/authority` `requestsAnsweredReader`, `RequestsAnsweredReader`, `RequestAnswered` -> none: new, for `ui/feed`, which tells a member the requests to join they answered.
- `ui/shell` `InterfaceParts`, `OpenItems` -> none: `openItems` says whether every source answered. `ui/interface` alone fills it, and is brought into step here.
