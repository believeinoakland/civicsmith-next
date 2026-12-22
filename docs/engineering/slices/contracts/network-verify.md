# `slice/network`: blind verification

22 December 2026, at `9e3e170`. A contract only, judged against the canon as it stood that day, the four standards groups, the contracts it uses and the task. 22 findings: 9 defect, 11 gap, 2 standard.

Evidence: reading, and one script outside the repository that builds a seal and its openings as `SealPlace` describes. No package test was run; there are none, as intended. Every citation's title matches the canon's, Biome is clean on the folder, and no notice is open. Nothing was found against the week's bounds in UTC, the tags that keep one kind of digest from another, the drawing of places, the opening from publication's feed, or the scope (the weekly seal only, item 82). The undecided matters the task names were not raised again.

### V1 (defect)

**Where:** `packages/slice/network/contract.ts:77-79, 124-134`

A week sealed late is filled with what came after it. The change is placed by its own instant, but the digest is of the files "as the week was sealed", the focus is the one held "when the week is sealed", and the citations are those held "by then". Weeks are sealed late by promise (copy off, projects unreadable, the first start on a record with history). An edge a member added in week 30 is then a `cited` line of week 1, and the opening tells the public that the project's work of week 1 was on that record. The timestamp shows the lateness, not that the line is of another week. This contradicts "never more" (128-129). What a week's line says must be taken from the versions and edges as the week ended, or the line must say as of when it is, or a late week must leave out what it cannot date.

**Evidence:** Reading. `projectedBundle` gives only the present state; `Change.version` names the version left, and the notes ask `kernel/record` for no earlier state.

