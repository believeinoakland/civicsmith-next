# `slice/bias`: notes on the contract

Contract: `packages/slice/bias/contract.ts`, with no implementation. Level 0. Written 22 December 2026 from the canon (`07eemd` and the eight groups it implements), `RULES.md`, `SURVEY.md`, `BELOW.md`, survey C §2.3, §4 and §7 (T6, T14, T15), and the old `bias` module with its requirements and architecture document. No test was run; the package type-checks.

## What it offers

- **Sets.** A set belongs to the team or to one project. Its revisions are numbered. Any contributing member writes a set and offers it; standing at `adopted` is an administrator's act for the team's set and an owner's for a project's. An adopted set may have a later revision offered beside it, which leaves the adopted one in force.
- **Adoption.** Pinned to the revision read, with the adopter's reason, at the team's level or one project's.
- **The lens.** Synchronous reads for the packages above, a paged read for members and the assistant, one fingerprint, and its disclosures: overrides, violations, interactions, new subjects, adoptions that pin a proposed revision.
- **Bias debt.** Raised per work product, settled three ways, never blocking.
- **Evidence accruing to statements.** Measures and their cases; a member may keep a statement whose measure fell.
- **Reading an outside policy.** By the machine's phrase reading, or as work a member may hand to the assistant.

Nothing the canon calls for is left out. What survey C put off (override by effect, strictest wins, evidence accruing) is covered as far as below.

## Refusals and limits the canon does not state

For the coordinator to bring to Bob. What a member meets, in plain words:

