fc-match-reasons: "way (1)" of left.md is built, committed and pushed to claude/fc-match-reasons; pull request 688's description is corrected. Not merged: the checker reads it first.

FOR WHOEVER LANDS IT
1. The question. `q4qrhvshn` in the viewer says that its option 1 was decided. What is built is its option 3. The canon command can't revise a question, so I raised nothing: the right text, in Bob's form, is /tmp/claude-0/s/952222146101/scratchpad/flaws-c/fc-match-reasons/question.md, to be raised with `canon ask pv4be6 <file> --kind question --also`. It says that it takes the place of `q4qrhvshn` and `qrfn5ddzx`.
2. After the merge, close `n41zqmz2g`, `n07n6945f` and `nt62v39rm` by 688. `n0bhe129h` stays open. It names `isAddressAlone`, which never reaches main, and the spelling it tells of is refused.
3. origin/main has moved by 689, documents alone, in none of this branch's files; I didn't merge it in.

DONE IN THIS STEP
- `isAddressAlone` is gone; `beginsWithAddress` of kernel/provenance is back as on main, and refuses one spelling more: a scheme with a space typed in the host. slice/registers and edge/words are as on main again.
- A reason that no cut reaches is refused where it begins with an address (weighing, release, retirement, limiting, opening, handing on, removal, a register's row or words). `addressSaid` still catches, for a document's acts, spellings that don't read as an address.
- A match's reason is taken where it is either document's own address and nothing more, in any spelling, which `cutReviewed` cuts. Any other that begins with an address is refused, as main does.
- Once an address was cut back, words given with that document that begin with what is left of it and go on are refused in every act but a signed account.
- The page and the contracts' comments say so.

READ THIS ONE CLOSELY (a decision of mine)
- left.md says that a match's reason "is taken as given". I read it as: as far as the cut reaches it, so the address alone. "https://a.org/?q=Jane shows the seal" is still refused in a match, as on main. The cut never touches a sentence, and "?q=Jane Doe" can't be told from one, so taking them would be a gap that main lacks, which way (1) is there to rule out. Tradeoff: that honest sentence needs a word before the link.

OTHER TECHNICAL DECISIONS
- After a cut, no judging by a closing full stop: all that goes on past the shorter address is refused. Tradeoff: "https://a.org/search shows the seal", given as a reason to set aside such a document, is refused too, which main took. It leaves "?q=Acme Inc." nowhere.

CONTRACT CHANGES, with users: comments alone, but for the new `cutEdgeWords` and `addressSaid` of intake/capture, used here. Must act: none for each; `canon merged --dry-run`: no notice raised.
intake/capture's contract is 91,824 bytes, taken uncut as was decided.

WHAT IS STILL OPEN, AS ON MAIN
- An address without its scheme and with a space in its host ("db. example.com/?q=Doe"), where no document the member sees stands at it, is taken as a reason (`n0bhe129h`).

TESTS
- `pnpm check` of kernel/provenance, intake/capture, intake/review, intake/withholding, edge/words and slice/registers: 164 tasks, none failed. Biome clean; key lists current.
- No case added. In intake/withholding's cutting.cases.ts, two sentences that began with an address now begin with a word, one after a cut is asserted as refused, and the two spellings that were the gap are asserted as refused. kernel/provenance's case is main's again.

FOR THE CHECKER: this step's change is the last commit; the mend of `nt62v39rm`, which nobody has read either, is 9a657e7b9.
Page: /home/user/fc-match-reasons/docs/engineering/slices/port/owed/fc-match-reasons.md
