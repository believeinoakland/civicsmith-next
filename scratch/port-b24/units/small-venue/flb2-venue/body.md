`actionKinds` of `slice/action` offered first the kinds whose venue had the name of the office spoken to. A name doesn't tell whose an office is: another place's "Town Clerk" got the kinds of the team's own place first, and an office that is a venue under a slightly other name got none. Now the profile says which of its own offices a kind's venue is, and the order goes by that. Closes `n81025sf8`: this is its last part, and points 1 to 4 were met by pull requests 925 and 934.

## What it does

- `found/jurisdictions`: a venue that is one of the profile's own offices names it in `office`, `{role, body}`, as its entry in `counterparties` does. `validate` refuses one that names no such entry, with the new code `office_unknown`.
- Where two profiles are active, the office merges as the venue's hours, zone, cutoff and receipt rule do: kept where every profile that gives it agrees, else withheld and reported as `action_kinds[<kind>].venue.office`.
- `slice/action`: `actionKinds` puts first the kinds whose venue is the entry the office was made from (`seededOffice`), profile and all, read for the office that `officeReadAs` answers. The matching by names is gone.

## Each kind of each built-in profile

- **Oakland and Alameda:** none names an office, so for an office of that place the kinds stand by risk alone. The City's records portal and the county's Superior Court are no office the profile lists, a federal agency's place is undetermined, and no other kind has a venue.
- **The test profile (Port Ellery):** a records request goes to the Town Clerk, a complaint under the bylaws to the Selectboard. The county court is not listed. A letter of recognition goes to "the Harbour District office", which isn't said to be the District's Board, so it names none.

## How it was checked

`pnpm check packages/found/jurisdictions packages/slice/action` and `pnpm check packages/edge/words` passed, before `main` was merged in; that merge brought nothing in those packages. Added: one row in the table of a profile's faults, and in the case that holds the order of kinds, that a member's own office named "Town Clerk" gets no kind first until it is corrected to the profile's. No test covers two profiles that disagree on a venue's office. There was no blind check.

## Contract changes, and who must act

- `found/jurisdictions` `Profile`: a venue may have `office`. Nobody must act.
- `found/jurisdictions` `ProfileFaultCode`: `office_unknown` is new; `ConflictCode`: a comment names the office. Nobody must act: `edge/words` lists both types as told between packages alone.
- `slice/action` `actionKinds`: its comment says by what the order goes. Nobody must act.

## Decided, as the text of an item of harvest map §6

**A profile says which of its offices a kind of action is brought to** (26 December 2026, technical, decided by the coordinating session, under Bob's delegation, items 208 and 243; none of it Bob's words). A kind's venue that is one of the profile's `counterparties` names it in `office`, by role and body, as the third party that starts a deadline is named already (`starter`). It rests on the venue's basis and has none of its own. It says none where the profile's source doesn't say that the listed office takes the kind; `validate` refuses one that names no entry (`office_unknown`). `actionKinds` puts first the kinds whose venue is the entry the office was made from, read for the office it was corrected to (reading of `3c0nw4` and `ws0537`, with `p8gvwb`). Where two active profiles list one office alike, it is that office whichever of them it was made from. No fact already held told it: a deadline's `starter` says who begins a period, not where a kind is brought. *Tradeoff:* an office that no profile lists, or that a member made and nobody has corrected to the profile's, gets no kind first, even where its name is plainly the venue's; every kind is still offered, by risk. In Oakland no kind is put first for any office, until the profile lists one that a venue is.

## Notices this lands past, by item 533

Each was read; none is about anything this change touches, and none can be met by it.

- `n4fh9ga3g` (`slice/action`): how a sending names the copy of a letter from which a passage was removed; it waits for `intake/withholding`, in work in pull request 935.
- `nnkv475yw`, `nr991nqsq`: what `substrate/entities` and `substrate/organisations` keep of an expunged document.
- `n9mqv0s0c`, `ny5j1sk55`: text kept inside the team that reaches the assistant; no text is read here.
- `ndxj3sn5p`: the changed `vkn739` on telephone numbers; none is taken here.
- `nmv8bna9w`, `nn1h913mj`: how an escalation ends, and what a member is told of a determination; jobs of `slice/determinations`.

Nothing is left open, no question is raised for Bob, and no fault is known.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
