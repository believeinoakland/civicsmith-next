# `w2-members`: `kernel/members`, moved out of `kernel/authority`

The code and 11 tables of the members, with what the paper promised anew, and the lines without which `main` would be broken. `kernel/authority` asks it and passes its items on. What authority newly promises (`lifecycleReader`, `projectOrigin`, `ownProjects`) is the next unit's.

## Met

- `kernel/authority`: "A slot by which `intake/fetch`'s `forgetMemberSignIns` is called": `registerDepartureWatcher`, filled by `app/plane`, told once the deactivation is committed and not in its transaction, and `lastDepartureReader`.
- `kernel/authority`: "A read of whether the join link and the website key are on": `waysToJoin`.
- `kernel/authority`: "A reader of who holds the hosting account": `hostingHolder`.
- `kernel/authority`: "A list of the members, by handle, for one who doesn't administer": `membersByHandle`.
- `kernel/authority`: "Tell a member whether their cover and handle are published together, and what their cover is; and since when somebody is a member": `membership`, and `memberFacts` and `ownFacts`, which now give a member their own cover (`0mywrp`, as Bob answered `qdsff45df`).

## Owed by others

- `intake/fetch`: where telling it of a departure failed, a member who comes back before its next wake keeps the browser they had: its consumer must destroy one older than `LastDepartureReader` answers, which `app/plane` then gives it. *`main` has* the reader; `app/plane` opens fetch's transaction itself until fetch offers a form that opens its own.
- `ui/feed`: its `FeedStart` holds authority's root alone; `administratorBallotsReader` and `unconfirmedExpertiseReader` take `MembersRoot`.
- `ui/settings`: Members shows `waysToJoin`; Your team shows `hostingHolder` on the card "Who controls this copy" (`2hqff5`); a member is looked up by `membersByHandle`; words about a member are expunged by `expungeMemberWords`.
- `ui/entry`: setup says, before it makes another website key or join link, whether one is on (`waysToJoin`), and keeps who holds the hosting account past the visit (`hostingHolder`).
- `ui/intake`: a source's readers are chosen from `membersByHandle`.

## Must act

- `kernel/members` `MemberFacts`, `memberFacts`, `ownFacts` -> `ui/settings`: a member's own cover is now always among their facts, so Your account must no longer tell from it whether the pairing is published ("The two may be published together now" would be said to everybody); read `pairingPublished` of `membership` instead, which answers an administrator of themselves too.
- `kernel/authority` `expungeWords`, `WordsItem`, `authorityWordsExpungedUnderHold` -> `slice/action`: the feed names a project always, and what was written about a member is told by `memberWordsExpungedUnderHold` of `kernel/members`, a second feed, which names none and has a position of its own type; read both.
- `kernel/authority` * -> none: every other item that went to `kernel/members` is passed on with the same name and type, but for the hold it takes, which only `app/plane` and the tests brought into step here give; the projects' items are as they were, and `startAuthority` takes what `startMembers` gives.
- `kernel/members` * -> none: each item that stood in `kernel/authority` promises what it did there, but for the cover above; the rest is new.
