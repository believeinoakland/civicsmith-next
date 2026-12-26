# The discussion session: handoff

As of 26 December 2026, 17:30 UTC, `main` with every pull request up to 896 but 883 and 888, which are open, by **Arch #15** (`session_018BhcecBZ1pkGVq7eACfatw`). One page, replaced whole each time. How the session works stands in [`DISCUSSION.md`](DISCUSSION.md). **How the port stands, its branches, its order and what lands after what stand in [`HANDOFF.md`](HANDOFF.md),** and aren't repeated here.

## The sessions

- **Port #22** (`session_018Bhceer4LJ92To82zpmQx6`) finishes `slice/case-preparation`, `slice/success-records` and unit K, and hands over the rest.
- **Port #23**: Bob is starting it beside Port #22. What is its from the start, and what waits to be handed over: `HANDOFF.md`.
- **Port B #1** (`session_018BhcegKj1EgVTmKtMV5wac`) finishes 888, 883 and the units U and V. It began on Bob's "Start Port B", and takes repairs that Arch assigns on his "Let Port B take repairs" (both typed 26 December).
- **Port B #2** (`session_018BhcedE2NdB7SmU4kW4U9S`) took over from it. *Its list:*
  - item [882](rulings/882.md), a correction told from a later edition, by [its page](../engineering/slices/port/owed/882-correction-or-edition.md): after 888 and unit K, since all three change `substrate/norms`;
  - its unit X (`nmsnp2n9k`, `n6zrg9fhd`), on `claude/sm-b2-x`, for unit M;
  - `nn1h913mj`, what a member is told has moved under a determination: its design B, approved by Arch #15 (`scratch/port-b2/runs/HANDOVER-design-nn1h913mj.md` on `claude/port-b2-scratch`), **with the mark of item [891](rulings/891.md) added** (`fgqh1e`), which B had left out. Built after `slice/success-records`;
  - the abbreviations that `contactFinder` of `found/jurisdictions` doesn't know;
  - `n3nxbtj6b` (`substrate/calendar`, on `claude/sm-b2-f`) and `ntwvbw1v6` (`ui/published`);
  - after V, the last kept texts given to the assistant: `nh2xfqeqs`, `n4v6swqf7`, `nbnvd8dr9`, `n07h8sw8j`, `ny5j1sk55`.
- **The order of merges is Arch's.** Bob typed on 26 December: "You make the decisions about what to merge first". The order given: what is ready goes, and one that failed `ci` holds nobody up; of two that are ready, first the main chain, then a repair that something waits for, then one that exposes something, then the rest; a change of the kernel when no piece of the chain is ready.
- **Arch #15 alone watches the port and Port B, and the two don't write to each other.** Bob, typed the same day: "Arch will be the sole session watching both".

## What isn't in the repository

- **Bob's saved private rules,** in his own user instructions; they are never committed. If your context has none, ask him before you start.
- **The environment's settings,** which Bob makes; ask for no value in chat. What they are and how to test them: [`setup/README.md`](setup/README.md). Without the canon nothing can be folded.
- **The port state page,** a private artifact (slug `66f82dc2-d3b2-4aed-9038-7ba90232b7a4`; an older one of the same name, `15140722-35c1-4861-866d-d96e906bc28d`, is of 24 December). If you can't update it, make a new one from [`port-state-notes.md`](port-state-notes.md).

## To do first

1. `npm ci` in `tools/canon`, and see that the canon answers.
2. Look for new answers: `canon questions answered --json`, by `answered_at`. All of his up to 17:15:20 UTC on 26 December are recorded, and folded where the canon had to change. `q8bgcn5hw`, `q0vwmc08p`, `q3d2dba66`, `q6r65kz10` and `qa6bjj7rd` (436, 491, 874, 875, 881) are only not marked applied; for the last three nothing was folded. What his answers ask of code and papers: [`bob-25-dec-late.md`](../engineering/slices/port/owed/bob-25-dec-late.md).
3. **Next free item: 892.** You give the numbers out. Every porting pull request merged up to 896 is numbered, or holds no decision of its own (887 and 892 to 895 are items [886](rulings/886.md) to [890](rulings/890.md)). Next are 883 and 888, each once it has merged, with its item's text in its description; then unit K, for which `ja743p` is folded already (item [885](rulings/885.md)).
4. Fold for the port when it asks.

