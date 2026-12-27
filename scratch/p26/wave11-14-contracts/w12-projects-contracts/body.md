The contracts of `slice/project-stances`, `slice/project-journal` and `slice/projects`, on paper: `slice/projects` divided into three (harvest map §6 items 525, 528 and 529; wave 12 of `docs/engineering/slices/splits/ORDER.md`). Documents alone: three papers in `docs/engineering/slices/splits/contracts/` and the page of what is met, changed and owed, `docs/engineering/slices/port/owed/w12-projects-contracts.md`. No package changes.

- `slice/project-stances`: who may read a project's thinking and act in it, for every package whose work is a project's; its stance and conclusion on each question; what is to be looked at again; its bar.
- `slice/project-journal`: its selection, milestones and reminders, reports, interviews, claims to find, shared notes, and a member's own checked words.
- `slice/projects`: its objective and condition, progress and gaps, stage and closing, watching, its page, its start from another project, and the one act that expunges words kept in any of the three.

| Paper | Bytes, formatted | Bound to its code |
|---|---|---|
| `slice-project-stances.ts` | 85,840 | 87,674 |
| `slice-project-journal.ts` | 65,572 | 67,776 |
| `slice-projects.ts` | 82,474 | 84,230 |

**How it was checked.** By script, each of the 219 items of `main`'s contract stands in exactly one paper, but for those that are divided or that each piece needs, which the page names. The papers were checked by readers who didn't write them; every finding was mended but one half of one, rejected with a reason. After `main` was merged in, without a conflict, the three papers type-check together with the other papers and with the contracts on `main`. The type-checker also reports errors in files outside this unit; they were not gone through. The size bound to code is worked out by script, since there is no code. No test applies.

**Contract changes.** None on `main`, so nobody must act; `canon merged --dry-run` raises no notice. What each user changes when the pieces land is a table in the page.

**Notices the papers meet,** which stay open until the code of the piece named closes them: `np0pkbn1t`, `ntmdza55t`, `nw6w06rjn` (`slice/project-stances`); `nbp0kcj25`, `nyj7mze7j`, `n54cfz117`, `nmy3fmpgq`, `ne8490zra` (`slice/projects`); `nn956x4st` (all three).

**Technical decisions, for harvest map §6.** *`slice/projects` is divided into three: `slice/project-stances`, `slice/project-journal` and `slice/projects`.* On paper, for items 525, 528 and 529, decided by the session that wrote the contracts, under Bob's delegation (items 208 and 243); none of it Bob's words. (1) The selection is the journal's, against the drawing, since the stances would have passed 90 KB. (2) Whether a caller may read a project is asked of `gate` alone, by the packages above too. (3) No limit is kept beside a reference; the record is asked. *Tradeoff:* of a row that is gone, a member who saw it reads only that something is withheld. (4) What would tell of a source is kept from those whom a published case let in, not from administrators who already see the project. *Reading. Tradeoff:* they see what the case withholds. (5) Concluding closes only the causes it was shown. *Tradeoff:* another may still ask for a look. (6) A bias statement whose lens moved still counts. *Tradeoff:* the bias debt says so, not the letter. (7) Reminders end by the date a member joined. *Tradeoff:* rows of those who left stay until read over. (8) The bar and the milestones have bundles of their own. *Tradeoff:* two kinds of id more. (9) Which finding a team adopted is shown beside the gaps, to joined members alone. *Tradeoff:* one field more. (10) A cite of a member's own words is found by its form. *Tradeoff:* it is left out whole. (11) Material only the first project's members may see isn't brought into one begun from it (`q45jh8qfz`, open; Bob's answer governs).

**Left open.**
- Question for Bob, decided as recommended meanwhile: `q45jh8qfz`, on `8q1yq0`.
- Two sentences beneath, in `substrate/calendar` and in `slice/operations` (`watchInvestigation`), come before this family's code. Then the names, the users and the three pieces: six pull requests, in the page.
- Folding the canon (three package entries, their keys, `py1ncz`), and the rows of `ORDER.md`, `README.md` and `projects.md`, whose words the page gives.

**Known faults.** None in the papers. The flaws of `main`'s contract named above stand until the code lands.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
