# Plans, escalation and filings brought to Bob's rulings

23 December 2026, branch `claude/s-plans-fix`. The discussion session's reading (ARCH7-PLANS) carried out point by point. Contracts only: no code, nothing bound, no test run.

| | Point | Where |
|---|---|---|
| 1 | A run starts within the member's act of recording a reply, where the account's owner enabled it | `beforeReply`, `replyFollower`, `registerReplyRuns`; `slice/action`'s `registerReplyFollower`. `g9q390` untouched; the exception in `gnxwr1`. `72p2gr` did not agree: it sent every piece of work to a member first. It gained a sentence |
| 2 | An option that seeks evidence is asked why it goes first too | `DocumentingNotBegun`, `beforeStartingOption`; `plans.md` 6, 18 |
| 3 | One date, one item | `OptionDate.onClock`, `PLAN_ITEMS`, `remindMeOfOption`; `plans.md` 22 |
| 4-7 | Folds | below. `slice/escalation` already read so; three comments made exact |
| 8 | Reasons: (d) by item 36; K5131 a session's | `filings.md` 15, 16; `plans.md` 32; the §6 text. `ResolutionAsked` cites `kd939c` |
| 9 | Owed in the first build | last three sections |

Rule 16 and its approval (K2775) were read in the old repository. The words of D21 and D25a were not found there: its lane's `DECISIONS.md` isn't in the clone. They are quoted as ARCH7-PLANS gives them.

## Folds
Each entry's history was read first; none had been folded. Every title stands. The files are `folds/t01` to `t06`; `t07` and `t08` (Fixes, V7 and V9) were folded after the landing, as `cjk6bkqc6` and `cwgvsytgb`.
1. `cqwrjhana`: `ksjztj` (stage 4 "since stage 4 was last entered"; 5 to 6 counts what was sent since stage 5 was), `jd70fs`, `s0wwq3` (another determination taking its place).
2. `cw3rns2g5`: `gnxwr1`, `72p2gr`.
3. `cykcvnnbx`: `g137f4` linked to the templates' nine entries in place of their group, to the nine of filings T2, and `rdj7v6` to `slice/projects` too; `xnx12s` gains a sentence.
4. `cwz8tjnmf`: new `q990ap`, a leg on a deleted edition, implemented by `slice/inquiry`.
5. `cv9c1fpfe`: `mxjzg3`, `0pr841`, `2s39kf`. **Corrected since by `ckt2nwwhv`,** which is what stands: what shows an off-the-record document genuine is the independent evidence its use needs, and an archive is asked again only where the member or the team's setting asked for one (item 372 (6)).
6. `c8fs7hd3z`: new `r3y9ev`, the browser tool's rule; new `5xtc28`, `app/browser-tool`; the group of edge packages names it.

The population maps' check was too slow to finish; what it asks of a folded entry (current, its source rows kept, no ruling id or "group" in a body) was checked by hand. The folds leave notices for the packages that cite these. To add in their own next change: `slice/inquiry` cites `q990ap`; `tool/browser-capture` cites `r3y9ev`; `slice/projects` lists `rdj7v6`.

## Contract changes
| Package | Items | Used by |
|---|---|---|
| `slice/action` | new `ReplyFollower`, `registerReplyFollower`, `takeReminder`; promise of `recordReceived` | plans |
| `slice/plans` | new `beforeReply`, `startedByReply`, `ReplyRun`, `ReplyRunsOff`, `RunGoing`, `ReplyRuns`, `registerReplyRuns`, `replyFollower`, `OptionDate.onClock`, `DateOnClock`; `PLAN_WORK` names the reply; `PlansStart` without `cites`; promises of `DocumentingNotBegun`, `beforeStartingOption`, `remindMeOfOption`, `askForOptions`, `PLAN_ITEMS`. Takes a type of `slice/ai-accounts` | nobody yet; `slice/assistant` is to fill the slot |
| `slice/escalation` | promises of `evaluateResponse`, `StillLacks`, `EdgeShown`; `EscalationStart` without `cites` | plans, nothing it relies on |
| `slice/filings` | promise of `ResolutionAsked`; `FilingsStart` without `cites` | nobody |

