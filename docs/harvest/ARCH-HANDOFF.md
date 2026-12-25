# The discussion session: handoff

As of 25 December 2026, 20:57 UTC, by **Arch #13** (`session_01RAN5ek2GnpHxFtSSoXw2iB`), which took over from Arch #12, for whoever comes after it. One page, replaced whole each time. How the session works stands in [`DISCUSSION.md`](DISCUSSION.md); what runs in the port and what is queued, in [`HANDOFF.md`](HANDOFF.md).

**The porting session is Port #19, `session_01RAN5emo7ZpmN9Vde1ZVC14`, depth 13,** started by Bob on 25 December, 20:49 UTC, and it has taken over. It begins with reasons-1 (rw-1 to rw-3), obligation-forms-1-cut and reason-2-listed, and finishes `claude/w8-follow-readings` and `claude/w9-registers-pieces`. Port #18 (`session_01RAN5eoGYMVF2A8QHhPiWjN`) starts nothing new and lands only what it still has running: `claude/sp-6`, `claude/w8-question-family`, `claude/fg-money` with `claude/fg-money-sums`, `claude/fs-safe-views` and `claude/tc-screens`. Bob has written again since about 14:45 UTC that day; his last answer in the viewer is of 18:41, and three questions were raised after it ("With Bob").

## To do first

1. Tell Port #19 that you have taken over from Arch #13, and nothing more.
2. Look for new answers: `canon questions answered --json`, by `answered_at`. Every answer of his up to 18:41:13 UTC on 25 December is recorded (items 753 to 774), folded and marked applied, but for one that is applied with a later fold ("Folds"): `qr37stc50` (item [772](rulings/772.md)). `q8bgcn5hw` and `q0vwmc08p`, of 23 and 24 December, are recorded (436, 491) and only not marked. What his answers ask of code and papers: [`bob-25-dec-late.md`](../engineering/slices/port/owed/bob-25-dec-late.md).
3. **Next free item: 797.** You give the numbers out. The decisions of every porting pull request merged up to 725, and of 735, 739, 740, 742, 748, 749, 751 to 753, 755 to 759, 761, 762 and 764 to 769, are numbered; two are left out as not settled, one of 757 (item [786](rulings/786.md)) and one of 768 (item [795](rulings/795.md)), and both hang on `q82mhe2b5` (581, 607, 610, 618, 642, 655, 691, 693, 694, 709, 711, 712, 717, 720, 721 and 724 hold none of their own).
4. Fold for the port when it asks ("Folds").

## Where the port stands

**Every contract is on `main`, on paper or in code, and folded,** but two of the docket's three. What is left of the 14 waves (528, 529; [`splits/ORDER.md`](../engineering/slices/splits/ORDER.md)) and of the six packages beside them is code. The registers' contracts are written anew (715, item [730](rulings/730.md)), and Bob has agreed to their cut. Read on `main` at d6467925d; "on a branch" is what GitHub shows, not that it is sound.

| Wave | Code on `main` | Code not there yet |
|---|---|---|
| 1 to 7 | all; wave 7 ended with `slice/content` and `renditions` (737), `slice/operations` (741), and what followed them (746, 747) | |
| 8 | `found/row-changes`; starts and users; `slice/question-keeping` (710), started only with its family | the rest of `slice/inquiry`'s family and `slice/following`'s three, both being written on branches |
| 9 | `found/register-files`; `slice/case-drafts` and `review-copies` (707) | `slice/register-list`, `registers`, `register-imports` (three now, on paper; **their code can be written**, item [770](rulings/770.md) (d)); `slice/import`'s family, with `import-keeping` (`353q5p`, no folder); `slice/contradiction`'s two (papers changed for item 714, item [746](rulings/746.md); `found/calc` is there (728, 731), and the code waits for money) |
| 10 | the start of `slice/docket-inbox` (`txae3x`), the users | the docket's three |
| 11 | what it needs beneath (660) | `slice/understanding`, `reevaluation`, `aspirations` |
| 12 | none | `slice/projects`, `project-stances`, `project-journal` |
| 13 | none | `slice/case-preparation`, `case-evidence`, `case-checks` |
| 14 | none | `slice/action`, `action-keeping`, `litigation-holds`, `action-dates`; after `slice/determinations` |
| beside them | what `slice/steps` and `guides` owe (651); `kernel/record-forms` (748) | `intake/safe-views` and `file-tools`, whose contracts are on `main` (740); `substrate/money-sums`, which passes money's items on until its code moves; `slice/case-signing`; `determinations` with `success-records`; `escalation`; `filings` with `counsel-packets`; `plans` with `plan-replies`; `assistant` with `answer-check`, `run-kinds`, `run-web` |

