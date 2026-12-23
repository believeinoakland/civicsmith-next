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
Each entry's history was read first; none had been folded. Every title stands. The files are `folds/t01` to `t06`.
1. `cqwrjhana`: `ksjztj` (stage 4 "since stage 4 was last entered"; 5 to 6 counts what was sent since stage 5 was), `jd70fs`, `s0wwq3` (another determination taking its place).
2. `cw3rns2g5`: `gnxwr1`, `72p2gr`.
3. `cykcvnnbx`: `g137f4` linked to the templates' nine entries in place of their group, to the nine of filings T2, and `rdj7v6` to `slice/projects` too; `xnx12s` gains a sentence.
4. `cwz8tjnmf`: new `q990ap`, a leg on a deleted edition, implemented by `slice/inquiry`.
5. `cv9c1fpfe`: `mxjzg3`, `0pr841`, `2s39kf`.
6. `c8fs7hd3z`: new `r3y9ev`, the browser tool's rule; new `5xtc28`, `app/browser-tool`; the group of edge packages names it.

The population maps' check was too slow to finish; what it asks of a folded entry (current, its source rows kept, no ruling id or "group" in a body) was checked by hand. The folds leave notices for the packages that cite these. To add in their own next change: `slice/inquiry` cites `q990ap`; `tool/browser-capture` cites `r3y9ev`; `slice/projects` lists `rdj7v6`.

## Contract changes
| Package | Items | Used by |
|---|---|---|
| `slice/action` | new `ReplyFollower`, `registerReplyFollower`; promise of `recordReceived` | plans |
| `slice/plans` | new `beforeReply`, `ReplyRuns`, `registerReplyRuns`, `replyFollower`, `OptionDate.onClock`; promises of `DocumentingNotBegun`, `beforeStartingOption`, `remindMeOfOption`, `askForOptions`, `PLAN_ITEMS`. Takes a type of `slice/ai-accounts` | nobody yet; `slice/assistant` is to fill the slot |
| `slice/escalation` | promises of `evaluateResponse`, `StillLacks`, `EdgeShown` | plans, nothing it relies on |
| `slice/filings` | promise of `ResolutionAsked` | nobody |

**Checked.** The four packages type-check, Biome is clean on them. They have no tests but their type tests, to which plans gains three; none kept, dropped or ported. Citations were taken from the canon's titles; `canon stale` can't run here.
**Notices read, asking nothing more of the contracts;** to close with this pull request. `slice/filings`: `n0j0nghdh`. `slice/action`: `n6mknh08v` `nvnmmq1d4` `n07xh7bkc` `n3a3p5qf2` `n5sgxpd49` `n6h82x6vt` `nex10vfhh` `nm1msd3yq` `nq8rkbwhr` `nr7y0w3y7`. All but `n6mknh08v` and `nvnmmq1d4` are the canon taking up what action's contract already says; `nvnmmq1d4` (a team's own edition withdrawn) reaches action through `determinationOf`.

## Decided, each with its tradeoff
- **Starting runs at a reply is off on every account until its owner switches it on.** *Against:* a team that never finds the switch gets none.
- **One run for each open plan the reply reaches that the member could ask for themselves,** a paused one none. *Against:* several plans, several runs.
- **The member is shown beforehand what recording starts and costs, and isn't asked again.** *Against:* on a project's account they can't record without it.
- **A run refused isn't tried again;** the request waits with the member. *Against:* one more click after a fault.
- **The account's owners aren't told of a plan or project they may not see.** *Against:* they pay for something told in part.
- **The same date is one due the same day on the option's own action.** *Against:* two things due that day are told as one.

## What others owe
- **`slice/ai-accounts`:** a use for runs at a reply in `AccountUses`, off in a new account, as `standing` is. **`slice/assistant`:** fill `registerReplyRuns`; its route now waits for the member to accept the estimate, and this one doesn't. The root wires both slots.
- **`slice/projects`, in the first build (`rdj7v6`):** `keepOwnWords`, taking a project, words, their marks and language. It checks them by a slot filled from `slice/filings` (the rules of `checkOwnWords`), so that no check comes from outside, and keeps words and check together. It refuses `not_own_hidden`, and is told to nobody. `ownWords` lists them for that member alone. They are left out of every case, `registerOpened`, search and export but the member's own; expunging reaches them. A project somebody else joins, or that is opened, needs a rule: *recommend* that they then stay with the member who wrote them. `slice/filings` adds the reader when the slot stands.

## The starter templates (D8): what a unit starts from
Old paths are in `civicsmith-copy`. The machinery is ported: `found/jurisdictions` checks `templates`, `evidence`, `phrasings` and `legal_organisations`. Data goes in its `src/profiles/oakland-alameda.ts`, but for the shared phrasings.
1. **Templates.** Two are written whole, with sources, in `build/jobs/T47/filing-templates.md` (lines 20 to 180): "Records request" and "Records request with immediate disclosure", from the research Bob asked for (`docs/development/DECISIONS.md` DEC-209). Rename their blanks to `BlankName`: `group` is `team`, `counterparty_role` `addressee_role`, `date` `today`. DEC-209 (6) left the heading and the extension of the three-day request unconfirmed; read § 2.20.230 again.
   Not written anywhere: a records request's follow-up and reconsideration; request for comment; complaint to the grand jury; referral to the Controller; public comment; press; the Brown Act demand and taking part as a party (tier 2, with the advice); thanks, whose kind the profile lacks too; and the account of an infraction and the offer to fix. None for a court or tier 3 (`20c81h`, `w37m75`); a briefing may be made for tier 3.
2. **Phrasings.** English is in `bio-plane/src/action-grammar/phrasings.mjs` (15 assertions, 10 positions, 6 asks for own benefit) with its finder beside it. They go in `slice/filings`' `src/`. No other language has any, and the profile adds none. The lists were never measured on real letters.
3. **Evidence standards.** None for Oakland anywhere, old or new; the shape is in `test-port-ellery.ts`. To be researched for each kind with a venue: the grand jury, the Controller, the records portal, and the court, for its counsel packets.
4. **Legal organizations.** The two Bob named (K283, K303) are ported already. Howard Jarvis Taxpayers Association reads `UNMEASURED`: its site is still to be read. Nobody takes `consent_decree_motion`. Legal aid is in `pointers`, ported.
5. **Before any is offered** (`mnvwe4`): a named writer, a professional's review with no concerns, and an approver who isn't the writer.

## What `ys5778` would take
"If this finding holds, what could we do, and what else would have to be true?" Bob's Action v0.2 §8, approved whole, lists it as waiting until a group needs it; item 313 is later, so when it is built is his to say. Most of it stands: a plan opens on an open question, and its options read hypothetical. Missing:
- in `slice/plans`, a look from a question with no plan: each kind of action the profile holds, its venue and guide, and what still stands in its way, from `beforeStarting`'s refusals. No AI;
- on an option proposed, what else would have to be true, each as words with the question it is, if held, or an offer to open one or a step (`slice/inquiry`, `slice/steps`);
- proposals kept by question until a plan takes them; one kind of work, its instructions, and a test of that part of the assistant;
- a place on the question's page, plainly hypothetical, and never published.
About one table, two ops and a proposal field, after the code of plans. It moves no rule: nothing is asserted.

## Questions
- **For Bob, if not raised yet (`mnvwe4`):** who writes, reviews and approves the Oakland starter templates? Only he can name them; the old build waited on it (K3081, K3120). *Recommend* that he name one lawyer to review the two that are written, with himself approving. Drafting and research don't wait.
- **For Bob:** when `ys5778` is built. Technical: none open.
