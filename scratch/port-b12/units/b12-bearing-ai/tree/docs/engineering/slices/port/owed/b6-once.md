# `b6-once`: each thing worked out once in a call (jobs 1 and 2 of [`repeated-reads.md`](repeated-reads.md))

## Owed by others

- `slice/determinations`, `slice/action-keeping`, `slice/escalation`, `slice/case-checks`: they keep their answers with `onceInCall` in jobs 3 to 6 of that page; until then nothing is kept anywhere.

## Must act

- `kernel/store` `writesSoFar` -> none: new; `app/plane` and the tests' worlds hand it to `kernel/ops`.
- `kernel/ops` `registerWriteCount`, `WriteCountRegistered`, `onceInCall` -> none: new; without the registration nothing is kept, and every package behaves as before.
