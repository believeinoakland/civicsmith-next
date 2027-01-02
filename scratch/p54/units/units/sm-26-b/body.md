Mends two flaw notices of `slice/action-keeping`: `nb711pwe9` and `n30sb1md6`.

**How current a records law is** (`nb711pwe9`, `e9s7mm`). `LawForOffice` has `bases`: what the law's entry rests on in each profile that gives it. "Help: How a records request works" shows it beside each law, and no longer says that when the law was read isn't told. What a profile says of whom a law binds has a basis of its own, which is not among them.

Two laws of the Oakland and Alameda profile had no reading, so both were read on 27 December 2026:
- the California Public Records Act (its basis named a canon entry), each section that its entry cites, in the Legislature's own archive;
- the Oakland Sunshine Ordinance (never read again since it shipped), each section that its entry cites, in the City's own copy. That copy is of 2020, and the basis says so: the code as it stands today couldn't be reached from here.

The federal act's reading, of 26 December, stands. Who may ask under the first two is still shown as not read again.

**What a place calls a kind of action** (`n30sb1md6`, `d8jx0s`, `3c0nw4`). `label` stands beside `kind` on `KindShown`, so on `KindOffered` too, and on `ActionBrief`, so on `ActionHeld`. It is `null` for a kind that no profile names and where the profiles differ. The same want stood in `ActionOutline`, which somebody invited to a project sees, and is mended with it. The help on a records request names a kind by it as well.

`found/jurisdictions` joined labels that differ by "; ", from which a difference can't be told for certain. A kind of action in a view now has its `labels` apart too, each different one, and `slice/action-keeping` goes by those. `label` stays as it was.

**`slice/filings`' tests.** #1013 and `slice/filings` met on `main` and its type check failed there: the tests' world starts `slice/action-dates` without the `time` it now asks for. It is given here, in one line.

Checked: `pnpm check` of `slice/action-keeping`, `slice/action`, `ui/home`, `edge/words`, `found/jurisdictions` and `slice/filings` passes, with `main` merged in. New in the tests: the label and the law's basis as a profile gives them, no label where two profiles differ, the label where both give it alike whatever signs it has, and that the help shows a law's reading.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
