# The discussion session: handoff

As of 26 December 2026, 15:30 UTC, `main` at pull request 877 (876 is open), by **Arch #15** (`session_018BhcecBZ1pkGVq7eACfatw`). One page, replaced whole each time. How the session works stands in [`DISCUSSION.md`](DISCUSSION.md); how the port stood when it changed accounts, what is written on which branch and what comes next, in [`HANDOFF.md`](HANDOFF.md).

## The sessions

- **Port #22** (`session_018Bhceer4LJ92To82zpmQx6`): the port, in the order of `HANDOFF.md`. The units A, C, D and F are on `main`; B is on its branch. **Units I to M** mend one fault in 14 packages: each keeps what it read of a document that is expunged (item [870](rulings/870.md)). Unit I has `substrate/calendar`, and `naaxp5a7b` with it.
- **Port B #1** (`session_018BhcegKj1EgVTmKtMV5wac`), begun on Bob's "Start Port B" (typed 26 December). Asked whether it may take unit N and later small repairs that Arch assigns, he typed the same day: "Let Port B take repairs". *Done:* H (874), g1 (869), the build cache (877). *Its list now:* E with N, in 876, open; g2, a kind of standard whose text is kept, in `tools/world`; `n41ymbjzx`; `net9gvh81`.
- **The order of merges is Arch's.** Bob typed on 26 December: "You make the decisions about what to merge first". The order given: what is ready goes, and one that failed `ci` holds nobody up; of two that are ready, first the main chain, then a repair that something waits for, then one that exposes something, then the rest; a change of the kernel when no piece of the chain is ready.
- **Arch #15 alone watches both, and the two don't write to each other.** Bob, typed the same day: "Arch will be the sole session watching both".

## What isn't in the repository

- **Bob's saved private rules,** in his own user instructions; they are never committed. If your context has none, ask him before you start.
- **The environment's settings,** which Bob makes; ask for no value in chat. What they are and how to test them: [`setup/README.md`](setup/README.md). Without the canon nothing can be folded.
- **The port state page,** a private artifact (slug `66f82dc2-d3b2-4aed-9038-7ba90232b7a4`; an older one of the same name, `15140722-35c1-4861-866d-d96e906bc28d`, is of 24 December). If you can't update it, make a new one from [`port-state-notes.md`](port-state-notes.md).

## To do first

1. `npm ci` in `tools/canon`, and see that the canon answers.
2. Look for new answers: `canon questions answered --json`, by `answered_at`. All of his up to 03:38:54 UTC on 26 December are recorded, folded and marked applied; `q8bgcn5hw` and `q0vwmc08p` are recorded (436, 491) and only not marked. What his answers ask of code and papers: [`bob-25-dec-late.md`](../engineering/slices/port/owed/bob-25-dec-late.md).
3. **Next free item: 875.** You give the numbers out. Every porting pull request merged up to 877 is numbered, or holds no decision of its own: 868 to 871, 873 to 875 and 877 are items [866](rulings/866.md) to [873](rulings/873.md), and 872 is a document. Next is 876, with its item's text in its description.
4. With `slice/projects` comes a decision made already, by Port #20: an instance whose amount is known to lie outside a need's bounds is no instance of that need.
5. Fold for the port when it asks.

## Where the port stands

Every contract is on `main`, in its package or on paper, and folded. Read on `main` at 877. What is written on branches stands in [`HANDOFF.md`](HANDOFF.md).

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
- `n41ymbjzx` (`slice/content`, `readContent`): the assistant is given the words of a standard whose text is kept inside the team (`5cajqx`). It exposes something. Port B.
- `net9gvh81` (`slice/answer-check`, `checkAnswer`): a part of a sentence passes though its source takes it back in words that no list has. Port B, before `slice/assistant` lands.
- `naaxp5a7b` (`substrate/calendar`, `readProgression`): a flow's basis is shown to a member who may not see the document it cites. Port #22, unit I.

**Not gone through:** whether the packages above the substrate refuse a reason that begins with a web address where nothing can cut it later (item [790](rulings/790.md)).

## With Bob

**No question is open in the viewer,** as of 26 December, after `q3d2dba66` (item [874](rulings/874.md)).

- **The blind reader over `slice/answer-check`** is settled: he typed "Run the blind reader" to Port #21 (as its list on `claude/p21-scratch` has it), and it was made for 854. The last mend after it, 33ce251a5, is read by unit D's own blind checker, so nothing more is asked of him.
- **No cut waits for his eye.** *Not drawn:* `intake/capture`, `slice/find`, `slice/contradiction` and the paper of `slice/determinations` have no room for an addition, nor has `intake/interpretation`. Each drawing goes to him first (528).
- **Approved, waiting for his word to start:** measuring the folding once, on some 40 rulings (527).
- **Not decided:** one reading across all packages, for what can't be undone, before a first team uses Civicsmith; whether a design may propose simpler rules to him where one rule makes dozens of cases; `canon notices --below` as a part of `ci` (531).
- **From before:** deleting the branches of the thrown-out packages; a lawyer for the starter letters; an OpenAI account; the pass marks; the signing keys; the procedure guides.
