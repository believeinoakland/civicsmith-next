# Civicsmith re-architecture: handoff

As of 27 December 2026, 12:55 UTC, by Port #28 (`session_018BhcefVcYFUjQ9xvsXBX7A`, depth 22). At half its context it starts Port #29 (depth 23) itself, in a new container, and finishes what it runs beside it. **This is one page, replaced whole each time;** never add a second "Now" section. It carries where the work stands and the queue, and no rule of process (488).

**Newer than this page, and governing over it,** is `scratch/p28/runs/todo-p28.md` on the branch `claude/p28-scratch`, saved every 20 minutes. Its hours are UTC.

**Bob may start the next session elsewhere: everything it needs is on GitHub.** Every branch named here is there. A head given here is the one of 12:55 UTC: read it again with `git ls-remote origin 'refs/heads/claude/*'`, and what merged since on `main`. A path under `/home/user` or `/tmp` in the notes is of a container you can't see. When all work is to stop, the coordinating session hears it from Arch.

## Where the work stands

**On `main` since Port #27's page,** of the rebuild: 1065 (7a-1, item [1039](rulings/1039.md)), 1068 (3b-2, the second, [1043](rulings/1043.md)), 1071 (7a-0, [1044](rulings/1044.md)), 1074 (3c, [1048](rulings/1048.md)), 1076 (11: California's eight lists, as drafts, [1049](rulings/1049.md)), 1077 (10c, [1050](rulings/1050.md), with [`screens-answers.md`](../engineering/slices/contracts/screens-answers.md), the contract of 10) and 1060 (3b-1, `slice/norm-answers`, [1056](rulings/1056.md)). Beside it: 1078 ([1051](rulings/1051.md), `n3nhg41ev`), 1083 ([1055](rulings/1055.md), `nx7zavxde`), 1087 (`substrate/organisation-forms`, [1053](rulings/1053.md); the merge itself isn't numbered yet) and 1091 (two cases of `slice/case-signing`'s tests). Of Port B: 1053, 1054, 1063 ([1041](rulings/1041.md)), 1070, 1072, 1073, 1079 and 1081 (`slice/counsel-packets`, [1054](rulings/1054.md)).

**Not on `main`:** the rest of the rebuild by which the evidence decides whether a rule was broken (item [995](rulings/995.md)), which goes first; then `ui/action`, `ui/matter`, `ui/wizards` and the installer, which are ours. `slice/plans`, `slice/plan-replies`, the assistant and `ui/ai` are **Port B's** now.

**Whose a branch is.** Port #28 still runs workers on `claude/br-3b3` with `claude/br-3b3-r`, `claude/br-8a` and `claude/br-7a2` (1088). Each is Port #29's only once the list says `HANDED OVER` or `MERGED` for it. Port #28 sees to what these still need read. **At once Port #29's:** every other row of the table whose wait is over. A unit may begin on the head of the branch it waits for, once that head is read, as 8a began on 3b-3's: so 3b-4 and 10a on `claude/br-3b3`, 7b on `claude/br-7a2`. It is read, and opens its pull request, after that branch is in.

## The order of work

A technical order, which the dependencies force; what is built when is Bob's to say, and what merges first is Arch's.

**The load.** Bob, 26 December 2026: "We'd decided that you were going to run as many jobs as you have cores." The container has four: keep four running, of which at most two run suites; `pnpm-limit-p24.sh` sees to it. Look at the machine in a step before each start.

**They merge in this order:** 3b-3, then 8a; 1088 beside them, when it is read. Then what waits for them.

**Tell Arch, who tells Port B:** before 3b-3 lands, and as each of 3b-3, 3b-4, 8a, 8b and 9b has landed. Plans and plan-replies wait for the first four, the rest of counsel-packets for 3b-3, 8a and 9b, and the call of `registerSentLetters` for 8a.

### First: the evidence decides whether a rule was broken

