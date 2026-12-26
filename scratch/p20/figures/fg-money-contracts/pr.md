The contracts of `substrate/money` and the new `substrate/money-sums`, written on paper before any code: the split Bob agreed to (`qcy604rqg`, harvest map §6 item 770 (c)), with his rule on figures (items 713 to 715). Three documents, and nothing under `packages/`.

## What it does

- `docs/engineering/slices/splits/contracts/substrate-money.ts`: money facts with their standing, members' trails and attributions, and what members said of facts that may state one figure (`stateStanding`, `sayWhetherSame`, `statesOf`). 84,920 bytes, 87,703 bound to its code.
- `docs/engineering/slices/splits/contracts/substrate-money-sums.ts`: money facts taken together, which is sums, reconciling, checks and detectors. 41,665 bytes, 42,693 bound.
- `docs/engineering/slices/port/owed/fg-money-contracts.md`: what is met, every changed item with its users, what others owe, what each later unit owes, and the text for the canon.

The canon's entries (the page, "For the canon") are to be folded before `claude/fg-money-name` lands.

## How it was checked

- By script: the 167 items of `main`'s contract each stand in exactly one paper (128 and 39). 134 are unchanged, 33 changed, 33 new. No canon citation is lost.
- Both papers type-check in a scratch copy, with every other package's contract and every other paper in place. The errors left there are in four other papers and don't touch money.
- Another worker checked the first commit blind. All 16 findings are mended in 325710979. **No second reader has read those mends**; the unit's account asks for that reading before the merge.
- No test was run, since no code changes.

## Contract changes, and who must act

None: `main`'s contract of `substrate/money` is unchanged. `canon merged --dry-run` says that the merge raises no notice. No notice is closed; `claude/fg-money-sums` closes the eighteen of item 714's fold and `nzc6x7mf5`.

## Technical decisions, for harvest map §6

**What the contracts of money and of its sums say of a figure in several states** (25 December 2026, decided by the session that wrote them, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). On items 714 and 715. **His answer governs** the cut and its two readings: `qcy604rqg`, item 770 (c). (1) Of what members said of facts, the latest act holds first. Where one act linked three and two are parted, the third goes with neither. *Tradeoff:* a member speaks once more to place it. (2) *Reading:* what a source leaves open tells two facts apart in nothing. *Tradeoff:* more pairs wait for a member's word. (3) An adjustment counts only while the amount it adjusts does. *Tradeoff:* one whose fact was withdrawn is left out and named until recorded anew. (4) A standing can be stated or corrected on a held fact (`stateStanding`), each statement kept. *Tradeoff:* one act more than was drawn, without which a wrong standing on a table's row couldn't be mended. (5) A standing, or an act, that rests on what the call may not see is answered as if never said. *Tradeoff:* two members may be told different things of one figure. (6) *Reading:* "certified" isn't read as final; a member may say what it comes to. (7) A result of a check or detector that read something unseen is withheld whole. *Tradeoff:* a member isn't told that one was withheld. (8) `sayWhetherSame` takes 2 to 100 facts with one reason. *Tradeoff:* one reason serves many pairs.

## What is left open

- `substrate/money` has some 1,300 bytes left at the worst. What `slice/registers` wants of it (1 KB) just fits; after that it is cut again, its types beneath.
- `contractMoneyReader` takes no choice of state until `substrate/contracts` does (`claude/fg-money-worlds`). Until then a side that waits is refused by name, with its facts.
- No period is suggested for balances.
- The row of money in `splits/README.md` is the coordinator's; the page has its wording.

No question is raised for Bob, and no fault is known.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emhh9YZu8pKScEPNya
