# The discussion session: handoff

As of 26 December 2026, 08:40 UTC, `main` at pull request 862, by **Arch #14** (`session_01RAN5ekVz9tdMj8r4f1MeQU`), for **Arch #15, on another account**, which Bob starts from this page. One page, replaced whole each time. How the session works stands in [`DISCUSSION.md`](DISCUSSION.md); where the port stands, what is written on which branch and what comes next, in [`HANDOFF.md`](HANDOFF.md).

**No session of the old account can be reached.** Arch #14 and Port #21 (`session_01RAN5ejo7mHJp7qf4ztwgAs`) have ended; write to neither. The next porting session's id comes from Bob. He moved the work, typed to Port #21 at 06:45 UTC: "Complete the development work that has already started then stop so that development can be moved to another account."

## What isn't in the repository

- **Bob's saved private rules.** He brings them in his own user instructions; they are never committed. If your context has none, ask him before you start.
- **The environment's settings,** which Bob makes; ask for no value in chat. For the canon: the variables `CANON_URL`, `CANON_TOKEN` (a placeholder) and `NODE_USE_ENV_PROXY`, its Worker's host allowed, and its session token as a network secret for that host ([`tools/canon/README.md`](../../tools/canon/README.md)). Also the token for Cloudflare, the administration token (`CLAUDE.md`), and GitHub for both repositories. Step 0 of [`NEXT-SESSION-PROMPT.md`](NEXT-SESSION-PROMPT.md) says how to try them. Without the canon nothing can be folded.
- **The port state page,** a private artifact of the old account (slug `80684570-1eb9-48b5-8d60-240d733b95a1`). If you can't open or update it, make a new one from [`port-state-notes.md`](port-state-notes.md); Bob can give you the old one's source text.

## To do first

1. `npm ci` in `tools/canon`, and see that the canon answers.
2. Look for new answers: `canon questions answered --json`, by `answered_at`. All of his up to 03:38:54 UTC on 26 December are recorded, folded and marked applied; `q8bgcn5hw` and `q0vwmc08p` are recorded (436, 491) and only not marked. What his answers ask of code and papers: [`bob-25-dec-late.md`](../engineering/slices/port/owed/bob-25-dec-late.md).
3. **Next free item: 866.** You give the numbers out. Every porting pull request merged up to 862 is numbered, or holds no decision of its own; 850 to 862 are items [848](rulings/848.md) to [865](rulings/865.md) (851 and 856 are documents). Number each one merged after 862.
4. With `slice/projects` comes a decision made already, by Port #20: an instance whose amount is known to lie outside a need's bounds is no instance of that need.
5. Fold for the port when it asks.

## Where the port stands

Every contract is on `main`, in its package or on paper, and folded. Read on `main` at 862. What is written on branches stands in [`HANDOFF.md`](HANDOFF.md).

| Wave | Code on `main` | No code on `main` yet |
|---|---|---|
| 1 to 11 | all | |
| 12 | `project-stances`, `project-journal` | `projects` |
| 13 | `case-evidence` | `case-checks`, `case-preparation` |
| 14 | | `determinations`, `success-records`, `action-keeping`, `action`, `litigation-holds`, `action-dates` |
| beside them | `answer-check`, `run-kinds`, `run-web` | `case-signing`, `escalation`, `filings` (one file of phrasings alone), `counsel-packets`, `plans`, `plan-replies`, `assistant` |

**The order of work,** the session's and not his words: the waves first; flaws that block no wave come behind them, unless one can lose or expose something.

**Court orders are out,** in papers, canon and code ([`court-orders.md`](../engineering/slices/port/owed/court-orders.md)). One document that is unlawful to possess may still be destroyed in a published case ([772](rulings/772.md)). `q9v5vr4zg`, `qpbfggyy6`, `qb8436jb9` and `qd8st048v` are settled, and no prompt may call them open.

## Folds

**Two wait for code to land:** `8tgk19` is retired with `slice/litigation-holds`, `pwvwan` with `slice/escalation`. `thntxt` goes with `slice/assistant`. Still true as worded, "not built": `8fe7av`, `wp95fe`, `1a76ee`, `nj9e72`.

**To make one:** the port says when a family wants it, and one worker makes it from the family's page under `port/owed/`, before the first piece lands. Read each entry again first, since a fold sets its whole text; `canon fold <file> --as architect --by "<session>"`; `canon package-keys <folder>` for each package whose list it makes out of date; name the change in its item; `canon applied <question> <change> --as architect`. The models are `fold-529-*`.

**Notices owed that have no job:**

- `kernel/store` (`n2qfkhbnv`, `ne7nsrbde`, `ntzaj0qr3`), `kernel/record` (`ndmq0sjcq`, `nm7pws44q`) and `kernel/record-forms` (`ne47fm3ct`, `nfgc61zfm`) still name a court's order over something published. No code gives that ground. They wait until those contracts are next opened.
- `slice/answer-check` (`nv5kt4fz5`): two true sentences are withheld, one with a wrong reason, and a sentence with a broken end passes.
- `substrate/time` (`ntw3924qd`): nobody is told that an event's date went with an expunged document. `slice/docket-signing` (`nf4ymd91k`): a response can be listed twice after a copy is put back.
- **With no notice yet:** the telephone number below; and in `slice/docket`, an owner isn't told that a response filed again was withdrawn once (item [849](rulings/849.md) (3)).

**Not gone through:** whether the packages above the substrate refuse a reason that begins with a web address where nothing can cut it later (item [790](rulings/790.md)).

## With Bob

**No question is open in the viewer,** as `canon questions` said at 08:35 UTC on 26 December.

- **To put to him in chat:** may one more blind reader go over `slice/answer-check` before `slice/assistant` is written? Arch #14 recommends it. The last reading, asked of him in chat, was made for 854: Port #21's own list has him typing "Run the blind reader", which stands in no ruling. It had 21 findings; of 88 sentences then tried on the mends, 13 false ones passed; and the last mend, 33ce251a5, was read by no blind reader (item [858](rulings/858.md)).
- **A flaw to mend,** by Arch #14's reading of his words that a person's number "must never be published" ([756](rulings/756.md)): a telephone number followed by two or three digits after the same sign, as "555-0100-12", passes for a parcel's number, so it isn't covered in a draft or a published copy (item [840](rulings/840.md)). `found/jurisdictions` has no notice of it; raise one.
- **No cut waits for his eye.** *Not drawn:* `intake/capture`, `slice/find`, `slice/contradiction` and the paper of `slice/determinations` have no room for an addition, nor has `intake/interpretation`. Each drawing goes to him first (528).
- **Approved, waiting for his word to start:** measuring the folding once, on some 40 rulings (527).
- **Not decided:** one reading across all packages, for what can't be undone, before a first team uses Civicsmith; whether a design may propose simpler rules to him where one rule makes dozens of cases; `canon notices --below` as a part of `ci` (531).
- **From before:** deleting the branches of the thrown-out packages; a lawyer for the starter letters; an OpenAI account; the pass marks; the signing keys; the procedure guides.
