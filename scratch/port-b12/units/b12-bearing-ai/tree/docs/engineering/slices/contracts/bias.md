# `slice/bias`: notes on the contract

Contract: `packages/slice/bias/contract.ts`, with no implementation. Level 0. Written 22 December 2026 from the canon (`07eemd` and the eight groups it implements), `RULES.md`, `SURVEY.md`, `BELOW.md`, survey C §2.3, §4 and §7 (T6, T14, T15), and the old `bias` module with its requirements and architecture document. No test was run; the package type-checks.

## What it offers

- **Sets.** A set belongs to the team or to one project. Its revisions are numbered. Any contributing member writes a set and offers it; standing at `adopted` is an administrator's act for the team's set and an owner's for a project's. An adopted set may have a later revision offered beside it, which leaves the adopted one in force.
- **Adoption.** Pinned to the revision read, with the adopter's reason, at the team's level or one project's.
- **The lens.** Synchronous reads for the packages above, a paged read for members and the assistant, one fingerprint, and its disclosures: overrides, violations, interactions, new subjects, adoptions that pin a proposed revision.
- **Bias debt.** Raised per finished work product, settled three ways, never blocking. A read says how the work stands, and tells work not yet compared, or that cannot be compared, apart from work that owes nothing.
- **Evidence accruing to statements.** Measures and their cases; a member may keep a statement whose measure fell.
- **Reading an outside policy.** By the machine's phrase reading, or as work a member may hand to the assistant.

What survey C put off (override by effect, strictest wins, evidence accruing) is covered as far as below. Three things are not covered whole, or not decided here:

- **Observations on a statement with no measure** (`mqr6sw`): question Q5.
- **The mirror test** (`xh58fq`). Refused by machine: a verdict, a threshold, a missing justification, a pattern with no evidence, a subject in free text. The other flaws of a biased document are not told by phrases; the reader is the backstop (`er92en`).
- **One mechanism for bias debt and dated expectations** (`9anazd`, open). Bias keeps its own record of debt. What the contract promises holds whichever mechanism stands behind it, so the entry stays open and is not settled here.

## Refusals and limits the canon does not state

For the coordinator to bring to Bob. What a member meets, in plain words:

