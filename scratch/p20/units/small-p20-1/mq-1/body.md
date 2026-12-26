Meets the flaw notice `n5pfr92cg` (canon:yjtmcf, a watch mark; canon:2aj7dr, a flag for a second look): both refused a question as `item_unknown`, and Find offered neither for one.

**What it does.** `slice/question-reading` gets one new item, `questionMarkable`: the reader that `registerMarkable` of `slice/watches` asks for. `titled` answers a question's words, and `changes` what was done to it after an instant, as far as the call may see. `app/plane` registers it as the kind `question`, and `ui/find` offers watching and flagging on a question.

**Why the holder isn't `slice/inquiry`, as the notice proposes.** Every read of a question belongs to `slice/question-reading`, which already judges which acts a call may be told of, for the question's history. `slice/inquiry` stands beneath it, has neither, and isn't changed.

**How it was checked.** `pnpm check` of `packages/slice/question-reading` and `packages/ui/find`, and of `packages/app/plane` with main merged in: 0 failed. `slice/question-reading` was run again after its last change of code; after that only words of a comment in its contract changed. `app/plane` and `ui/find` were not run again after that change of `slice/question-reading`; `ci` runs what it reaches. The tests cover evidence and accounts withheld from a member, what stays told after an expunging, and, through the whole program, a mark, a flag, a question limited to a project, and a change told to the member who marked it alone. A blind check found five points, all mended. At landing one more was: a wait set or answered, and an expunging, were not told, though `MarkableReader` promises what changed that the call may see.

**Contract changes, and who must act.** `slice/question-reading` `questionMarkable`, new: none; `app/plane`, its one user, takes it up here. `canon merged --dry-run` would raise no notice.

**Technical decisions, for harvest map §6.**

> **A question can be marked and flagged, by a reader of `slice/question-reading`** (26 December 2026, decided by the session that did it, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words). (1) `questionMarkable` stands in `slice/question-reading` and not in `slice/inquiry`, since the first already judges which acts on a question a call may be told of. (2) Every act on a question is placed in one table, so that a new one doesn't compile until it is. Told are moves of state, opening to the team, rewording, tied subjects, the live basis, accounts, statements on the conclusion, waits, and expunging. Not told are an account hidden, a copy kept, a suggestion set aside, and a document of the question set aside, which leave the question itself as it was (a reading). (3) An act on evidence, an account or subjects that the call may not see is left out. A grouping of legs and an expunging are told to all who see the question, since its page or its history tells them already. (4) An expunging is told as `parts_changed`, even where it put other words in the question's place, since its line in the history doesn't say what went. *Tradeoff:* the member sees the new words, and is told that something changed but not that it was the words. (5) Acts are read 20 at a time. *Tradeoff:* more reads where very much is new.

**Notice met:** `n5pfr92cg`, and no other.

**Notices it lands past** (item 533), each read. None bears on marking a question, and each needs work of its own:
- `ui/find` `n8069cb71`, `ny06faz37`: the files of a register, on Find's screens of registers, which the registers' family meets (claude/w9-registers-family).
- `slice/registers` `n5xgxk5p4`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `ndq3mkvfv`, `nkd028mj3`, `ns51gq5c6`, `ncfd20abg`, `nae866m3v`: importing and reading registers, for the same family.
- `slice/publication` `nh4r66rgp`, `nn0bvdwv0`, and `slice/case-facts` `nk9v8h8fs`, `nkbsefffz`, `ns23mdbj0`, `nwygsmhfd`: covering home addresses and telephone numbers in what a case publishes (item 756).
- `substrate/datasets` `ntrh36ef9`: columns of telephone numbers or addresses in a declared table; it needs a design first.

**Left open.** The kinds `action` and `plan` stay owed by `slice/action` and `slice/plans`, as `OWED.md` has it. The contract of `slice/question-reading` is 79,999 bytes, so its next addition must cut something first. No question for Bob. No known fault.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emhh9YZu8pKScEPNya