**Checked.** The four packages type-check, Biome is clean on them. They have no tests but their type tests, to which plans gains three; none kept, dropped or ported. Citations were taken from the canon's titles; `canon stale` can't run here.
**Notices read;** to close with this pull request.
- *Asking a change, made:* `kernel/record` registers `cites` itself, so the three packages are no longer given it at start: plans `nggagqbqx`, escalation `nx5503d77`, filings `n56sa7q4g`; determinations `na4szbpyh`, made on landing.
- *This unit's own folds, which the contracts already say:* plans `nvzsjnn2z` `nxdfx1ab4` `nbkw863tf`; escalation `n1mmhvftj` `npygnc7zg` `nt01859ph`; action `nns2q6zmy`; filings `ndcm5mwfz` `n0rdvwdyc` `n2xqmnza7` `n3pgrkwpe` `n5h5hs9yg` `n6h73y16j` `n88gjrbea` `n8kkvp6n9` `n9szmqarg` `nady89cqy` `nc31bdfre` `nebm30tyt` `nfqxr8evy` `nj4z53n2v` `nj949c0fh` `nmfttq2pt` `nqzvpw47n` `nrk18dzhn` `nwwzta3vd` `ny7j3jd48` `nzq1dt01s`.
- *Asking nothing:* `slice/filings`: `n0j0nghdh`. `slice/action`: `n6mknh08v` `nvnmmq1d4` `n07xh7bkc` `n3a3p5qf2` `n5sgxpd49` `n6h82x6vt` `nex10vfhh` `nm1msd3yq` `nq8rkbwhr` `nr7y0w3y7`. All but `n6mknh08v` and `nvnmmq1d4` are the canon taking up what action's contract already says; `nvnmmq1d4` (a team's own edition withdrawn) reaches action through `determinationOf`.

## Decided, each with its tradeoff
- **Starting runs at a reply is off on every account until its owner switches it on.** *Against:* a team that never finds the switch gets none.
- **One run for each open plan the reply reaches that the member could ask for themselves,** a paused one none. *Against:* several plans, several runs.
- **One run at a time for a plan;** a reply that comes while one goes starts none. *Against:* that run may have read too early for it.
- **What the plan's own project keeps from AI is kept from the run, though the project replied to pays.** The old rule had the plan's project pay. *Against:* one project pays for another's options.
- **The member is shown beforehand what recording starts and costs, then what it started, and isn't asked again.** *Against:* on a project's account they can't record without it.
- **A run refused isn't tried again;** the request waits with the member. *Against:* one more click after a fault.
- **The account's owners aren't told of a plan or project they may not see.** *Against:* they pay for something told in part.
- **The same date is one due the same day on the option's own action,** and its reminder moves to the action's clock. *Against:* two things due that day hold one reminder.

