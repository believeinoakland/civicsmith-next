# Slice survey G: action

Written 22 December 2026 to prepare the contracts of `slice/action` (canon `w16ang`; harvest map §6 items 200-202). Sources: the canon by key; `docs/specs/16-action.md` ("16", by rule); `docs/harvest/HARVEST-MAP.md` ("map"); the merged contracts in `packages/`; and the old repository (`bio-plane/src/<module>`, "old"; `build/requirements/<module>.md`, "req" with R-numbers; `build/rulings.md`, K-numbers). "(inference)" marks a reading no source states. No test was run, here or in the old repository; tests were counted by name and size, not read through. No canon question is open today.

**In one paragraph.** The thirteen old modules (29,181 source lines, 37,351 test lines) are one construct with four seams the old code already respects. They divide into five packages on three upper levels, all in the meaning scope. Publication, inquiry, intake and operations must never import them, so eight reads they need become slots. Four built substrate slots are filled, and three of them show a gap below: a correspondence entry must have an id of its own, a receipt recorded late would hide an obligation's recorded change of state, and time cannot count a deadline on a venue's calendar. The canon drops more than the map says: second approvals, the approval states of templates, and "send anyway" all go.

## 1. Dependencies

### 1.1 The proposed parts and their levels

Levels are relative: A0 sits above whatever level the coordinator gives inquiry, publication and import.

