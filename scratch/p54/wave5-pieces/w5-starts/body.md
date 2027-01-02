Before any code of wave 5 moves, its pieces are declared and started, and tests get one starter for each family (harvest map §6 items 525, 528, 529, 532, 556, 606, 609, 616, 618). No promise changes, no table moves.

**What it does**

- `slice/public-docket` gets `PUBLIC_DOCKET_PACKAGE`, `PUBLIC_DOCKET_READINGS` and `startPublicDocket`; `intake/inbox` gets `INBOX_PACKAGE`, `InboxStart` and `startInbox`; `substrate/datasets` gets `DATASETS_PACKAGE` and `DATASETS_READINGS`; and `substrate/patterns` is new, passing on 11 items of `substrate/analysis`. None names a table. Each handle has its own name, and is still the old package's own.
- `app/plane` starts the docket after publication and the inbox after sources, lists the four, and gives `waitingFile` the inbox's handle. Its `names.test.ts` takes a declaration, readings and a handle beside items passed on for nothing to start; without that, `datasets` and `patterns` would read as code that nobody starts.
- `tools/world-published`, `tools/world-analysis` and `tools/world-sources` start the families for tests. The first holds the tests' publishers too, and takes the document an entry brings. `tools/world` starts all three by them, with `publicDocketOf`, `datasetsOf` and `inboxOf`.
- The plan of the splits says that one chain of three jobs brings the users of all three families into step.
- In `edge/words`, one `devDependency`, since its test reads every contract; in `ui/feed`, the new tools among its tests' inputs and references, since it uses `tools/world`.

**How it was checked**

`pnpm check` on the four pieces, `app/plane`, `edge/words`, `tools/template` and the three tools passes after merging `main` (154 tasks). `ui/feed` passed before that merge, and `ci` runs it again. `tools/template` starts all three families through `tools/world`. The publishers have no user on `main` yet, so they were tried once in a case that wasn't kept: two editions published and three entries placed through them.

**Contract changes, and who must act:** nobody. `canon merged --dry-run` raises no notice; `Inbox`, `PublicDocket` and `Datasets` are the types they were. The lines stand in `owed/w5-starts.md`.

**The technical decisions, for harvest map §6**

> **The pieces of wave 5 are started before their code moves, and tests start each of the three families by one starter** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; none of it Bob's words). For items 528 and 529. (1) `slice/public-docket` and `intake/inbox` have a start that is given the old package's handle and answers it; `substrate/datasets` and `substrate/patterns` have a declaration and readings, and no start. *Tradeoff:* until the code lands the compiler can't tell a new handle from the old. (2) What a start will take that can't be given truly today is left out and named in `w5-starts.md`: the docket's two readers of bytes and archives, and the inbox's waiting files, their forgetter, the secret key and the hold on its items. *Tradeoff:* the root and three starters change with each landing. (3) Each starter is a package beside `tools/world`, since Turborepo refuses the circle. *Tradeoff:* three packages more. (4) A starter asks for what the start needs today, so four fields that the landings drop (`provenance`; `entities`, `organisations`, `contribute`) stay asked for until the worlds next change. *Tradeoff:* dead fields for a while, but no world is opened for a landing. (5) The publishers of four packages' tests, and those of `tools/world`, become one module, which takes the document an entry brings and doesn't use it yet. *Tradeoff:* a wrong one is found only at the landing. (6) The users of the three families move in one chain of three jobs, not seven, since six of the nine worlds stand in all three lists. *Tradeoff:* larger jobs, and no family's users can go alone.

**Left open:** what the next two units and the three landings do, in `owed/w5-starts.md`. No question for Bob. No known fault.

**Open notices this branch does not touch** (item 533). It adds starts, and changes nothing that these speak of.

- `slice/public-docket`, of the landing that brings the code: npjqhxfv2, n6xpdrayy, n8gypw6h2, n924j4j3c, n99131cye, nbthb9zfe, ne2ryfg5h, ne6jft954, nfrw68r1t, nq36z96t9, nysb1r2bp
- `intake/inbox`, of the landing that brings the code: n9ks6g4d0, nqbtwf5qa, nvfwbefak, n10v7b8rm, ndsvsgqpd, nqfwknevb
- `substrate/datasets`, of the landing that brings the code: n2n9ej6c5, n44apypv8, n46wqw990, n6tjmc8wr, n78rwdxzc, n8cqkrfzw, n979vfyja, na9vnnxyt, nayx4t236, nb2cdt3b2, nb986j06m, nbcwhmfn3, nbr4ys1fq, ncsj2p48f, nfpwtpw27, ngcm603sk, ngw53zsdm, nhbd0thkh, nj3kqzbch, nm2t2rxy9, nng103gfx, npy4f8wne, nqd81bggp, nr75k3ggb, nsyt1bsdt, nt2bbcdet, nty1n0r68, nyzbget3m, nzdr2s013
- `app/plane`, of the two kinds of a team's copy, whose own jobs change how tables travel: n2ajsad55, npkpqvx27
- On packages it only uses, each a flaw or a changed requirement of that package, for its own job:
  - `kernel/ops`: nhn74j751
  - `kernel/store`: n7amrn1aa, nth26ce81
  - `slice/publication`: n66wnxbqy, n8a83rg7f, n2vk7fsz0, n4v0831jb, njm2e91yz, n7h0qgxn4
  - `slice/case-facts`: njmxs004w
  - `intake/capture`: n37hemscx
  - `intake/sources`: n4hm1vaqs
  - `substrate/analysis`: n72b7t8zg, na2d546sp, nknvvhfdr, nzw153r66, n1wwcd62w
  - `substrate/money`: nppthsxwd
  - `found/calc`: nyx6sqxfa
  - `slice/public-read`: njxj772mg, nacj7yq2f
  - `slice/inquiry`: nsebscrpg, n67v3w6ae, ne355a6s9, nnc7r9c5w
  - `slice/content`: nc9mbjwqb
  - `slice/export`: n3f7kadte, n3vnae3ns, ng9whkjat, nmdz5sztv
  - `slice/registers`: nnzb0y2g2
  - `slice/restore`: neqnpx95g, nzk02016z
  - `slice/case-document`: nacsc5zn1, npm2gc6pc

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
