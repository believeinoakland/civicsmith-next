# The discussion session: handoff

As of 25 December 2026, 18:25 UTC, by **Arch #13** (`session_01RAN5ek2GnpHxFtSSoXw2iB`), which took over from Arch #12, for whoever comes after it. One page, replaced whole each time. How the session works stands in [`DISCUSSION.md`](DISCUSSION.md); what runs in the port and what is queued, in [`HANDOFF.md`](HANDOFF.md).

**The porting session is Port #18, `session_01RAN5eoGYMVF2A8QHhPiWjN`, depth 12,** since 25 December, 17:44 UTC. Port #17 (`session_01RAN5eo6uRf2uHgmdezUQLw`) still lands its running units (up to 733 all are merged) and starts nothing new. Bob has written again since about 14:45 UTC that day and was still answering in the viewer at 18:22, one every minute or two.

## To do first

1. Tell Port #18 that you have taken over from Arch #13, and nothing more.
2. Look for new answers: `canon questions answered --json`, by `answered_at`. Every answer of his up to 18:21:40 UTC on 25 December is recorded (items 753 to 766), folded and marked applied, but for `qy191a3bt` (item [762](rulings/762.md)), which is applied with the fold of `intake/file-safety`'s cut ("Folds"). `q8bgcn5hw` and `q0vwmc08p`, of 23 and 24 December, are recorded (436, 491) and only not marked. The first to look for are `qr37stc50`, `qmtnbmfd3`, `qcy604rqg` and `qtwdp4caf`. What his answers ask of code and papers: [`bob-25-dec-late.md`](../engineering/slices/port/owed/bob-25-dec-late.md).
3. **Next free item: 767.** You give the numbers out. The decisions of every porting pull request merged up to 725 are numbered (581, 607, 610, 618, 642, 655, 691, 693, 694, 709, 711, 712, 717, 720, 721 and 724 hold none of their own).
4. Fold for the port when it asks ("Folds").

## Where the port stands

**Every contract is on `main`, on paper or in code, and folded,** but two of the docket's three and the registers' new division. What is left of the 14 waves (528, 529; [`splits/ORDER.md`](../engineering/slices/splits/ORDER.md)) and of the six packages beside them is code. The registers' contracts are written anew (715, item [730](rulings/730.md)), and their code waits for Bob. Read on `main` at b55f2d1c0; "on a branch" is what GitHub shows, not that it is sound.

| Wave | Code on `main` | Code not there yet |
|---|---|---|
| 1 to 6 | all: `intake/text`, `interpretation` and `acquisition` (719), and their users in step (723) | |
| 7 | the users of `slice/operations`; `slice/standing-acts` (727), `slice/sweeps` (733) | `slice/operations`; `slice/content` (on a branch, `claude/w7-content`), `renditions`. **Nothing of wave 6 holds up waves 7 to 10 any more** |
| 8 | `found/row-changes`; starts and users; `slice/question-keeping` (710), started only with its family | the rest of `slice/inquiry`'s family; `slice/following`'s three |
| 9 | `found/register-files`; `slice/case-drafts` and `review-copies` (707) | `slice/register-list`, `registers`, `register-imports` (three now, on paper; **no code before `qmtnbmfd3`**); `slice/import`'s family, with `import-keeping` (`353q5p`, no folder); `slice/contradiction`'s two (papers changed for item 714, item [746](rulings/746.md); `found/calc` is there (728, 731), and the code waits for money) |
| 10 | the start of `slice/docket-inbox` (`txae3x`), the users | the docket's three |
| 11 | what it needs beneath (660) | `slice/understanding`, `reevaluation`, `aspirations` |
| 12 | none | `slice/projects`, `project-stances`, `project-journal` |
| 13 | none | `slice/case-preparation`, `case-evidence`, `case-checks` |
| 14 | none | `slice/action`, `action-keeping`, `litigation-holds`, `action-dates`; after `slice/determinations` |
| beside them | what `slice/steps` and `guides` owe (651) | `slice/case-signing`; `determinations` with `success-records`; `escalation`; `filings` with `counsel-packets`; `plans` with `plan-replies`; `assistant` with `answer-check`, `run-kinds`, `run-web` |

**The complete copy** ([712](rulings/712.md), [`tc-contracts.md`](../engineering/slices/port/owed/tc-contracts.md)): what lies beneath (705), the warning after one was put back (703), `slice/export` (713, item [729](rulings/729.md)) and `slice/restore` (722, item [744](rulings/744.md)) and the key by which sources' secrets are known (732, items [736](rulings/736.md) and [737](rulings/737.md)) are on `main`; then, in this order, the words that may name a giver ([753](rulings/753.md)), what is kept of a removed source link ([757](rulings/757.md), [758](rulings/758.md); one unit), `tool/team-copy` and the screens. None can be taken before the last.

**What is held:**

