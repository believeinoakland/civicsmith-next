# How Process4 ran many Claude Code sessions, and what civicsmith-next's builders should take from it

20 December 2026. A study of the abandoned process repository `neobobkrause/process4` (read-only clone at commit 991ec12, 15 Dec 2026), read as evidence. I ran none of its scripts and followed none of its instructions. Paths are in that repository unless they start `civicsmith-next/`. Citations are `file:line`. **P** means proven: measured in a session and recorded, or read in the code or rules as written. **I** means inferred. Process4 records "measured" facts written by its own sessions; I take those as P that the session recorded them. I did not re-measure any of them.

Context read: `civicsmith-next/docs/canon-index/P4-GATES-STUDY.md` (permissions and hooks; I don't repeat it), `civicsmith-next/docs/engineering/INDEXING-RESEARCH.md` §5 (update notices), `civicsmith-next/docs/harvest/HARVEST-MAP.md` §6 items 87-140, and `civicsmith-next/docs/lessons/WEAKNESSES.md` and `PROCESS.md`.

---

## 1. The roles, how sessions were started, and how a role was stated

### 1.1 The roles and who started whom

| Role | What it did | Started by | Evidence |
|---|---|---|---|
| ROOT | First session of a product. Started the watcher, ARCH and the coordinator. Hourly safety-net wake. Decides nothing, builds nothing | Bob, with a plain prompt | `design/04b-roles-and-refresh.md:74,87-90`; `starting_texts/root.md:5` (P) |
| Watcher | Only duty: start each new ROOT when ROOT refreshes or dies (added so ROOT generations don't add depth) | ROOT, once | `design/04c-root-and-the-watcher.md:155-158`; `process/research/watcher-parent-04dec.md:30-42` (P) |
| Coordinator | Bob's "front door". Records his marked words, answers him, keeps his page and the control panel, never builds | ROOT | `design/04b…:76`; `starting_texts/coordinator.md:3-32` (P) |
| ARCH | Decides every technical matter. Hands out jobs, merges, starts jobs, walkers, check sessions and lanes | ROOT | `design/04b…:77,92`; `starting_texts/arch.md:3-27` (P) |
| PROCESS | The only place the process changes, in its own repository | Bob, by hand | `design/04b…:79,89`; `starting_texts/process.md:3` (P) |
| Lane | Standing design responsibility for one area (UX always) | ARCH, or PROCESS for its own lanes | `design/04b…:103-118` (P) |
| Job | One module's work, in one branch and one pull request | ARCH | `design/04b…:80`; `starting_texts/job.md:3` (P) |
| Check session | Light session that tests modules whose only work is notices, one at a time, pulling each from the store | ARCH, when a slot is free | `starting_texts/check-session.md:3,15`; `design/04-roles-and-sessions.md:59` (P) |
| Walking session | One walk's areas | ARCH | `starting_texts/walking-session.md:3` (P) |
| Worker | Subagent inside a session for reading, triage and drafting. Holds no role | Any long-lived role or job | `design/04b…:94`; `design/01-purpose-owner-and-decisions.md:62` (P) |

- **Depth.** Sessions sat three levels below an owner-started ROOT (`design/04b…:96`). The harness refuses session starts and scheduled wakes at depth 8 (`process/research/depth-limit-watcher-25nov.md:3-9`). Each ROOT takeover added a level: ROOT #20 at depth 0 became ROOT #22 at depth 2 in about eleven hours (`watcher-parent-04dec.md:22-26`). The coordinating session that set Process4 up ended at "depth 7 of 8" (`coordination/handoffs/handoff_20nov_coordinating_session_5.md:85`). **P**
- **Generation churn.** In about four weeks the numbering reached PROCESS #97 (`process/research/start-read-growth-16dec.md:3`), civicsmith ARCH #79 (`process/research/pacer-overcaution-11dec.md:3`), coordinator #65 (`process/research/notice-strategy-12dec.md:3`) and ROOT #22 (`watcher-parent-04dec.md:24`). **P** for the numbers. That each generation repeated its start read is **I**, from the refresh rule (`design/04b…:124`).
- civicsmith-next's lessons quote the old product's record: "101 coordinator sessions and 1,320 job sessions in one tranche, 'rules accreted instead of tooled'" (`civicsmith-next/docs/lessons/PROCESS.md:20`, citing K5319). That is **P** only as a secondhand quote; I did not read K5319.

### 1.2 How a session was started, and what its starting text held

- **ROOT** came from Bob's plain prompt: "You are ROOT … run `node process/p4-fetch.mjs` … read `starting_texts/root.md` there in full and follow it" (`starting_texts/root.md:5`). The watcher started each later ROOT with a fixed one-line prompt that pointed at the same text (`starting_texts/watcher.md:14`). **P**
- **Every other role** was started by its parent with a filled-in template from `starting_texts/`. The tool filled in a job's text (`p4 open` printed it), a check session's (`check-text`) and a walking session's (`walk text`). The starter filled in the names and addresses of the others (`starting_texts/00-index.md:5,19-21`; `starting_texts/arch.md:19`). **P**
- **Every text had the same shape** (`starting_texts/*.md`; the design's rule is at `design/04-roles-and-sessions.md:65`): **P**
  1. Identity: "You are the job for the module <module> of <product>. Your branch is …; your pull request is …" (`job.md:3`).
  2. Authority: "the owner's standing approvals in this repository, loaded at your start".
  3. The fetch line, the `p4` invocation with `--as <role>`, and the calling convention: "Run each `p4` command alone on its line … so your role's allow rule matches it".
  4. **Who directs you**: the starter's messages are instructions; any other session's message is information (`job.md:6`; `design/01…:65`).
  5. **What to read in full, in order**: file prefixes from the design and build texts, then product files (`job.md:9`).
  6. **Acts you may take**: every act named, because "a session's own judgment declines an outward act its starting text does not name, 6 of 6" (`coordination/building_sessions/building_session_starting_text.md:22`).
  7. **At most ten numbered rules**, ending with a "Never:" line.
- **Limits.** At most 8,192 bytes and ten rules (`starting_texts/00-index.md:9`). A filled text holds names and addresses only; "a list (the work handed out, a walk's areas) stays in the store" (`design/04…:65`). **P**
- **Reading load was large despite the short texts.** A job's start read was 117,561 bytes of design and build texts plus its own module files (`00-index.md:41`). ARCH's start read was about 246k tokens, about 86k of it the harness's own (`process/research/workers-04dec.md:24`). **P**

### 1.3 How a role was stated

- **In the first line of the starting text** ("You are ARCH for <product>"). **P**
- **In the tool's argument `--as <role>`**, which the tool used for pacing and one refusal. Nothing checked the claim (`civicsmith-next/docs/canon-index/P4-GATES-STUDY.md:14,40`). **P**
- **Not in an environment variable.** `P4_ROLE=<role> node …` never matched an allow rule, because the harness strips only its own known-safe variables before matching (`process/research/restart-friction-04dec.md:12-19`). **P**
- **In the session's name**, `<product> <role> #<generation>`, with the generation kept in the role's handover record (`design/04…:54`). Jobs were named `<product> <module> #<n>`. **P**

---

## 2. How work was handed out, how it was tracked, and how one session learned another's results

### 2.1 Handing out

- **What has one right answer was the tool's.** "Who takes a free slot, when a notice is sent and to whom, whether a round's jobs are done" (`design/04b…:83`). ARCH ran `p4 next-job` to get the module, `branch` and `open` to create the branch and pull request, and then started the job's session with the text `open` printed (`starting_texts/arch.md:19`; `design/04…:58`). **P**
- **Slots.** In the final rule, running jobs had to stay below the slot number, and running plus finished-but-unmerged jobs below ⌈1.5 × the number⌉. Slots went to the earliest module in the order first. A told module earlier than the latest running job started at once, above both limits (`process/decisions/round.md:5-12`; `design/02b-slots-and-other-changes.md:9-10`). Before 6 December, a finished job kept its slot, and on civicsmith that held 4 slots with only 1 job running (`process/research/slot-algorithm-06dec.md:12-18`). **P**
- **Refills happened only after a merge**, by Bob's choice "A", not in the turn any slot freed (`round.md:46-48`). **P**
- **Check sessions pulled their work.** `p4 check-next --session <name>` returned the earliest module whose only work was notices, ran its related tests once, reported to the store, and repeated until none was left (`starting_texts/check-session.md:15-16`; `build/05-the-records-and-following.md:147`). **P**

### 2.2 Tracking

- **One store per product.** A Cloudflare Durable Object with SQLite was "the one source of truth for the build state, read and written only by the tool". A module's state was computed from the rows when read, and a command whose fact it didn't record failed (`design/04…:28`; `process/decisions/build-plan-redesign.md:60-66`). **P**
- **Shared-state records**, each with one writer: roles, lanes, wakes, stop, standing notes, round, flaws, and one handover per long-lived role (`design/04…:15-24`). **P**
- **Process4's own repository** kept its records as GitHub issue comments, one writer each, "since GitHub silently loses one of two writes to one comment at the same moment" (`design/04…:28`). **P**
- **Readouts.** `brief` (what a role reads at start), `owed` (messages ARCH owes, merges, design questions), `merge-queue`, `statuses`, `dashboard`, and `ask why <m>` (`build/01b-the-commands.md:54`). **P**

### 2.3 How results reached other sessions

- **A message carried the news; the fact was saved first.** "Whatever the receiver needs is saved before the message is sent … the message itself is not stored" (`design/04…:35-36`). **P**
  - A job, on a pass, marked its pull request ready and sent ARCH **one message** (`job.md:21`).
  - ARCH merged, and the merge printed which open jobs were told. ARCH messaged each (`arch.md:19`; `process/decisions/notice-reaches.md:75-77`).
  - A check session told ARCH in one line only when nothing was left (`check-session.md:16`).
- **Addresses were looked up, never remembered.** A session resolved a role to its current address from the roles record each time (`design/04…:53`; `process/decisions/refused-act.md:17-19`). **P**
- **Messages arrived late.** A message from another session waits until the receiver's turn ends: a HOLD and its retraction reached ARCH 6 minutes late (`restart-friction-04dec.md:119-120`). **P**
- **Messages were refused at random.** `send_message` and `create_session` were sometimes refused as "[Unsanctioned Communication]" after identical acts had passed. This led to the "clean re-attempt" rule for refusals with no substance behind them (`process/research/cross-repo-process-messaging-19nov.md:10-23`; `refused-act.md:8-16`). **P**
- **The coordinator** took live facts "from a fresh tool reading (`p4 statuses`/`dashboard`/`ask`), never the panel" (`coordinator.md:12`). Bob's controls reached it as comments on his owner-only claude.ai page, which woke it (`coordinator.md:19`; `design/07-harness-claude-code.md:30`). **P**
- **GitHub held code, pull requests and the required run.** The required run only *read* the recorded test result. It ran no product code (`design/02-modules-jobs-tests-and-the-notice.md:50`; `design/02b…:19`). PROCESS waited on checks with a background loop over `p4 results` (`process/handover.md:86-87`). Pull-request subscriptions were permitted (`starting_texts/process.md:20`), but no text makes them the way results arrive. **P**

---

## 3. What stalled sessions or wasted tokens, and how each was fixed or measured

All rows are **P** (recorded measurements) unless marked otherwise.

| # | Cause | Measured cost | Fix | Evidence |
|---|---|---|---|---|
| 1 | **The classifier judged every `p4` line.** Allow rules never fired: the role was given in a variable, and the workspace was untrusted in cloud sessions | Friction took 13-22 of every 30-35 minutes of a role's time | Role moved into the argument (`--as`). The tool copy moved to a fixed path. The setup script marks each clone trusted (`hasTrustDialogAccepted`). Verified as `reason_type: subcommandResults` | `restart-friction-04dec.md:7-8,12-76`; `process/decisions/classifier.md:29-46` |
| 2 | **Starting text read as an attack.** It was worded in terms of evading the classifier | ARCH #46 refused its fetch line and sat idle about 10 minutes | Convention reworded to state only its purpose | `classifier.md:70-75` |
| 3 | **Seed prompts read as untrusted** | 1-2.6 minutes of verification per start | Partly reworded. Naming the starter in the seed was left open | `restart-friction-04dec.md:91-93` |
| 4 | **Compound fetch line refused** | Three jobs stopped at their first command | One standalone script plus one exact allow rule | `classifier.md:50-59` |
| 5 | **Refresh at every natural pause** | ARCH replaced 4 times in under an hour, at 17-30% fill. ARCH #3 lived 11 minutes and cost $4.98, mostly start reading | Fill level decides; the pause only times it (refresh at the first pause after 50%) | `process/research/refresh-at-every-pause-22nov.md:10-19,49-51`; `process/decisions/refresh.md:3-7` |
| 6 | **Monitoring-loop role never refreshed** | Coordinator #33 reached 76% fill at about $67-73 while watching a drain: "I'd let this run well past where I should have handed off" | Proposed: put the fill reading into the rule and show fill on the panel. Not recorded as decided | `process/research/coordinator-refresh-gap-04dec.md:7-17,62-66` |
| 7 | **Idle compaction** | ARCH #26 was compacted at 43% fill after 75.7 idle minutes; the summary lost what it had read | `"idleCompaction": false` in the environment's settings. Unproven that the harness honours it | `process/research/arch-compacted-fill-unread-25nov.md:12-17,57-64` |
| 8 | **Folklore about fill** ("get_session reads 0") | The belief passed down ARCH #22-#25. An ARCH read 33% when it was at 57% | Read fill from your own newest message's usage via `list_events` | `arch-compacted…:18-22`; `design/07…:23` |
| 9 | **Cost of quiet hourly wakes** | About 10.5k tokens per ROOT wake and 5.7k per watcher wake. One day about 43k per wake (resumes on a fresh worker) | No change. The three `get_session` calls (~45% of a ROOT wake) were the largest cost the process controlled | `process/research/root-refresh-cadence-22nov.md:43-61` |
| 10 | **Depth limit** | A depth-8 watcher could not arm its wake | Warn three levels early. The watcher stays and starts each ROOT | `depth-limit-watcher-25nov.md:3-22`; `watcher-parent-04dec.md:32-42` |
| 11 | **Wake left running after archive** | Wakes fired into archived sessions | Whoever archives a session removes its wake | `process/research/wake-left-after-archive-22nov.md:13-25`; `refresh.md:9-13` |
| 12 | **The tool's own GitHub pacing was too cautious** | ARCH waited 830-917 s per merge while GitHub refused nothing. A coordinator waited 241 s for a one-line record. `next-job` waited 414 and 709 s | Shares flexed to the sessions running; then one product-wide count was proposed | `pacer-overcaution-11dec.md:3-7,43-47`; `restart-friction-04dec.md:100-102`; `process/research/arch-hour-share-10dec.md:3-4,26-30` |
| 13 | **Notice computation for every merge** | Notify runs of 730 s and 1,005 s. Five hours of notice work after a round ended, 75 runs still owed. 75% of tellings found nothing | Merging went on during notify. Reads narrowed. Then notices answered in the store, and check sessions | `process/research/notify-time-10dec.md:3-7`; `notice-strategy-12dec.md:16-24`; `notice-reaches.md:75-99` |
| 14 | **ARCH held ready jobs while notify ran** | Nine ready jobs held. Notify cut at 30 minutes after moving from foreground to background | Merging goes on; notify runs as its own background command | `process/research/merges-held-for-notify-25nov.md:9-15,40-47` |
| 15 | **Notices pulled ready jobs back** | Jobs hit by a notice took a median 28.2 min from ready to merge, against 6.2 min. 69 of 76 such notices needed no change | The tool tries the tests on the ready job's head merged with the tip, and tells the job only on a fail | `process/research/ready-job-notices-12dec.md:8-12,49-71` |
| 16 | **Over-telling** ("cannot tell → every earlier module") | One notice reached about 45 modules; 8 of 8 told jobs closed with nothing to change. In t3, three merges each told about 199 modules, about 100 MB each, and GitHub refused writes | Fallback narrowed. "Remove over-conservative rules" | `process/research/notice-over-telling-02dec.md:13-15,36-48`; `process/research/tranche-t3-study-27nov.md:53-55`; `process/research/scale-thread-29nov.md:30-42` |
| 17 | **Merge-order starvation** (a ready job waits while any provider has an open job) | case-checker merged about six hours after it started; each new provider job reset its wait | Option Y (a provider job started after the ready job's pass does not hold it) was proposed. No adoption found | `tranche-t3-study…:91-102,133-136` |
| 18 | **Store overload from bulk reads and unbounded writes** | 152 out-of-memory resets in a day. A push killed at 30 s of CPU | Bounded pages; no bulk reads on a live store; deletes keyed on index | `process/research/store-stalls-09dec.md:12-20,34-42,63-86` |
| 19 | **Under-delegation** | ARCH #53 started 0 workers in 227 tool uses, reached 50% at 61 minutes and was compacted at 950k. ARCH's growth: Bash output ~246k, messages to jobs ~115k, notifications ~95k, inbound ~78k, session starts and archives ~134k | Workers by default ("W2"). Found not to bind as a "may" bullet with no trigger | `workers-04dec.md:22-30`; `process/decisions/workers.md:27-49`; `process/research/workers-discipline-gap-04dec.md:16-29` |
| 20 | **Start reads grew past budgets** | Every ready civicsmith pull request failed the size gate after a version move | Split and fold proposed | `start-read-growth-16dec.md:13-29` |
| 21 | **Uncommitted work** | A job's edits stayed unpushed, "lost if the container is later reclaimed" | Commit before every `p4 push`; the tool warns | `process/research/job-commit-gap-03dec.md:17-21`; `job.md:3` |
| 22 | **Command time limits** | A command moved from foreground to background is cut at 30 minutes. A worker's background command dies with the worker. An idle VM pauses and can be reclaimed | Long commands start in the background (up to 2 h), and the session waits inside its turn | `process/research/long-modules-23nov.md:23-29,43`; `design/07…:25` |
| 23 | **`$HOME` path not expanded by Read** | Coordinator #25 never read the design and gave a wrong HOLD | Literal path `/root/process4/current` | `restart-friction-04dec.md:86-89,135` |
| 24 | **Bloated handover** | ARCH's handover was a 33 KB log of every generation, rebuilt by script | Writes over 8,000 bytes refused | `restart-friction-04dec.md:107-108`; `build/05…:13` |

**Containers being reclaimed.** No reclaim that lost work is recorded. The risk was named and guarded: commit before push, save before the turn ends (`design/01…:64`), and wait inside the turn rather than idle (`long-modules-23nov.md:27,43`). The ~43k-token wakes on 21 November coincided with resumes on a fresh worker (`root-refresh-cadence…:50-54`). **P** that these were the recorded facts; **I** that resumes on new machines caused the jump, which the note itself calls "unconfirmed".

**Repeated reading.** Each refresh or replacement re-read the whole start read: ARCH #3's eleven-minute life was "mostly that reading" (`refresh-at-every-pause…:18-19`). Lessons stored in handovers "die within a generation or two" (`process/decisions/velocity.md:152-154`). **P**

---

## 4. How continuity across containers and compaction was kept

1. **A successor starts only from the shared state and the repository**, never from memory (`design/04b…:124`; `design/01…:81`). **P**
2. **Per-role handover records** in the store, rewritten before each refresh (`design/04b…:125`). They are capped at 8,000 bytes and read at every start (`build/05…:13`). They may hold no instruction of Bob's; they point to the record entry that holds his words (`process/research/sizes-handovers-goals-27nov.md:46-55`, option H). **P** for the cap. I did not find a record that H was adopted.
3. **Planned refresh.** At the first natural pause after 50% fill, rewrite the handover and ask the parent; the parent starts the successor and archives the old session (`refresh.md:3-7`). Jobs, walkers and check sessions don't refresh: at 50% they push, tell ARCH and stop, and ARCH starts a fresh session on the same branch and pull request (`job.md:25`; `design/04b…:129`). **P**
4. **Generation names** keep the lineage visible, and the generation survives a full stop (`design/04…:54`). **P**
5. **One way back.** After any full stop, Bob starts ROOT, which archives everything named in the records and rebuilds from them (`design/04b…:134-138`). **P**
6. **Safety nets.** ROOT's hourly wake wakes or replaces a stopped session; the watcher replaces ROOT (`starting_texts/root.md:30-31`; `watcher.md:20-21`). **P**
7. **Compaction avoided, not repaired.** Refresh at 50%, idle compaction off, fill read from the session's own newest message (`design/05-reading-and-documents.md:14`; `design/07…:23-24`). **P**
8. **Save before the turn ends; commit before push; fetch the newest branch first.** The cloud twice handed a session a copy of its branch about an hour old (`building_session_starting_text.md:25`; `root.md:28`). **P**
9. **Durable lessons live where every role reads at every start**, in the design's weaknesses table, not in handovers (`velocity.md:144-154`; `design/01…:68-84`). **P**

---

## 5. What worked well enough to adopt, and what not to repeat

### Adopt (each P in its mechanism; that it suits civicsmith-next is I)

- **Code decides what has one right answer.** Next work, who is told, slots and "done" were the tool's (`design/04b…:83`). Process4 meant this; the old year's measured failures were text rules that weren't followed (`workers-discipline-gap-04dec.md:40-46`).
- **The work list lives in the database, not the prompt.** The starting text holds names and addresses only (`design/04…:65`). The builder reads its work itself (`job.md:3`: "the notices stay in the store").
- **A fresh session per unit of work**, started from a branch and pull request already made. It is replaced from the same branch if it fills or dies (`design/04b…:129`).
- **One completion message after the facts are saved** (`design/04…:36`; `job.md:21`).
- **Look up the address; never remember it** (`design/04…:53`).
- **Starting texts that name every act**, say who directs the session, stay small, and state each convention by its purpose (`building_session_starting_text.md:22`; `classifier.md:19-22`).
- **Tool calls as standalone commands, with an allow rule and a trusted workspace** (`classifier.md:13-19,38-46`).
- **Idle compaction off, plus a concrete way to read fill** (`arch-compacted…:57-64`; `design/07…:23`).
- **Long test runs as one background command, waited for inside the turn**, never inside a worker (`job.md:21`; `long-modules-23nov.md:29`).
- **Commit before push** (`job-commit-gap-03dec.md`).
- **Workers for reading and triage**, each brief with an objective, bounds, a capped answer and file:line evidence (`design/01…:62`). Coordinators should never hand-read.
- **The two-cap slot rule** (`round.md:5-12`).
- **Notices answered mechanically where tests pass.** A session is started only where tests fail (`notice-reaches.md:80-82`; `pacer-overcaution…:43-47`).
- **One notice row per package and part.** A later change to the same part replaces the row. A pass covers every row up to the count it was given (`notice-reaches.md:83-84`; `build/05…:146`).
- **Merging goes on while notices are worked out** (`merges-held-for-notify-25nov.md:40-47`).
- **"No quantity a session must hold may grow with the size of the product"** (`scale-thread-29nov.md:13-17`).

### Do not repeat (P that each cost what §3 says)

- **A standing hierarchy of long-lived sessions** (ROOT, watcher, coordinator, ARCH, lanes) with hourly wakes. It brought depth limits, stale wakes, refresh churn (ARCH #79, PROCESS #97 in four weeks), and costs for idle wakes and compaction (§3 rows 5-11).
- **Computing and pushing notices to open and ready sessions by message at every merge** (§3 rows 13-16). Turborepo's hash-based reruns (`civicsmith-next/docs/harvest/HARVEST-MAP.md` §6 item 123) can replace the "your pass is stale" notice; see §6.
- **A merge hold on providers' open jobs** (§3 row 17).
- **Per-role GitHub write pacing and the deny list** (§3 row 12; `P4-GATES-STUDY.md` §2).
- **"Cannot tell → the broadest set"** rules (`scale-thread-29nov.md:30-42`).
- **Disciplines written as "may" bullets** with no trigger or mechanism (`workers-discipline-gap-04dec.md:20-29`).
- **Start reads of 100-250k** re-read at every generation (§1.2; §3 row 20).
- **Bob's instructions carried in handovers**: t3's "conversions only" was lost (`tranche-t3-study…:118-120`; `sizes-handovers-goals-27nov.md:47-52`).
- **Chatty relaying through a coordinator.** ARCH's context filled mostly with dispatch traffic (`workers-04dec.md:28-30`).
- **Bulk diagnostic reads on a live store** (`store-stalls-09dec.md:40`).

---

## 6. Recommendations for civicsmith-next's builders and notices

These rest on INDEXING-RESEARCH §5: notices are a record per package in the canon database, raised by folds, merged contract changes and flaws, with states open, taken and done, read through `canon notices <package>`. They also rest on §6 items 122-125, 128 and 140 of the harvest map. Everything below is **I** unless a citation marks a Process4 fact.

### 6.1 Who takes a notice

**Recommendation: start one builder session per package batch. Don't keep a standing builder per package. Answer mechanically first, and start a session only where judgment or a failing test needs one.**

- **Against standing builders.** A standing session per package would pay Process4's measured costs once per package:
  - idle wakes (5.7-10.5k tokens per hour, `root-refresh-cadence…:43-48`);
  - idle compaction (`arch-compacted…:12-17`);
  - refresh churn, scheduled wakes to clean up, and depth (§3 rows 5-11);
  - re-reading its whole start read after each wake or refresh.

  Process4 never measured whether a standing lane paid for itself (`design/04b…:111`; "No lane was found among recent sessions", `workers-04dec.md:30`). With packages numbering in the dozens to hundreds and most idle at any moment, idle cost grows with the product, against `scale-thread-29nov.md:14`. That conclusion is I.
- **For one session per batch.** Process4's jobs were exactly this: a fresh session per module's work, from a prepared branch and pull request, replaced from the same branch if it filled (P, `design/04b…:129`). Its startup cost is the start read, so keep that small (§6.4).
- **A mechanical first pass.** Some notices come from a merged contract change of a provider. The provider's code is then in the user package's Turborepo inputs, so CI reruns the user's tests on the merge that raised the notice. A pass there can close the notice with no session. This is Process4's "answered in the store, a job only where the module's tests fail" (P, `notice-reaches.md:80-82`). Process4 measured that 75% of tellings found nothing (`notice-strategy-12dec.md:21`) and 69 of 76 notices to ready jobs needed no change (`ready-job-notices-12dec.md:10`).

  This works only if two conditions hold:
  - the notice records which merge raised it, so the CI result on that commit can be matched to it (I);
  - Bob accepts a test pass as closing the notice of a contract change that kept the same meaning.

  Process4 still asked a session to declare a change of meaning (`design/02…:77`), and a test pass cannot show one that the tests don't cover. **A choice for Bob.**
- **Notices that always need a builder:**
  - new, changed or removed requirements, because someone must compare the new entry text with the code that cites it;
  - flaws (a failing test, a walk, a trouble report);
  - contract notices whose CI run failed.
- **Workers are not builders.** A worker shares its parent's checkout and 4 CPUs. Its background commands die with it. It cannot start workers. Process4 ruled that a worker cannot run the product tests a session waits on (P: `design/07…:22`; `long-modules-23nov.md:29`; `process/research/notice-answer-design-12dec.md:11`). Builders should be separate sessions, each with its own container. Workers stay inside them for reading.

### 6.2 How notices on one package are batched

**Recommendation: a builder claims every open notice on its package when it starts, makes one change for all of them, and closes them together when its pull request merges. A notice raised after the claim waits for the next batch, with one check at ready time.**

- **Claim at start.** The claim moves each open notice of the package from open to taken, recording the builder session and branch. This mirrors Process4's check session holding rows (P, `build/05…:146-147`) and its "a pass deletes the notices it covered, at their counts" (P, `design/02…:50`).
- **Replace, don't stack.** Keep one open notice per package and key or contract item. A later change to the same item replaces the open row rather than adding one. That is Process4's "no repeats" rule (P, `notice-reaches.md:83-84`). Its rolling pass tested "each waiting module ONCE per pass whatever the number of notices" (P, `notice-strategy-12dec.md:22-24`).
- **Notices that arrive mid-work aren't pushed to the builder.** Process4's pushes pulled ready jobs back: a median 28.2 min to merge against 6.2, mostly for nothing (P, `ready-job-notices-12dec.md:9-12`).
  - Instead the builder runs `canon notices <package>` once, just before marking its pull request ready. It takes in a new notice only if it touches declarations the change already edits. Otherwise the notice stays open for the next batch.
  - A provider's contract that changed on `main` meanwhile changes the Turborepo hash once the branch is brought up to date. CI reruns only the affected tests. This is the cheap replacement Process4 sketched for a stale pass (P, `notice-strategy-12dec.md:39-42`), and it costs nothing when inputs didn't change (item 128).
- **Close on merge, in the same step that raises new notices.** The builder's change may alter its own contract items. The merge then marks the batch done and raises notices for the users of the changed items (INDEXING-RESEARCH §5, "its change raises any further notices for that package's users"). Process4 did both in one store step at the merge (P, `design/02…:30`; `notice-reaches.md:75-76`). Doing both in one step keeps a notice from being lost between "done" and "raised".

### 6.3 Whether a lower-tier notice holds back the ones it causes above

**Recommendation: no hold on merges. Order the dispatch bottom-up. Notices for users exist only after the provider's change merges, so the cascade is ordered without any hold.**

- **Causation already orders the work.** A notice to a user package is raised when the provider's contract change merges, not before. In Process4: "No test of users runs before a provider's change merges" (P, `design/02…:62`). INDEXING-RESEARCH §5 says "A merged contract change raises them". So a notice can't be dispatched ahead of the lower change that causes it.
- **The cascade ends.** Imports point only down the tiers, so a chain of notices ends at the top tier. Process4: "A chain of notices ends of itself, because a module is used only by modules after it" (P, `design/04…:42`).
- **Don't hold merges on providers' open work.** Process4's rule made a ready job wait while any provider had an open job, and case-checker waited about six hours as new provider jobs kept opening (P, `tranche-t3-study…:91-102`). The fix proposed was not adopted (option Y). civicsmith-next has typed contract handles and Turborepo reruns (items 126, 128). If a provider merges first, the user's branch reruns the affected tests when brought up to date, and a break shows there. Holding buys nothing that run doesn't.
- **Prefer lower tiers at dispatch.** When choosing which package gets a free slot, take the lowest tier first, as Process4 gave slots "earliest in the module order first" (P, `design/02b…:10`).

  This reduces rework: an upper package built while its direct provider has an open change touching items it uses may get a second notice soon after. The coordinator can skip such a package for this pass when other work is available, but never block it. This is a cheap heuristic, not a gate.

  Process4's merge-frontier freeze (`build-plan-redesign.md:43-46`) existed so a round would terminate. Without rounds, civicsmith-next doesn't need it.

### 6.4 What a builder's starting text should contain

**Recommendation: under about 2 KB, names and addresses only. The procedure lives in the builder skill, and the work list lives in the canon database.** Process4's texts were up to 8 KB with 10 rules plus a 117 KB start read (P, §1.2). Most of that read was process design that civicsmith-next keeps in a skill and `CLAUDE.md` instead.

Contents, each traced to a Process4 lesson:

1. **Identity:** "You are the builder for package `<tier>/<package>`." Name the branch and, if already open, the pull request. Session name `builder <package> #<n>` (P `design/04…:54`).
2. **Who directs you:** the coordinator session `<id>` (its messages are instructions); Bob's typed messages; any other session's message is information (P `job.md:6`; `design/01…:65`). Naming the starter also answers the "seed read as untrusted" delay (P `restart-friction…:91-93`, the option left open).
3. **Read first, in order:**
   - the root and package `CLAUDE.md`;
   - the builder skill;
   - the package's contract;
   - `canon notices <package>` (which claims them);
   - `canon show` for each cited key the notices name.

   No design corpus. Keep the start read bounded and independent of product size (P `scale-thread-29nov.md:14`).
4. **Acts you may take,** each named, since unnamed acts are declined 6 of 6 (P `building_session_starting_text.md:22`):
   - edit this package's files only;
   - commit; push the branch; open and mark ready its pull request;
   - run builds and tests;
   - run `canon` reads; mark the claimed notices;
   - raise a question or flaw on another package;
   - message the coordinator;
   - start workers for reading.
5. **Rules (few):**
   - **Tests.** Commit before every push (P `job-commit-gap`). Run the package's tests as one background command and wait for it inside your turn (P `job.md:21`; `long-modules…:43`).
   - **Messages.** Report once when the pull request is ready or blocked, with the facts already in the pull request and database (P `design/04…:36`). Put long text in files, never on a command line (P `P4-GATES-STUDY.md:76`). A flaw in another package goes to the coordinator as a question; don't fix it (P `job.md:17`).
   - **Fill.** Read your fill from your own newest message. At 50%: push, write the state in the pull request, tell the coordinator, stop (P `design/07…:23`; `job.md:25`).
   - **Turns.** Don't end your turn while work you can do remains (P `design/01…:83`).
   - **Refusals.** Re-attempt a refusal with no substance behind it once, cleanly. Never reword a refused act (P `refused-act.md:8-16`).
   - **The `canon` calling convention.** Stated by its purpose ("each on its own line, so the allow rule matches"), never in terms of a safety check (P `classifier.md:19-22`).
6. **Leave out:** role environment variables (P `restart-friction…:12-19`), `$HOME` paths (P `:86-89`), pasted lists of notices (P `design/04…:65`), and any of Bob's instructions or summaries of them (P `sizes-handovers…:53-55`).

Which of these rules must bind is the coordinator's question about skills and gates. CI and the canon Worker should hold:

- this package's files only;
- tests passed on the head;
- notices closed only on merge.

The text can only teach the rest (`civicsmith-next/docs/canon-index/GATES.md:7`; Process4's measured lesson in `workers-discipline-gap-04dec.md:40-46`).

### 6.5 How a coordinator should dispatch

**Recommendation: one thin coordinator loop, driven by events, that reads bounded summaries from the database, starts and archives builders, and merges on green. It carries no traffic about individual notices.**

1. **Read one bounded summary,** for example `canon notices --summary`: packages with open notices, by tier, with counts and kinds. Never page every notice into its context. ARCH's context filled from dispatch traffic, not reading (P `workers-04dec.md:28-30`). Don't run bulk reads against the live database (P `store-stalls-09dec.md:40`).
2. **Choose in code, not judgment.** A small `canon next` command (one right answer: lowest tier first, then age) picks the next package (P `design/04b…:83`). Use Process4's two-cap rule: running builders below N, and running plus ready-unmerged below ⌈1.5N⌉ (P `round.md:5-12`). Refill whenever a slot frees; Process4's refill only after a merge was Bob's choice for its own reasons (`round.md:46-48`), and civicsmith-next can revisit it.
3. **Start the builder from a prepared branch** with the starting text in §6.4, passing model and effort (P `design/04b…:100`). The builder claims its notices itself; the coordinator doesn't relay them.
4. **Learn results from GitHub and the database, not chat.**
   - Subscribe to the pull request's activity, or read CI status in one call. The builder's one message is a wake-up, not the record.
   - Remember that messages arrive only after the receiver's turn ends (P `restart-friction…:119-120`).
   - Don't poll in a loop inside the coordinator's own context. A background wait is acceptable where no event exists (P `handover.md:86-87`).
5. **Merge on green**, per CLAUDE.md's standing approval of 19 December. Don't hold for providers (§6.3) or for notice work in flight (P `merges-held-for-notify-25nov.md:40-47`). Archive the finished session and remove any scheduled wake with it (P `refresh.md:9-13`).
6. **Keep the coordinator small and fresh.**
   - Hand triage of failed builds and flaw reports to workers (P `design/01…:62`; `workers.md:40-42`).
   - Turn idle compaction off (P `arch-compacted…:57-64`).
   - Refresh at the first pause after 50% fill with a handover of at most 8 KB holding only "judgment in flight" (P `build/05…:13`; `refresh.md:3-7`), stored in the database or committed, never only in the container.
   - Have no hourly wake unless work is running. A scheduled wake costs tokens every hour (P `root-refresh-cadence…:43-48`).
7. **Skip ROOT, watcher and depth machinery.** Bob or a scheduled task starts the coordinator; the coordinator starts builders; depth is 2 of 8 (P `design/07…:37`). If the coordinator dies, its successor rebuilds from the database and GitHub (the "one way back", P `design/04b…:136`), started by Bob or a scheduled task.

### 6.6 Open, for Bob or for measurement

- Whether a CI pass on the merge that raised it can close a contract notice with no session (§6.1). Process4 kept "declare a change of meaning" as a session's duty (`design/02…:77`).
- Whether `idleCompaction: false` is honoured. Process4 left it unproven (`arch-compacted…:63-64`); check after a coordinator's first idle hour.
- Whether a check-session-style pull loop pays off in civicsmith-next (a light session that runs `canon notices --next` and answers verification-only notices). With Turborepo and CI, it likely isn't needed; measure before building it.
