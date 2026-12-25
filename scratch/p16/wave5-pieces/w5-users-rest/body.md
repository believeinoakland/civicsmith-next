The second job for the users of wave 5's families (harvest map §6 items 525, 528, 529, 532, 556 and 606), after pull requests 566, 579 and 583. It changes no promise.

**What it does**

- The tests' worlds of `slice/import`, `inquiry` and `steps` start the published family, analysis and sources by `tools/world-published`, `world-analysis` and `world-sources`; those of `slice/network` and `restore` start the published family by its starter. What each world chose itself is as it was.
- The publishers of `slice/inquiry` and `network` go through `tools/world-published`, each entry with the document it brings. One case of `slice/inquiry` that needs an edition deleted, and isn't about the ground, deletes it for an order that names it whole.
- `slice/restore`'s list of what is kept has `substrate/datasets` and `substrate/patterns`; `slice/public-docket` comes by the family. `intake/inbox` has no readings before the landing of sources, and that world binds no sources, so it goes in there then.
- `slice/import`: the list of the kinds of docket entry bears a new kind (below). What is told is what was told.
- `ui/published`: `src/docket.ts` takes `DocketEntry`, `EntryBody` and `PublishedEntry` from `slice/public-docket`, and the package names `slice/publication` no more.
- The look over the whole repository: outside the pieces' own tests, `app/plane` and the three starters, nothing calls `startPublication`, `startSources` or `startAnalysis`. No import by name takes a passed-on item from an old package. No item of the new names is called with the old handle but `bindingResolver` and `rosterSource` in `app/plane`, which has no other handle until analysis lands. What each landing still changes outside its pieces is in `docs/engineering/slices/port/owed/w5-users-rest.md`.

**How it was checked**

`pnpm check` passed for the six changed packages. It passed again after the merges with `main` for `slice/restore` (after pull request 589 too) and `steps`, and for `slice/import` and `inquiry` after the one that brought them the starter of capture. `pnpm typecheck` passed for the whole repository, since the merges had conflicts, all in worlds and manifests. No case was added, dropped or weakened.

**Contract changes:** none. `canon merged --dry-run` raises no contract notice.

**Technical decisions, as the text of a harvest map §6 item**

> **The other worlds start wave 5's families by their starters, and an imported docket's new kind of entry is refused as a format not read here** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; none of it Bob's words). (1) `slice/import` listed every kind of docket entry so that a new one didn't compile until it was told of. The list now bears a new kind: an entry whose kind isn't in it is refused as `entry_malformed`, "not an entry of a format read here", and told as `entry_refused`. That is what a release that can't read the entry at all says today, so nothing new is told, and the entry is judged again at each reading. *Tradeoff:* the compiler no longer reminds whoever adds a kind; `document_deletion` stands under "Owes" for wave 9. (2) `slice/import`'s world hands out `sources` and `analysis` no more, since no case used them. *Tradeoff:* a case that needs one gives it back. (3) `EntryCopy`, which `edge/words` still names by `slice/publication`, stays for the landing, which changes that file. *Tradeoff:* one type is named by the old package until then. (4) `move-imports.mjs` passes over a piece that has declarations of its own, so the look over the repository was made with a copy that names the four.

**Left open:** nothing that waits for an answer. The world of `slice/steps` still starts capture by `startCapture` and gives its one handle for the new ones; `claude/w4-capture-users-rest` changes that.

**Questions for Bob:** none. **Known faults made here:** none.

**Notices closed by this pull request:** `n1bc99k70`, `n1hbr96jd`, `n22yrzka4`, `n24vm741b`, `n3xqxv69f`, `n42n1j5md`, `n4acj2vw7`, `nam8r827f`, `nax9q3kzw`, `ncg6vvzym`, `ngd6tt6k4`, `nk9pq344h`, `npgf1fzwv`, `nsckvykqf`, `nvp5mpfkx`, `nvvngxaj3`, `nyghqrerj`, `nzmr4h61a`, on `slice/inquiry`. The fold of inquiry's papers (item 640) moved which package implements each entry. They ask nothing of the code as it is; the package's key list is written anew here.