1. **Putting a set in the state "adopted", changing an adopted set, or retiring one** is refused to anyone but an administrator (the team's set) or an owner of the project (a project's set). The canon says only who *adopts*. But each of these moves the lens of everyone who adopted the set, so any member could otherwise change the team's lens. Others may offer a change, which waits beside the adopted words.
2. **A set made for one project cannot be adopted by the team or by another project.** It is seen only by those who see that project. Its words can be written into a new set.
3. **A set cannot cite a document that is limited to named projects unless the set is limited to one of them.** Otherwise the citation would tell the whole team the document exists.
4. **A document not yet cleared by the safety scan cannot be newly cited.**
5. **An inference statement must say whether it permits or blocks the inference.** The canon says it does one or the other; the member now states which.
6. **A debt is settled only by those it goes to** (the member whose work it is, the project's owners) or an administrator who can see the work; by anyone who can see it when it goes to nobody. Derived from `7e02jj`, though `d97xwd` says only "a member".
7. **A member must read again** when a set, or the lens behind a debt, changed since they opened it.
8. **Only a statement in the team's set can be locked, and only a statement in a project's set can override.** Follows from the definitions of lock and override.
9. **A set with no statements cannot be offered.**
10. **Contribute is needed** to write a set, ask for a policy to be read, or keep a statement.
11. **Citations are passages of captured documents.** A calculation or a money fact cannot be cited directly; the passage it rests on can.
12. **Lengths and numbers:** 200 statements a set; 50 passages a statement; title 200 characters, statement 1,000, justification 2,000, opening text and "what this does not enforce" 10,000 each; a policy of 500,000 characters at one reading; a reason for moving a set, withdrawing an adoption or keeping a statement 2,000 (as for an adoption). A longer policy is read in parts.
13. **If the team's language has no phrase list,** the machine reads no policy and judges no wording: a verdict or a threshold is then not caught, and the check says the wording was not judged. The phrase check catches plain forms only in any language.

## What a caller who may not see something is told

- A set made for a project they do not see: the same as an id naming nothing.
- A project they do not see, or no project at all: the team's own lens, exactly as for a project that has adopted nothing of its own (`67za9c`). The old code answered "no manifest was in force", which would differ from such a project once the team has a lens.
- A debt on work they do not see: the same as no debt.
- An adoption by a project they do not see: absent from the set's history, and changing a set never says which projects it moved.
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
| `slice/assistant` | registers its runs as work products; asks `judgeRemake` at a run's opening; calls `remakeFinished` at its close | `mfjdra`, `p45szj` |
| `slice/inquiry`, `slice/projects` | whichever holds a project's conclusions registers findings as work products; both record `StatementRef` with the fingerprint where a statement is applied | `psnfrw`, `e0bzrd`, `3ez2qf` |
| `slice/case-document` | computes the fingerprint again from the printed lens, by the formula on `LensFingerprint`, since it can import no package with a store | `w6wxhr` |
| `kernel/record` | the replay of cascades into other scopes (already in `BELOW.md`): a document withdrawn from the corpus must reach the sets that cite it | `tnxf4b` |
| `kernel/notice` (wave 2) | two kinds: a bias debt (To-do), a statement whose measure fell (Noticed, my reading) | `e25vqf`, `ews8td` |

`BiasStart.projects` takes `kernel/record`'s `ProjectReader` shape; `BELOW.md` already asks `kernel/authority` to fill it.

## Decisions (technical)

- **D1. Scope: meaning** (T6). *Tradeoff:* rows that name a project stand in a team-wide scope, so sight is applied by this package; against a project scope, where the debt pass could not read them together.
- **D2. Opaque set ids.** A sequential id would show a gap for every set made in a hidden project. Old ids are still read.
- **D3. An offered revision stands beside the adopted one.** `8ja166` gives no move from adopted to proposed, while `hqe124` and `mdb39q` speak of a later revision that is only proposed. The set stays adopted; the revision has its own state. *Tradeoff:* bias keeps each revision's words itself, beside the bundle.
- **D4. Override by effect and strictest wins, as far as subjects and direction show.** A project's licence beside the team's block on the same subject is listed as a loosening and yields to the block. A scrutiny statement only ever adds, so a weaker one lifts nothing. Anything else on a shared subject is listed for a reader. *Tradeoff:* a licence about a different inference on the same subject also yields until it names what it overrides; the strict reading can hold back a sound inference but never loosens the lens. Closes `31gaf3` in part.
- **D5. A replacement of a locked statement is not in force,** beside being listed. Leaving it in would give effect to a conformance error.
- **D6. Debt is judged by the fingerprint.** A new revision that changes only the title, the opening, the citations or what is not enforced raises none.
- **D7. The debt pass finds new work from its sources,** not only after a lens change. A lens that moves while a run is under way would otherwise leave that run never compared.
- **D8. A measure is on any statement with text,** not only a pattern: `t6h33n` says "a statement may", and `jh23xx` speaks of a scrutiny statement whose grounds decayed. `4th7cr` defines the form for a pattern.
- **D9. A subject must be written as an entity's id; one the registry does not hold is listed, not refused** (`8fbmdz` with `8cnb7e`, as the old code had it).
- **D10. A policy taken up always opens a new draft set.** *Tradeoff:* merging into an existing set is a second act, against an acceptance that could fail on a set changed meanwhile.
- **D11. The draft mark is kept on a statement's text and its justification,** since both are printed in a case (`711200`).
- **D12. Work of a shared question's own legs carries no debt** while `3ez2qf` is open: no source registers it.

None of the matters Bob has not ruled on (`57ccjg`, a paused sweep, `qbvmsv`, `2rav70`) changes this contract. Refusal 4 follows whatever `57ccjg` becomes.

## Questions, each followed here as recommended

**For Bob**

- **Q1 (`y830vm`, `7rne9a`). Who may change the words of an adopted set?** Refusal 1. *Recommend:* those who may adopt it.
- **Q2 (`y830vm`). May an adoption be taken back?** The canon gives none, so a level could drop a set only by the team retiring it for everyone. *Recommend:* yes, with a reason, by whoever may adopt there. It adds one act to an administrator's closed list.
- **Q3 (`ews8td`). When does a measure count as having fallen?** *Recommend:* when the share bearing the statement out is lower than when its words were adopted; both numbers always shown; once a member keeps the statement with a reason, it is raised again only if the share falls further. The cost is that a small drop is raised once.
- **Q4 (`7e02jj`, `d97xwd`). Who may settle a bias debt?** Refusal 6. *Recommend:* the general rule for a To-do. Settled by an existing rule, so the coordinator may close it.

**Technical**

- **T1 (`sxfc7j`).** Add an inference statement's direction to what the fingerprint covers; otherwise permitting and blocking in the same words would give one fingerprint.
- **T2 (`p45szj`).** "Where either lens has no fingerprint" should mean one not recorded or not computable. "No lens was in force" is recorded, so work re-done under none settles a debt when none is in force now.
- **T3 (`31gaf3`, `63bwdx`).** Narrow both to what remains: judging two wordings' effect by meaning; and which kinds of measure exist beyond a late stage.
- **T4 (`4th7cr`).** Say "of a statement", to agree with `t6h33n`.
