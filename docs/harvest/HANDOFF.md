# Civicsmith re-architecture: handoff

As of 27 December 2026, 15:55 UTC, by Port #29 (`session_018BhcedKXm9omxjhxY9Nthj`, depth 23), which has stopped, for **Port #30, which Bob starts**. **This is one page, replaced whole each time;** never add a second "Now" section. It carries where the work stands and the queue, and no rule of process (488).

**No new work is begun until Bob says so.** Bob, 27 December 2026, as Arch #19 passed it on: "we should stop taking on new work. The focus should be on finishing up what's been started." What was started and isn't finished is 6b-2 and 8b.

**Everything needed is on GitHub:** the branches named here, and the notes on `claude/p29-scratch`: `runs/` below is its folder `scratch/p29/runs/`, `units/` is `scratch/p29/units/`. What happened, newest last: `runs/todo-p29.md` (hours UTC); where it is newer than this page it governs. Read each head again with `git ls-remote origin 'refs/heads/claude/*'`. A path under `/home/user` or `/tmp` in the notes is of a container you can't see.

## What is on `main`

The rebuild by which the evidence decides whether a rule was broken (item [995](rulings/995.md)), but for what stands below: units 1 to 3b-3, 3c, 4, 6a, 6b-1, 7a to 7c, 8a, 9a, 10c, 11, and since pull request 1115 also **3b-4, 8c, 10a, 10b and 10e** (1111 to 1115, merged as one). Before it 1104 (3b-3), 1109 (8a), 1014 (a file cut from an archive, by Bob's word), 1108 (the assistant) and 1110 (`ui/ai`). What the five closed, and what they left open on purpose, is in `units/landing.md`; `ng2cn4z21`, `n9f3syks1`, `nd2a8kndz` and `nsd1gjnzk` stay open.

The design is [`civicsmith-states-breach.md`](../engineering/slices/port/owed/civicsmith-states-breach.md); each group has its paper in `docs/engineering/slices/contracts/`: [`determinations-answers.md`](../engineering/slices/contracts/determinations-answers.md) (3b, 12), [`case-form-answers.md`](../engineering/slices/contracts/case-form-answers.md) (4), [`case-held-answers.md`](../engineering/slices/contracts/case-held-answers.md) (6), [`claims-answers.md`](../engineering/slices/contracts/claims-answers.md) (7), [`action-answers.md`](../engineering/slices/contracts/action-answers.md) (8, 9) and [`screens-answers.md`](../engineering/slices/contracts/screens-answers.md) (10).

## What is left, in order

> **Warning: until 6b-2 is on `main`, no case may be published from a copy of the program.** A case still takes the old outcome, which asks nobody which documents may go: it could print one that rests on a paper it can't publish.

### At the head

| Unit | Branch, head | Where it stands, and what comes next | Closes |
|---|---|---|---|
| **The day of an act** (small) `slice/determinations`, `slice/norm-answers` | none; not begun, waits for Bob's word | **A wrong date in what is said.** `actCalled` names an act that is held as an instant by its day in UTC, so an evening in Oakland gets the next day's date, in the statement of every rule and so in letters and cases, while the outcome goes by the right day. Wanted: the day in the law's place (the list's, else the team's), or none where no place is known. With it `readNormAnswers` tells the act's days as the outcome was worked out, and their zone; `dayOf` of `ui/ai` and `ui/matter` can then show them. Part D below calls acts by `actCalled`, and 9b will | `ng9bjrcz0`, `n3e2qxnzh` |
| **6b-2, C2** how a case is judged | `claude/br-6b2`, `382f8a8a9` | A, B and C1 are written and read. **C2 is all written, and its suite has not run.** Join `main` first (no conflict expected), then `units/br-6b2/c2/left.md`. Read by nobody but their writer: `545d0f623`, `9f2d98a9b`, `382f8a8a9`; `src/copied.ts` first. It doesn't compile whole before D is in | with E |
| **6b-2, D** what is stated of an act | `claude/br-6b2-d`, `86eb7c121` | **Part way.** The code of `slice/norm-answers` (`stoodFor`) and `slice/success-records` is written; 3 of 7 cases of `for-cases` pass, its own tests aren't written. Join `main`, then `claude/br-6b2`, then `units/br-6b2/d/left.md`. **Take in `showedBy`** (`slice/success-records` `src/showed.ts`, from 3b-4): what showed a cure stays among what its outcome rests on; D's new `couldBring` and `sees` must ask it too. Conflicts with `main`: `src/for-above.ts` of `slice/norm-answers`, `src/for-cases.ts` of `slice/success-records`. From `c77c6bb54` on only its writer has read it | twelve, in that `left.md`; look too at `n92cmk0ac`, `nwvwmjp1f`, `nfhprpk0j`, raised since |
| **6b-2, E** all together, and the one pull request | none; not begun | §14, 5 of `case-held-answers.md` on `claude/br-6b2`; "E must know" in the notes of C1, C2 and D. What decides what is published is read by somebody else first | §14, 4 names them, `njh17h8dw` too |
| **8b** `slice/escalation` | `claude/br-8b`, `abfe1f96b` | Written; unread, some suites not run. **One known gap, mended before any pull request:** a rule broken, cleared and broken again, whose third change isn't noted yet, can drop out of what is pursued, and an ending be offered; `slice/norm-answers` must say what was noted last. `main` has 3b-3's `normsPursued`, which takes in rules that were broken only before the opening: 8b puts that right. Conflicts with `main`: `contract.ts` and `pursuit.cases.ts` of `slice/escalation`, `action-answers.md`; this branch's side is right in the package. Then `units/br-8b/left.md` | the 19 on `slice/escalation`, named there |

A trial merge of 6b-2 and 8b has no conflict, so they can go side by side.

### Then, not begun

The order among them is what the dependencies force.

| Unit | What to know | Waits for | Closes |
|---|---|---|---|
| **A member's reason takes no draft's mark** (small) | `slice/action-dates`, `slice/action` with `slice/action-keeping`, `slice/determinations`, `slice/breach-effects`. The pattern: [`b9-two.md`](../engineering/slices/port/owed/b9-two.md) and 1106 | nothing | `n79cffr60`, `nam4kt4v4`, `nnqmt961s`, `ng69xdpjq` |
| **9b** the statement in a text: `slice/filings` | `action-answers.md` §3.5 and §8. With it: how legible each page is ([`b7-legible.md`](../engineering/slices/port/owed/b7-legible.md)); `actCalled` in place of its own words; what [`br-8a.md`](../engineering/slices/port/owed/br-8a.md) and [`br-8c.md`](../engineering/slices/port/owed/br-8c.md) say of it; `ResolutionAsked` without a draft's mark; and **two functions for `slice/counsel-packets`** in its contract: the statement for a determination, norm and portion without an action (judged by `mayStandOutside`, or why there is none), and the accusing words of a text, given what it may quote | the day of an act | `nk7s859mt`, `n7amcpcek`, `npe6bz1fm`, `n6ccem09j`, `n02tp8vg8` |
| **10d** the case inside the team: `ui/case` | `units/br-10b/left.md`, "For 10d and 10e" | 6b-2; for the act undone 6c | `nn7cedef0` |
| **10f** what came of it, and the escalation: `ui/matter` | "For 10f" in `units/br-10b/left.md` and in 10a's; with it the row `change_pursuit` of `ui/home`. What `claude/ui-matter-begun` holds is read before it is taken | 8b; its links to letters: `ui/action` | |
| **6c** the act undone, in the form of a case | Not built if Bob answers `qxq2d4wdk` otherwise. It takes "a later act that complied" of a cure out of `src/specification.ts` of `tool/case-checker` too | 6b-2 | `ntsmyr4nb`, `nf2fqb2tv`, `n0m2dvfqg` |
| **12a** the bridge comes out | `determinations-answers.md` §8, `action-answers.md` §8 | 6b-2, 8b, 9b, 10 | |
| **12b** the answer's names come out | `determinations-answers.md` §8 | 10 | |
| **11** Oakland's four lists | California's eight are on `main` as drafts that nothing reads. What the form can't say yet: `units/br-11/left.md`, 4 | Bob (`qgd915vf8`; the published code) | |

**Without a unit:** `ng2cn4z21` (`readBeforeLaying` of `slice/norm-answers` doesn't say which paper of a search couldn't be read whole); and what [`br-10e.md`](../engineering/slices/port/owed/br-10e.md) owes to others: a question asked for what is missing doesn't lead back to its rule, a listing doesn't tell a withheld outcome from none stated, and no project leads to `/app/matter/new/<project>`. `nb76wtw12`, `nnkpxzfxq`, `n8razm03h` and `n3en6n9g3` stay open for unit 10 of [`held-to.md`](../engineering/slices/port/owed/held-to.md), and the rest of `n72a0thfv` for its units 7 and 8. Jobs 3 to 6 of [`repeated-reads.md`](../engineering/slices/port/owed/repeated-reads.md) are made in the same units: `scratch/port-b7/units/b6-once/for-port-27.md` on `claude/port-b7-scratch`.

**Tell Arch in a line** as 6b-2, 8b and 9b land: Port B waits for 8b and 9b.

### Texts for Arch to fold

**Folded since, by item [1085](rulings/1085.md):** `v2vz12`, `vs0tsj`, `gvzb94`, `7jqj2r`, and `wd1f1s`, by which the system never offers a reason for opening an escalation. Left for later: `c02xkd`, `kx7enk` and `62dj9f`. As it stood before:

- `units/br-3b4/for-arch.md`: `v2vz12`, `vs0tsj`, `gvzb94`. Their code is on `main`.
- `units/br-6b2/for-arch.md`: `7jqj2r`, `c02xkd`, with 6b-2; and one thing for Port B to know (`np3zwz5dp`).
- `units/br-8b/for-arch.md`: `kx7enk`, `62dj9f`, with 8b. **Settle first: `wd1f1s` against `4kb8pd` and `dfk3b4`:** may the system offer a reason for opening an escalation? Built as no.

### Which branches still hold something

- **Work:** `claude/br-6b2`, `claude/br-6b2-d`, `claude/br-8b`; for the chain `claude/ui-action`, `claude/ui-matter` (part 4) and `claude/ui-matter-begun`; `claude/ai-first-tests`; the notes, `claude/p29-scratch`.
- **Nothing more:** every other `claude/br-*`. All of it is on `main`, but for `claude/br-6`, `claude/br-7` and `claude/br-8`, which hold older drafts of contracts that landed in a newer form. No branch is deleted.

### Then the chain

Ours, each once the one before is on `main` and Bob's word lets new work start; **each must take the rebuild in**: where it reads an outcome that a member gave, or lets a member word a breach, it takes Civicsmith's statement.

| | Read first, and settle | Closes |
|---|---|---|
| **The action screens,** `claude/ui-action`, `617d1410d` | After 8a to 9b. `c415b81c4` is unread. From `slice/counsel-packets` as it is on `main` (1081): `nextOf` passes on a theory's `proposal`, and the screens take `removed` and the refusal `words_accuse`. Its themes in `ui/projects` take `wentFrom` of `src/parts.ts` as 1019 has it | `n5w88mr6x`, `nv120jh7x`, `nkwt7qdap`, `nnz21vspy`, `n17t11jda`, `n66sn2186` |
| **The matter screens** | Unit 10f. The plan screen and the team's own rules (part 4 of `claude/ui-matter`, `d797d74c0`) wait for Port B's plans | |
| **The wizards,** `ui/wizards` | Every screen its scripts name comes first; the script on judging can be written since 10b. Arch folds `1zf3sf` with it | |
| **The installer** | Not begun | |

**Port B's, not ours,** and stopped too: `slice/counsel-packets`, `slice/plans`, `slice/plan-replies`, the assistant (with `slice/run-kinds`, `slice/web-search`, `substrate/analysis`) and `ui/ai`: [`PORT-B-HANDOVER.md`](PORT-B-HANDOVER.md). Objections go to Arch.

**Beside the chain:** AI matters in the queue, `nw7g5vgd9` (`slice/ai-use`), by `runs/notes/design-nw7g5vgd9.md`; whose it is, Arch says. "Help me write this", and asking in plain words from other screens, have no unit.

**After the main chain, before the trial installation** (item [954](rulings/954.md)): [like cases](../engineering/slices/port/owed/like-cases.md), and [what a government is held to](../engineering/slices/port/owed/held-to.md); their contracts are written (items [1057](rulings/1057.md), [1058](rulings/1058.md)). **Then:** the installer; the trial installation and its walks (454, 457); the full development release (457); real AIs (459), of which item 952 brings the first tests forward.

**A records worker's:** the pages in `port/owed/` since 1059 aren't taken into [`OWED.md`](../engineering/slices/port/OWED.md) yet.

## What was learned

- **Joined branches are proven only by `ci` on the joined tree:** three cases failed there that no branch had shown by itself.
- **Two writers who both mend one fault meet as a conflict.** Before a flaw outside a unit's own files is mended, look whether the branch beneath mends it.
- **A page that decides what is published was read four times before a reading found nothing.** Such code and paper is read by somebody new each time, until then.
- From before: two suites at once at most. A storage timeout in `ci` is a test's own unbroken write until shown otherwise (`state.storage.sync` between its steps, as 1091). Whatever only its writer has read, a lander's own mends too, is read by another before it merges. Each unit's `left.md` says where its worker stopped: read it first.

## The first tests with a real AI

Item [952](rulings/952.md): Bob wants limits and budgets tried first. The harness is `tools/ai-first-tests` on `claude/ai-first-tests`, never merged unread; with a stand-in all is done. The assistant, on `main` since 1108, goes into it first. **No real call is made before Bob says so.** What he does before it, and what the first call is, stand in its README, "Step 2"; the findings, in `runs/notes/openai-first-tests.md`. What he hasn't answered:

1. Whether an OpenAI API key serves for the first tests (advised: only a price per call lets a budget in money be tried).
2. Whether whole runs of several steps are tried with the assistant's real tools, by a stand-in at no cost (advised; not started, since he asked for no test without his word).

## Decisions that stand

**Of Port #29,** technical, each in its unit's `body.md`; Arch numbers them:

- An outcome that a cure or a harm was carried with rests on the determination that stood when it was carried and on each since, so that what showed it doesn't drop out (3b-4).
- An act is shown undone only by the office's own document: its author, sender or signatory by what it states itself, and dated after the act. A day shared with the act tells no order (3b-4).
- Harm is shown to whoever reads "not followed", though some paper on the rule is kept from them. Harm settled as zero reads undetermined once the evidence shows the breach again (3b-4).
- A paper that an outcome rests on can't be limited away to other projects (`72kdx3`, 8c).
- "Undetermined" alone carries a mark, the kit's, with its reason (10a). The outcome isn't shown before something is laid; what the assistant found is laid as its finding (10b).
- Every conclusion has the way to Matter beneath it, whatever it is about; a withheld outcome reads in a list as none stated (10e).
- A case says of an act, and of how a rule stood, only what papers that count in the project and may go show (6b-2, §14).
- A member's reason takes no mark of a machine's draft (`4kb8pd`, `dfk3b4`).

**Of Port #28,** technical:

- Who sees one of the projects that a paper is limited to sees that paper; but not the assistant, where another of them says no AI.
- The outcome that would follow isn't shown, nor answered by an op, before a passage is laid (`screens-answers.md` §1, 3).
- A statement goes on an action only where everything it rests on may stand outside the team: a paper that a member uploaded, of which nobody has said who gave it, keeps it back until somebody does.

**Of Port #27,** technical:

- Every other sum of money in a document from which an amount is laid is answered for, else the outcome is undetermined. That is printed in the case and checked there (`units/br-3b-1/decided.md`, 8).
- A document limited to named projects never goes into a case uncited. An outcome that needs it isn't stated; one that reads the same without it is. Only a member who may see that document is told why (item [1028](rulings/1028.md)).
- An outcome that reads the same without what can't be published is stated: item [1023](rulings/1023.md), which governs `normStatement` of `slice/norm-answers`.
- A member's own words that a rule *was* followed are refused, as those that it was broken are (item [1018](rulings/1018.md); asked of Bob, `qfa275cgc`).
- A new edition itself says that a rule's outcome changed since the last one that stated one (asked of Bob, `qk0wcfwf2`).

**Of Port #26,** technical, each numbered as its package lands:

- A sentence of a document is read only where it is made of words that the program knows; anything else reads as undetermined.
- What a list looks for in a record may be the list's own phrases, where no document of the act names the thing. A record counts as the body's own only where the place's profile says so from a source: unmarked, its silence proves nothing.
- A document that was found and then removed for good leaves the question open. A new scan of the same text doesn't reopen it for an outcome.
- A standard that a member declared a benchmark reads as undetermined, and its difference stands beside it.
- The published form stays version 1 until a first case is signed; its two files, the list and the calendar, are carried in the case (6a).

**Of Port #24:**

- What is left of a limit and is too little for any call counts as the limit reached, and the member's next account serves. A call that the provider refused counts as a call alone; one whose work can't be known counts the most.
- Of AI matters only what somebody can act on reaches a queue (`13278s`); the rest stands on its screen.
- A team's own wizard scripts are kept by a small slice, so that `shz139` needs no second exception.
- A stopped signing, and a void prepared case, keep no digest of their text.

**Of Port #23 and before:**

- A name counts as the registry writes it. A full name of the registry in small letters gives the owner a notice; one word of it never does.
- The sent letter's document keeps its id when its passage goes.
- Where a federal office isn't known, what binds every such body is still offered, and it is said that the level isn't known.
- Of a document that is expunged its words go everywhere, an identifier read from it too; a norm's citation, a proceeding's number and a member's typed description stay.

## Holds

- **Who says that a rule was broken** (items [990](rulings/990.md), [991](rulings/991.md), [995](rulings/995.md)): the evidence decides, and Civicsmith states what it shows; never a member, and it is never written that Civicsmith or a list decides. Until the rebuild is whole on `main` no new screen or package is begun in which a member picks an outcome for a norm or words a breach.
- **No case is published from a copy of the program until 6b-2 is in** (the warning above).
- **No list is shipped as it stands:** the twelve are drafts that no person has checked, the eight in code too ([1049](rulings/1049.md)).
- **Court orders** (items [727](rulings/727.md), [731](rulings/731.md)): nothing new is built to remove, withhold or destroy something because a court orders it. One document that is illegal to possess can still be destroyed in a published case (item [772](rulings/772.md)).
- **Nothing removes a whole follow, watch, request or sweep** (item [716](rulings/716.md)), nor a whole import from a register (item [799](rulings/799.md)).
- **Packages near the limit of 100,000 bytes:** [`splits/README.md`](../engineering/slices/splits/README.md), "What is near the limit". The nearest that a unit here may open, by `contract.ts` on `main`: `slice/contradiction` 100,054, `slice/project-stances` 98,471, `slice/find` 98,117, `slice/docket` 97,002. Whoever opens one shortens its comments first.
- **Never start** the old runs of workflows (`waveNN-pieces.js`, `six-pieces.js`, `small-p2*`, `wizard-scripts`): they are done.

## With Bob

What is open in the viewer, in a checkout with `tools/canon` installed: `NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy node tools/canon/cli/canon.mjs questions`. At 15:52 UTC these eighteen were; the text of each says what was decided meanwhile, and how to undo it. No work of ours waits for one, but what a list says beyond the drafts (`qgd915vf8`). If he says no to `qxq2d4wdk`, what comes out stands in `units/br-3b4/left.md`.

| Question | On | Whose |
|---|---|---|
| `qkm4h3vs8` | `m8t6ry`: a hidden document shows otherwise about a rule; is another project told? | ours |
| `qfyvrj1mv` | `m8t6ry`: does a published case say why it states no outcome? | ours |
| `q37s8m4vz` | `dd0nv6`: an outcome in public on an unnamed source's document that nothing shows genuine | ours |
| `qr4zaw5t4` | `c02xkd`: what a letter says where the law sets a day and no outcome can be stated yet | ours |
| `qaybmzecf` | `v2vz12`: a letter told a breach, and the evidence later shows none; is the team asked to write again? | ours |
| `qk0wcfwf2` | `kjhgd2`: does a new edition itself say that a rule's outcome changed? | ours |
| `qfa275cgc` | `c02xkd`: may a member say that a rule *was* followed? | ours |
| `qkq4hb6d3` | `jehzrp`: must a case exist before a letter may say that a rule was broken? 8a to 8c and 9b are built as if not | Arch's |
| `qxq2d4wdk` | `vs0tsj`: does an act undone count as a cure? It touches 3b-4, 6c and 8 | Arch's |
| `qggegaq87` | `x2qz0s`: a reset link by one administrator for another | Port B's |
| `qvd0sm1xw` | `xr88q9`: does a passage go from a sent letter only where Civicsmith filled it in, or everywhere? | Port B's |
| `qanphsb1e` | `rctqk2`: may the sessions read two more websites, for the days on which offices are closed? | Port B's |
| `qea7gb1zf` | `3j86ah`: where does a report of a fault in one of Civicsmith's lists go? Meanwhile no screen offers one (10a) | ours |
| `qgd915vf8` | `7kx8wp`: may a list state "not followed" that can never come to "followed"? Meanwhile the eight stay drafts. Answered 28 December: item [1114](rulings/1114.md) | done |
| `qcg4d7rms` | `8g2s0y`: may a later edition put published numbers by race or the like right? | Arch's |
| `qg10p41t7` | `84v8v9`: a defense packet quotes the team's own challenged words | Port B's |
| `qs9wxebng` | `ssvp3f`: does a duty read overdue where nobody recorded that its law was in force that day? | Port B's |
| `qfahwq7eq` | `mhtmea`: may the rule told to every AI on broken rules be reworded to his rulings since? | Port B's |

- **Answered by him on 27 December, against what was decided meanwhile, and neither folded nor built yet:** `qhkday6kv` (`c6wr2r`, 15:09 UTC), option 2: the founder can never be voted out as an administrator. `q3gmgt43r` (`yf9zdg`, 15:11 UTC), option 3: while a vote on a removal is open, nobody may remove for good the reasons given in it. The program does otherwise in both (items [1001](rulings/1001.md) and [1008](rulings/1008.md)); each question's text says what changes. Arch folds them and says who builds them.
- **Who keeps the rule lists,** that is, who writes, checks and defends them, isn't decided (item [994](rulings/994.md)).
- **Oakland's four lists** rest on signed ordinances and a compiled copy of 2020, not on the published code: `library.municode.com` is outside the environment's network, and the City's site refused the reader. They need a person's look at the code, or that host allowed.
- **In chat he owes** the two answers under "The first tests with a real AI".
- **Only he can do:** [`OWED.md`](../engineering/slices/port/OWED.md), "Only Bob can do".
- **Mentioned to him, not decided:** files handed in at the doorbell are limited to 8 megabytes; whether clearing one's own standing question for good asks the password (462 says yes); where he sees the marks against AIs on the published list; whether one reading for what can't be undone is made across all packages before a first team.
- **Held by him:** no secret scanning (422); no search engine's results page is fetched (382); publishing at a set time waits until after the beta (82); the browser tool goes to no store until he confirms it (377); StepFun's, Xiaomi's and Warp's programs, and a key for Cursor, Devin and Tabnine, aren't offered before they are tried.

## Where things are

| What | Where |
|---|---|
| Decisions | [`rulings/`](rulings/), indexed in [`HARVEST-MAP.md`](HARVEST-MAP.md) §6. The discussion session alone numbers them, from the pull requests' descriptions; the next free number was 1070 at 15:52 UTC, with all merged since 1100 still to be numbered |
| What is owed; the job of each open flaw | [`OWED.md`](../engineering/slices/port/OWED.md) and the pages in `port/owed/`; [`faults-now.md`](../engineering/slices/port/faults-now.md), section 8 |
| How a contract, a package and a unit are made | [`RULES.md`](../engineering/slices/contracts/RULES.md); [`BUILDERS.md`](../engineering/substrate/workflows/BUILDERS.md); [`workflows/README.md`](../engineering/substrate/workflows/README.md) |
| **To take the runs over** | From `claude/p29-scratch`, never merged. (1) Under your own scratchpad `S`, put what stands in `scratch/p29/` into `S/p18`, but its `units/` straight into `S/p19`. (2) In the `.json`, `.py`, `.md`, `.sh`, `.txt` and `.mjs` files, but not in the lists `todo-*.md`, replace with `sed` `/tmp/claude-0/s/565109534599/scratchpad` by `S`, and `session_018BhcedKXm9omxjhxY9Nthj` by your session's id. (3) In `runs/save.sh` change p29 and "Port #29" to your number, and in `runs/worker.md` "Port #29"; begin your own list, `todo-p30.md`. (4) Bring the first paragraph of `runs/later.md` up to `main`: every worker is sent to it |
| How a worker is started | With the Agent tool. Its prompt names `runs/worker.md` first, the standing text that binds every worker, then the unit, the worktree, the branch, what to read, what it closes, and what to return. What the older runs gave their workers on the chain's packages stands in `runs/six-pieces-*.json` and `runs/screens-*.json`, to be read and not run |
| The units' notes | `units/br-*/` for the rebuild: `left.md`, `findings.md`, and `body.md` for the pull request. The chain's are in `six-pieces/<unit>/`, the screens' under `units/screens-*/` |
| `runs/save.sh`, `runs/saveloop.sh`, `runs/push.sh` | `save.sh` pushes the scratch to your branch. `saveloop.sh` runs it every 20 minutes, and `push.sh` with it: start it with `setsid`, again after each restart of the container. `push.sh` pushes your branches' commits that GitHub lacks, but none with an open pull request. It goes by the worktrees that stand, so keep one only of a branch that is yours |
| `runs/merge26.sh <pr> [<ids>]` | Merges by the rule of item 1005, and closes the notices named. Run it in the background; it ends with `MERGED`, `CONFLICT`, `CLOSED` or `CI FAILED`. If the permission check refuses a merge, tell Arch its words and go on with the rest |
| `runs/cifail.sh <pr>`; `runs/tree.sh <branch without claude/>` | What failed in `ci`; makes a worktree at `/home/user/<name>`, with its packages |
| The limit on whole checks | `runs/pnpm-limit-p24.sh`: copy it to `/root/.local/bin/pnpm`, executable, with the real pnpm in its line `R=` |
| The discussion session | Arch #19, `session_018BhceeGP2Sd29aP4oaY5Tx`, or whom [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md) names after it. It numbers decisions, makes folds, orders the merges by Bob's word ("You make the decisions about what to merge first"), and says when to stop. Its brief is [`DISCUSSION.md`](DISCUSSION.md) |
| The Port B sessions | [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md), "The sessions". You and they never write to each other; what one needs of the other goes through Arch |