## What others owe
- **`slice/ai-accounts`:** a use for runs at a reply in `AccountUses`, off in a new account, as `standing` is. **`slice/determinations`:** nothing now; `cites` is gone from its start too (made here on landing: `kernel/record`'s `CITES` replaces it). **`slice/assistant`:** fill `registerReplyRuns` (`on`, `stands`, `takes`, `start`), the run reading the reply its request names; its route now waits for the member to accept the estimate, and this one doesn't. The root wires both slots.
- **`slice/projects`, in the first build (`rdj7v6`):** `keepOwnWords`, taking a project, words, their marks and language. It checks them by a slot filled from `slice/filings` (the rules of `checkOwnWords`), so that no check comes from outside, and keeps words and check together. It refuses `not_own_hidden`, and is told to nobody. `ownWords` lists them for that member alone. They are left out of every case, `registerOpened`, search and export but the member's own; expunging reaches them. A project somebody else joins, or that is opened, needs a rule: *recommend* that they then stay with the member who wrote them. `slice/filings` adds the reader when the slot stands.

## The starter templates (D8): what a unit starts from
Old paths are in `civicsmith-copy`. The machinery is ported: `found/jurisdictions` checks `templates`, `evidence`, `phrasings` and `legal_organisations`. Data goes in its `src/profiles/oakland-alameda.ts`, but for the shared phrasings.
1. **Templates.** Two are written whole, with sources, in `build/jobs/T47/filing-templates.md` (lines 20 to 180): "Records request" and "Records request with immediate disclosure", from the research Bob asked for (`docs/development/DECISIONS.md` DEC-209). Rename their blanks to `BlankName`: `group` is `team`, `counterparty_role` `addressee_role`, `date` `today`. DEC-209 (6) left the heading and the extension of the three-day request unconfirmed; read § 2.20.230 again.
   Not written anywhere: a records request's follow-up and reconsideration; request for comment; complaint to the grand jury; referral to the Controller; public comment; press; the Brown Act demand and taking part as a party (tier 2, with the advice); thanks, whose kind the profile lacks too; and the account of an infraction and the offer to fix. None for a court or tier 3 (`20c81h`, `w37m75`); a briefing may be made for tier 3.
2. **Phrasings.** English is in `bio-plane/src/action-grammar/phrasings.mjs` (15 assertions, 10 positions, 6 asks for own benefit) with its finder beside it. They go in `slice/filings`' `src/`. No other language has any, and the profile adds none. The lists were never measured on real letters.
3. **Evidence standards.** None for Oakland anywhere, old or new; the shape is in `test-port-ellery.ts`. To be researched for each kind with a venue: the grand jury, the Controller, the records portal, and the court, for its counsel packets.
4. **Legal organizations.** The two Bob named (K283, K303) are ported already. Still to be read at their sources: Howard Jarvis Taxpayers Association (`UNMEASURED`, `oakland-alameda.ts` line 2517); the First Amendment Coalition (line 2524) and every legal aid entry of `pointers` (from line 2540), all `NOT_YET_REREAD`; and the venue of a records request, the City's portal (line 1324), `NOT_YET_REREAD` too, which both written templates go through. Nobody takes `consent_decree_motion`.
5. **Offered at once, labeled** (`mnvwe4`; Bob, item 393): a draft needs no named writer, review or approver first. It names its sources, and carries the label that it needs competent review before filing until a lawyer has reviewed that version.

## What `ys5778` would take
"If this finding holds, what could we do, and what else would have to be true?" Bob's Action v0.2 §8, approved whole, lists it as waiting until a group needs it; item 313 is later, so he was asked, and it waits until a team asks for it (Bob, item 395). Most of it stands: a plan opens on an open question, and its options read hypothetical. Missing:
- in `slice/plans`, a look from a question with no plan: each kind of action the profile holds, its venue and guide, and what still stands in its way, from `beforeStarting`'s refusals. No AI;
- on an option proposed, what else would have to be true, each as words with the question it is, if held, or an offer to open one or a step (`slice/inquiry`, `slice/steps`);
- proposals kept by question until a plan takes them; one kind of work, its instructions, and a test of that part of the assistant;
- a place on the question's page, plainly hypothetical, and never published.
About one table, two ops and a proposal field, after the code of plans. It moves no rule: nothing is asserted.

## Questions
Both of Bob's are answered: `qqfsqahk1` on `mnvwe4` (item 393: the drafts are offered with a label until a lawyer has reviewed them) and `qbw1qkf89` on `ys5778` (item 395: it waits until a team asks). Technical: none open.

## Fixes
After the blind check (`s-plans-fix-verify.md`), 23 December 2026. Thirteen findings: thirteen fixed, none rejected; one point of V2 is not taken. V7 and V9 also need a fold, which this unit wasn't to make.

| | | |
|---|---|---|
| V1 | fixed | `PLAN_WORK` names the reply's action and entry, so the request, and the run that takes it, carry it. Type tests. |
| V2 | fixed, one point not taken | One date holds one reminder in one place: it moves to the action's clock (`takeReminder`), and a new one here is refused (`date_on_clock`). Not taken: that an adopted duty's item silences a reminder. `xenz0n` has it replace the clock's *overdue* item, and `dt26kx` has a reminder fire as asked. The plan's own item no longer falls silent when the clock's date passes. |
| V3 | fixed | `ReplyRuns.on` and `stands` are asked before any request is made; off, nothing is asked for. A limit that refuses still leaves the request. Type test. |
| V4 | fixed | The plan's own project's AI settings and every keep-away bind, whoever pays; the choice of payer is recorded against the old one (`plans.md` 41). |
| V5 | fixed | One run at a time for a plan: `run_going`, judged again as the run opens (`plans.md` 40). Type test. |
| V6 | fixed | `startedByReply`, a receipt for each plan. In `slice/plans`, since `slice/action` can't name plans; `ReplyFollower` points to it. Type tests. |
| V7 | fixed, folded as `cjk6bkqc6` | `folds/t07-why-a-run-may-start.json`: the reason of `72p2gr`, and links to `fxg4qc` from it and `gnxwr1`. `fxg4qc` agrees as it stands: recording a reply is a member's act. |
| V8 | fixed | `ckt2nwwhv` is named here, in `folds/t05` and in the text for §6. |
| V9 | fixed, folded as `cwgvsytgb` | `EdgeShown`: where the new determination finds no breach, no edge is met until a member ends or stops it; an undetermined one stops only the first, as before. `folds/t08-escalation-with-no-breach-left.json`. A promise in words, which no type test can hold: the code's tests must. |
| V10 | fixed | All are listed under Notices read; `cites` is gone from the three starts. |
| V11 | fixed | Raised: `qqfsqahk1`, `qbw1qkf89`. |
| V12 | fixed | The starter templates, 4. |
| V13 | fixed | `onClock` is shown to take a clock's id and `null`; type tests for `PLAN_WORK`, `ReplyRuns` and the receipt. |

**Contract changes.** `slice/action`: `takeReminder` added, a sentence in `ReplyFollower`. `slice/plans`: `PLAN_WORK`, `ReplyRuns`, `beforeReply`, `remindMeOfOption`, `decideOptions`, `PlansStart`; new `startedByReply`, `ReplyRun`, `ReplyRunsOff`, `RunGoing`, `DateOnClock`. `EscalationStart`, `FilingsStart`: `cites` gone. No other contract names a changed item but `slice/plans`, which uses action's. The four packages type-check with their type tests, and Biome is clean.

## Technical decisions, for harvest map §6
The text for the item, with this unit's decisions in it ((d), (g), (h), (j), (k) and the folds), stands at the end of `contract-plans-port.md`, and is recorded, condensed, as item 372 (12). It lacked:

> `cites`, which `kernel/record` registers itself, is given at start to none of `slice/determinations`, `slice/escalation`, `slice/plans` and `slice/filings`. Two folds followed: `t07-why-a-run-may-start.json` (the reason of `72p2gr`) and `t08-escalation-with-no-breach-left.json` (`s0wwq3`: where the new determination finds no breach, no further stage is proposed).
