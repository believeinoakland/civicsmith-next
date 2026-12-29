# `b10-letters`: the program says which documents are letters that the team sent

`app/plane` registers `sentLetters` of `slice/filings` with `intake/withholding` (`src/filings.ts`), once both have started. From then on `removePassage` takes the passage of an expunged document out of the team's own copy of a letter it was sent in, where it refused every document before.

## Met

- `app/plane`: the call of `registerSentLetters` (`n3127b7gv`, `nwx14fh45`, `naawrv7c0`), for which [`b5-two.md`](b5-two.md) and [`b5-lastnotes.md`](b5-lastnotes.md) had it wait.
- `slice/action-keeping`, then `slice/action` and `slice/action-dates` ([`b7-breach.md`](b7-breach.md)): each hands on what went of a breach (`n58w9e95y`, `nv6r4x9fw`), by [`br-8a.md`](br-8a.md) and [`br-8c.md`](br-8c.md).
- `slice/assistant` (`nc2qhkg7v`): what its runs read in a letter before a passage went from it is told to nobody and given to no AI from that moment, and then removed, a find's judgment and the web among it. What was read since stays.
- `slice/docket-inbox` (`nr5xm2ncx`): what an AI suggested as a response of a letter's old file is answered to nobody and can't be taken up from that moment, and is then removed. What was suggested since stays, and so does what a member wrote.

## Owed by others

- `ui/action`, which isn't on `main`: to show the notes that `n5w88mr6x`, `nv120jh7x`, `nkwt7qdap` and `nnz21vspy` name. Nobody reads an action by a page before it is there.

## Must act

- `slice/assistant` `AssistantStart` -> none: `record` is new, and `app/plane`, the only one that starts it, gives it here.
- `slice/assistant` * -> none: the head's table, the comment of the consumer `assistant-forgetting` and that of `RunOwn` say what goes with a letter's old file. No type of theirs changed. `ui/ai` shows what it is answered, and an address it isn't told of it leaves out as before.
- `slice/docket-inbox` * -> none: a rule in the head, and the comments that name it, say what goes with a letter's old file. No type changed, and `suggestion_unknown` says already that a suggestion isn't open any more. `app/plane` hands on `docketInboxExpungedUnderHold` by position, so a suggestion told of twice there needs nothing.