| Level | Package (proposed) | Old modules (source lines) | Total | Same-tier dependencies |
|---|---|---|---:|---|
| A0 | `slice/determinations` | conformance 2,740; consequences 2,140; the carried outcomes of case-inputs | 4,880 + about 250 | inquiry, publication, import, content |
| A1 | `slice/action` | action-grammar 2,578; action-records 1,049; actions 3,574; action-clocks 2,162; action-holds 1,315; action-replies 690; the open-requests source; `availableActions` from filings | 11,368 | determinations, inquiry, content, intake (sent bytes) |
| A2 | `slice/filings` | filing-templates 1,939; filings 3,822 | 5,761 | action, determinations, publication (sentence check, stamp), import (another team's identity) |
| A2 | `slice/escalation` | escalation 2,350 | 2,350 | action, determinations |
| A3 | `slice/plans` | action-plans 3,395; plan-work 1,427 | 4,822 | action, determinations, escalation, filings, inquiry |

For scale: the substrate's larger packages came out at 4,500 to 6,100 lines of `src` (time 6,106, analysis 6,005, organisations 5,122). `slice/action` at 11,368 old lines should land near 6,000: about 340 lines of day counting (`action-clocks/count.mjs`) are now `substrate/time`'s, `ownSending` and its neighbours shrink to index reads, and much of `action-grammar/checks.mjs` (1,869) judges a YAML document's keys, which typed ops make unnecessary (inference). If it exceeds that, **holds and pressure** come out next: they have their own tables, and their seam is one place, one reason and one read.

### 1.2 What each part needs, with evidence

| Part | Slices and intake | Substrate, kernel, foundations |
|---|---|---|
| determinations | inquiry: a finding at its version, its strength, its reopening and supersession, a question's existence (`yh2xs7`, `gaggfp`; old `inquiry`, `strength`, `basis-versions`). publication: editions of a finding, and the held check's state (`zx7qjw`, `pqeqn9`, `4v8k5m`; req conformance R31, R33, R34). import: an acceptance in force, the source team's later moves, its identity and stake (`baeeyv`, `hy2tqr`; R32, R39). understanding: the two sides of a contradiction a comparison starts from (R21), optional | norms (`inForce`, `binds`, `isMeasure`), time (`readEvent`, `eventOf`, `eventForAct`: `ca7gvc`), organisations (`holderAt`, office of a role), entities, analysis (a measured row with its denominator, `rq3rct`), money and `found/calc` (computed consequences, `5f7ksw`), record, dimension's grades, work |
| action | determinations: read, live or void, own causes. inquiry: the questions a request puts (`gvzb94`). intake/capture: the capture of what was sent or received | time (`dueDate`, local facts, `timeline`), obligations (`obligationOf`, `arisingIn`, `obligationsOf`), organisations (offices: `dw24zk`; `lineKinds` custodian), law and norms (governing laws: `70tr0q`), entities, instance (profiles, zone), `found/jurisdictions`, `found/civil-time`, store (hold check), scheduler, work, authority (`projectStanding`, `contributeReader`) |
| filings | publication: the sentence judgment and the in-band stamp (`33kt9c`, `rhyyaf`); import: named source teams | organisations (the responsible official, `mvz62j`), norms' text, time's `timeline` (the packet's chronology), provenance (grades, `bwetvc`), jurisdictions (templates, advisory, evidence standard, legal facts, phrasings) |
| escalation | none beyond A0, A1 | organisations (`structureAt`: oversight lines), jurisdictions (`elected`, `oversight`: `8fq4m4`) |
| plans | inquiry: a suspected matter's state, the project's bar (`0pn2qs`, req action-plans R1, R8); escalation, filings, action, determinations | obligations (`stateKnownOn`, `arisingIn`, both written for this), time, civil-time recurrences (review rhythm), work |

None may import: `slice/operations` (monitoring, following), `slice/assistant`, `slice/find`'s index, `ui/*`. The planning run is asked for through `kernel/work`; the assistant is never named (`72p2gr`, item 256).

### 1.3 Cycles the old division would carry, and the cuts

Direction chosen throughout: **action depends on inquiry, publication and import; none of them depends on action.** Bob's chain runs that way ("Actions are based on cases"), and publication ships without any action present.

| # | Old cycle | Evidence | Cut (slot in the lower package, filled at start) |
|---|---|---|---|
| K1 | publication ⇄ action: open requests shown at signing | `havbwy`; req case-inputs R8, action-replies R3 | publication declares an open-requests reader; action fills it |
| K2 | publication ⇄ determinations: outcomes carried into the next edition | `c4q48b`, `q97db6`; req case-inputs R9, consequences R22 | publication declares a pending-outcomes reader; **determinations owns the rows**. Publication answers which are carried, by reading its own signed document, so no write crosses scopes |
| K3 | publication, public-read ⇄ filings, escalation: the evidence package's available actions, and the record of actions | `11j3g7`, `pnhs15`, `mdzrps`, `62dj9f`, `nnqd0j`; req filings R15 | publication declares one public-facts reader, "the team's outward acts on this case"; action and escalation each fill it by name. It is frozen into the edition at signing (`wg1gr8`), so public-read asks nobody |
| K4 | publication ⇄ holds: a scheduled edition stops while a hold stands | `rab5ae`, `rtryvj`; req action-holds R10 | publication declares a hold reader for a case and its project |
| K5 | intake/capture (doorbell) ⇄ holds | `84qp3v`; req action-holds R4 | capture declares "is any hold in place", `true`, `false` or `null`; on `null` nothing is cleared |
| K6 | inquiry (steps) ⇄ action clocks: one date, one reminder; a request is a step's action | `xenz0n`, `tbh9sh`; req action-clocks R16 | inquiry holds the action's id opaque and declares a due-date reader; action fills it. Action reads the step's date through inquiry |
| K7 | understanding (intent) ⇄ action: "no such record exists" answers | req actions R71 | understanding declares the reader; action fills it |
| K8 | find ⇄ action: facts for search | req actions R12, `registerActionFacts` | none needed: find reads the change feed and action's typed read (map: retrieval is "an index fed by what packages publish") |
| K9 | operations ⇄ plans: watches, and the once-only question at a plan's close | `xjs68v`, `mwn6jz`; req plan-work R9 | plans declares a watch reader (shown in "where it stands"); operations depends on plans and fills it |
| K10 | operations ⇄ action clocks: marking a date overdue | old `monitoring` R34 does it (`deadline-recheck`) | removed: the work is its owner's (`mx4jbd`), so `slice/action` registers the consumer |
| K11 | determinations ⇄ action: "evidence other than the team's own act" | `6zes3v`; old `registerOwnActReader` (`consequences/index.mjs:1065`) | determinations declares an own-acts test; action fills it; until filled, a success record naming a cause is refused as unreadable |
| K12 | action ⇄ plans: a response sets off re-examination | `dswz3g`; old `registerResponseListener` | no callback inside action's commit: action offers `responsesAfter(position)`, plans runs a consumer over it (the pattern of obligations' `overdueNoticed`) |
| K13 | escalation → filings (for `availableActions` only) | req escalation R8 | the available kinds by tier are a profile read, so they live in `slice/action`; escalation then needs no filings and the two sit side by side |

Not a cycle: filings records a sending through action. Action offers a write that joins the caller's transaction, as norms' `writeRelation` does, so the filing's row and the correspondence entry land in one commit. The bytes are captured first, in intake's own commit (`p832q6`).

## 2. Per package

**Canon status.** `w16ang` is settled and implements `wh4bm9` (12 groups, about 210 entries) and the four determination entries (`k1g17w`, `fn3v54`, `bjt473`, `rq3rct`). Open: `p61btm` (where the records live), `0yfne9` and `x5wbap` (unestablished premises), `vgb53y` (stage timelines), `k785yd` (tier words), and four "not yet offered" (`ys5778`, `20c81h`, `10j0wa`, `5zt4ar`). Provisional: `7px9v2`, `62dj9f`, `8ja2qh`, `7j4qch`. Missing: it registers consumers (below), so by item 235 it must also implement `5mwm51` and `d9hd76`, which `w16ang` does not link.

**Scope, for all five: meaning.** `vkf4bz` (provisional) lists determinations with the project scope; plans are team-wide by Bob's item 156. The built contracts decide the rest:

1. `TimelineSource`, `LiveDeadlineSource`, `TriggerSource` and `TextOriginCheck` are synchronous calls made from the meaning scope. A package in a project scope cannot answer them once the scopes are separate objects.
2. A record edge resolves to a bundle in its own scope or a team-wide one (`kernel/record` `heldAndVisible`). An action resting on a determination held in a project scope would fail the gate.
3. A cascade does not reach dependents in another project's scope (`Cascaded.projectsRead`), so a reopened finding would not flag a determination.
4. "Responses across a team's actions to one body" (`ypzfpq`), "open items with the same office" (`32g3m3`) and the whole-store hold check gather across projects.

Each record names the project it was made in as its focus and is fenced to those who see it, so nothing a member sees changes (Q1).

**Classes.** Every op below marked *member* is authored and admits the interface class only, none at `kernel/ops`' `attested` rung (I found no entry that asks for one). *Propose* ops admit the interface and the assistant. *Look* ops admit interface, assistant and scheduler. No op admits a stranger.

### 2.1 `slice/determinations`

- **Ops, member.** Determine (one act, one or more norms, an outcome each, findings of three kinds, actors beside the office); supersede with a reason; link and end a cure; record, revise and address a consequence part; record and revise a success record; carry or withdraw an outcome. **Propose:** a comparison. **Look:** read, list, comparison facts, consequences with totals, cures, pending outcomes.
- **Typed reads others used.** `determinationRead` (10 importing modules), `determinationsFor`, `curesOf`, `consequencesOf`, `addressed`.
- **Registers.** Bundle types for a determination, a consequence part and a success record; the checks that only this package's acts write them; the edge kinds `cures` and the determination's own basis (from the closed list, `x3ec1n`). Its work kind: prepare a comparison (`n6hchy`).
- **Standing is derived on read, never stored:** live, superseded, flagged, or undetermined. It is undetermined while the held check is void or unreadable, or an accepted edition was withdrawn or revised after the determination (`e2accy`, item 143). When the case publishes, the read answers the edition and keeps the check beside it (`t1ys5v`). `4v8k5m` says a void check stays void after an undo, so publication must answer that itself.
- **Undetermined, never refused** (`8ghvb1`): not in force is refused, undetermined in force is accepted and stated (`k1g17w`). The one exception is the canon's: noncompliance against an undetermined binding is refused until a member settles it (`fn3v54`).
- **An unclear outcome.** The old code opened the question inside the same transaction (R6). Here the member opens it, or names a held one, through inquiry's op first, and the determination cites its id. A failed second act leaves only an open question.

### 2.2 `slice/action`

- **Ops, member.** Create; move (planned, active, awaiting, resolved, abandoned: `59z3wa`); correspond (sent, received, no response); set laws, tier, addressee, copied offices, partners, press terms, contact; state, adopt, meet or waive a clock entry; set and answer a reminder; record a receipt; set or lift the confidential mark; record a promise, a stake; lay out a reply; say a reply may not be quoted; link what arose from a response; mark pressure; place, release and preview a hold; record that a hold notice was sent. **Propose:** laws, tier, what a request seeks, a clock entry, a reply's layout. **Look:** action, actions by office, project, kind or determination, open items with an office, addressee suggestions, available kinds by tier, holds placed and due, clocks running, the member's one-off calendar file (`hjf749`).
- **Data shape.** The old action was one YAML document, rewritten whole for each entry under a 30-second lease (`actions` R16). Proposed: an action bundle holds the authored core (kind, addressee, basis, override, state), and **correspondence entries, clock entries, holds, reminders and promises are append-only rows, each with an opaque id**. The built slots force ids on entries: `TimelineItem.id` and `TriggerItem.ref` are `Id<string>`, and the old `ACTN-…#correspondence/3` is not one. The canon's edges `responds_to`, `references` and `arose_from` also end on an entry. Register the entry as a row kind with `kernel/record`, so an edge to it resolves under its action's sight.
- **Clocks.** A stated entry holds its basis (a `DueAsk`, or the other side's cited date) and never the computed date (`qd7rb1`, item 223). Whose deadline it is (the body's, the team's, not stated) is a field, never defaulted (`kn3k7s`).
- **Consumer `action-dates`**, phase as obligations' transitions: records, once each, that a pending entry passed its date (`89dx9s`, `m9b3rh`), waking at the earliest pending instant. The state of an entry is derived; the row is what "notifies once" rests on.
- **Feeds.** `responsesAfter`, `overdueAfter`.
- **Gate checks** (`trykz1`): a breach claim needs a live noncompliant determination or an override with one of the two grounds (`5b700g`, `6k13t3`); a breach action is addressed to an office (`e75rf0`); evidence-seeking kinds are never held back (`v54d2e`).

### 2.3 `slice/filings`

- **Ops, member.** Draft, revise and retire a template version, comment and review; approve a filing or communication; record its sending; assemble and export a counsel packet; record a joint signatory; keep a filing as a template. **Propose:** prepare a filing or communication, template wording, a candidate theory. **Look:** drafts, packets, templates for an action, what each lacks.
- **Order of the outward gate** at approval: stale basis; sentences read as assertions resolved by the member (`v0sc9r`); the sentence judgment, where a contradicted statement of fact refuses for good (`wh5t51`, item 49); the quoting sentence of a request for comment (`1qqb0q`); then the stamp and disclosures (`tytt9b`, `hy2tqr`, `mdja54`).
- **The canon drops from the old code:** the second approval (rule 53 withdrawn; `vfprv3`: "No other person's approval is required"), so `filing_second_approvals` and `op=filingsecondapprove` go; and the template states `in_review` and `approved` with their refusals (`REVIEWS_INSUFFICIENT`, `NOT_AN_APPROVER`), since a member's version "needs no other person's approval" (`xcm3zz`). Reviews stay as records shown beside a version. The old secret-bearing grant that let an outside professional review a template (req filing-templates R8, R9) has no canon entry: do not port it; the member records the professional's review (Q8).
- **A tier 3 kind never yields fileable text**; a brief template yields only a packet's section (`w37m75`, `7616x2`).

### 2.4 `slice/escalation`

- **Ops, member.** Open, decline to open, attach, evaluate, advance, decline a proposal, suspend, resume, stop, reopen, end. **Look:** read with triggers and age computed at the server's instant (`3vfby0`, `41geq4`), status of a determination, conditions for a stage 7 attachment, the pre-assembled reason, labeled the machine's (`wd1f1s`).
- The stage table is nine edges, fixed (`0r1tpf`). Two refusal sentences are Bob's own (item 65); the package returns codes and the words live at the edge.
- **No consumer.** A met trigger is a fact read on demand; the feed item is derived (`nrznn4`). The one transition it waits on by time is the action's clock.
- Smallest and cleanest port: a state machine over two typed reads.

### 2.5 `slice/plans`

- **Ops, member.** Open, pause, resume, close; add and remove a matter; add, revise, adopt, dispose an option; start an option as an action, and preview that; set, set aside and restore a scenario; judge a checkpoint; set a matter's intended outcome; review rhythm and entries; preparation items; comments; take up an item; save a status report. **Propose:** options, a status report. **Look:** plan, timeline, where it stands, matters, checks.
- **Consumer `plan-reexamination`** reads action's `responsesAfter` and writes only marks (an option whose premise moved, a phase whose start holds, next routes): `89dx9s`, `g9q390`. It never disposes of an option (`mqv3vn`).
- **Work kind** `plan_options`; `gnxwr1` (a joined member starts it, one plan at a time) is enforced at the asking op, and the receiving op refuses a proposal for a closed plan. Every option is answered, uncut (`yk45f5`, Bob's K2443).
- Starting an option calls action's create. Both are in one scope, so the plan's row joins that transaction.

### 2.6 Feed items (from action-producers, which is dropped)

Each part offers its items as a typed look; the composition root registers them with `ui/feed`, an edge package above the slices. Item, producer, who receives it:

| Item | Owner | Goes to |
|---|---|---|
| A date passed ("Noticed: no reply recorded by …") | action | who last took it up, else who created the action if still active, else the project's owners |
| A reminder the member set | action | that member alone (`sfza3r`) |
| A legal threat with no hold stated; a hold released, once | action | administrators and whoever marked or placed it |
| An approved filing not recorded sent | filings | who approved it |
| A next stage proposed, with its age | escalation | who opened it |
| A checkpoint due; a review due; look again | plans | who set it, else owners |
| A member left with dated items, once | action and plans, each for its own | the project's owners (`fvhdxe`) |

Moved elsewhere: a local fact due is time's (`factsDue`), and keep-or-stop a watch is operations'. A template review request needs no item once approval is gone, unless a member asked for one. An adopted obligation's own item replaces the action's (`xenz0n`), so action must be able to tell that an entry stands for an occurrence: match the entry's id against the occurrence's trigger `ref`.

## 3. Slots to fill, and changes below

### 3.1 The four substrate slots

| Slot | Exact type | What `slice/action` offers |
|---|---|---|
| `registerTimelineSource(time, "team_acts", …)` | `(ctx: CallContext, ask: TimelineAsk) => Outcome<readonly TimelineItem[], ForeignCode>`; lane `"what_we_did"`; `source: "team_acts"` | Sent, received and no-response entries, and moves from the first sending on. Never an action never sent, a confidential act, or a counsel matter's act (old `eventSource`). `when` as `AsJson<DateTime>` in the office's zone; `cites` the captured passage or `[]`. Escalation registers its own, under `escalations`, withholding evaluations, declines and suspensions from anything public (`62dj9f`) |
| `registerLiveDeadlines(time, "action_clocks", …)` | `(ctx) => Outcome<readonly LiveDeadline[], ForeignCode>`, `LiveDeadline = { deadline: string; ask: DueAsk }` | Pending entries of open actions: `deadline` the entry's id, `ask` its stored basis. An entry whose basis is the other side's date has no `DueAsk` and is left out: it rests on no rule or calendar fact |
| `registerTriggerSource(obligations, "requests_sent", …)` | `(ctx, ask: { obligation: ObligationId; from: string; to: string }) => Outcome<readonly TriggerItem[], ForeignCode>`, `TriggerItem = { ref: Id<string>; when: AsJson<DateTime> \| null; label: string \| null }` | The `sent` entries addressed to the obligation's obligor, found through `obligationOf`. The kinds of action come from the obligation's rule: the profile deadline's `applies_to`, else `records_request`. One source name suffices (inference) |
| `registerTextOriginCheck(policies, "team_sending", …)` | `(ctx: CallContext, document: DocumentId) => TextOrigin` | `"team_sending"` when the document is the capture of a sent entry, else `null`. Answered **whatever the caller's sight**, as the old one was: the caller already sees the document, and a check narrowed by sight would let a hidden project's letter pass as the body's confirmation. It names no action |

Also filled: `kernel/store`'s `registerHoldCheck` (`HoldCheck = (target: WholeStore | OneBundle) => Promise<boolean | null>`), and the slice slots K1, K3 to K7. `registerTimelineSource` has no limit in its ask; the source must cap itself and cannot say so (§8).

### 3.2 Changes needed below

| # | Package | Change | Why |
|---|---|---|---|
| C1 | `substrate/obligations` | `TriggerAsk` gains an optional `ref`, asked when judging a recorded change of state | `rests.ts` finds a recorded transition's trigger by asking the source for the window around the date it recorded, then matching `ref`. "Received" means the counterparty's receipt (`687gyk`), so when a member records a receipt later the entry's `when` moves, falls outside that window, and the recorded transition reads as unseen. With `ref`, the source answers that one entry whatever its date |
| C2 | `substrate/time` | `DueAsk`'s rule case takes an office **or a venue**: `EntityId \| { venue: string } \| null` | `found/civil-time`'s `Office` already accepts `{ venue }` with its cutoff and hours; time's ask does not, so a filing's own deadline at a venue cannot be counted as `7m3k4f` and `kn3k7s` require |
| C3 | `kernel/authority` | A project's marks: `counsel_matter`, set by a member with a reason; its declared kinds of work; its stake in the matter. A synchronous reader of the first | `k8qf1p`, `1fheh6` with `6cqbcc`, `xn8hzq`. The old `project-roster` held all three and maps to authority; no built contract does. Publication, action, filings and the docket each fail closed on the first |
| C4 | `kernel/record` or a slot | "Which project does this bundle name as its focus", for a team-wide bundle | A hold on a project covers records naming it as focus (`zvg7vw`, `6v3f9w`), but a team-wide bundle is held under no project (`HeldBundle.project` null). As it stands the hold check would have to answer "cannot be determined" for all of them and block every purge. Recommend: owners register a focus reader with the package that owns holds, else `null` |
| C5 | the kernel, joint with every slice | A home for a feed item's type | Slices cannot import `ui/feed`. The coordinator should place it once for all groups |
| C6 | `found/jurisdictions` | None in code. **Data owed**: the Oakland profile has action kinds with tiers, records laws, response statuses, legal facts and organizations, but no `templates`, `procedure_guides`, `phrasings`, `evidence` or `shape` | `mnvwe4`, `vh1bas`, `bwetvc`, `kcwkwe`. Only the test profile exercises them. The view is untyped JSON, so each reader parses its section |
| C7 | canon | Links `5mwm51`, `d9hd76`; package entries for the parts; `vkf4bz` on determinations; `p61btm`, `x5wbap` answered | §7 |

Checked and already offered: `stateKnownOn`, `arisingIn` (obligations); `bindsAt`, `inForceAt` (norms); `restrictedTo` with opaque ids (record); `joinTransaction` (store).

## 4. Protections

| Who or what | Rule | Enforced at |
|---|---|---|
| A record naming a project as its focus | Seen by those who see the project's thinking: `sight.projects`. A discoverable project's contents are as private as a hidden one's (`aw74y2`, `ew9bb8`). A record with no focus is seen by every member | Each package's own statements, and the bundle's `restrictedTo` where there is a focus. All ids opaque (`y3v11t`'s limit: a sequential id tells that one was made) |
| An invited member who has not joined | Sees the actions the project initiates, in the skeleton (`9k444v`), and nothing prepared, evaluated or planned (`7cvd5p`). May act on none of it: Bob, K4557 (22 October), "they must be a member of the project to even draft a records request" | `slice/action` applies `sight.skeleton` to a short form (kind, addressee, state). The record's restriction fails closed, so this needs its own read. Every authored op asks `projectStanding` and contribute, after sight, before any write |
| An action on a determination in a project the reader cannot see | The action may be visible while its basis is not | Withheld whole with one flag, no id or count (`m3nb22`, `bhb6we`). The action still says that it rests on something it cannot show |
| An attached action the reader cannot see | It meets no trigger for that reader, and leaves no gap in numbering | Escalation's read. **Its derived stage proposal differs by reader:** never cache it |
| A counsel matter | Its actions, dates, packets and holds reach only its members; nothing of it reaches the timeline, a published record, or another project's "responses from this office" | C3's reader, failing closed: unreadable reads as a counsel matter |
| A confidential act | Seen in the team, never in anything published; not retroactive (`4fg23w`, `htx6k7`) | The K1 and K3 readers, the timeline source, and every stamp |
| A hidden project held | An administrator who sees only its existence learns that it is held, since when and by whom, never the reason or the entry (old R7) | The holds read |
| A reporter's name, a source's anonymity, a member's own role as a source | Inside the team only (`6rk4cv`, `6xgg83`, `6hx4m9`) | Never in the timeline, the K3 reader, a filing's text by fill, or a feed summary |
| A harmed person | Named in published text only with consent or under the naming rule (`yvg4gd`) | The pending-outcomes reader answers text a member wrote, and publication's own check judges it |
| A filing's blanks, a packet's facts | What the preparer may not see stays an unfilled marker with why, naming nothing | Prepare, at the preparer's sight. A packet's stored bytes keep what its assembler saw, so reading one asks sight of **every** determination and consequence it drew on (req filings R11) |
| The assistant | Never determines, assesses, chooses, approves, sends, moves a stage, places a hold or states a clock (`rdgm2h`, `maxbp9`); drafts no letter in a planning run (`px4gjz`) | Op classes. Its proposals are rows apart, labeled; the label stays on the suggestion and the option, never on the filing (`ar4tyb`) |
| The scheduler | Sees every project (item 249) and records a fact only | Its rows carry no reader's sight: each read judges it again |
| The other team | A joint text's signatory is added by its own organization's act (`7etyts`) | A recorded fact with its evidence. No op takes another team's call |

**What a member alone may do.** Alone means with no second person: everything above, by `vfprv3` and Design Requirement 12. No act here waits for another member. **Where Civicsmith alone refuses:** noncompliance against a benchmark or an undetermined binding; a breach claim with neither determination nor ground; a contradicted statement of fact; a tier 3 filing; an undetermined tier (the member states one first); a stage move with no met trigger; the two wrong-office requests at stage 7; ending an escalation without compliance restored and consequences addressed. Anyone who can see a place may hold it or release it (item 118).

## 5. What the platform limits force

- **One storage object per scope at level 1.** All five parts share the substrate's; no part may keep a second copy of a determination or finding.
- **Synchronous slots run inside others' reads.** Obligations derives occurrences by calling the trigger source for each obligation, and time's timeline and `rulesDue` call the others. Each must be an indexed read by office, document or state, never a scan of actions with the document parsed, which the old sources did (`#visibleActions` in `eventSource` and `triggerSource`).
- **Page reads must not grow with their items**: the old build required it of determinations after finding the opposite (N841; req conformance R11, R30). Batch the norms, findings and supersessions of a page.
- **Profile combination**: 598 combinations in one page open was a third of its CPU (`found/jurisdictions` contract). Every op here reads the view, so use the request's memo (item 210).
- **Calculations and the sentence judgment are asynchronous.** Take them before the transaction opens, record what they were judged against, and refuse at the commit if it moved (`2k0v3e`).
- **30 seconds and the CPU cut** bear on the hold check over a whole store and on the re-examination of many plans: both go in batches with a stored position. Handoff's lesson on thousands of writes in one call applies to their tests.
- A filing's text is capped at 65,536 bytes and a list at 200 per page in the old code; keep both as the first figures (no measurement found).

## 6. Mode

The map marks all thirteen DEFER only because none was examined. Proposed:

| Old module | Mode | Reason |
|---|---|---|
| `conformance` | RESHAPE | Rules match the canon closely. Its nineteen module imports become typed reads; its `ACT-` path is time's `eventForAct` |
| `consequences` | RESHAPE | Computation moves to `found/calc` and money's sums; the states and the refusal to sum across them stay |
| `action-grammar` | **RESHAPE, not "lifts"** | Vocabularies, quote, lifecycle, ground, press and bearing findings lift (about 700 lines). The document-key checks, words and audit arm do not. The phrasing finder goes to filings |
| `action-records` | RESHAPE, folded into action | Split from `actions` for size only |
| `actions` | **REDESIGN** | One rewritten document with leases becomes a bundle with rows; the behaviour is the oracle |
| `action-clocks` | RESHAPE; `count.mjs` DROP | Counting is `substrate/time`'s |
| `action-holds` | RESHAPE | Its places and release preview stand; only the purge check changes shape (C4) |
| `action-replies` | RESHAPE | Small; its two links become edges |
| `filing-templates` | **REDESIGN** | Versions, attribution and offering stay; approval, reviewers' gate and grants go |
| `filings` | RESHAPE, large | Drop the second approval and send-anyway; take the evidence block to action |
| `escalation` | RESHAPE | Closest to a lift in this group |
| `action-plans` | RESHAPE | Three scenarios at most becomes any number (`h850gk`; the old R39 already did) |
| `plan-work` | RESHAPE, folded into plans | Split for size only |
| `case-inputs`, its two parts | RESHAPE | Open requests to action; carried outcomes to determinations; the rest is publication's |
| `action-producers` | DROP | Items registered by their owners (§2.6) |

**Tests worth carrying, in outline:** conformance `determine`, `t35` (benchmarks), `t45` (held, accepted, void, cure), `act-event`; consequences `computed`, `assessed`, `addressed`, `success`; actions `write`, `acts`, the T45 override and addressee cases; action-clocks `calendar` and `worked` as an oracle for time's answers, `reminders`, `overdue`; action-holds `places`, `hidden`, `readers`; filings `held-back`, `sight`, `packet`, `premise`, `outward`; escalation `stages`, `exit`, `attach-sight`, `stopped`, `decline`; action-plans `sight`, `start`, `duty-starts`, `runs`; plan-work `takeup`, `reexam`; case-inputs `outcomes`, `openrequests`. Not worth carrying: `*-words`, `declared-ops`, `ops`, `codes-ops`, `fixtures` (word lists and central catalogs that no longer exist).

## 7. Questions

### Technical (the coordinator decides; items 208, 243)

- **Q1. Where these records live** (`p61btm`, `vkf4bz`). *Checked:* `wt0wed` and `p61btm` call it design; item 156 put plans team-wide on Bob's word; the reasons in §2 come from built contracts. *Recommend:* all five in the meaning scope with a focus project, sight by participation. `vkf4bz`'s "determinations" is folded to match. What replaces membership in sight is answered by `ep10xh` and `aw74y2`: the project's thinking is private to its participants. The opener-must-join rule (item 68) stands. Tell Bob in a line, since his item 156 carried the entry's wording.
- **Q2. One package or five.** *Recommend* five (§1.1). The canon needs four new package entries; the map calls action "one slice", and five packages are still one capability to a member. The precedent is norms and its layers.
- **Q3. Direction between publication and action,** and K1 to K7. Joint with the publication, inquiry and intake groups.
- **Q4. An unestablished premise and bias** (`0yfne9`, `x5wbap`). *Checked:* the later rule (17 December) bars a declared lens or a **hunch** as an option's support (`tz8j21`). A suspected matter is an open question, which is neither: `ewyefm` lets a plan address it with its premises shown as hunch debt, `rk59kw` lets a plan open with the inquiry, and `yk45f5` (Bob, K2443: "all action options should listed") cuts nothing off. *Recommend:* the option is listed, its support shown as suspected; an option whose only support is a hunch or a lens is not proposed. `x5wbap` is answered by `ewyefm`. Tell Bob in a line.
- **Q5. Timelines for stages other than 3** (`vgb53y`, `1kkavw`). *Checked:* Design Requirement 7 asks for "defined timelines"; `ksjztj` (settled) states one only at stage 3; `qd7rb1` forbids an invented deadline. *Recommend:* a stage's timeline is the clock entries on its attached actions, each with a basis. A stage with none says that none is stated. Nothing new is asked of a member. Tell Bob in a line.
- **Q6. Tier words and vocabularies** (`k785yd`). *Checked:* `372vkk` gives the three names; `23vax9`, `59z3wa`, `gvzb94`, `agsbk4` give the lists; the rest are in the old `grammar.mjs`. *Recommend:* contracts carry codes; the names in `372vkk` are the words until the screens say otherwise.
- **Q7. A hold against an expunging.** *Checked:* a hold stops a **purge** (`6v3f9w`); expunging is a different act on four legal grounds (`9vk4q9`), and `kernel/store`'s `expunge` asks no hold. Bob's K1253 speaks of "purging of all material named in the hold". No entry covers the overlap. *Recommend:* a hold never refuses an expunging on the three grounds the law compels (unlawful to hold, court order, lawful demand). On the `confidential` ground, which the law does not compel, the act is refused until the hold is released. This refuses a member something the record does not yet refuse, so the coordinator should judge whether it is his; §7's last part.
- **Q8. Outside review of a template.** *Recommend* a member records it; no stranger door. If publication's review-copy grants suit it later, add it then.
- **Q9. Who re-examines, and when.** *Recommend* a consumer over a feed (K12), seconds to a firing later. The old listener ran just after the response's commit. *Tradeoff:* a member may see the plan a moment before its marks.
- **Q10. Does the "contribute" capability gate these acts?** Item 251, `a1sssq` and `kft6m2` say a joined member works "subject to capabilities". *Recommend* yes for every authored op except placing and releasing a hold (`zvg7vw`: "any member who can see") and a member's own reminder.
- **Q11. The minutes beside the team's public comment** (old DEC-340; req case-inputs R19, filings R64). No canon entry found under "minutes" or `havbwy`. *Recommend* leave out, and note it for the discussion session.
- **Q12. Which escalation acts are public** (`62dj9f`, provisional). *Recommend* settle as written: it follows from `mdzrps` (outward acts only) and `nnqd0j`.
- **Q13. Not built:** `ys5778`, `20c81h`, `10j0wa`, `5zt4ar`. The canon says "not yet"; no contract waits on them. A joint action shows each team's strength apart.

### For Bob

**None that the record leaves to him with certainty.** One is close, Q7's narrow case, in plain words:

> A member has placed a litigation hold, so the team must keep everything the dispute may reach. Someone then finds confidential material inside it that Civicsmith would normally let a member remove for good. Should the hold stop that removal until it is lifted? (a) Yes: the material stays, out of sight, until the hold is released. (b) No: confidentiality wins, and a marker records that something was removed. *Recommended: (a),* because destroying material under a hold can itself harm the team in court. Material that is illegal to possess, or that a court or lawful demand orders removed, would still go at once either way.

It sets his "we HAVE to stop purging of all material named in the hold" against his rule that confidential material may be expunged. If the coordinator reads the first as already covering it, (a) is decided and he is told in a line. It does not block the contracts.

## 8. Build risks

1. **`slice/action` is where the work is.** Six modules, the widest surface, and every other part waits on it. Write its contract in two sittings: the action, its entries and gate; then clocks, holds and replies.
2. **Sight across records.** An action, its determination, that determination's findings, the case and the project can each be visible or not. Every blind check of the substrate found leaks of this kind. Probe: counts and totals of consequences; the age of a proposed stage; "open items with this office"; a hold's preview, which names other projects; a refusal that names an escalation already attached; the calendar file; feed summaries.
3. **Three kinds of finding, each with its own way to lapse,** owned by two other slices. Their contracts must answer held, void, published and undetermined by check id, and a source team's later moves, before determinations can be written.
4. **The trigger loop.** A sent request starts an obligation's occurrence; the occurrence's overdue item replaces the clock's; the clock entry is proposed from the same rule. One date must give one item through three packages. Test it end to end early.
5. **Receipts move dates.** `687gyk` counts from receipt, C1 shows what that breaks once built, and an entry often has only a sent date: the due date is then undetermined or counted from a stated presumption, never silently from sending (inference).
6. **The sentence judgment on free text** is publication's, written for a case's account. Filings needs it on letters whose claims may rest on the team's own correspondence (`ens6rx`). Agree that input shape before either contract is fixed.
7. **No real profile exercises half of filings** (C6): the port could pass on the test profile and still offer an Oakland team no template at all.
8. **The timeline ask has no limit.** A source that caps itself cannot say what it dropped. Raise with time if a real team passes a few hundred sendings.
9. **The refusal codes.** The old modules hold a great many, some with words fixed by rulings. Codes port; sentences must reach the edge's word list with their source, Bob's two (item 65) exactly.

## What I did not read

The bodies of the old modules beyond the parts cited; the private "Uses" of six requirement files; Action v0.2 and the design register themselves (`design/actions` is not in the attached clone); the old tests beyond their names and sizes; the screens and journeys that use these acts, beyond the litigation-hold screen; the canon groups of publication, inquiry, import and operations except where cited. Requirement paragraphs were read cut to their first few hundred characters, so a late amendment inside a long one may be missed: read each whole when its contract is written. No proposed line count is measured.
