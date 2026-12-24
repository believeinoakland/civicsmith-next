# `p13-rung2`: an expunging is `terminal`, in the inbox, capture and the docket

## Met

- `intake/capture`, `intake/sources`, `slice/docket`: their part of "The rung of an expunging, which the contracts don't agree on" (row 46 of `faults-now.md`). With `p13-rung1`, the eight packages it names are done.
- `slice/registers`: `removeRow` and `expungeRegisterWords`, which row 46 doesn't name, made the same mistake and are `terminal` now.
- `intake/capture`: `openToTeam` and `approveRedaction`, `irreversible` though neither publishes or destroys, are `reasoned`, never undone, as pull request 400 has them.

## Owed by others

- `intake/capture`, written anew (pull request 400, `claude/p10-capture`): `expungeDocument` is still `irreversible` there, in `contract.ts` and `src/declare.ts`. It should be `terminal`, with `neverUndone` true, as `main` has it. It blocks nothing: the password, the mark and the dialog are the same either way.
- `slice/docket`, written anew (pull request 407, `claude/p11-docket`): `expungeFromDocket`, the same.
- `slice/docket-signing` (pull request 410, `claude/p11-docket-signing`): `expungeReasons`, the same. `deleteForCause` stays `irreversible` on `main`, since it places a signed entry on the public docket and so isn't internal; whether it should be `attested`, as `withdrawEditions` is and as `21ce86` says of a public act signed with a key, is for that job to settle.
- `intake/sources`, changed by pull request 406 (`claude/p11-arrivals`): when it merges `main`, it keeps `terminal` for `markPaidResult`, `expungeItem` and `expungeDetail`.

## Must act

- `intake/capture` `expungeDocument` -> none: only its published rung changes; what the member sees and is asked, and what the call takes and answers, are the same.
- `intake/sources` `markPaidResult`, `expungeItem` -> none: the same.
- `slice/docket` `expungeFromDocket` -> none: the same.
- `intake/capture` `openToTeam`, `approveRedaction` -> none: only the published rung changes.
- `slice/registers` `removeRow`, `expungeRegisterWords` -> none: the same.
