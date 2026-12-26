# The discussion session: handoff

As of 26 December 2026, 16:50 UTC, `main` with every pull request up to 889 but 883, 887 and 888, which are open, by **Arch #15** (`session_018BhcecBZ1pkGVq7eACfatw`). One page, replaced whole each time. How the session works stands in [`DISCUSSION.md`](DISCUSSION.md); how the port stood when it changed accounts, what is written on which branch and what comes next, in [`HANDOFF.md`](HANDOFF.md).

## The sessions

- **Port #22** (`session_018Bhceer4LJ92To82zpmQx6`): the port, in the order of `HANDOFF.md`. The units A, C, D, F and I are on `main`. *Its list now:* `slice/projects` (887, open), then `slice/case-checks` and `slice/case-preparation`; unit B with O, then `slice/success-records`; K by itself; J, L and M together, later. **Units J to M** mend one fault in the 13 packages left: each keeps what it read of a document that is expunged (items [870](rulings/870.md) and [877](rulings/877.md), which gives them `whenExpunged`).
- **Port B #1** (`session_018BhcegKj1EgVTmKtMV5wac`), begun on Bob's "Start Port B" (typed 26 December). Asked whether it may take unit N and later small repairs that Arch assigns, he typed the same day: "Let Port B take repairs". *Its list now:*
  - 883, a standard whose text is kept inside the team, in `slice/determinations`: open, with `nn1h913mj`;
  - S, `n41ymbjzx`: 888, open;
  - item [882](rulings/882.md), a correction told from a later edition, by [its page](../engineering/slices/port/owed/882-correction-or-edition.md): after 888 and Port #22's unit K, since all three change `substrate/norms`;
  - one unit for the seven notices on texts kept inside the team, with `n21zcw8gs`;
  - `nrbh5qnw7`.
- **The order of merges is Arch's.** Bob typed on 26 December: "You make the decisions about what to merge first". The order given: what is ready goes, and one that failed `ci` holds nobody up; of two that are ready, first the main chain, then a repair that something waits for, then one that exposes something, then the rest; a change of the kernel when no piece of the chain is ready.
- **Arch #15 alone watches both, and the two don't write to each other.** Bob, typed the same day: "Arch will be the sole session watching both".

## What isn't in the repository

- **Bob's saved private rules,** in his own user instructions; they are never committed. If your context has none, ask him before you start.
- **The environment's settings,** which Bob makes; ask for no value in chat. What they are and how to test them: [`setup/README.md`](setup/README.md). Without the canon nothing can be folded.
- **The port state page,** a private artifact (slug `66f82dc2-d3b2-4aed-9038-7ba90232b7a4`; an older one of the same name, `15140722-35c1-4861-866d-d96e906bc28d`, is of 24 December). If you can't update it, make a new one from [`port-state-notes.md`](port-state-notes.md).

## To do first

1. `npm ci` in `tools/canon`, and see that the canon answers.
2. Look for new answers: `canon questions answered --json`, by `answered_at`. All of his up to 16:44:57 UTC on 26 December are recorded, and folded where the canon had to change. `q8bgcn5hw`, `q0vwmc08p`, `q3d2dba66`, `q6r65kz10` and `qa6bjj7rd` (436, 491, 874, 875, 881) are only not marked applied; for the last three nothing was folded. What his answers ask of code and papers: [`bob-25-dec-late.md`](../engineering/slices/port/owed/bob-25-dec-late.md).
3. **Next free item: 885.** You give the numbers out. Every porting pull request merged so far is numbered, or holds no decision of its own: 886 and 889 are items [883](rulings/883.md) and [884](rulings/884.md). Next are 883, 887 and 888, each once it has merged, with its item's text in its description.
4. With `slice/projects` comes a decision made already, by Port #20: an instance whose amount is known to lie outside a need's bounds is no instance of that need.
5. Fold for the port when it asks.

## Where the port stands

Every contract is on `main`, in its package or on paper, and folded. Read on `main` after 886. What is written on branches stands in [`HANDOFF.md`](HANDOFF.md).

| Wave | Code on `main` | No code on `main` yet |
|---|---|---|
| 1 to 11 | all | |
| 12 | `project-stances`, `project-journal` | `projects` |
| 13 | `case-evidence` | `case-checks`, `case-preparation` |
| 14 | `determinations` | `success-records`, `action-keeping`, `action`, `litigation-holds`, `action-dates` |
| beside them | `answer-check`, `run-kinds`, `run-web` | `case-signing`, `escalation`, `filings` (one file of phrasings alone), `counsel-packets`, `plans`, `plan-replies`, `assistant` |

**The order of work,** the session's and not his words: the waves first; flaws that block no wave come behind them, unless one can lose or expose something.

**Court orders are out,** in papers, canon and code ([`court-orders.md`](../engineering/slices/port/owed/court-orders.md)). One document that is unlawful to possess may still be destroyed in a published case ([772](rulings/772.md)). `q9v5vr4zg`, `qpbfggyy6`, `qb8436jb9` and `qd8st048v` are settled, and no prompt may call them open.

## Folds

**Two wait for code to land:** `8tgk19` is retired with `slice/litigation-holds`, `pwvwan` with `slice/escalation`. `thntxt` goes with `slice/assistant`. Still true as worded, "not built": `8fe7av`, `wp95fe`, `1a76ee`, `nj9e72`.

**To make one:** the port says when a family wants it, and one worker makes it from the family's page under `port/owed/`, before the first piece lands. Read each entry again first, since a fold sets its whole text; `canon fold <file> --as architect --by "<session>"`; `canon package-keys <folder>` for each package whose list it makes out of date; name the change in its item; `canon applied <question> <change> --as architect`. The models are `fold-529-*`.

**Notices owed,** beside those that `HANDOFF.md` gives a unit:

- `n7frxafb7` (`slice/project-journal`, `bringJournal`): an owner who begins a project from another isn't told of a milestone that stayed behind (item [862](rulings/862.md) (5), a fault by [526](rulings/526.md)). It goes with `slice/projects`, and is mended before that lands.
- `n41ymbjzx` (`slice/content`, `readContent`): the assistant is given the words of a standard whose text is kept inside the team (`5cajqx`). It exposes something. 888 closes it, and names the notices on other packages with the same flaw.
- `nrbh5qnw7` (`slice/docket-signing`, `Owed`): what a docket entry did that a copy put back lacks is told as sure (item [876](rulings/876.md)). Port B.
- `ng4zddcz1` (`kernel/record`, `bundleHistory`): the content read out of a document purged right after its expunging stays, shown to nobody (item [877](rulings/877.md)). On neither port's list yet.

**Not gone through:** whether the packages above the substrate refuse a reason that begins with a web address where nothing can cut it later (item [790](rulings/790.md)).

## With Bob

**No question is open in the viewer,** as of 26 December, 16:50 UTC, after `qa6bjj7rd` and `qprj4920v` (items [881](rulings/881.md) and [882](rulings/882.md)).

- **No cut waits for his eye.** *Not drawn:* `intake/capture`, `slice/find`, `slice/contradiction` and the paper of `slice/determinations` have no room for an addition, nor has `intake/interpretation`. Each drawing goes to him first (528).
- **Not decided:** one reading across all packages, for what can't be undone, before a first team uses Civicsmith; whether a design may propose simpler rules to him where one rule makes dozens of cases; `canon notices --below` as a part of `ci` (531).
- **From before:** deleting the branches of the thrown-out packages; a lawyer for the starter letters; an OpenAI account; the pass marks; the signing keys; the procedure guides.