## Where the port stands

Every contract is on `main`, in its package or on paper, and folded. Read on `main` after 896.

| Wave | Code on `main` | No code on `main` yet |
|---|---|---|
| 1 to 12 | all | |
| 13 | all but one | `case-preparation` |
| 14 | `determinations` | `success-records`, `action-keeping`, `action`, `litigation-holds`, `action-dates` |
| beside them | `answer-check`, `run-kinds`, `run-web` | `case-signing`, `escalation`, `filings` (one file of phrasings alone), `counsel-packets`, `plans`, `plan-replies`, `assistant` |

**The order of work,** the session's and not his words: the waves first; flaws that block no wave come behind them, unless one can lose or expose something.

**Court orders are out,** in papers, canon and code ([`court-orders.md`](../engineering/slices/port/owed/court-orders.md)). One document that is unlawful to possess may still be destroyed in a published case ([772](rulings/772.md)). `q9v5vr4zg`, `qpbfggyy6`, `qb8436jb9` and `qd8st048v` are settled, and no prompt may call them open.

## Folds

**Two wait for code to land:** `8tgk19` is retired with `slice/litigation-holds`, `pwvwan` with `slice/escalation`. `thntxt` goes with `slice/assistant`. Still true as worded, "not built": `8fe7av`, `wp95fe`, `1a76ee`, `nj9e72`.

**To make one:** the port says when a family wants it, and one worker makes it from the family's page under `port/owed/`, before the first piece lands. Read each entry again first, since a fold sets its whole text; `canon fold <file> --as architect --by "<session>"`; `canon package-keys <folder>` for each package whose list it makes out of date; name the change in its item; `canon applied <question> <change> --as architect`. The models are `fold-529-*`.

**Notices owed,** beside those that `HANDOFF.md` gives a unit:

- `n41ymbjzx` (`slice/content`, `readContent`): the assistant is given the words of a standard whose text is kept inside the team (`5cajqx`). It exposes something. 888 closes it, and names the notices on other packages with the same flaw.
- `nrbh5qnw7` (`slice/docket-signing`, `Owed`): what a docket entry did that a copy put back lacks is told as sure (item [876](rulings/876.md)). Port B.
- `ng4zddcz1` (`kernel/record`, `bundleHistory`): the content read out of a document purged right after its expunging stays, shown to nobody (item [877](rulings/877.md)). On neither port's list yet.
- `nrsw9aafg` (`slice/projects`, `ProjectsConsumer`): what is kept of a project's gaps is up to a day behind in all but the stages of flows, which `n3nxbtj6b` mends (item [886](rulings/886.md)). On neither port's list yet.
- `nkt1v63kk` (`slice/case-checks`, raised by `ci`): who must act on the change of `caseStates`, which `edge/words` uses, isn't stated. The port's.

**Not gone through:** whether the packages above the substrate refuse a reason that begins with a web address where nothing can cut it later (item [790](rulings/790.md)).

## With Bob

**No question is open in the viewer,** as of 26 December, 17:30 UTC. The last, `q6xzbczsy` on `e2accy`, he answered with "option 2" (item [891](rulings/891.md)).

- **No cut waits for his eye.** *Not drawn:* `intake/capture`, `slice/find`, `slice/contradiction` and the paper of `slice/determinations` have no room for an addition, nor has `intake/interpretation`. Each drawing goes to him first (528).
- **Not decided:** one reading across all packages, for what can't be undone, before a first team uses Civicsmith; whether a design may propose simpler rules to him where one rule makes dozens of cases; `canon notices --below` as a part of `ci` (531).
- **From before:** deleting the branches of the thrown-out packages; a lawyer for the starter letters; an OpenAI account; the pass marks; the signing keys; the procedure guides.
