`substrate/people` becomes a package in name: its contract passes on 39 items of `substrate/organisations`, and that package's handle as `People`. Its users take those items from it. No code moves and no behaviour changes. It is the first unit of the family of `substrate/organisations` (wave 4 of `docs/engineering/slices/splits/ORDER.md`, harvest map §6 items 525, 528, 529 and 532).

- **Users moved:** `slice/export`, `ui/subjects`, `ui/find`, `ui/intake`, `app/plane` and `tools/world` (`peopleOf`), and the tests of `substrate/analysis` and `substrate/obligations`.
- **`ExportStart` takes `people`.** `app/plane` gives it, and so do the test worlds of `slice/export`, `slice/restore` and `tool/team-copy`. Until the code moves, it is given organisations' handle.
- In `ui/subjects` the import script also moved items to the names that earlier waves made: `intake/review`, `slice/follow-readings` and `substrate/norm-binding`.
- What is owed is in `docs/engineering/slices/port/owed/w4-people-users.md`.

## How it was checked

Before `main` was merged in, `pnpm check` passed on the 11 packages the branch changes (154 tasks). After the merge, which conflicted only in `ui/subjects` and the lockfile, the whole repository type-checks (155 tasks), and `pnpm check` passed on what both sides changed: `ui/subjects`, `app/plane`, `edge/words` and `slice/restore`. The key lists are up to date, and `canon merged --dry-run` raises no contract notice. `substrate/people` has no code, so it has no test of its own.

`move-imports.mjs`, run again without `--write`, still names two packages:
- `substrate/obligations`, 3 items (`Binding`, `BindingReader`): these stay with `substrate/organisations`, as the decision below says.
- `ui/published`, 3 items of `src/docket.ts` to `slice/public-docket`: this stood on `main` before the unit, which doesn't change that package. Left as it was.

## Contract changes, and who must act

- `slice/export`, `ExportStart` gets `people`: nobody has to act; everyone who starts export gives it here.
- `substrate/people`, new: nobody has to act.

## Technical decisions, for harvest map §6

**`substrate/people` is a name first, and its users take their items from it** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; none of it Bob's words). By items 528, 529 and 532 the users move before the code, so that the code's own job changes few packages. (1) The contract holds nothing but items passed on, and an item is changed only where it is declared, in `substrate/organisations`. (2) `ORGANISATIONS_PACKAGE`, `startOrganisations`, `RegistrationRefused`, `expunge`, `EXPORT_CLASSES` and the like, which will be divided, are not passed on. *Tradeoff:* whoever uses both takes from two packages until the code moves. (3) `substrate/obligations` goes on taking `Binding` and `BindingReader` from organisations, though people passes them on, because the two will stand side by side. *Tradeoff:* `move-imports.mjs` goes on naming obligations. (4) `ExportStart` takes `people` now, beside `organisations`, and both are given one handle until the code moves. *Tradeoff:* each place that starts export is touched again then. (5) `peopleOf` of `tools/world` is organisations' starter by another type. *Tradeoff:* no test uses it yet. (6) `edge/words` has people only as a development dependency, which its test asks of every package; no words change.

## Left open

Nothing that needs a decision. The code of people, its own handle and its own start come with a later unit of the family. No question for Bob.

## Known faults

None that this unit brings in. The flaws already on `main` are listed below by their notices.

## Open notices it lands past

None of them bears on what this branch changes, which is imports, one member of a start and test worlds. It closes none.

On packages it changes:
- **The two kinds of a team's copy (item 556), a job of its own:** `slice/export` n3f7kadte n3vnae3ns nabnj6w2t nap4j8g1v ng9whkjat njswq6e80 nmdz5sztv ntq0d6rf9 nxv0wrp77; `slice/restore` n049b2t3n neqnpx95g nrm72yf4t nyrt5zb4p nzk02016z n6c5b8h02; `tool/team-copy` n5qwgj44g nbjhtb5sp; `app/plane` n2ajsad55 npkpqvx27; `substrate/analysis` ncn421v2n.
- **Addresses and phone numbers (`vkn739`, item 596):** `slice/export` ny1p0m2f8, `ui/find` n6s06fgp4. Nothing here takes, lists or shows one.
- **Only their tests change here:** `substrate/analysis` nsj5sx3s1 ndr821k2t n6a7ev269 n72b7t8zg n89fb96g0 (wave 5); `substrate/obligations` n1f8brdc2 (the job on the day an order states); `slice/restore` n23gykytp.

On `substrate/organisations`, which it doesn't change:
- Flaws that the units moving the code mend: n210vpge2 nb4vpjd8x n6tqctckp n3vszsy56.
- Its keys being divided, for the next unit: nazrznpts nej92tr68 ngmkenz6e nm137bbve nr47v0j2q nt0mpfpkd. Also nwdcwq305 (`vkn739`).

On packages that `app/plane`, `edge/words` and the screens only use, whose code it doesn't touch:
- `kernel/store`: nth26ce81
- `substrate/entities`: nxztk9rnq
- `found/civil-time`: n5jmgdzwd
- `found/calc`: nyx6sqxfa
- `intake/capture`: nee07ts06 n9n5sk9q0 njh20b4hs n37hemscx n16sk35x1
- `substrate/norms`: nq7rqpe67 nh928y9xq nz7s7ft7h
- `slice/following`: n115fsra4 n78qx3m7p nakhwgshs nvxazjeqv npsqh258p
- `slice/registers`: n5xgxk5p4 neef2n7at new10q472 nrn5g6s3d n2363re3q nz270fskv n1h7danhm nxtynbw0y nnzb0y2g2
- `intake/acquisition`: nr3kac6vw
- `kernel/provenance`: nt24c0r7d nc81j0dzq nzc2vycb5
- `slice/looks`: njkw330j4
- `slice/case-facts`: njmxs004w
- `kernel/instance`: n7j9tkp30
- `slice/inquiry`: nwzbapbnm nwn652cc4 nmrthqe10 n0x4kyta4 nsebscrpg nh6bnf90p nc31fb0qs nb2csc3hn nv84d3xgn nhcsqv9qm n67v3w6ae ne355a6s9
- `slice/publication`: nsge677kq n66wnxbqy n8a83rg7f n2vk7fsz0
- `intake/sources`: n4hm1vaqs
- `slice/public-read`: njxj772mg
- `slice/case-drafts`: ny036h6wr nhaf189te
- `slice/contradiction`: n0febwv3y
- `slice/docket`: nc2c5ew9c nw64wzkr0 ng4vytzhb ne7b6y98g nmkxs8sep
- `slice/network`: nhznt452y
- `slice/case-document`: nacsc5zn1
- `slice/action`: nrc1mh7ag nneeqyyyj
- `slice/case-judging`: ntq7z3j2m
- `slice/filings`: nycr84pmv nn26qb5gn nd769mwqm npkrne1nr n4n4mt5xs nb42zqkk4 nhhkz177h

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