The design is [`civicsmith-states-breach.md`](../engineering/slices/port/owed/civicsmith-states-breach.md). Each group has its paper in `docs/engineering/slices/contracts/`, with its units, their files and what waits for what:

- [`determinations-answers.md`](../engineering/slices/contracts/determinations-answers.md), for 3b and 12, in its section 8; newer on `claude/br-3b3`. Its rows on 6 to 9 are overtaken by the papers below.
- [`case-form-answers.md`](../engineering/slices/contracts/case-form-answers.md), for 4, and [`case-held-answers.md`](../engineering/slices/contracts/case-held-answers.md), for 6.
- `claims-answers.md`, for 7: on `claude/br-7a2`, and on `main` with 1088. The copy on `claude/br-7` is older.
- [`action-answers.md`](../engineering/slices/contracts/action-answers.md), for 8 and 9; newer on `claude/br-8a`, whose "8a as built" says what came otherwise.
- [`screens-answers.md`](../engineering/slices/contracts/screens-answers.md), for 10, with its units in section 8.

What to do about jobs 3 to 6 of [`repeated-reads.md`](../engineering/slices/port/owed/repeated-reads.md), which are made in the same units: `scratch/port-b7/units/b6-once/for-port-27.md` on `claude/port-b7-scratch`.

| Unit | Branch, head | State, and who must still read what | Waits for | Closes |
|---|---|---|---|---|
| **3b-3** a determination reads what the evidence shows: `slice/determinations`; the gravest of all | `claude/br-3b3`, `88b9f7742`; its readers' `claude/br-3b3-r`, `6a913fca8`; no pull request yet | Port #28's. The code and the first mends to it are read twice, the tests once. A third writer, who has taken `-r` in, runs the suites of the packages that use it and opens the pull request. **To be read still:** `d7077046d` and `6a913fca8`, as far as the list doesn't say that somebody else has, and all that the third writer writes, from `a1f845d41` on. Its page in `port/owed/`, `br-3b3.md`, comes with it | its suites | `npgkmvmt2` |
| **8a** the statement comes into `slice/action-keeping`, `slice/action` | `claude/br-8a`, `8cf745931`, on 3b-3's head; no pull request yet | Port #28's. Code and tests are written; a blind reader reads all of it. Left: `units/br-8a/left.md` (`app/plane` and `slice/action-dates` were only type-checked) | 3b-3 | `n58w9e95y`, `njsr872s2` |
| **7a-2** nobody who concludes is asked whether an office broke a rule | `claude/br-7a2`, `76cd3534a`; **1088**, open | Port #28's. A blind reader reads all of it, first what `units/br-7a2/left.md` names | that reading | the sixteen in `claims-answers.md` §6, which the list gives for `merge26.sh` |
| **3b-4** `slice/breach-effects` | none | Not begun. A cure is of two kinds, and an act undone is told as "undone" ([1014](rulings/1014.md)): in the same change `thanksFor` of `slice/action-keeping` must answer `undone`, or a letter thanks for an act undone as if a rule had been followed (8a's note), so 8a goes in first, or its head is taken in. An act that reads as kept shows no harm; a harm can still be said to measure zero once a rule reads as never broken ([1010](rulings/1010.md)). It reads `reads` and `wasBroken`, and `determined` goes (3b-3's note). Some cases of its tests change what they say: [`br-3b2.md`](../engineering/slices/port/owed/br-3b2.md) | 3b-3, 8a | `nxwtyatjb`, `nytj0r2hv` |
| **6b-2** what a case is held to: `slice/case-checks`, `slice/success-records`, `slice/case-check-forms`, `slice/case-document` | none | Not begun. What it must hold: "6b-2" below | 3b-4 | `nnmyv6pjf`, `nktkvm16s`, `nsn7qsa4e`, `nt0hsqs9n`, `ndkzkbjm4`, `n8th21ahn`, `ny2tzx20h`, `n4hkfp17e`, `np3zwz5dp`; `nv691neya` in part |
| **6c** the act undone, in the form of a case | none | Not begun. Not built if Bob answers `qxq2d4wdk` otherwise. It takes "a later act that complied" of a cure out of `src/specification.ts` of `tool/case-checker` too | 6b-2 | `ntsmyr4nb`, `nf2fqb2tv`, `n0m2dvfqg` |
| **7b** the answer leaves what is kept: `slice/basis`, `slice/question-keeping`, `slice/question-reading` | none | Not begun | 7a-2 | `npw959sew`, `nwbba8s22`, `nnzwaa6ep`, `nmxf3r21e`, and its row in `claims-answers.md` §6 |
| **8b** `slice/escalation` | none | Not begun. `EscalationListed` gains, after `breach`, `readonly pursues: readonly Pick<NormShown, "norm" \| "portion">[];`: the norms it pursues, without those of which how they read is withheld (`breach` is `null` where one is). If the paper speaks against it, tell Arch. It hears `restated`, `answered` and `cause` | 3b-4, 8a | |
| **8c** `slice/action-dates` | none | Not begun; beside 8b. What 8a leaves it: `br-8a.md` | 8a | `nv6r4x9fw` |
| **9b** the statement in a text: `slice/filings` | none | Not begun. With it: how legible each page is ([`b7-legible.md`](../engineering/slices/port/owed/b7-legible.md)); `actCalled` in place of its own words; what `br-8a.md` says of `statementsCarried`, `judged` and `mayPrepare`; and **two functions for `slice/counsel-packets`**, in its contract: the statement for a determination, norm and portion without an action (judged by `mayStandOutside`, or why there is none), and the accusing words of a text, given what it may quote. `n3nhg41ev`, which was to go with it, is done (1078) | 3b-4, 8a | `nk7s859mt` |
| **10a** Matter says what the evidence shows, then **10b** laying, leaving out, asking: `ui/matter`, new on `main` | from `claude/ui-matter`, `d797d74c0`, as `screens-answers.md` §8 says | Not begun. `ui/matter` has no entry in the canon: ask Arch for it. 10a removes for good what `causesSaid` names (3b-3's note) | 3b-3; 10b: 10a | |
| **10c** the published page and the review copy | on `main` (1077) | **Done** | | |
| **10d** the case inside the team: `ui/case` | none | Not begun | 6b-2, 10a; for the act undone 6c | `nn7cedef0` |
| **10e** the ways to Matter: `ui/question`, `ui/document`, `ui/subjects`, `ui/home` | none | Not begun | 10a, 7a-2 | |
| **10f** what came of it, and the escalation: `ui/matter` | none | Not begun. What `claude/ui-matter-begun` holds is read before it is taken | 10b, 3b-4, 8b; its links to letters: `ui/action` | |
| **12a** the bridge comes out; **12b** the answer's names come out | none | `determinations-answers.md` §8 has their packages; what the bridge of 8a holds is in `action-answers.md` §8 | 12a: 6b-2, 8, 9b, 10; 12b: 7b, 10 | |
| **11** the lists as data | on `main` as drafts (1076), under `test/drafts` of `found/rule-questions`; nothing that runs reads them | California's eight are read twice. **Oakland's four are left,** and wait for its published code (see "With Bob"). Whether a list that can say "not followed" and never "followed" may state anything waits for `qgd915vf8`. What the form can't say yet, by weight: `units/br-11/left.md`, 4; none of it is begun before that answer | Bob | |

`nb76wtw12`, `nnkpxzfxq`, `n8razm03h` and `n3en6n9g3` stay open for unit 10 of [`held-to.md`](../engineering/slices/port/owed/held-to.md), and the rest of `n72a0thfv` for its units 7 and 8: no unit here closes them.

**6b-2.** The pages of [`br-6b1.md`](../engineering/slices/port/owed/br-6b1.md), [`br-4a.md`](../engineering/slices/port/owed/br-4a.md), [`br-4b.md`](../engineering/slices/port/owed/br-4b.md), [`br-6a.md`](../engineering/slices/port/owed/br-6a.md) with `units/br-6a/left.md`, and `br-3b3.md`; and besides:

- **No case is published from a copy that has 3b-3 and not 6b-2:** until then a case takes the bridge's outcome and never asks `statementOf` which documents may go, so it could print one that rests on a paper it can't publish.
- `ny2tzx20h`, as Arch ruled: a case never states an act, outcome, cure or consequence that no held paper shows any more. Where another held paper still shows it, it is stated from that one. Else the preparer is told what is lacking: "the document that showed this was removed for good; bring in another that shows it", and never that another member might see more. What is kept from the caller for other reasons still reads `unseen`. Published editions don't change. Put that wording into the contract, and send Arch the entry it belongs to; Arch folds it.
- `n4hkfp17e`: `coveredByForm` skips a case's rules in a review copy.
- `np3zwz5dp`: `againstOfficeStated` can hold a finding against an office on a benchmark that nobody is shown to have taken on (`wbsmnh`). Its text is in `docs/engineering/slices/contracts/held-to/case-document.diff` on `claude/sm-b8-held`.
- The notice that came with 1063: where an archive only waits, the case waits too ([`b7-renditions.md`](../engineering/slices/port/owed/b7-renditions.md)).

### Then the chain

What is ours of it, each once the one before is on `main`; **each must take the rebuild in**: where it reads an outcome that a member gave, or lets a member word a breach, it takes Civicsmith's statement. They are joined with a `main` older than the rebuild, so merging it in is work of its own.

| | Read first, and settle | Closes |
|---|---|---|
| **The action screens,** `claude/ui-action`, `617d1410d` | After 8a to 9b. `c415b81c4` is unread. From `slice/counsel-packets` as it is on `main` (1081): `nextOf` passes on a theory's `proposal`, and the screens take `removed` and the refusal `words_accuse`. Its themes in `ui/projects` take `wentFrom` of `src/parts.ts` as 1019 has it. `ngfq61qks` and `npxm65b0r` are closed already | `n5w88mr6x`, `nv120jh7x`, `nkwt7qdap`, `nnz21vspy`, `n17t11jda`, `n66sn2186` |
| **The matter screens,** `claude/ui-matter`, `d797d74c0` | Units 10a, 10b and 10f, above. The plan screen and the team's own rules (part 4) are no part of these, and wait for Port B's plans | by its `left.md` |
| **The wizards,** `ui/wizards` | Every screen its scripts name comes first; the script on judging waits for 10b. Arch folds `1zf3sf` with it | |
| **The installer** | Not begun | |

**Port B's, not ours:** `slice/counsel-packets` (its unit B after 3b-3 and 8a, C after 9b), `slice/plans`, `slice/plan-replies`; the assistant (`claude/six-assistant`, with `slice/run-kinds`, `slice/web-search` and `substrate/analysis`) and `ui/ai` (`claude/ui-ai-panel`); the open pull requests 1085 and 1089; the pages that say what went. What was noted here on them stands in Port #27's version of this page (`git log -p`). Objections go to Arch.

**Beside the chain:** after the assistant, which changes `slice/ai-use`: AI matters in the queue, `nw7g5vgd9`, by `runs/notes/design-nw7g5vgd9.md`. "Help me write this", and asking in plain words from other screens, have no unit: plan one once the assistant has landed.

**After the main chain, before the trial installation** (item [954](rulings/954.md)): [like cases](../engineering/slices/port/owed/like-cases.md), and [what a government is held to](../engineering/slices/port/owed/held-to.md). Their contracts are written (Port B's, items [1057](rulings/1057.md) and [1058](rulings/1058.md)); no code of them begins before. **Then:** the installer; the trial installation and its walks (454, 457); the full development release (457); real AIs (459), of which item 952 brings the first tests forward.

**A records worker's:** the pages in `port/owed/` aren't taken into [`OWED.md`](../engineering/slices/port/OWED.md) yet. Those of Port #28's units (`br-3c`, `br-10c`, `sm-28-a`, `sm-28-b`) owe nobody anything; `br-3b3`, `br-8a` and `br-7a2` come with their branches.

## What Port #28 learned

- **Fresh readers go on finding false outcomes,** in the lists as in the program (`nf6cmnnnw`, on `main` until 1076). What decides an outcome is read again, by somebody new each time, until a reading finds none.
- **A second reader who disagrees at sight settles it from the kernel's code,** and not from the first one's words: so it was with who sees a paper limited to two projects.
- **A storage timeout in `ci` is a test's own unbroken write until shown otherwise:** let the writes land between its steps (`state.storage.sync`), as 1091 does, and weaken nothing.
- **Memory:** two suites at once at most, whatever the processors would bear.
- **From before, still so:** whatever only its writer has read, a lander's own mends too, is read by another before it merges. `ci` stops at formatting and at stale key lists (`worker.md` has both commands). A conflict that GitHub reports may be stale. A note that a script leaves out is lost with its container. Each unit's `left.md` says where its worker stopped: read it first.

## The first tests with a real AI

Item [952](rulings/952.md): Bob wants limits and budgets tried first. The harness is `tools/ai-first-tests` on `claude/ai-first-tests`, with a README; never merged unread. With a stand-in all is done. `claude/six-assistant`, which is Port B's now, goes into it **first**, as it stands then, before any real call. **No real call is made before Bob says so.** What he hasn't answered:

1. Whether an OpenAI API key serves for the first tests in place of the subscription (advised: only a price per call lets a budget in money be tried).
2. Whether whole runs of several steps are tried with the assistant's real tools, by a stand-in at no cost (advised; not started, since he asked for no test without his word).

His steps: at OpenAI a project `civicsmith-first-tests` with a hard limit of $5, one small model, $5 of credit, auto-reload off and a restricted key; at Cloudflare an AI Gateway of the same name, logs off, the key under Provider Keys with that alias. When he says it is done, open the form with `request_credential`: host `gateway.ai.cloudflare.com`, header `cf-aig-authorization`, prefix Bearer, for a token that may only run that gateway. Before the first call the prices in `settings.ts` are held against OpenAI's page, and the ledger is begun by hand. The first call is the connection test. The findings: `runs/notes/openai-first-tests.md`.

## Decisions that stand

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

- **Who says that a rule was broken** (items [990](rulings/990.md), [991](rulings/991.md), [995](rulings/995.md)): the evidence decides, and Civicsmith states what it shows; never a member, and it is never written that Civicsmith or a list decides. Until the rebuild is on `main` no new screen or package is begun in which a member picks an outcome for a norm or words a breach, and `ui/matter` lands only as units 10a and 10b make it.
- **No list is shipped as it stands:** the twelve are drafts that no person has checked, the eight in code too ([1049](rulings/1049.md)).
- **1014** isn't merged before Bob says so (below).
- **Court orders** (items [727](rulings/727.md), [731](rulings/731.md)): nothing new is built to remove, withhold or destroy something because a court orders it. One document that is illegal to possess can still be destroyed in a published case (item [772](rulings/772.md)).
- **Nothing removes a whole follow, watch, request or sweep** (item [716](rulings/716.md)), nor a whole import from a register (item [799](rulings/799.md)).
- **Packages near the limit of 100,000 bytes:** [`splits/README.md`](../engineering/slices/splits/README.md), "What is near the limit". The nearest that a unit here may open, by `contract.ts` on `main`: `slice/contradiction` 100,054, `slice/project-stances` 98,461, `slice/find` 98,117, `slice/docket` 97,002. Whoever opens one shortens its comments first.
- **Never start** the old runs of workflows (`waveNN-pieces.js`, `six-pieces.js`, `small-p2*`, `wizard-scripts`): they are done.

## With Bob

He is away since 05:19 UTC. What is open in the viewer, in a checkout with `tools/canon` installed: `NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy node tools/canon/cli/canon.mjs questions`. At 12:55 UTC twenty were, and he has answered none since he left; the text of each says what was decided meanwhile, and how to undo it. No work of ours waits for one, but what a list says beyond the drafts (`qgd915vf8`).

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
| `qhkday6kv` | `c6wr2r`: can the founder be voted out as an administrator? | Arch's |
| `q3gmgt43r` | `yf9zdg`: may somebody remove the reasons for a vote against them? | Port B's |
| `qggegaq87` | `x2qz0s`: a reset link by one administrator for another | Port B's |
| `qvd0sm1xw` | `xr88q9`: does a passage go from a sent letter only where Civicsmith filled it in, or everywhere? | Port B's |
| `qanphsb1e` | `rctqk2`: may the sessions read two more websites, for the days on which offices are closed? | Port B's |
| `qea7gb1zf` | `3j86ah`: where does a report of a fault in one of Civicsmith's lists go? Meanwhile no screen offers one (10a) | ours |
| `qgd915vf8` | `7kx8wp`: may a list state "not followed" that can never come to "followed"? Meanwhile the eight stay drafts | ours |
| `qcg4d7rms` | `8g2s0y`: may a later edition put published numbers by race or the like right? | Arch's |
| `qg10p41t7` | `84v8v9`: a defense packet quotes the team's own challenged words | Port B's |
| `qs9wxebng` | `ssvp3f`: does a duty read overdue where nobody recorded that its law was in force that day? | Port B's |
| `qfahwq7eq` | `mhtmea`: may the rule told to every AI on broken rules be reworded to his rulings since? | Port B's |

- **Pull request 1014** (`claude/sm-25-g`, `ae3f2d8cb`, a file cut from an archive): the permission check refused its merge to Port #25. **No session merges it before Bob says so,** nor goes round the refusal. It is read without fault, but since 1030 it conflicts with `main` in the contract of `slice/case-checks`, and is left so: that is mended once he has spoken. Then `merge26.sh 1014 nbaa98nsp,nzj77bag1`; `n7jbxzpjs` stays open. No unit waits for it.
- **Who keeps the rule lists,** that is, who writes, checks and defends them, isn't decided (item [994](rulings/994.md)).
- **Oakland's four lists** rest on signed ordinances and a compiled copy of 2020, not on the published code: `library.municode.com` is outside the environment's network, and the City's site refused the reader. They need a person's look at the code, or that host allowed.
- **In chat he owes** the two answers under "The first tests with a real AI".
- **Only he can do:** [`OWED.md`](../engineering/slices/port/OWED.md), "Only Bob can do".
- **Mentioned to him, not decided:** files handed in at the doorbell are limited to 8 megabytes; whether clearing one's own standing question for good asks the password (462 says yes); where he sees the marks against AIs on the published list; whether one reading for what can't be undone is made across all packages before a first team.
- **Held by him:** no secret scanning (422); no search engine's results page is fetched (382); publishing at a set time waits until after the beta (82); the browser tool goes to no store until he confirms it (377); StepFun's, Xiaomi's and Warp's programs, and a key for Cursor, Devin and Tabnine, aren't offered before they are tried.

## Where things are

| What | Where |
|---|---|
| Decisions | [`rulings/`](rulings/), indexed in [`HARVEST-MAP.md`](HARVEST-MAP.md) §6. The discussion session alone numbers them, from the pull requests' descriptions; the next free number was 1059 at 12:29 UTC |
| What is owed; the job of each open flaw | [`OWED.md`](../engineering/slices/port/OWED.md) and the pages in `port/owed/`; [`faults-now.md`](../engineering/slices/port/faults-now.md), section 8 |
| How a contract, a package and a unit are made | [`RULES.md`](../engineering/slices/contracts/RULES.md); [`BUILDERS.md`](../engineering/substrate/workflows/BUILDERS.md); [`workflows/README.md`](../engineering/substrate/workflows/README.md) |
| **To take the runs over** | From `claude/p28-scratch`, never merged. (1) Under your own scratchpad `S`, put what stands in `scratch/p28/` into `S/p18`, but its `units/` straight into `S/p19`. (2) In the `.json`, `.py`, `.md`, `.sh`, `.txt` and `.mjs` files, but not in the lists `todo-*.md`, replace with `sed` `/tmp/claude-0/s/018307954140/scratchpad` by `S`, and `session_018BhcefVcYFUjQ9xvsXBX7A` by your session's id. (3) In `runs/save.sh` change p28 and "Port #28" to your number, and in `runs/worker.md` "Port #28"; begin your own list, `todo-p29.md`. (4) Bring the first two paragraphs of `runs/later.md` up to `main`: every worker is sent to it. (5) Only then change `runs/refresh.sh` and `runs/watch28.sh`, as their rows say |
| How a worker is started | **With the Agent tool, no longer by workflow scripts.** Its prompt names `runs/worker.md` first, the standing text that binds every worker, then the unit, the worktree, the branch, what to read, what it closes, and what to return. What the older runs gave their workers on the chain's packages still stands in `runs/six-pieces-*.json` and `runs/screens-*.json`, to be read and not run |
| The units' notes | `units/br-*/` for the rebuild: `left.md`, `findings.md`, and `body.md` for the pull request. The chain's are in `six-pieces/<unit>/`, the screens' under `units/screens-*/` |
| `runs/save.sh`, `runs/saveloop.sh`, `runs/push.sh` | `save.sh` pushes the scratch to your branch. `saveloop.sh` runs it every 20 minutes, and `push.sh` with it: start it with `setsid`, again after each restart of the container. `push.sh` pushes your branches' commits that GitHub lacks, but none with an open pull request. It goes by the worktrees that stand, so keep one only of a branch that is yours |
| `runs/merge26.sh <pr> [<ids>]` | Merges by the rule of item 1005, and closes the notices named. Run it in the background; it ends with `MERGED`, `CONFLICT`, `CLOSED` or `CI FAILED`. If the permission check refuses a merge, tell Arch its words and go on with the rest |
| `runs/cifail.sh <pr>` | What failed in `ci` |
| `runs/watch28.sh` | Port #28 watched Port #27's list with it. It ends, and prints it, when the older session's list gains a line or `main` merges something of ours; start it again after each. For Port #29: copy it to `watch29.sh` and change in the copy every `watch28` to `watch29`, `p27` to `p28` (the branch, the folder and the list), the hour in `--since` to that of your start, `(1014\|1060\|1065)` to `(1014\|1088)` and the numbers of 3b-3 and 8a once they have one, and `tail -n +80` to the first line of the list that you haven't read; begin with no `watch29.seen` |
| `runs/tree.sh <branch without claude/>` | Makes a worktree at `/home/user/<name>`, with its packages |
| `runs/refresh.sh <folder under units/>` | Takes a unit's notes anew once its branch is handed over: what you copied first is older. The folders: `br-3b3`, `br-8a`, `br-7a2`. After step (2), put in it p28 for p27, and as what is replaced this session's path and id in place of Port #27's |
| The limit on whole checks | `runs/pnpm-limit-p24.sh`: copy it to `/root/.local/bin/pnpm`, executable, with the real pnpm in its line `R=` |
| The discussion session | Arch #19, `session_018BhceeGP2Sd29aP4oaY5Tx`, or whom [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md) names after it. It numbers decisions, makes folds, orders the merges by Bob's word ("You make the decisions about what to merge first"), and says when to stop. It alone watches the porting sessions. Its brief is [`DISCUSSION.md`](DISCUSSION.md) |
| The Port B sessions | [`ARCH-HANDOFF.md`](ARCH-HANDOFF.md), "The sessions". You and they never write to each other; what one needs of the other goes through Arch |
