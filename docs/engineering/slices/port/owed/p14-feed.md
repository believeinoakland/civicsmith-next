# `p14-feed`: the feed's code, its words and its start

## Met

- `ui/feed`: "Its code". It is started last by `app/plane`, which no longer answers `/api/items`.
- `ui/interface`: "Each package of screens adds its screens there": of it, `openItems`; the rest of the row stands.
- The task feed; the owner of questions: "Tell every administrator of a pending signing key"; the check for question runs stands, and is `slice/inquiry`'s.
- `ui/feed`, in `p14-feed-needs.md`: both its points, the reader of keys pending and the code for an owner proposed.

## Owed by others

- `kernel/authority` `JoinRequest`: when a request was answered. `what_i_answered` lists those the caller answered (`802szw`) from `joinRequests`, which tells when one was asked alone, and shows them only to who is an owner or an administrator still: a reader of the requests the caller answered, with when, would give all of them their place.
- `kernel/provenance` `authoritiesDetermined`: who determined each authority, and when. The feed adds that to the task's history from `authoritiesHeld` as its consumer next runs; where the document came in again undetermined before that, the determination can't be read any more and the task goes on as open. So it does where the authority was determined at a receipt and not by a member, which that feed leaves out.
- `ui/shell` `InterfaceParts.openItems`: a place for whether every source answered. `open_items` says it (`whole`), and the masthead takes a number alone, so a count that lacks a source reads as the whole count (`b0c12k`). `ui/interface` then passes `whole` on (`src/parts.ts`).
- `app/plane` `src/above.ts`, `questionNamed`: it reads a question's title and state as a bundle of `kernel/record`'s, which `slice/inquiry`'s contract keeps other packages from. This unit was given `restingOn` alone of `slice/inquiry`; `readQuestion`, which `slice/question-reading` passes on, is to take its place, by the coordinator's word.
- `kernel/credentials`: an act by which a member alone approves or turns down a key. `set_key_status` is open to the operator too, so a key pending can't be a To-do (`7e02jj`) and is a Status item.
- `slice/projects`: a project's bundles are taken to cite whatever they hold an edge to that isn't severed (`src/above.ts` of `app/plane`). Until it has code no project stands above anything.
- The split of `kernel/authority` (wave 2): `app/plane` makes the feed's readers, so `administratorBallotsReader` and `unconfirmedExpertiseReader` are then made there with the root of `kernel/members`, and `ui/feed` calls `membersWithExpertise` and `memberFacts` of whichever package has them.
- `ui/home`: the queue's screen. The row on the security level's item, which opens Security at the last 24 hours, is that screen's.

## Must act

- `ui/feed` * -> none: `app/plane`, `edge/words` and `ui/interface` alone import what changed, and are brought into step here.
- `app/plane` `Paths`, `PATHS`, `ItemsAsked` -> none: nothing but the walks asked at `PATHS.items`, and they ask `read_feed` now.