**Open notices this branch doesn't touch** (item 533). It changes worlds, one list and one import, and each of these asks for something else:

- `slice/import`: `npf3wx2xw`, `nwyam7e8z`, `nz2svs4qt`: items 556 and 606; wave 9's.
- `slice/inquiry`: `nwzbapbnm`, `nwn652cc4`, `nmrthqe10`, `n0x4kyta4`, `nsebscrpg`, `nh6bnf90p`, `nc31fb0qs`, `nb2csc3hn`, `nv84d3xgn`, `nhcsqv9qm`, `n67v3w6ae`, `ne3wdazfm`, `ne355a6s9`, `n967ph92p`, `nnc7r9c5w`: wave 8's.
- `slice/steps`: `nddaazns5`: item 556, on what an export carries.
- `slice/network`: `nhpxr1xvy`, `nhznt452y`: items 556, 559 and 606, on its contract and code.
- `slice/restore`: `n049b2t3n`, `neqnpx95g`, `nrm72yf4t`, `n6c5b8h02`, `n4spg3m3e`: item 556, and a flaw of its own (a notice no screen shows).
- `ui/published`: `n91sf3k3j`, `naqx7sfjv`: met by claude/w5-removed-shown.
- `intake/capture`: `nee07ts06`, `n9n5sk9q0`, `n37hemscx`: a package these only use; its own job.
- `kernel/provenance`: `nc81j0dzq`, `nzc2vycb5`: a package these only use; its own job.
- `kernel/store`: `n1stn6078`: a package these only use; its own job.
- `slice/case-document`: `nacsc5zn1`, `npm2gc6pc`: a package these only use; its own job.
- `slice/case-facts`: `njmxs004w`: a package these only use; its own job.
- `slice/case-judging`: `ntq7z3j2m`: a package these only use; its own job.
- `slice/operations`: `naj2pg6qt`, `nmf4hxn43`, `nmwjpwrxa`: wave 7's.
- `slice/public-read`: `njxj772mg`, `nacj7yq2f`: publication's second landing.
- `slice/publication`: `nsge677kq`, `n8a83rg7f`, `n2vk7fsz0`, `n4v0831jb`, `njm2e91yz`, `n7h0qgxn4`: its two landings.
- `tool/case-checker`: `nq2hqr0zk`: a package these only use; its own job.
- `found/calc`: `nyx6sqxfa`: a package these only use; its own job.
- `substrate/entities`: `nxztk9rnq`: a package these only use; its own job.
- `intake/acquisition`: `nnht6tt7j`, `njvvn30w9`: wave 6's and a flaw of refusals' detail.
- `slice/content`: `nc9mbjwqb`: a package these only use; its own job.
- `slice/looks`: `njkw330j4`: a package these only use; its own job.
- `substrate/money`: `nppthsxwd`: a package these only use; its own job.
- `intake/fetch`: `nbcbp264x`, `n72edy8ab`: what a render's load and a mandate's comment say; `intake/gathering`'s landing raised them.
- `substrate/obligations`: `nsara9n7a`: a package these only use; its own job.
- `kernel/record-declared`: `n2jkf3f68`: a package these only use; its own job.
- `intake/sources`: `n4hm1vaqs`: its landing.
- `substrate/analysis`: `ndr821k2t`, `na2d546sp`, `n1wwcd62w`: its landing and flaws of its own.
- `slice/export`: `n3f7kadte`, `ng9whkjat`, `nmdz5sztv`, `nbh0zp46d`: a package these only use; its own job.
- `slice/docket`: `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `ne7b6y98g`, `nmkxs8sep`, `nc11kfe82`, `nk6kedcxf`, `n6qvcnjc7`: wave 10's.
- `slice/case-drafts`: `ny036h6wr`: a package these only use; its own job.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
