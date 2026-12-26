# `w10-docket-inbox`: the code of `slice/docket-inbox`

Part 1 is written: the start, who has standing, the door, sending, filing what was sent, and claims set aside. What the assistant may suggest, what members are told and removing what may not be held are part 2.

## Met

From [`w10-docket-contracts.md`](w10-docket-contracts.md), "Owes":

- `slice/docket-inbox`: `fileSubmission` has its three commits; a stop between any two is mended by the same call. A claim set aside and an item filed each look for the other in their own commit.
- `slice/docket-inbox`: "what becomes of what somebody sent" stands as data once, in `src/sent.ts`.
- `slice/docket-inbox`: who sees an item is answered for a member who is away as in a session of theirs.
- Notices: `na5typa2r` (`yq4kcs`: `home_details` is told before sending), `nz2gdxf2h` (`qvby4n`: `tell_us_to_take_back`); `nafjzt039`, `nzyemasvp` and `n9w9wk5np` ask nothing of this package.

## Owed by others

For `claude/w10-docket-family`:

- `app/plane`: `startDocketInbox` is called after `startDocket`, with the holds bound for `DOCKET_INBOX_PACKAGE`.
- `edge/words`: the acts `file_submission` and `claims_set_aside`; the refusal `file_there`; what a sender is told, `withdrawal_is_told`, `stays_listed` and `tell_us_to_take_back`; and the fact `field`, whose codes here are `name`, `reason`, `case` and `edition`.

## Must act

- `slice/docket-inbox` * -> none: its items are bound to code, and none changed.