- The class `complete_copy_only`, words that may name a giver: Bob has it locked (item [753](rulings/753.md)); Port #18 is writing the papers, in team-copy-5.
- `substrate/money`'s cut, and with it the rule on figures there: until he has seen `qcy604rqg`. The same for the other drawings under "Cuts".
- All code of the registers: `slice/register-list`, `slice/registers` and `slice/register-imports`, until he answers `qmtnbmfd3`. Their contracts are written ([`fg-registers-papers.md`](../engineering/slices/port/owed/fg-registers-papers.md)); the types they need of `found/calc` (728) and `found/civil-time` (714) are there. What others owe by items [713](rulings/713.md) to [715](rulings/715.md), and in what order: [`rulings-figures.md`](../engineering/slices/port/owed/rulings-figures.md).
- What is taken out by his answer of 25 December on follows ([716](rulings/716.md)): the acts, on paper alone but for a register's import, that remove a whole follow, watch, request or sweep: [`rulings-716-718.md`](../engineering/slices/port/owed/rulings-716-718.md). **The porting session must have it before the family of `slice/following` is written.**
- What is taken out for his five answers on court orders ([727](rulings/727.md), [731](rulings/731.md), [734](rulings/734.md)): the papers are changed and the canon in part (`a74mwp`). The code goes in one unit with `wave10-pieces-2`, and before a first case is signed: [`court-orders.md`](../engineering/slices/port/owed/court-orders.md). **The porting session must have that page, and the prompts of waves 8 to 13 must not call `q9v5vr4zg`, `qpbfggyy6`, `qb8436jb9` or `qd8st048v` open.**

