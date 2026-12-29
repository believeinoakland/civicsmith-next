# A passage can be removed from a sent letter: app/plane registers the letters

**The program says which documents are letters that the team sent.** `app/plane` registers `sentLetters` of `slice/filings` with `intake/withholding`, once both have started. From then on, when a document is expunged, its passage also goes from the team's own copy of a letter it was sent in. Until now `removePassage` refused every document.

Looked at first, in the notices' full text and against the code on `main`: every package that `n3127b7gv` names has its own notice on the removed passage closed, and its code hands the note on. That holds for `n58w9e95y` (`slice/action-keeping`, `slice/action`) and `nv6r4x9fw` (`slice/action-dates`) too. One package isn't on that list, since it came onto `main` later: `slice/assistant` keeps what its runs read in a letter's old file after a passage went from the letter, a find's words for good. Its first reader raised that as `nc2qhkg7v`; by the condition of `n3127b7gv`, this call waits for its mend. `ui/action` has four notices on showing the notes and isn't on `main`, so nobody reads an action by a page yet.

What it removes can't be brought back. The rules it follows are built and unchanged: item 1105 (`1kgn89`) for a passage under 16 letters, item 1027 for scans.

### Decided, for a ruling
- The reader is registered as the last of what `slice/filings` gives to the packages beneath it (`filingsReaders`), right after filings has started. *Why:* it needs both handles, and nothing is expunged before the whole program has started.
- `compose` now also returns the withholding handle and the context that sees the whole record. *Why:* the test takes a passage out through the real program. The whole way there, by a determination, needs a finding of a prepared case, and is far longer than what it would prove. *Tradeoff:* two more fields that only the test reads; `compose` is in no contract.

### Tested
One new case. By the program's own ops a member brings in a source and a letter, prepares, approves and records the sending, and expunges the source. The case then asks `removePassage` for the passage itself, as `slice/filings` does, and it goes; without the call the contract refuses it (`not_a_sent_letter`). The case's helpers were taken out of the one beside it. `pnpm check packages/app/plane` is green. `dist/bundler` is untouched, since no program or binding changed.

### For the canon
Nothing to fold.

### Who must act
Nobody: no contract changed.

Closes the notices `n3127b7gv`, `nwx14fh45` and `naawrv7c0`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_012hdw2V9yPUx14YRWPPheyQ
