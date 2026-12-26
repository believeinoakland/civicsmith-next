The contracts of `slice/action-keeping`, `slice/action`, `slice/litigation-holds` and `slice/action-dates`, on paper: `slice/action` divided into four (harvest map §6 items 525, 528 and 529; wave 14 of `docs/engineering/slices/splits/ORDER.md`). Documents alone: four papers in `docs/engineering/slices/splits/contracts/`, one type in the paper of `slice/project-stances`, and the page of what is met, changed and owed, `docs/engineering/slices/port/owed/w14-action-contracts.md`. No package changes.

- `slice/action-keeping`: the action as it is held, with its correspondence and history: who may see each, how it stands, whether it may be told outside. The one way to write an action; it offers no act.
- `slice/action`: what a member does with an action: starting, changing and moving it, and recording what was sent, what came back and what never came.
- `slice/litigation-holds`: which holds stand, what each reaches, legal threats, the notices recorded as sent, and pressure on the team.
- `slice/action-dates`: the dates an action runs under, reminders, proposals, and the action shown whole.

| Paper | Bytes, formatted | Bound to its code |
|---|---|---|
| `slice-action-keeping.ts` | 69,405 | 71,831 |
| `slice-action.ts` | 56,382 | 58,508 |
| `slice-litigation-holds.ts` | 45,257 | 47,312 |
| `slice-action-dates.ts` | 61,425 | 64,060 |

The drawing had three. Uncut, `slice/action` would have been about 107,000 bytes.

**How it was checked.** By script, of the 229 items of `main`'s contract 228 are placed, 133 word for word and 95 changed, and one goes: `registerOpened`, whose place `gate` of `slice/project-stances` takes. 91 are new. Readers who didn't write the papers made twelve findings, V1 to V12; all are mended, and the papers haven't been read blind again since. After `main` was merged in, without a conflict, the four type-check without an error, together with the papers on `main` and those of wave 13 at `c3aa3bc9f`, which aren't on `main` yet. Held against them, `slice/filings`, `slice/plans` and `slice/escalation` report only names that wave 12's papers move. The size bound to code is worked out by script, since there is no code. No test applies.

**Contract changes.** None on `main`, so nobody must act; `canon merged --dry-run` raises no notice. What each user changes when the pieces land is a table in the page.

**The paper of `slice/project-stances`.** `tellsOfSource` and `OpenedReader` take the id of any act (`string`), where they took only that of an act of its own or of a thing held. Otherwise no package above could have asked whether a member's words tell of a source that a published case withholds.

**Notices the papers meet,** which stay open until the code of the piece named closes them: `nzpr2d8jd`, `nrc1mh7ag`, `ndrs78cyg`, `nmqkbtvdv`, `nneeqyyyj`, `n0kawkytq` (`slice/litigation-holds`); `nk3xv3mer`, `na19nd85d` (`slice/action-dates`); `n5w9a03y0` (`slice/action-keeping`); `nn8yq0343` (`slice/action`); `n90awym4h` (each); `ndqwb1yt1` (`slice/project-stances`).

**Technical decisions, for harvest map §6.** *`slice/action` is divided into four: `slice/action-keeping`, `slice/action`, `slice/litigation-holds` and `slice/action-dates`.* On paper, for items 525, 528 and 529, decided by the session that wrote the contracts, under Bob's delegation (items 208 and 243); none of it Bob's words. (1) The action as it is held is a fourth piece beneath, against the drawing. *Tradeoff:* one package more. (2) No commit that records a reply files it on a docket, since filing may be refused (558 (a)) and recording never is. *Tradeoff:* two acts for one reply. (3) One expunging is one commit for each action, across packages. *Tradeoff:* one stopped midway has to be repeated. (4) A day is law's only with a norm on the action's list that is held as a law or an order. *Tradeoff:* the member adds the law first. (5) A hold on a filing is found by the filing's own id. *Tradeoff:* the docket's code must ask by it. (6) What an action arose from is a row, not an edge. *Tradeoff:* the record's own reads don't show it. (7) An edition set to publish is stopped by a hold that names what it carries, or one on that very case. *Reading. Tradeoff:* what a hold only keeps can still be published. (8) A hold that a reply prompted keeps the whole action it stands in (`qp7mzrje5`), and releasing a hold asks for the password (`qg9sc2vbh`): both open; Bob's answers govern.

**Left open.**
- Questions for Bob, each decided as recommended meanwhile: `qp7mzrje5`, on `zvg7vw`; `qg9sc2vbh`, on `0ww3af`.
- Needed beneath before this family's code: `slice/determinations` with `determinationWhole` and `successOf`; `slice/project-stances`; and the papers of wave 13. Then six pull requests, in the page.
- Folding the canon (`kb1zwa`, `w16ang`, three package entries and their keys), and the rows of `ORDER.md`, `README.md` and `action.md`, whose words the page gives. `faults-now.md` has no row for `ndqwb1yt1`.

**Known faults.** None in the papers. The flaws of `main`'s contracts named above stand until the code lands.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