**The complete copy** ([712](rulings/712.md), [`tc-contracts.md`](../engineering/slices/port/owed/tc-contracts.md)): what lies beneath (705), the warning after one was put back (703), `slice/export` (713, item [729](rulings/729.md)) and `slice/restore` (722, item [744](rulings/744.md)) and the key by which sources' secrets are known (732, items [736](rulings/736.md) and [737](rulings/737.md)) are on `main`, as is what is kept of a removed source link (753, item [783](rulings/783.md)); so are the words that may name a giver (item [753](rulings/753.md)) and `tool/team-copy` (767, item [794](rulings/794.md)); then the screens (`claude/tc-screens`). None can be taken before them.

**What is held:**

- The class `complete_copy_only`, for words that may name a giver, is held no longer. Bob has it locked (item [753](rulings/753.md)); the papers are on `main` (735, item [767](rulings/767.md)), and so are all four units. The first has built who gave a document (751, item [781](rulings/781.md)), the second a stranger's note (755, item [784](rulings/784.md)), the third an account's words and those that show a document genuine (761, item [788](rulings/788.md)). The fourth says so in the copy (764, item [791](rulings/791.md)).
- **No longer held, since he agreed to the cuts** (item [770](rulings/770.md)): `kernel/record`, built (748, item [779](rulings/779.md)); `substrate/money`, whose two contracts are on `main` with the rule on figures (756, 758, item [785](rulings/785.md)) and folded, and whose upper part has its name and its users (762, item [789](rulings/789.md)); `claude/fg-money` and `claude/fg-money-sums` follow ([`fg-money-contracts.md`](../engineering/slices/port/owed/fg-money-contracts.md)); and all code of the registers: `slice/register-list`, `slice/registers` and `slice/register-imports`. `substrate/obligations` is cut now, since the flaw `nrh3zb8ea` has to be mended there, as the option he approved says: folded, `2c0b51` is new, and `obligation-forms-1-cut` builds it. The registers' contracts are written ([`fg-registers-papers.md`](../engineering/slices/port/owed/fg-registers-papers.md)); the types they need of `found/calc` (728) and `found/civil-time` (714) are there. What others owe by items [713](rulings/713.md) to [715](rulings/715.md), and in what order: [`rulings-figures.md`](../engineering/slices/port/owed/rulings-figures.md).
- What is taken out by his answer of 25 December on follows ([716](rulings/716.md)): the acts, on paper alone but for a register's import, that remove a whole follow, watch, request or sweep: [`rulings-716-718.md`](../engineering/slices/port/owed/rulings-716-718.md). **The porting session must have it before the family of `slice/following` is written.**
- What is taken out for his five answers on court orders ([727](rulings/727.md), [731](rulings/731.md), [734](rulings/734.md)): the papers are changed and the canon in part (`a74mwp`). The code goes in one unit with `wave10-pieces-2`, and before a first case is signed: [`court-orders.md`](../engineering/slices/port/owed/court-orders.md). One document that is unlawful to possess may still be destroyed in a published case, as built (item [772](rulings/772.md)). **The porting session must have that page, and the prompts of waves 8 to 13 must not call `q9v5vr4zg`, `qpbfggyy6`, `qb8436jb9` or `qd8st048v` open.**