1. **Putting a set in the state "adopted", changing an adopted set, or retiring one** is refused to anyone but an administrator (the team's set) or an owner of the project (a project's set). The canon says only who *adopts*. But each of these moves the lens of everyone who adopted the set, so any member could otherwise change the team's lens. Others may offer a change, which waits beside the adopted words; any member who may revise the set may replace the offer or withdraw it, with a reason, once they have read it.
2. **A set made for one project cannot be adopted by the team or by another project.** It is seen only by those who see that project. Its words can be written into a new set.
3. **A set cannot cite a document that is limited to named projects unless the set is limited to one of them.** Otherwise the citation would tell the whole team the document exists.
4. **A document not yet cleared by the safety scan cannot be newly cited.**
5. **An inference statement must say whether it permits or blocks the inference.** The canon says it does one or the other; the member now states which.
6. **A debt is settled only by those it goes to** (the member whose work it is, the project's owners) or an administrator who can see the work; by anyone who can see it when it goes to nobody. Derived from `7e02jj`, though `d97xwd` says only "a member".
7. **A member must read again** when a set, or the lens behind a debt, changed since they opened it.
8. **Only a statement in the team's set can be locked, and only a statement in a project's set can override.** Follows from the definitions of lock and override.
9. **A set with no statements cannot be offered.**
10. **Contribute is needed** to write a set, ask for a policy to be read, or keep a statement; for a project's set, the member must also have joined the project.
11. **Citations are passages of captured documents.** A calculation or a money fact cannot be cited directly; the passage it rests on can.
12. **Lengths and numbers:** 200 statements a set; 50 passages a statement; title 200 characters, statement 1,000, justification 2,000, opening text and "what this does not enforce" 10,000 each; a policy of 500,000 characters at one reading; a reason for moving a set, withdrawing an adoption or keeping a statement 2,000 (as for an adoption). A longer policy is read in parts.
13. **If the team's language has no phrase list,** the machine reads no policy and judges no wording: a verdict or a threshold is then not caught, and the check says the wording was not judged. The phrase check catches plain forms only in any language.
14. **A statement may be "kept" only once its measure has fallen,** and only at the figures the member read: if they were computed again meanwhile, the member reads them again.
15. **A reason is required** to adopt, retire or change the state of a set, also when its words change in the same act, and for every change to an adopted set's words.
16. **A policy's proposed statements cannot be taken up as they came:** the member gives each one kept a subject and a justification.
17. **A debt cannot be settled while either lens cannot be read.**
18. **A project's statement that shares a subject with a team statement is not refused.** The writer is told when checking the set, and that the justification must address the team statement; whether it does is a reader's to judge.

## What a caller who may not see something is told

- A set made for a project they do not see: the same as an id naming nothing.
- A project they do not see, or no project at all: the team's own lens, exactly as for a project that has adopted nothing of its own (`67za9c`). The old code answered "no manifest was in force", which would differ from such a project once the team has a lens.
- A project's set, asked of the record itself: an id not held, since its bundle is restricted to the project.
- Work stamped for a project the call does not see: a stamp that the lens could not be computed, the same as for no project at all, and never the team's lens.
- A debt on work they do not see: the same as work not held.
- A debt settled by a rerun they do not see: that a rerun settled it, and not which.
- An adoption by a project they do not see: absent from the set's history, and changing a set never says which projects it moved.
- A measure's standing: the same for everyone who sees the set. It is computed for every set at `adopted`, whoever adopted it, so it tells nothing of an adoption. The feed of fallen measures names a statement only where it is in force at a level the reader sees.
- A measure's cases they may not see: left out, unsaid. Its totals count only facts every member may see, so they tell nothing.
- The public reaches nothing here. A public reader reads the lens as a published case prints it.

## What other packages must change

| Package | Change | Why |
|---|---|---|
| `substrate/entities` | a synchronous read of an entity's declared reach through its handle, as `entityOf` is `readEntity`'s. `declaredReach` is an op, so it is asynchronous | `lensFor` and `bearingOn` are synchronous, so a case can be stamped in the act that writes it |
| `found/jurisdictions` | the language's shared list gains the phrases that state a verdict, set a threshold, block an inference, ask for scrutiny and claim a pattern, lifted from old `bias/checks.mjs` and `biasInhale` | item 306 (b): the words of the language itself are one shared list |
| `substrate/time` | a synchronous measure of how a progression's stage was met, over an entity, since a date (how many meetings had minutes later than 21 days, of how many), and its cases; fills `registerMeasure` | `jh23xx`; `s0whc2` |
| the package that will keep "who your team is" | a reader of the latest account; fills `registerTeamDescription`. None holds it. I recommend `kernel/instance`, which keeps the team's other settings | `r225dx`, `yhe863` |
| `slice/understanding` | fills `registerWorkOrder` | `pnt2q9` |
| `kernel/authority` | a reader of whether a member is active, for packages outside the head scope; fills `BiasStart.active` | `e25vqf`, `0rc6yv` |
| `slice/assistant` | registers its runs as work products, paged in the order they finished, each naming its member only while they may see it; stamps a project's run under a context that sees the project; asks `judgeRemake` at a run's opening; calls `remakeFinished` and `workFinished` at its close | `mfjdra`, `p45szj` |
| `slice/inquiry`, `slice/projects` | whichever holds a project's conclusions registers findings as work products; both record `StatementRef` with the fingerprint where a statement is applied | `psnfrw`, `e0bzrd`, `3ez2qf` |
| `slice/case-document` | computes the fingerprint again from the printed lens, by the formula on `LensFingerprint`, since it can import no package with a store | `w6wxhr` |
| `kernel/record` | the replay of cascades into other scopes (already in `BELOW.md`): a document withdrawn from the corpus must reach the sets that cite it | `tnxf4b` |
| `kernel/notice` (wave 2) | two kinds: a bias debt (To-do), a statement whose measure fell (Noticed, my reading) | `e25vqf`, `ews8td` |

`BiasStart.projects` takes `kernel/record`'s `ProjectReader` shape; `BELOW.md` already asks `kernel/authority` to fill it.

## Decisions (technical)

- **D1. Scope: meaning** (T6). *Tradeoff:* rows that name a project stand in a team-wide scope, so sight is applied by this package to its own tables, and by the record to the bundle of a project's set, which is created restricted to the project; against a project scope, where the debt pass could not read them together.
- **D2. Opaque set ids.** A sequential id would show a gap for every set made in a hidden project. Old ids are still read.
- **D3. An offered revision stands beside the adopted one.** `8ja166` gives no move from adopted to proposed, while `hqe124` and `mdb39q` speak of a later revision that is only proposed. The set stays adopted; the revision has its own state: offered, withdrawn (`retired`) or replaced (`superseded`). *Tradeoff:* bias keeps each revision's words itself, beside the bundle.
- **D4. Override by effect and strictest wins, as far as subjects and direction show.** A project's licence beside the team's block on the same subject is listed as a loosening and yields to the block. A scrutiny statement only ever adds, so a weaker one lifts nothing. Anything else on a shared subject is listed for a reader. *Tradeoff:* a licence about a different inference on the same subject also yields until it names what it overrides; the strict reading can hold back a sound inference but never loosens the lens. Closes `31gaf3` in part.
- **D5. A replacement of a locked statement is not in force,** beside being listed. Leaving it in would give effect to a conformance error.
- **D6. Debt is judged by the fingerprint.** A new revision that changes only the title, the opening, the citations or what is not enforced raises none.
- **D7. The debt pass finds new work from its sources,** not only after a lens change. A source answers only finished work, in the order it finished, so none finishing late is passed by; unfinished work owes nothing yet and says so. A lens that moves while a run is under way would otherwise leave that run never compared.
- **D8. A measure is on any statement with text,** not only a pattern: `t6h33n` says "a statement may", and `jh23xx` speaks of a scrutiny statement whose grounds decayed. `4th7cr` defines the form for a pattern.
- **D9. A subject must be written as an entity's id; one the registry does not hold is listed, not refused** (`8fbmdz` with `8cnb7e`, as the old code had it).
- **D10. A policy taken up always opens a new draft set.** *Tradeoff:* merging into an existing set is a second act, against an acceptance that could fail on a set changed meanwhile.
- **D11. The draft mark is kept on a statement's text and its justification,** since both are printed in a case (`711200`).
- **D12. Work of a shared question's own legs carries no debt** while `3ez2qf` is open: no source registers it.

- **D13. A pinned proposal stays pinned.** `hqe124` moves "every adoption" to the revision adopted; `mdb39q` says an adopter of a proposal stays on those words whatever happens to it. The particular rule governs its case: an adoption that pins the words in force follows them, and one that pins a proposal comes into force only if that very revision is adopted. *Tradeoff:* an adopter whose proposal was replaced must adopt again, and the lens says so until they do.
- **D14. A project's statement is listed against every team statement on its subject but the one it names,** beyond the letter of `b8x4gp` and `n8sncs`, which speak of one that names none; otherwise a named decoy hides the rest (`er92en`, `2gqcr9`). T5.
- **D15. A lock binds only where the team adopted the set** (`tjpk6c`). A project that alone adopts a team-made set may override a locked statement in it.
- **D16. Feed positions are opaque,** as the record's change feed's are. A reader whose sight has changed reads from the start again.

None of the matters Bob has not ruled on (`57ccjg`, a paused sweep, `qbvmsv`, `2rav70`) changes this contract. Refusal 4 follows whatever `57ccjg` becomes.

## Questions, each followed here as recommended

*All settled as recommended on 22 December 2026 (harvest map §6 item 315; `FOR-BOB-level0-sorted.md`) and folded; the contract did not change. `31gaf3` and `63bwdx` stay open, narrowed (T3).*

**For Bob**

- **Q1 (`y830vm`, `7rne9a`). Who may change the words of an adopted set?** Refusal 1. *Recommend:* those who may adopt it.
- **Q2 (`y830vm`). May an adoption be taken back?** The canon gives none, so a level could drop a set only by the team retiring it for everyone. *Recommend:* yes, with a reason, by whoever may adopt there. It adds one act to an administrator's closed list.
- **Q3 (`ews8td`). When does a measure count as having fallen?** *Recommend:* when the share bearing the statement out is lower than when its words were adopted; both numbers always shown; once a member keeps the statement with a reason, it is raised again only if the share falls further. The cost is that a small drop is raised once.
- **Q4 (`7e02jj`, `d97xwd`). Who may settle a bias debt?** Refusal 6. *Recommend:* the general rule for a To-do. Settled by an existing rule, so the coordinator may close it.
- **Q5 (`mqr6sw`, `4th7cr`). Should the record also attach what it observes to a statement that has no measure?** Without one the machine knows only that something concerns the same subject, not which way it bears. *Recommend:* no; attach through a measure, and let a member read the subject's own page. The other way costs a slot by which each package offers its observations on a subject, all shown as "cannot be told".

**Technical**

- **T1 (`sxfc7j`).** Add an inference statement's direction to what the fingerprint covers; otherwise permitting and blocking in the same words would give one fingerprint. The contract already does; the fold ("its set, id, kind, an inference statement's effect, subject, text, justification and lock") should land before the contract merges.
- **T2 (`p45szj`).** "Where either lens has no fingerprint" should mean one not recorded or not computable. "No lens was in force" is recorded, so work re-done under none settles a debt when none is in force now.
- **T3 (`31gaf3`, `63bwdx`).** Narrow both to what remains: judging two wordings' effect by meaning; and which kinds of measure exist beyond a late stage.
- **T4 (`4th7cr`).** Say "of a statement", to agree with `t6h33n`.
- **T5 (`b8x4gp`, `n8sncs`).** Say "which it does not name as the one it overrides" (D14).
- **T6 (`hqe124`).** Say "every adoption that pins the revision in force, or that revision itself" (D13).