**Breaks:** t3ek38 (a sealed summary of that week's work), mdtadz, the contract's own "never more"

### V2 (defect)

**Where:** `packages/slice/network/contract.ts:123-134`

A `cited` line is not work on the record it names, though the type's first sentence says every line is "a record that a member's work of that week was on" and that a seal never says more than was done. Any change to a record gives a line for every edge it holds: a comment on a draft or a change of its state seals every question and document the draft names, however old the edges and whoever or whatever made them (a mechanical write's edges included, which `mdtadz` never counts). Publishing then opens that week for all of them. Only edges a member's write of that week made or kept in a changed file could be claimed, or the line must be stated to mean only "cited by something worked on", in the contract and in limit 6 of the notes, which speaks of work alone.

**Evidence:** Reading.

**Breaks:** mdtadz, t3ek38, the contract's own "never more"

### V3 (defect)

**Where:** `packages/slice/network/contract.ts:130-139, 184-201`

An opening publishes a digest of unpublished contents, with everything needed to test guesses at them. An `itself` line gives the SHA-256 of the record's files as they stood in an earlier week, before the edition, and the opening gives the line's salt, so the salt hides nothing. Files with few possible values are recovered by trying them; two weeks' digests also show whether the record changed between them, and `null` shows that a named record was deleted. No reader can use the digest, since those files are never published. The notes list no such limit. Either leave the digest out, or seal it under a second salt that the opening does not give.

**Evidence:** Probe: a file holding a state word and an amount was recovered from the opened digest within 300 guesses.

**Breaks:** md8pv8, eehfxf; also 2tmbhk: the contract does not say what becomes of a sealed digest of rows later expunged, though the projector tells of them

### V4 (defect)

**Where:** `packages/slice/network/contract.ts:115-121, 153-157`; `docs/engineering/slices/contracts/network.md:29`

The shape of an opening shows how much is sealed beyond 1,024 lines or 256 projects: `beside` has one more digest at each doubling. The entry says a seal reveals nothing until opened, and a hidden project that is the 257th at work changes what an outsider reads. The contract discloses the leak and cites `m3nb22` above it, which it does not meet. It is avoidable at small cost: a tree of one fixed depth, in which a whole empty branch is one random digest, looks the same for one line and for any number. The present promise, that every empty place holds its own random bytes, is what rules that out.

**Evidence:** Probe: 13 digests beside a line of a 5,000-line week, against 10. A fixed depth of 32 with 3,000 lines was built in 0.33 s, with about 123,000 nodes.

**Breaks:** t3ek38 ("reveals nothing until opened"), m3nb22

### V5 (defect)

**Where:** `packages/slice/network/contract.ts:67-86`

The wake as promised stops the consumer. It wants the alarm "at once" for an ended week not sealed and for an edition not yet opened for, and both can stay so after a run: while the projects cannot be read, and while an edition's week has no timestamp or has not been sealed. The wake is then past and does not advance, so the scheduler holds the consumer. It is not asked again, its timestamp retries included, until its wake changes, someone arms, or a start; and the contract says no package arms. A wake that moved to each new now would instead keep the alarm firing. The contract must give every blocked state a later wake of its own: a growing delay for the projects unread, and no wake for an edition that waits on a timestamp or on the week's end.

**Evidence:** `packages/kernel/scheduler/src/firing.ts:23-57` (`judgeHold`, `isDue`) and `src/alarm.ts` (`weigh`): a held consumer's unchanged wake is skipped by firing, watchdog and heal.

**Breaks:** gcrkad, 18xbfb, t6kyg6; a promise no implementation can keep with the retries of 80-81

### V6 (defect)

**Where:** `packages/slice/network/contract.ts:85-86`; `docs/engineering/slices/contracts/network.md:46-61`

"No package has to arm it" contradicts the rule that an act which creates work for a consumer leaves the alarm armed at its wake. The two things named do not do it either: the watchdog weighs the wakes only when no alarm is set, when it is spent, or when work has been owed for two of its cycles. With another consumer's alarm set for a later day, the first change of a week arms nothing for the week's end, and an ended week waits for that alarm, a request, or two cycles. By V1, lateness also changes what the seal says. Either the packages that write arm, or the composition root does after a write, and the notes list it.

**Evidence:** `packages/kernel/scheduler/src/alarm.ts` (`watch`, `stalled`, `heal`).

**Breaks:** 9pt351, 8v5qqb

### V7 (defect)

**Where:** `packages/slice/network/contract.ts:126-129`

Work is lost for good on a passing failure. A team-wide record whose owner "cannot say" its focus does not count, and after the digest is stored nothing is added to the week. `FocusUnknown` covers a reader that threw or answered wrongly this once, as well as an owner that registered none. For the projects the contract waits rather than leave one out; here it seals without the work, and nobody is told. It should wait, for a stated time, on a failure to answer, and leave out only what is known to name no project.

**Evidence:** `packages/kernel/record/contract.ts`, `FocusUnknown`: "cannot say ... or its reader threw or gave no answer of the shape promised; or the owner ... registered no reader".

**Breaks:** t6kyg6, t3ek38, item 82 (a week left unsealed can never be sealed later)

### V8 (defect)

**Where:** `packages/slice/network/contract.ts:23-34, 80-81`

Any answer of the asker is a week's one timestamp for ever. The contract does not promise that the token is read and found to be over `weekStatement` before it is kept. An authority's malformed answer, or a token over other bytes, ends the asking; the week's openings then carry a token that `checkOpening` faults, and the week cannot be proved. `states` may be `null` by the type, so a token whose time could not be read is accepted too, and "which states when it was given" is not true of it.

**Evidence:** `TimestampGiven.states` and `Opening.timestamp.states` admit `null`; the faults `timestamp_differs` and `timestamp_unreadable` exist for openings the package itself may have made. The notes ask for the reader of tokens only for `checkOpening` (`network.md`:54).

**Breaks:** t3ek38, 18rb1g

### V9 (defect)

**Where:** `packages/slice/network/contract.ts:216-236`; `docs/engineering/slices/contracts/network.md:29`

`weeksToOpen` answers about records the caller may not see. It judges sight of the project alone. A member who sees the project in full may name any id, one at a time, and learns whether, and in which weeks, the project's work changed or cited it: for a team-wide record restricted to other projects, or one kept from the caller otherwise, a non-empty answer shows that it exists. The contract does not say what a named record the context does not see answers. It should count as an id that names nothing. The same read is also open to the assistant's class and to any member at any time, for any id, so "what is sealed is answered to nobody" (CLAUDE.md, notes 29 and limit 7) is not so: it shows which weeks each record was worked on.

**Evidence:** Reading; the parameters are a project and any ids, and the doc comment names only the project's sight.

**Breaks:** yw3b6b, m3nb22, jppjc8; `RULES.md` 5

### V10 (gap)

**Where:** `packages/slice/network/contract.ts:226-229`

The signer is given an incomplete list with no sign that it is incomplete. Weeks ended and not sealed are left out, and there may be many (the projects unread, a copy just started again); so is the present week, and work done after signing in the week of publication opens as well. Case-signing cannot tell "none" from "not known yet". The read should also say that weeks wait to be sealed, and up to which week the answer holds.

**Evidence:** The return type is `readonly SealWeek[]`.

**Breaks:** n22xc8; K1031 (3) as the notes cite it

### V11 (gap)

**Where:** `packages/slice/network/contract.ts:147-164, 171-201`; `docs/engineering/slices/contracts/network.md:14`

Nothing sealed names the team. The timestamped text holds the format, the week and a root; the project's leaf holds the project's id, which only one team's copy gives meaning to. The case and edition stand in the opening unsealed and unsigned. After a team publishes, anyone may copy its opening, put another case and edition on it, and `checkOpening` finds nothing wrong; a false case that names the same ids then shows the first team's weeks as its own. So choice 6, "an opening proves whose week it was", is not so. The team's slug belongs in the project's leaf or in the statement (`NetworkStart` has no reader of it), and `checkOpening`'s comment should say that the case and the edition are bound by nothing.

**Evidence:** Probe: an opening with its case and edition replaced checks clean.

**Breaks:** km2fmf, t3ek38; the task (a seal another team could forge)

### V12 (gap)

**Where:** `packages/slice/network/contract.ts:179-181`; `docs/engineering/slices/contracts/network.md:40`

The honest limit leaves out that a list may be one of many. A team that alters its copy, or runs several, can timestamp any number of lists for one week, covering many matters, and open the one that suits. Nothing public says how many weeks were sealed or under which roots, since the list of sealed weeks waits for the notices. The contract and limit 6 state only that the work and the week are the team's word. This must be said where the opening is described and shown, or each week's statement must include the digest of the one before.

**Evidence:** Reading; `openingsAfter` shows a root only when it is opened.

**Breaks:** m3dhgw; the task (a seal a team could rewrite)

### V13 (gap)

**Where:** `packages/slice/network/contract.ts:77-86, 203-219`

A missed week goes unnoticed. While the projects cannot be read, or every timestamp service refuses, sealing or timestamping stops for as long as that lasts, and no read, code or log line of the contract tells the operator or a member. The loss cannot be repaired afterwards: the later date is what readers see. A signal for operating the copy is needed, giving the oldest week not sealed or not timestamped, and saying nothing of its contents.

**Evidence:** The handle offers only `openingsAfter` and `weeksToOpen`; neither says a week waits.

**Breaks:** t3ek38, t6kyg6; the task (a missed week unnoticed)

### V14 (gap)

**Where:** `packages/slice/network/contract.ts:27-34, 80-81`

Two promises conflict: the timestamp is asked for again "at least once a day", while the asker may say "until when not to ask again", which may be later than a day. The contract does not say which holds; the host's pacing must.

**Evidence:** `TimestampAsker`'s detail `until`; `timestampMade` on `claude/contracts-l0` returns `HostHeld` with it.

**Breaks:** 9xhdps

### V15 (gap)

**Where:** `packages/slice/network/contract.ts:166-169, 209-219`

A page of openings may be too large for a Worker. `openingsAfter` gives up to 100 whole texts, and an opening up to 500 lines, each with a digest for every level. A reader that asks for the limit, as a feed's copier does, is given some 42 MB of text at once, more where the tree is deeper, and must also hold it to copy it. Bound the page by bytes, or feed the openings without their texts and read each by itself.

**Evidence:** Probe: an opening of 500 lines at the smallest size is 421,024 bytes; 100 of them, 42.1 MB.

**Breaks:** kr2j97 (safe for Workers)

### V16 (gap)

**Where:** `packages/slice/network/contract.ts:158, 238-270`

The form of an opening is open where a false one would use it. Not said: that a place is below the number of places its `beside` implies, that a line or a place appears once, that `work` holds at most `OPENING_LINES`, that `part` is within `parts`, or how long `beside` may be in a text from outside. As the climb reads only the lowest bits, one line passes at many places and may be repeated to look like more. `opening_malformed` or a fault should cover each.

**Evidence:** Probe: the same line twice, and a line whose place is beyond the tree, both check clean under the construction as written.

**Breaks:** The promise of `checkOpening` to return "everything in it that does not agree"; z4kz1j (data from outside is checked where it enters)

### V17 (gap)

**Where:** `packages/slice/network/contract.ts:238-270`; `docs/engineering/slices/contracts/network.md:22, 74`

A stranger's check of an opening is put off by the session. Choice 14 and question 3 leave it for "later", calling the question technical. The entries say a stranger must be able to check without Civicsmith, and `RULES.md` 1 says a session puts off nothing the canon calls for: it is a question for Bob with its cost, or the pure part goes now into a package a checker can import. `openssl` checks the timestamp alone, not that a line is in the seal.

**Evidence:** `readOpening` and `checkOpening` are exported by a package that depends on the store; `tool/case-checker` cannot import it.

**Breaks:** wznj1g, tb4xce; harvest map §6 item 313 through `RULES.md` 1

### V18 (gap)

**Where:** `packages/slice/network/contract.ts:171-179`; `docs/engineering/slices/contracts/network.md:17`

The project itself is among what an edition names, so its own record's lines open with every case. `editionsNaming` answers `as: "project"`, and the rule opens any line whose record the text names. If the project's record names the project as its focus, a week in which a member only renamed it or changed its members is opened for each case, as work that relates to it. The contract does not say whether such a line is made or opened.

**Evidence:** `Naming.as` in `packages/slice/publication/contract.ts:1109-1115` lists `project`.

**Breaks:** t3ek38 (the seals that relate to the case)

### V19 (gap)

**Where:** `packages/slice/network/contract.ts:63-95`; `docs/engineering/slices/contracts/network.md:7-23`

What the consumer costs a team is not stated: at every firing, arming and start its wake reads the feeds of every project and team-wide scope for changes, each week it asks the focus of every team-wide record members changed, and each new edition is compared with every line of every week sealed. Only the daily wake while no timestamp is given is mentioned.

**Evidence:** `ConsumerSpec.wake` is asked afresh from durable state each time.

**Breaks:** aqe6nw, of the implemented group d9hd76

### V20 (gap)

**Where:** `packages/slice/network/contract.ts:52-59`

The export class of what was opened is not declared. The comment gives administrators alone for "what is sealed" and says of the openings only that no purge clears them. Whether the openings and the feed's positions travel, and as what, decides whether a copy made by export opens the same weeks again under new entries.

**Evidence:** Reading; `ExportClass` in `packages/kernel/store/contract.ts:221-230` is per table.

**Breaks:** j69h1r, r1vgyv

### V21 (standard)

**Where:** `packages/slice/network/contract.ts:23-34`; `docs/engineering/slices/contracts/network.md:23`

The timestamp is reached through a bare function whose refusal is any `string`. The rules ask that a use of another package names an item of its contract by its handle, and that codes are listed. The notes record the cost to the index; the reason given is that fetch is on another branch, which passes. `ForeignCode` exists for a code that cannot be named.

**Evidence:** `ForeignCode` in `packages/kernel/ops/contract.ts:132-135`; the package already depends on ops.

**Breaks:** rzqj80, 19f91f

### V22 (standard)

**Where:** `packages/slice/network/contract.ts:113-121, 141-158, 184-201`

Items without their own promise. `SEAL_FORMAT` and `WEEK_PLACES` have no doc comment, the second sharing one with `SEAL_PLACES`. The project's `salt` in an `Opening` is not said to be 32 random bytes, drawn afresh for each project and week, as a line's is; if it were fixed for a project, nothing here would forbid it.

**Evidence:** Reading.

**Breaks:** xh1y8s