**What the canon words as not built** still holds as worded: `8fe7av`; `wp95fe` (what is left of item 559); `71d1gb` (the docket's); `1a76ee`, reworded: the listing, and asking for a reason beforehand, aren't built (item [792](rulings/792.md)); `nj9e72`; `0vxfpt`, reworded, which can go once the registers' family has landed; `nj9e72`, reworded again for what a document says of its data (item [776](rulings/776.md)); `8tgk19`, which goes with `slice/litigation-holds`; `pwvwan`, with `slice/escalation`; `thntxt`, with `slice/assistant`. `a74mwp` says that what carries out a court's order is still to come out.

## Folds

**For the port:** it says when a family's contracts or code want one. One worker folds a family, by the words in its page under `port/owed/`, one fold a family, before its first piece lands; the keys follow what the papers cite. The models are `fold-529-*`. Folds of one wave go fastest by one worker for several families, each in its own pull request.

**Nothing else that the port has asked for waits,** but what is listed below. File safety's three (`5e6awq`, `9td2dh`), `kernel/record-forms` (`2aj85f`), `substrate/money-sums` (`h4cjzp`) and `substrate/obligation-forms` (`2c0b51`) are folded.

**Reasons that begin with a web address** (item [790](rulings/790.md)): `pv4be6` holds for every reason that nothing can cut later. Thirteen packages of the substrate and `intake/interpretation` owe it by flaw notices, and `intake/file-safety` by `n15ayfpy1`. The other packages above the substrate that keep reasons haven't been gone through.

**To apply one:** read the entry again first, since a fold sets its whole text; `canon fold <file> --as architect --by "<session>"`; `canon package-keys <folder>` for each package whose list it makes out of date; rename the file without `-WAITS`; name the change in its item; `canon applied <question> <change> --as architect`.

All that wait are in `docs/canon-index/population/rulings/`:

- **For code, the docket's second** (wave 10): `fold-529-w10-docket-2-pieces-WAITS.json`. The porting session asks for it right before the pull request of the three pieces lands, never sooner. It retires `71d1gb`, and no longer `399deg`, which is gone. `slice/docket-signing` gets a new key, since a fold can't bring `7j5xwa` back. Narrow `wp95fe` with it.
- **For the code on court orders:** `fold-734-court-orders-code-WAITS.json`, not tried. The porting session asks for it right before that unit's pull request merges. It retires six rules and rewords ten entries, `693q64` and `7jqj2r` by his answer to `qr37stc50`, which is marked applied with it (and has what item [761](rulings/761.md) added to `7jqj2r` and `0ww3af`); it raises notices on many packages that owe nothing, which are closed at once.
- **With the landing of `claude/fg-money-sums`:** `nj9e72` is narrowed; three of its sentences are then untrue ("For the canon" in [`fg-money-contracts.md`](../engineering/slices/port/owed/fg-money-contracts.md)).

## With Bob

**Three questions are open in the viewer,** counted with `canon questions` at 20:57 UTC on 25 December. A new one is raised there first, and gets its place here by subject, those that hold work back first.

- **`qbvwmqbbs`, on `jarf3z`** (raised by Port #18): may a member still remove, for good, an import from a public register, with the filter it was given? A filter can hold a private person's name. Recommended: no, as for a follow. *It holds:* how the code of `slice/register-imports` treats that act, which is to be written by the recommended option; the other two cost least if he answers before then. The canon already says it is never removed whole, by the session's reading in item [716](rulings/716.md) (2). **That part of `jarf3z` is left as it is until he answers.**
- **`q82mhe2b5`, on `8gg67j`** (raised with pull request 757): does he agree that a project's watch of an address goes on where a member who sees less can tell from it that something withheld is still named there? Decided so while he was away, and built (item [786](rulings/786.md)). *It holds:* nothing now; `slice/projects` will be written on it. A decision of 768 hangs on it too (item [795](rulings/795.md) (5)). **`8gg67j` is left as it is until he answers.**
- **`qp3e3yy3j`, on `qcd0r4`:** may a finding rest anew on an edition that the team has withdrawn? Decided while he was away: no, whether cited for the first time or carried into a new account of a question. *It holds:* nothing; it is built in `slice/question-reading`, on a branch, and another answer changes that package alone. **`qcd0r4` is left as it is until he answers.**

He answered all before it by 18:41 UTC that day, the last ones each "As recommended." (items [769](rulings/769.md) to [774](rulings/774.md)).

**No cut waits for his eye.** *Not drawn:* `intake/capture` and `slice/find` have no room for an addition; `intake/interpretation` stands at 91,912 bytes. Each drawing goes to him first (528).

**Beside the questions:**

- **Approved, waiting for his word to start:** measuring the folding once, on some 40 rulings (527).
- **Not decided:** one reading across all packages, for what can't be undone, before a first team uses Civicsmith; whether a design may propose simpler rules to him where one rule makes dozens of cases; `canon notices --below` as a part of `ci` (531).
- **From before:** deleting the branches of the thrown-out packages; a lawyer for the starter letters; an OpenAI account; the pass marks; the signing keys; the procedure guides.
- **The port state page** is the private artifact "Civicsmith port state", slug `80684570-1eb9-48b5-8d60-240d733b95a1`, last updated on 25 December, 20:53 UTC (version 1798232015-8e4b). Each time he says "update port state", a worker updates that same artifact, by the rules and commands in [`port-state-notes.md`](port-state-notes.md). Its source is the live page: read it with `read_artifact` and edit that.