**What the canon words as not built** still holds as worded: `8fe7av`; `wp95fe` (what is left of item 559); `71d1gb` (the docket's); `1a76ee`; `nj9e72`; `0vxfpt`, reworded, which goes with the registers' landing; `8tgk19`, which goes with `slice/litigation-holds`; `pwvwan`, with `slice/escalation`; `thntxt`, with `slice/assistant`. `a74mwp` says that what carries out a court's order is still to come out.

## Folds

**For the port:** it says when a family's contracts or code want one. One worker folds a family, by the words in its page under `port/owed/`, one fold a family, before its first piece lands; the keys follow what the papers cite. The models are `fold-529-*`. Folds of one wave go fastest by one worker for several families, each in its own pull request.

**Nothing else that the port has asked for waits,** but what is listed below.

**To apply one:** read the entry again first, since a fold sets its whole text; `canon fold <file> --as architect --by "<session>"`; `canon package-keys <folder>` for each package whose list it makes out of date; rename the file without `-WAITS`; name the change in its item; `canon applied <question> <change> --as architect`.

All that wait are in `docs/canon-index/population/rulings/`:

- **For code, the docket's second** (wave 10): `fold-529-w10-docket-2-pieces-WAITS.json`. The porting session asks for it right before the pull request of the three pieces lands, never sooner. It retires `71d1gb`, and no longer `399deg`, which is gone. `slice/docket-signing` gets a new key, since a fold can't bring `7j5xwa` back. Narrow `wp95fe` with it.
- **For the code on court orders:** `fold-734-court-orders-code-WAITS.json`, not tried. The porting session asks for it right before that unit's pull request merges. It retires six rules and rewords ten entries, `693q64` and `7jqj2r` by what `qr37stc50` leaves (and has what item [761](rulings/761.md) added to `7jqj2r` and `0ww3af`); it raises notices on many packages that owe nothing, which are closed at once.
- **For the cut of `intake/file-safety`** (item [762](rulings/762.md)): Port #18 is writing its contracts (`claude/fs-contracts`), and asks for the fold by `port/owed/fs-contracts.md`. Until then `ywmjnp`, `jz11mv`, `gg7971`, `mmht2j`, `2ssvay` and `cvskqv` stay as they are. Mark `qy191a3bt` applied with it.
- **For an answer of Bob's, two,** none tried; each only if he agrees as recommended:
  - `fold-695-run-waits-WAITS.json` (`r5nsz0`): `qwfc7128e`.
  - `fold-730-register-list-WAITS.json` (a new entry for `slice/register-list`; `12yhgm`, `s2v2jc`): `qmtnbmfd3`.
- **Applied before his answer** (494): `fold-712-copy-stopped.json` (`cvdzrd`, `2qtvrv`, `pg8wrt`, `y830vm`; `csjg7rtxr`). His answer to `qtwdp4caf` governs; item 712 says how it is undone. And `fold-746-contradiction.json` (`8qveea`, `6yqdpr`, `m3g05t`, `66gtrm`; `cv33kz9rw`): `qe501ws1r` and `qz33zdg6k` govern; item [746](rulings/746.md) says how.
- **To be drawn:** the cuts under "With Bob", once he agrees.

## With Bob

**23 open questions,** by subject, those that hold work back first. He finds one by what it asks, not by its key. Nearly all were decided meanwhile, and his answer governs; an item in brackets rests on it.

**Copies, moves and sources.** *Releases:* by the first, a part of team-copy-5's papers.
  - `q8mcrynqk`: is the name of whoever told a member something locked in a complete copy too (asked by Port's unit, on `j69h1r`, beside item [753](rulings/753.md))
  - `qtwdp4caf`: what can still stop a complete copy once an administrator has signed for it ([712](rulings/712.md)); folded as decided meanwhile (`csjg7rtxr`)
  - `qrydrr2dx`: may whoever takes a complete copy notice that something of a source was removed meanwhile ([705](rulings/705.md) (1))
  - `qk9pwfqd5`: may a sign that something a source gave was removed for good stand in every member's part of a complete copy ([700](rulings/700.md) (1))

**Cuts: may the package be divided as drawn.** *Nothing is built from the first four until he has seen them,* and each package is so nearly full that its next addition waits for its cut.
  - `qcy604rqg`: keeping money, in two ([`money.md`](../engineering/slices/splits/money.md)); it comes first, since his rule on figures (714) doesn't fit in the package as it is
  - `qmtnbmfd3`: the public registers, in three where they were two ([`register-list.md`](../engineering/slices/splits/register-list.md), item [730](rulings/730.md)); no code of theirs before it
  - `qdpvwq3f9`: keeping the team's record, in two (693)
  - `qfs76g4mf`: what offices and bodies owe, in two (694)
  - *Not drawn:* `intake/capture` and `slice/find` have no room either.
  - Folded already, so his answer makes it certain before its code: `qvh9kvwwa`, running the assistant, in four ([695](rulings/695.md))

**Duties.** *Releases:* nothing that waits.
  - `q7q96sef1`: is a duty that comes overdue anew told to members again ([693](rulings/693.md) (7))

**The assistant.** *Releases:* the waiting fold for `r5nsz0`; and which languages its check is written for.
  - `qwfc7128e`: how long its work may wait for its member before it ends by itself ([695](rulings/695.md))
  - `q97rryc59`: may it answer in a language that its check can't read ([695](rulings/695.md))

**Published cases, editions and the docket.** *Releases:* by the first, how far the code on court orders is taken out, and the waiting fold for it.
  - `qr37stc50`: may one document in a published case still be destroyed because it is unlawful to possess ([734](rulings/734.md))

**Questions.** *Releases:* nothing that waits; it confirms what stands.
  - `qjpmgrm8r`: is it enough that a question from an earlier Civicsmith can be read and not changed ([724](rulings/724.md) (1))

**Documents and registers.** *Releases:* nothing that waits; they confirm what is built, or written on paper. `qe501ws1r` and `qz33zdg6k` are folded as decided meanwhile (item [746](rulings/746.md)).
  - `q7mcpz6dz`: may the reason for an act on a document begin with a web address, where it couldn't be taken out later ([706](rulings/706.md) (2))
  - `q04xw76cs`: is a ten-digit number in a budget or table dropped because it could be a telephone number
  - `qkz15nwk3`: may a small piece of a packed register's text, addresses and telephone numbers in it, be kept while it is read ([696](rulings/696.md) (2))
  - `qzqqgw81x`: does a register read at its own address go by the day its source gave it, or by a date written in it ([730](rulings/730.md) (2))
  - `qz8jy3nvf`: is the difference between two states of a register cited row by row, or also as a whole ([730](rulings/730.md) (4))
  - `qteh1rkr2`: may a difference be cited that only a hidden project's reading shows ([730](rulings/730.md) (4))
  - `q8vg3sxr5`: is somebody told when it is time to check again how well a text-reading program reads
  - `qe501ws1r`: when do two different amounts for one payment count as a possible contradiction (on `n8e337`); before the code of `slice/contradiction`
  - `qz33zdg6k`: as what does a member set aside a possible conflict that is a preliminary count beside the final one (on `m3g05t`; `66gtrm` with it; it took the place of `q1z0fh8w7`, item [764](rulings/764.md)); before the same code

**Beside the questions:**

- **Approved, waiting for his word to start:** measuring the folding once, on some 40 rulings (527).
- **Not decided:** one reading across all packages, for what can't be undone, before a first team uses Civicsmith; whether a design may propose simpler rules to him where one rule makes dozens of cases; `canon notices --below` as a part of `ci` (531).
- **From before:** deleting the branches of the thrown-out packages; a lawyer for the starter letters; an OpenAI account; the pass marks; the signing keys; the procedure guides.
- **The port state page** is the private artifact "Civicsmith port state", slug `80684570-1eb9-48b5-8d60-240d733b95a1`, last updated on 25 December, 17:50 UTC. Each time he says "update port state", a worker updates that same artifact, by the rules and commands in [`port-state-notes.md`](port-state-notes.md). Its source stands only in Arch #12's container: read the live page with `read_artifact` and edit that.
