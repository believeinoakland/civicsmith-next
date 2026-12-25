import re
S='/tmp/claude-0/s/952222146101/scratchpad/wave8-pieces/w8-question-users/'
closed="n2atpcpzj nbtnw7rj1 nc5yxsrbk nceg40n9q nenrvaqxy nfa8x6p45 ngnq4v7rk nj44hxjsm nq2bv71ke n1kyx75gy n60kx3rvc nbxkpj8c5 nbzw8jef0 nmee9kmve npvyp1x2e nqj33snp2 ns2nfv5j7 ntqw7s2px nwvbmjxgc nmrthqe10".split()
for k in("n2atpcpzj","nmee9kmve"): closed.remove(k)
why={
'slice/case-drafts':"only its tests' world and clock change here; the drafts' own family mends or takes these in wave 9, and the copy's two kinds, homes and holds have their own rulings (556, 596, 598, 606)",
'slice/citing':"the canon's fold of the split; one more type is passed on here, and the landing takes them with the code",
'slice/contradiction':"flaws that wave 9 mends with the code of that family, and one entry reworded for the split; the starts and the act changed here touch none",
'slice/docket':"only its tests' world and clock change here; wave 10 writes the package anew",
'slice/import':"rulings 556 and 606, which the first pull request of wave 9's import meets, and one entry reworded for the split; only a handle changes here",
'slice/inquiry':"flaws of the asking, the history, limits, the feeds and accepting, that the code written anew mends at this wave's landing; `np5jffa8d` was raised by this unit; `nh6bnf90p` is said below",
'slice/steps':"only its tests' world changes here; the two kinds of a team's copy are item 556's",
}
rest="used from below alone, by `app/plane` or `edge/words`, and not touched"
out=[];n=set()
for l in open(S+'below.txt'):
    m=re.match(r'  \w{6}  (\S+?)(?:, which the unit changes)?: (.*)',l)
    if not m: continue
    ids=[i for i in m[2].strip().split(', ') if i not in closed]
    n|=set(ids)
    s=f"`{m[1]}` ("+", ".join(f"`{i}`" for i in ids)+")"
    out.append((m[1],s))
lines=[f"- {s}: {why[p]}." for p,s in out if p in why]
lines.append("- "+", ".join(s for p,s in out if p not in why)+f": {rest}. Each goes with its own package's unit.")
body=f"""Wave 8 of the splits (harvest map §6 items 525, 528, 529; `docs/engineering/slices/port/owed/w8-inquiry-contracts.md`, "In what order", 2): the users of inquiry's family come into step before its code moves. What is owed: `docs/engineering/slices/port/owed/w8-question-users.md`.

**What it does**

- `slice/contradiction`: its start takes `reading` (for `basesHeld`) and `citing` (for `versionStanding`). `concludeCandidate` takes `acknowledged` and `limited`, which may be left out, gives both to `concludeFor`, and may refuse `person_unacknowledged`, `hunch_uncleared` and `question_over`; all that the question's own refusal tells is passed on. A side that moves while its question opens is still named.
- `slice/import`: its start takes `reading` in place of `inquiries`.
- Both declare the packages whose ops they call as dependencies, so that these aren't refused once the ops move.
- `slice/inquiry`, which still does the concluding, is made to keep what `concludeCandidate` now promises. `concludeQuestion` and `concludeFor` refuse a version that has as evidence what the question now holds as a hunch, and tell a conclusion too long for the question as `question_over` (it was `text_malformed`). `writeVersion` writes such a leg as a hunch, so that the member can go on; that mends `nmrthqe10`. `slice/citing` passes `QuestionOver` on.
- `app/plane` and `tools/world` give the handles; `edge/words` has the words.
- The worlds of `slice/case-drafts`, `contradiction`, `docket`, `import` and `steps` start the family by `startQuestionFamily`. The first four take the clock of `tools/clock`, and their copies are gone (their part of `nfbztdag1`, which stays open for the other packages).

**How it was checked.** `pnpm check` of the seven packages first changed: all passed on the second run. In the first, one case of `app/plane` failed: it asked `security_period` for a second past the present, near the end of an hour, which is taken for the cause; it now asks up to the present. After the later mends `pnpm check` of `slice/import`, `slice/contradiction`, `slice/inquiry` and `edge/words`, each whole, and `pnpm typecheck` of everything: all passed. The rest that rests on `slice/inquiry` is left to `ci`. New: one case in `slice/inquiry` (a version older than a hunch isn't concluded on, and one written from it holds the hunch) and a line in contradiction's case of refusals. No case shows `question_over`, `person_unacknowledged` from `concludeCandidate`, a refused side told by the fact `place`, or the second try when a side moves as its question opens.

**Contract changes, and who must act.** Nobody: `canon merged --dry-run` would raise no contract notice.

- `slice/contradiction`: `ContradictionStart` (`app/plane`, `tools/world` and the worlds are in step here), `concludeCandidate` (both arguments may be left out).
- `slice/import`: `ImportStart` (`app/plane` in step); comments alone on `startImport` and `acceptedFindings`.
- `slice/inquiry`: `QuestionOver`, new; `concludeQuestion` and `concludeFor`, two more refusals; comments on `HunchUncleared` and `writeVersion`, the latter with a changed promise. `slice/citing`: `QuestionOver` passed on.

**Technical decisions,** as the text of an item of harvest map §6:

**The users of inquiry's family take the handle of the package each item will come from, and a conclusion on what became a hunch is refused already** (a session, under Bob's delegation, items 208 and 243; none of it Bob's words). (1) `versionStanding` is given `citing`, as `slice-citing.ts` has it, where the task and the contracts' page say `reading`: the paper that declares an item governs (reading). (2) `hunch_uncleared` and `question_over` come into `slice/inquiry` now, not at the landing, since `concludeCandidate` promises them and would otherwise not keep them. *Tradeoff:* a few lines in a package that is soon written anew. (3) `writeVersion` writes as a hunch a leg on what the question holds as one, a letter stated on it coming off: without it the member who is told to write another version would be refused again. (4) `acknowledged` and `limited` may be left out of `concludeCandidate`. *Tradeoff:* a caller who leaves them out isn't told so by the types, but `ui/document` needn't change now. (5) Where `openFor` refuses a leg that moved since it was made ready, the act is tried once more, since only making legs ready tells which side it is. *Tradeoff:* if both tries meet a move, the call fails as an error and writes nothing. (6) `target_limited` waits for the landing, with `LegUncitable`.

**Left open.** What the landing owes, on the page named above. Accepting a version older than a hunch, or a project's standing on one, still lets its leg count as evidence; that is a flaw of `main` which no contract changed here promises against, raised as `np5jffa8d` for the landing. `limited` is passed on by `concludeCandidate`, and today's inquiry doesn't judge by it: that a limit goes unnamed is `nh6bnf90p`, a flaw of `main` that this doesn't mend. Known faults of this change: none. Questions for Bob: none.

**Notices this meets, each read** (to close with its number): {", ".join(f"`{i}`" for i in closed)}. `nmrthqe10` is mended. The others are the canon's folds of the splits, in which the entry itself is unchanged; the key lists agree with the canon, and they ask nothing of the code.

**Open notices it lands past** (`canon notices --below`), each read; none bears on what this changes:

"""+"\n".join(lines)+"""

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
"""
open(S+'pr.md','w').write(body); print(len(closed),len(n))
