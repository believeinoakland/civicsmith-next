# Scheduler and operations

## Standing

Distilled 17 December 2026.

This construct has no level-1 document in the canon. The System Design lists `SCHEDULER.md` and `INBOX-GRAMMAR.md` as its only description, and both say so: "there is no level-1 authority above them to fold a ruling into". The rule for recovery is the one part of an older document that survived its runtime.

| Source | Status | How it was read |
|---|---|---|
| `docs/development/SCHEDULER.md` | The decision record for periodic work. Decided and built 31 July 2026, "approved in the item rather than by a separate ruling". It says of itself that the mechanism is the authority and its own counts of consumers are not | Whole |
| `build/requirements/scheduler.md` | In force; approved by Bob, 26 September 2026, with later additions. Several of the later requirements (a held consumer, the firing's budget and rotation, the watchdog) are marked not yet met | Whole |
| `BIO_Technical_Architecture_Decisions_v10.md` §10.7 | "The argument, not the system." Written against a retired runtime. The models of §10.7 to §10.9 are stated as live, "each stated as the rule rather than as the mechanism that first proved it"; the mechanisms they name are retired | §10.7, §10.8 and §10.9 whole. Searched for other sections on scheduling or unattended work; found none beyond a table of execution modes for AI sessions, which is not this construct |
| `build/requirements/host-governor.md` | In force | Whole |
| `docs/development/INBOX-GRAMMAR.md` | A contract, built and live. Not revised since the build; it names four places where what shipped went beyond it | Whole |
| `build/requirements/tasks.md` | In force | "Purpose" whole; the rest in part, with long lines cut short |
| `build/requirements/doorbell.md` | In force | "Purpose" only |
| `BIO_Intake_Doctrine_v1_1.md` §2a | Added 24 September 2026; amended by Bob, 29 September and 1 October 2026 | Whole, for where the doorbell's inbox meets this construct |
| `docs/development/NOTIFICATIONS.md` | See `10-standing-intent-and-monitoring.md` | Whole |
| Bob's decisions of 16 and 17 December 2026 | Decided, as `HARVEST-MAP.md` §6 records them. The map's placements and `SPLIT-DESIGN.md` are proposals, not decisions | Through `HARVEST-MAP.md` and `SPLIT-DESIGN.md` |

**Audit.** The canon lists audit as part of this construct and says an audit pass is built. None of the sources named for this spec designs it. What is stated about it below is gathered from single sentences in those sources, and is thin.

The doorbell is intake and belongs to construct 2. What the instance does on its clocks belongs to construct 10, `10-standing-intent-and-monitoring.md`.

## What it is

The scheduler is the one clock by which a group's copy of Civicsmith does its own periodic work. Operations is what goes with it: recovering from being stopped at any instant, pacing the instance's requests to other parties' servers, the inbox of work the system routes to members, and audit.

Its purpose, in the System Design's words: the instance keeps its own record current unattended "and recovers from any signal loss by state, never by signal".

## Why it matters

- Each group runs its own copy in its own account, most on a free tier where every invocation is budgeted. An idle copy must cost nothing.
- Every platform worth using stops a routine mid-flight. A system that needs its cleanup code to run will lose or duplicate work.
- The instance fetches from other parties' servers. It must lean on them no harder than a person would, and learn their capacity only by being refused.
- Capture, file safety, monitoring, following, AI runs, publication at a set time and the feed all hang their clocks on this one.

## Terms

| Term | Meaning |
|---|---|
| Alarm | The one timer the instance holds |
| Consumer | A piece of periodic work, owned by some other part of the system, that registers with the scheduler |
| Wake | The instant a consumer next wants the alarm, or none |
| Due | Whether a consumer should run at a given firing |
| Firing | One run of the alarm, in which the due consumers run |
| Reconcile | Setting the alarm to the earliest wake any consumer wants, or deleting it when none does |
| Arm | Reconciling without firing, by something that has just created work. Spec 09 uses "arm" in another sense, one part of a query |
| Claim | An advisory, timed marker that one execution is doing a piece of work. Spec 08 uses "claim" in another sense, a proposition |
| Appetite | How many requests a minute this instance is willing to send to one host. Chosen by us |
| Capacity | What the other party's server will bear. Learned only by being refused |
| Cool-off | A period in which the instance sends nothing to a host that refused it |
| Task | A piece of work the system routes to a named member |
| Task inbox | Where tasks are held. Not the doorbell's inbox |
| Knock | Material handed to the group through the doorbell by someone with no account |

## Rules

**One alarm**

1. The instance's periodic work runs on one reconciling alarm. No consumer sets a timer of its own. There is no second alarm.
2. Owed work never runs on a fixed-interval trigger. The one such trigger allowed is a watchdog, which only checks that the alarm is alive and re-arms it. It runs no work, reads no consumer's data and no document, and is harmless when repeated or late.
3. A consumer declares three things: when it next wants to wake, whether it is due, and what to do. The work is its owner's, never the scheduler's.
4. At a firing, the due consumers run in turn, in registry order, while the firing's budget lasts (rule 15). A consumer is due when its due instant is at or before the firing's moment plus a grace of 250 milliseconds. Then the alarm is set outright to the earliest wake any consumer still wants, or deleted when none wants one.
5. An idle instance holds no alarm and spends nothing.
6. A reconcile weighs every consumer's wake, not only those that just ran. A fast consumer cannot shut a slow one out.
7. An idle consumer contributes nothing and cannot hold the alarm open.
8. An act that creates work for a consumer leaves the alarm armed at that consumer's wake, so an idle instance wakes for it.
9. Arming only schedules. It may pull the alarm earlier and never pushes it later. It runs no work and writes none.
10. Every cadence, batch size and delay belongs to the consumer's owner. The scheduler holds no interval for any consumer.
11. The registry is a fixed, ordered list of consumers, and its order carries weight. A consumer of a later part of the system joins by registering, once, at start: it takes the place the list names for it, or is otherwise appended, never inserted. It then inherits reconciliation and self-termination. A name already registered is refused.
12. The scheduler keeps no table of its own, raises no item for members, and holds no notification kind.

**A firing**

13. A consumer that throws is reported as an error under its own name. Every other consumer still runs, and the reconcile still happens.
14. A consumer whose wake does not advance after it runs, and is already past, is held, so it cannot keep the alarm firing again and again. It is released when its wake changes, at an arming made outside a firing, and at a start. Two exceptions: consumers that already hold themselves (rechecking deadlines, publishing at a set time) keep their own rules; and a run that ended rows is not held, so a ledger whose rows share one instant runs one row at each firing.
15. A firing has a time budget shared by its consumers. When the budget is spent, no further consumer is started, and the next firing begins at the consumer after the last one that ran. No consumer is always last.
16. A consumer's call that outlasts the budget is neither abandoned nor started twice. A later firing does not start it again while it is in flight, and takes its result when it settles.
16a. While a firing runs, the alarm is never read or set in the past. An arming made inside a firing weighs no wake; the reconcile at the firing's end weighs every wake, including the work such an arming announced, and sets the next alarm outright.
16b. The scheduler tells each consumer the instant its own work began, and records it, so a consumer that times its own work reads its own start and never the alarm's.
17. A firing is idempotent on re-entry. A firing that the platform runs again, or that a deploy cut and restarted, leaves the same result as one that ran once.
18. What the scheduler remembers between firings (which consumers are held, which are in flight, the heartbeat) is re-derived from storage at the start of every run and never trusted from memory.
19. Where a consumer's due work exceeds its batch, work is ordered by what it serves: an objective's open gap first, then an aspiration in force, then the longest-waiting. No aspiration ranks above another.
20. Any work that has waited longer than one whole cadence of its own goes first. "Priority orders the work and never starves it."
21. The recalibration consumer never manufactures a measurement. When its cadence elapses and nothing was measured, it marks the measurement owed and says so. (The decision record states this of recalibration; it names the failure it avoids, "the claim-versus-measurement failure committed by the scheduler", but does not state it as a rule for every consumer.)
21a. A gate that is closed never stops a consumer from running. It only keeps the consumer's results from being shown.
22. Whether the scheduler is healthy is a signal for operating the instance. It is never shown on a member's screen.

**Recovery from interruption**

23. Every part of the system that runs unattended assumes it can be stopped at any instant, with no cleanup code running.
24. Correctness rests on the order of writes, never on cleanup at the end of a routine.
25. The marker that says a piece of work is complete is written last. Work without it is inert, invisible to whatever acts on completed work, and visible to a check as unfinished.
26. The consequences of a change are written before the record of the change. If the instance is stopped between them, the next look detects the change again and re-runs the consequences, which are idempotent.
27. A claim carries its time and expires by itself, after longer than the platform would let its holder run. No claim depends on its holder surviving to release it.
28. Recovery is the same path as normal operation. Outstanding conditions are re-derived from durable state at the next run. "Nothing needs a repair mode."
29. The instance recovers from the loss of any signal by state, never by signal.
30. When the instance starts, it reconciles the alarm from durable state. An alarm lost to a failed firing, a reset or a deploy is restored without waiting for new work to arrive.
31. Each consumer's wake and due are asked afresh at every firing, every arming and every start, from its owner's durable state.
32. An interrupted creation is completed at the same id, never duplicated.
33. An edition set to publish at a time whose moment passed while no alarm fired is taken at the next firing, and checked again when taken. It is never taken early. (The requirement states this for publishing at a set time only.)
33a. An assistant run waiting on a request that expires is woken on the alarm that expires it, the expiry told to it as a completion, exactly once.
33b. A publication set for a time does not go out while a litigation hold covers what it would publish.

**Concurrent executions**

34. Overlapping executions are normal. An operation that can create something first takes a self-expiring claim. The execution that loses records that it yielded, and the next run retries. Read-only operations are never serialised.
35. The whole id is the identity. A part of an id that exists to make it legible is a hint, and no invariant is claimed for it.
36. A derived index that guards against duplicates distinguishes "absent" from "could not be read". When it could not be read, nothing is created, the failure is recorded on the run, and the due condition is left standing for the next healthy run. "Absence is information; failure is not permission."

**The host governor**

37. Every outbound fetch the instance makes to another party's server is paced per host.
38. There is one allowance and one cool-off per host for the whole instance. Admissions are serialised, so two fetches never spend the same allowance.
39. "Our appetite is a configured constant; their capacity is learned only from refusals." Nothing probes a host to find its ceiling.
40. No outcome raises an appetite or shortens a cool-off.
41. A refusal from a host (too many requests, forbidden, unavailable) starts a cool-off that lengthens with each consecutive refusal, up to a cap. The host's own stated wait is honoured when it is longer, never when it is shorter.
42. During a cool-off the instance sends that host nothing, whatever appetite is configured. A configured appetite never outlasts the other party's refusal.
43. Any other outcome (not found, a server error, no response) is not a capacity signal and changes nothing in the governor.
44. The governor records capacity signals only. Its refusal "is a fact about this instance, never about the source." A governed refusal is never counted as the source failing.
45. The gap between admitted fetches is jittered, never fixed.
46. A refused or cooling host is answered to the caller at once, with how long to wait. A request never sleeps through a cool-off.
46a. An admission may be asked without booking: the answer is what an admission would answer at that instant, and nothing is written, spent or counted. A visit that asks first and then fetches books one admission, not two.
47. A governor that cannot be reached never blocks a fetch: the fetch proceeds unpaced. It is "politeness, not coordination".
48. A cool-off survives a purge of the record. "A cool-off is a counterparty's refusal, and a purged instance still honours it."
49. Among signed-in people, only the founder may change a host's appetite. Every signed-in member may see what the governor is holding.
50. The governor names no host. A figure for a particular party is set by the part of the system that knows that party.
51. That a host is being held is a condition shown in place: the capture is "PACED, not broken".

**The task inbox**

52. The task inbox is held in the working record only. It never crosses into publication: it is "the group talking to itself about what it has not yet established".
53. A capture whose authority is undetermined creates a task automatically, at the moment of capture, through a queue.
54. The capture path only places an event on the queue. A separate consumer is the only writer of tasks, and applies the routing and the grammar at the write. A leaked capture credential can therefore place events and can never write a task, set an assignee or forge history.
55. Queueing is idempotent on the document and the kind of task. A document captured again while its task is open adds a line to that task's history. It never creates a second task.
56. No queued event is dropped by a count of attempts. The consumer backs off, to at most an hour between tries, and keeps trying while the event is queued.
57. Every field of a task is bounded at the write. Fields a member reads are limited in length, stripped of line breaks and shown as quoted data. Fields that drive a machine decision are limited to a closed list or a pattern. A malformed task is refused before it lands. "A leaked write token can litter the inbox but never steer the member reading it."
58. The same grammar check runs at ratification (the gate refuses a bundle whose task file fails it), at the drain, which is the write, and in the audit. It is one function in all three, never a copy.
59. A task goes to an active owner of a project the document bears on, in this order: the document itself when it is a project; else the project the document is filed in; else the first project that cites it. Failing that it goes to an administrator (rule 59a), and with none it is unassigned. The fallback taken is named on the task so that it can be audited. The owner role is the one that receives tasks; a project has no separate manager. A task is a record of the group; the project it names is its focus, and who may see it follows rule 60b.
59a. The founder is never a routing target. The administrator fallback picks only an administrator who may see the task's subject; with none, the task is unassigned.
60. A task can be forwarded to a member better placed to attest. Forwarding is a member's act. Declared expertise is offered as a hint and never reassigns a task by itself.
60a. A task may be forwarded, decided or resolved by its assignee, by anyone when it is unassigned, or by an administrator who may see its subject. A forwarded task is decided by the member it was forwarded to, not by the one before.
60b. No answer about tasks names a document the viewer may not see, and no count reveals one. A task on such a subject answers as no task.
61. A task's history is append-only. Who a task was taken from stays in it, "because who a task was taken FROM is as much a fact as who holds it now."
62. A machine never forwards, resolves or decides a task.
63. A task is never silently dropped. Putting an authority task aside without deciding it leaves the document's authority undetermined, and the history says the question was closed without an answer.
63a. Deciding an authority task records the member's decision on the document's authority and resolves the task in one transaction: both happen or neither. A refused decision leaves the task open and the authority unchanged.

**The doorbell's inbox**

64. The doorbell's inbox and the task inbox "share the word and nothing else."
65. A knock writes one inbox row and its bytes, and changes nothing else. "Its worst case is by construction a full inbox." It is not a capture and does not enter the record by knocking.
66. Nothing leaves the doorbell's inbox except to a signed-in member, who resolves each knock as pulled, discarded or back to new, recorded with when and by whom.
67. A knocker's contact details stay in the inbox. They are readable by members and are never in the record or in any publication.
68. Handled knocks stay visible. Discarded knocks go to an archive that is cleared automatically on a short schedule, except while any litigation hold is in place in the group. When whether a hold is in place cannot be read, nothing is cleared.
69. The instance keeps a count-only tally of the knocks it turned away: totals by day, never addresses, fingerprints, individual times or content. It is shown to members as status on the inbox page and never as a notification.
69a. The doorbell accepts at most 5 knocks from one source and 10 in total in any 10 minutes, estimated by a sliding window and counted with the write. The bound is published together with its method, and a would-be knocker is told whenever a limit is in effect.
70. A store that does not answer is reported as silence. It is never reported as a rate refusal, and never as an empty success.

**Audit**

71. "Why does the group have this?" is always answerable from the record's own state.
72. A finding of the audit on the record reaches members as a finding, the class shown as "Noticed". A register entry whose bytes cannot be found is one such finding.
73. A limit the instance publishes is one it holds, stated together with the method by which it is counted.

## How it works

### Why one alarm, and not a fixed-interval trigger

The decision record weighs a platform cron against the alarm and names three properties the cron loses:

| Property | The alarm | A cron |
|---|---|---|
| Granularity | Serves a consumer that coalesces at one second and one that ages daily | A floor of one minute, so a second scheduler would be needed beside it |
| Self-termination | Deleted the moment nothing is pending | Fires every minute for ever, awake or not, on an instance whose invocations are budgeted |
| Locality | Sits beside the state every consumer reconciles against | Would have to reach into the store to do anything |

"The one honest point for cron — that a coarse, minutes-to-days consumer maps onto a cron line naturally — does not outweigh running two schedulers."

### A firing, step by step

The alarm fires. Each consumer is asked whether it is due. The due ones run in registry order, each within what is left of the firing's budget. The alarm is then set to the earliest wake any consumer wants. A fired alarm is spent, so the firing states the new earliest outright; an arming between firings only ever pulls it earlier.

The order of the registry matters in one stated place: the consumer that completes capture requests runs before the one that wakes waiting AI runs, so a request that completes on an alarm wakes its run on the same alarm. New consumers are appended, never inserted, so that earlier positions do not move.

Five of the consumers are due at every firing because they are cheap and do nothing on an empty subject. Every other one is due only when its owner says so, "so it fires at its own moment and at no other consumer's."

### What hangs on the alarm

The requirement names the consumers one by one. Grouped by what they serve:

| Area | Clocks |
|---|---|
| Capture and intake | Draining capture requests; file safety scans, safe renders, deeper checks and reputation lists; a member document's cleaned copy |
| Standing intent | Monitoring cadence; the archive fallback; the link sweep; following; rechecking deadlines |
| Meaning | Deriving connections; overdue stages in a progression; duty transitions; checks on interests and money |
| Retrieval and calculations | The selection sweep; ingesting a calculation's data |
| Inquiry and understanding | Dated waits; standing questions; re-evaluation notices; ageing of surfaced intent; exploring a question; bias debt |
| The assistant | Reaping and waking AI runs; recalibration falling due |
| Publication and network | Publishing at a set time; network notices' weekly seal and attestations; rechecking the group's domain |
| Members | Draining the task queue; re-notifying at a stage's own interval; the daily update check |

The decision record's counts of consumers went stale each time one was added, and the record says so of itself: "the mechanism is the authority; the counts in this prose are not."

### What a consumer costs a group

The decision record states cost with each clock, "so no group discovers it by being billed for it". Its worked example is recalibration: one probe per registered engine per cadence, on the instance's own account, "and zero on an instance that has registered nothing", because a consumer with no subject wants no wake. Of recalibration the record says: "Turning the feature on is an act; … until a group performs it, this consumer costs exactly nothing." It states this of that consumer, not as a general rule.

### The watchdog

The decision of July 2026 was "never a Worker cron". A later requirement, attributed to Bob, adds exactly one: a watchdog called once a cycle. It records that it ran, and re-arms the alarm only when none is set, when the alarm is spent, or when work is owed and no firing has completed for two cycles. The platform stops running an alarm it has killed too often and goes on reporting its time, which is the case the watchdog exists for. A request that reaches the instance also heals a missing or spent alarm, at most once in five seconds, and arms the alarm when a consumer's wake that has already come is earlier than the alarm set, so a due row behind a future daily alarm is run at the next request.

### The interruption model

The rule was validated in production on 19 July 2026, when a run was stopped after completing two of four captures "and the system recovered without loss or duplication". Its four parts are rules 25 to 28: the completion marker written last; consequences before change; claims that expire by themselves; and recovery as ordinary completion of what was in flight.

The mechanisms the source names for them (a manifest file, a pending queue, a promoter's claim) belong to the retired runtime. The requirement in force carries the rule in today's terms: reconcile at start, ask each owner afresh, re-derive the scheduler's own state from storage.

### How the governor paces

Each host has an allowance that refills continuously at the appetite and holds a small burst. A fetch is admitted when the allowance covers it, and is told how long to wait first, a jittered gap. The default appetite is twelve a minute; a host's own configured figure outranks an instance-wide one, and a setting that is not a positive number is ignored. Refusals of the "too many requests" kind start at a minute and double to a cap of an hour; "forbidden" and "unavailable" start at thirty seconds and cap at thirty minutes. A success clears the count of consecutive refusals and does not shorten a cool-off in force.

The pacing gap is waited only up to a few seconds inside a request; a longer wait is refused with the time to retry. A page's subresources ride the admission of the page's own fetch, with a small stagger, and stop when the host becomes held. An unattended render and the check of a group's own domain go through the governor too; a governor hold makes that check's verdict undetermined.

The constants are recorded in the canon as chosen, not measured.

### A task's life

A capture is filed with its authority undetermined. The capture path queues an event carrying the document, a subject line and the time. The task consumer, on the alarm, reads the queue, folds the event into an open task for that document if there is one, and otherwise writes a task and routes it. The assignee may decide it (which records the member's decision on the document's authority and resolves the task in one step), forward it, or put it aside undecided.

Other kinds of task use the same inbox: a request for a check by a member with stated expertise, and a request that a project's owners sign a prepared edition. Tasks are listed only to members who may see their subjects.

Members see tasks as "To do" in the one queue. A task resolved is record state: it leaves everyone's list.

### The doorbell's inbox

It reads like an email inbox. Knocks not yet handled are highlighted, and members can sort by time, by status, by whether the knocker presented a secret, and by project. A group may enable a gatekeeper that dismisses obvious spam and flooding, labelled as machine work. Pulling a knock admits its material to the record as a capture at collected, names the knocker as an unnamed source by the knock's receipt, and names the member who pulled it as the capturing actor. That is construct 2's subject.

## Who does what

| | Does |
|---|---|
| A member | Decides, forwards or resolves a task; resolves a knock; reads what the governor is holding |
| The founder | Sets a host's appetite |
| A consumer's owner | States its own wake, due, cadence, batch and cost; does the work |
| The scheduler | Runs what is due; reconciles; holds a stuck consumer; rotates; recovers from state |
| The governor | Admits or refuses each outbound fetch; records refusals; holds a host |
| The system | Queues a task at capture; routes it; checks every field at the write |

## Settled and open

**Settled:** one reconciling alarm and how a consumer joins; one cron trigger only, the watchdog, which runs no owed work; self-termination; no starvation; that cadences belong to their owners; recovery by re-deriving from durable state, with self-expiring claims kept as part of that rule; the governor's rules; a task created automatically at capture through a queue, its grammar and its routing to a project's owner, then an administrator; that the two inboxes are separate things; that a litigation hold stops a scheduled publication and the clearing of discarded knocks.

**Stated as requirements and marked not yet met in the old code:** holding a stuck consumer; the firing's budget and rotation; calls that outlast the budget; idempotent re-entry; the watchdog and the health reading; the scheduler holding no interval of its own for file safety's consumers; the file safety, member-document copy and question-exploring consumers; the later amendments to the firing's answer, the registry and the producers. The arming of a spent alarm and the reconcile at every deploy and restart were added in the same last round; the status line does not mark them separately. In the governor, the state read at the governor's own clock; in the task inbox, a later amendment to forwarding.

**Open:**

- The construct has no level-1 document. A gap, not a contradiction.
- The transport of the task inbox "might later be email". That clause is why every field is bounded. An email rendering is a separate decision no entry makes (gap).
- Several consumers state no due or wake of their own; registering them as due once a local day would be an interval held by the scheduler, against rule 10, and the requirement says that needs a ruling. None has been made (gap).
- The cadence of recalibration is "chosen rather than measured" and "revisable by measurement". Not a contradiction; no measurement is recorded.
- The audit pass is not designed in any source read for this spec (gap).
- **"Filed in" a project.** Rule 59's second step routes by the project a document is filed in. Bob's decision of 17 December makes a project a focus on a global record, not a container. What takes the place of "filed in" is design; the only entry proposing a placement is the split design, a proposal.
- **The capture gate's wait.** Capture is unconditional, and under the gate Bob decided on 17 December nothing captured is used before its scan has a verdict; the scan is queued at capture and run by the scheduler, so use of a capture waits for a firing. No entry states a bound on that wait (gap).
- **One alarm, or one per object.** The canon's rule is one alarm and no consumer timer of its own (rules 1 to 9). The split design proposes, for a record split across objects, that "each object gets its own alarm for its own consumers; the head holds the list of what is due." At service level 1 all five scopes share one object, so there is one alarm. The later side is only a proposal, so the rules stand; how rules 4 to 9 would read across objects is open until Bob accepts, changes or strikes it.
- **Registration replaces a central list.** The canon's rule 11 lets only later parts register, into a fixed list whose order carries weight. The map proposes that every consumer register. The later side is only a proposal, so rule 11 stands; the map does not say how order would be kept.
- **The task inbox in the beta.** The ruling in force is that a capture with undetermined authority creates a task automatically (rule 53), and capture is in the beta. The map's deferral of the old `tasks` module until after the beta is a proposal and does not override that ruling; Bob's beta decisions of 17 December require the map to place before the beta what the beta needs. Where the task inbox goes is open only as the map's placement.

**Closed by recency, 17 December 2026** (see Corrections):

- "Manager" of a project is the owner role; there is no third role. Rule 59 reads "owner".
- Routing: the requirement in force, as later amended, governs the order over the contract's earlier "manager, then administrator" (rule 59).
- A cron: the later requirement allows exactly one, the watchdog; the decision record's "never a Worker cron" is superseded on that point (rule 2).
- Claims: not a contradiction. The architecture document's status line keeps §10.7's rule and names its retired mechanisms, claims not among them; spec 03's "advisory claims" are the folder store's editing claims, another sense.
- Which inbox: not a contradiction. Both inboxes exist and share only the word; the System Design's row names the doorbell's built state and cites the task inbox's contract.
- The transport: the requirement in force records the choice (a queue drained by a scheduler consumer), which the contract had left open.

## In the new architecture

The harvest map is an analysis: every mode, wave and placement below is a proposal for Bob to accept, change or strike.

- **`kernel/scheduler`:** tier kernel, wave 1, mode redesign. "One alarm, consumers register." Drawn from the old `scheduler`.
- **A caller class.** The map's figure of who may call which ops shows the scheduler as a class of caller reaching `kernel/ops`, beside the interface, the assistant and a stranger. The map says nothing further about what that class may call.
- **The host governor:** `intake/capture`, wave 2, to be moved nearly as it is: "small, self-contained pacing."
- **The task inbox:** the old `tasks` is placed in `ui/feed`, deferred, after the beta. The feed core, the old `queue`, is `ui/feed`, wave 7, with a producer registry.
- **The doorbell:** `intake/capture`, deferred, after the beta.
- **A gap in the beta:** with `tasks` placed after the beta, nothing in the map holds rules 52 to 63 in the beta, though capture with undetermined authority is in it. The ruling in force stands over the placement, which is a proposal.
- **Storage scope:** the split design puts the schedule in the head scope, as the list of what is due, with each object holding its own alarm. It does not place the governor's state or the task inbox. The members' feed is a read model in the head.
- **Recovery across scopes.** The split design's write path is a commit in the owning scope and an outbox delivered to other scopes at least once, with each projection idempotent. That is the interruption model's shape, though the split design does not cite it.
- **Audit:** the map does not place it.

## In the old code

- **Modules:** `scheduler`, `host-governor`, `tasks`, and `doorbell` for its inbox. The audit runs through `record-core`, by the `tasks` requirement's one mention of it.
- **Built, by the canon's own account:** the one reconciling alarm with its registry, earliest-wake reconciliation and idle self-termination; reconcile at start; the governor; the task queue, its consumer, grammar and routing; deciding, forwarding and resolving a task; the doorbell's inbox; an audit pass.
- **Marked not yet met:** the later scheduler requirements listed above.
- **Retired:** every mechanism §10.7 to §10.9 name. The rules were kept.

No module's code was read for this spec.

## Sources

- `docs/development/SCHEDULER.md`, whole.
- `build/requirements/scheduler.md`, whole; `build/requirements/host-governor.md`, whole.
- `docs/architecture/BIO_Technical_Architecture_Decisions_v10.md` §10.7, §10.8, §10.9, and its status note.
- `docs/development/INBOX-GRAMMAR.md`, whole; `build/requirements/tasks.md` (Purpose; the rest in part); `build/requirements/doorbell.md` (Purpose).
- `docs/architecture/BIO_Intake_Doctrine_v1_1.md` §2a, and §4 for rule 71.
- `docs/development/NOTIFICATIONS.md`, for rules 51 and 72.
- `docs/architecture/BIO_System_Design.md` §3, the row for construct 14 only.
- `docs/harvest/HARVEST-MAP.md` and `docs/harvest/SPLIT-DESIGN.md` in this repository.

## Corrections

### 17 December 2026, from verification

| Where | Change | Why (source) |
|---|---|---|
| Rule 4 | Due consumers run in turn while the firing's budget lasts; due means at or before the firing plus a 250 ms grace (was "every due consumer runs") | `build/requirements/scheduler.md` Provides (grace), R1, R30 |
| Rule 11 | The registry is fixed and ordered; later parts register, take their named place or are appended, never inserted | `scheduler.md` R5, R8; `SCHEDULER.md` lines 169-171 |
| Rule 14 | Two exceptions added: self-holding consumers, and a run that ended rows | `scheduler.md` R27 |
| Rule 21 | Restricted to recalibration, with the generalisation marked | `SCHEDULER.md` lines 153-165 |
| Rule 33 | Restricted to publishing at a set time | `scheduler.md` R22 |
| Rule 58 | The grammar runs at ratification, at the drain (the write) and in the audit (was "at the write, at the drain") | `tasks.md` R4; `INBOX-GRAMMAR.md` lines 118-125 |
| Rules 16a, 16b, 21a, 33a | Added: alarm never set in the past inside a firing; each consumer told its own start; a closed gate never stops a consumer; a suspended run woken once on expiry | `scheduler.md` R30, R32, R21, R12 |
| Rule 46a | Added: an admission may be asked without booking | `build/requirements/host-governor.md` R29 |
| Rules 59a, 60a, 60b, 63a | Added: founder never a routing target, administrator fallback only to one who sees the subject; who may act on a task; no answer reveals an unseen document; deciding is one transaction | `tasks.md` R1, R3, R9, R20 |
| Rule 69a | Added: the doorbell's published limits | Intake Doctrine §2a, lines 311-326; `build/requirements/doorbell.md` R2 |
| Not added | Check requests never forwarded, taken once, gating nothing; the governor's state read at its own clock | `tasks.md` R13-R17 belong to asking for a check, reached here only as a kind of task; `host-governor.md` R28 is a detail of one read. Kept to ten additions |
| Why it matters | "Leaning too hard … is a fact about the group" replaced: the source says a refusal is a fact about the instance, and the instance leans no harder than a person would | `host-governor.md` Purpose |
| Terms: Claim, Arm | Noted the other senses in specs 08 and 09 | Cross-cutting matter 11 |
| How it works | Clocks table adds the selection sweep and calculations' ingest; the healing of an alarm behind an overdue wake; recalibration's "costs nothing" quoted as its own, not general | `scheduler.md` R5, R24 (ingest), R28 amendment; `SCHEDULER.md` lines 153-158 |
| Settled and open | Not-yet-met list completed; built routing corrected (the document itself if a project, then the project it is filed in, before the cites hop); "manager" undefined and "the document's project" against the global record; claims stated as open; registration note and capture-gate gloss corrected | `scheduler.md` Status; `host-governor.md` Status; `tasks.md` Status, R1; `INBOX-GRAMMAR.md` lines 94-104; Technical Architecture §10.7-10.8, lines 17, 150-155, 1430-1506; State Rules lines 1674-1686; `HARVEST-MAP.md` §6 items 7, 22, 29 |
| Standing; In the new architecture | The map's placements and the split design labelled as proposals; the task inbox's absence from the beta stated as a gap | `HARVEST-MAP.md` line 3 |

### 17 December 2026, by recency

Bob's instruction of 17 December 2026: where entries contradict, the most recent governs.

| Where | Change | Earlier entry (date) | Later entry (date) |
|---|---|---|---|
| Rule 59; open item "Manager" | "Manager" reads "owner"; the open item is closed. Reverses this morning's row keeping the source's "project manager" and calling it undefined | `INBOX-GRAMMAR.md` §Routing, "project manager" (contract, 30 Jul, from Bob's A&T ruling of 30-31 Jul) | DEC-72 (Bob, 10 Aug): manager is the existing owner role, no third role. Verdict, RECENCY-VERDICTS "Manager" row |
| Rule 59; difference "Routing" | Rule 59 states the built order (the document if a project, the project it is filed in, the first citing project, an administrator, unassigned); difference closed. A later delegated/build entry extends the order Bob ruled: flagged for Bob | `INBOX-GRAMMAR.md` (30 Jul): manager, then administrator, "exactly as RULED" | `tasks` R1 (in force; K2575 10 Oct applying Bob's D54; K4218 20 Oct; K5148 25 Oct adds the filed-in arm, a fix-round entry in the build log). Dated by the K-log |
| Rule 59; open items | Restated as a group record naming a project as its focus; what replaces "filed in" kept open as design | Action and task requirements (Sep-Oct) | Bob 17 Dec, HARVEST-MAP §6 #29 (a project is a focus), #22, #25. Verdict "Project-owned things": placement stays open (only the split design, a proposal) |
| Rule 33b (new); rule 68 | A litigation hold stops a scheduled publication and the clearing of discarded knocks; an unreadable hold state clears nothing | Spec silent; research note S1 §D 11 (not an entry) | `action-holds` Purpose, R4 (T45, K2781 delegated, 11 Oct; amended T51, 26 Oct). Verdict "Hold and scheduled publication" |
| Difference "A cron" | Closed: rule 2 already states the later text | `SCHEDULER.md` (31 Jul) "never a Worker cron" | `scheduler` R14, R29 (T51; K4566, Bob, 22 Oct): exactly one cron trigger, the watchdog. Dated by the requirement's tranche |
| Open item "Claims" | Closed as not a contradiction; rules 27 and 34 stand | Technical Architecture §10.7 (Jul) | Its status line (on or before 8 Oct, git) keeps §10.7's rule, names the retired mechanisms, not claims; spec 03's sense is State Rules' editing claims; `scheduler` R-series names no claim (silence, not an entry) |
| Difference "Which inbox" | Closed: not a contradiction, two things sharing a word | System Design row (on or before 8 Oct) | Intake Doctrine §2a (amended by Bob 29 Sep, 1 Oct) |
| Difference "The transport" | Closed: the requirement in force records the queue drained by a consumer | `INBOX-GRAMMAR.md` (30 Jul) leaves it open | `tasks` R1 (in force, amended to 25 Oct) |
| Open item "The capture gate" | Reworded: capture is unconditional; use waits for a verdict; the bound on the wait stays open (gap). Amends this morning's gloss "a capture waits" | HARVEST-MAP `file-safety` row (writer) | Bob 17 Dec, HARVEST-MAP §6 item 7, §2 L342-348. Verdict "Does capture wait for a scan" |
| Open item "One alarm, or one per object" | Stays open: the later side is a proposal; rules 1 to 9 stand | Canon one alarm (31 Jul; `scheduler` R14) | `SPLIT-DESIGN.md` §4.5 (proposal). Verdict "One alarm or per object" |
| Open item "Registration" | Stays open: the later side is a proposal; rule 11 stands | Canon rule 11 (`scheduler` R5, R8) | HARVEST-MAP (proposal). Verdict "Registration; no task inbox in beta" |
| Open item "Tasks after the beta"; In the new architecture | Stays open as a placement only: the ruling in force (rule 53) stands over the map's deferral, and Bob's beta decisions require the map to place before the beta what it needs | Tasks ruling (`tasks` R1; capture R45) | HARVEST-MAP placement (proposal); Bob 17 Dec items 15, 24, 34, 35. Verdicts "Registration; no task inbox in beta", "Modules placed after the beta" |
| Open items: no level-1 document; email transport; consumers with no wake; recalibration cadence; audit | Stay open, each marked a gap: no entry on one side | — | — |
| Terms: Knock; rule 52 | Unchanged: "group" here is design-document wording or a source quotation, not text a member reads; the word these documents use is open for Bob (verdict "Word these design documents use") | — | K3472 (Bob, 15 Oct): "team" in member-facing text |
