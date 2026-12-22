# Blind check: the contract of `slice/looks`

22 December 2026, commit 1798d43. 24 findings: 9 defects, 13 gaps, 2 standards.

Read: the package's entries and those it cites, the four standards groups, `contract.ts`, the notes, `RULES.md`, and its dependencies' contracts in the parts it uses. There is no `src/` and no test, so nothing was run but one probe of `readMissing`'s rules as worded (V3, V4). The titles of all entries cited in `contract.ts` agree with the canon.

## V1 (defect)

- **Where:** packages/slice/looks/contract.ts:571-573
- **What and evidence:** An answered look is missed when the earlier look is handed over late. A look is answered 'by the first look recorded after it that was made later'. A step's look is made at t1 and carried at t5; the document is captured (present) at t3 and recorded at t3. The present look was made later but recorded before, so it never answers. Steps are in another scope and always use carryLook, so this is the feed's main case. Fix: when a look that found nothing is recorded, also match it against present looks and revisits made after it that are already recorded.
- **Source:** txwjk4; the order-of-making promise of carryLook, contract.ts:361-362; 2frjyx

## V2 (defect)

- **Where:** packages/slice/looks/contract.ts:373-379 against 274-280
- **What and evidence:** A run's summary row is computed from all the run's looks when it is written, but is fenced only by 'the look it rests on', which only a present summary has. A caller who may see the run but not a document one of its looks names (restricted to another project, or unseen) reads `partial` or `looked_indeterminate` that comes from the hidden look alone. Where the summary points at a hidden present look the row vanishes while the run's other looks at that level show, so the caller learns something was withheld. This breaks 'every ... is computed from the looks the caller may see, and no read says that anything was left out'. Fix: say how a summary is read for a caller who does not see every look it sums (for example, recomputed through sight at the read).
- **Source:** jkjtqp, 8vc2p7; the contract's own promise at 279-280

## V3 (defect)

- **Where:** packages/slice/looks/contract.ts:432-437
- **What and evidence:** readMissing gives a false answer that discloses a hidden look. For a document a hidden project's run captured after the log opened, the look is withheld, the capture is held (trace `held`) and entered after `since`. The rule 'where both would be ruled out, both are left' answers undetermined, naming before_log and purged, with atOpening false. Both are impossible (it came in after the opening; nothing was purged), and the combination arises only when a look is hidden from the caller or was never logged. Probe (missing.mjs, the rules as worded, first=since=100, entered=300, held): {undetermined, notRuledOut:[before_log,purged], atOpening:false}. Fix: a case of its own for a held trace with no visible look, or tell callers how to choose `trace` without disclosing it.
- **Source:** ny4mmn, 8vc2p7, 5cnh6y, m3nb22

## V4 (defect)

- **Where:** packages/slice/looks/contract.ts:427-429
- **What and evidence:** Within the stored precision, notRuledOut names 'all three causes' even where the item's own rules rule some out, so it breaks MissingLook's promise at 415-416 ('every cause that could not be ruled out'). Near `since` long after `first`, before_log is impossible, yet named; on a store never purged, purged is named. Probe: first=100, since=500, entered=501, trace none gives all three. Fix: keep `undetermined` and atOpening, but name only what the precision leaves open.
- **Source:** ny4mmn (names which causes it could not rule out), ms7dgg

## V5 (defect)

- **Where:** packages/slice/looks/contract.ts:486-491
- **What and evidence:** unreachableSince counts every indeterminate look except governed and shell ones. A look with `text_undetermined`, `no_reader` or `nothing_named` also says nothing about reaching the source, so at the content level a scan with no readable text reads 'source unreachable since'. The reason given for passing over the two ('neither says the source could not be reached') applies equally to these. Fix: count only looks whose condition says the source could not be reached, or state which conditions count, and give the departure from de8atk's wording in D7.
- **Source:** d42v49, de8atk

## V6 (defect)

- **Where:** packages/slice/looks/contract.ts:598, 712-713
- **What and evidence:** expungeWords removes a lead's 'reasons for sharing', but LeadShare.reason is `string`, not `string | null`, and Lead's comment (601-603) says only words and locator read null. An implementation can return neither the reason nor its absence. Also, shareLead stays open after an expunging, and a second expungeWords is refused `nothing_to_expunge` ('likewise the lead's'), so a reason written afterwards could not be removed. Fix: make reason nullable, and say what sharing does once a lead's words are expunged and that later words can be expunged.
- **Source:** 9vk4q9, 5sa174; the contract's own promise

## V7 (defect)

- **Where:** packages/slice/looks/contract.ts:240-242, 261, 276-278; docs/engineering/slices/contracts/looks.md:31-38
- **What and evidence:** No implementation can keep the purge promises for documents. LooksStart gives RecordHold and Provenance. heldAndVisible answers `id_unknown` for never held, hidden and deleted alike (kernel/record/contract.ts:733-749), changesForProjection does not tell of a purge, and only the one Projector does, which is meant for find. So looks cannot tell a purged document (show the look, list it in `purged`) from one hidden from this caller (withhold it). homeOf can help only for a capture whose home the row kept; focusOf applies no sight but is reserved for the litigation hold's check. The notes' table of what other packages must change does not list it. Also unstated: a document removed by a gated deletion; and one restricted when looked at, then released to the team, then purged, whose look is withheld from everyone though all could see the document. Fix: ask kernel/record for a reader of whether an id was purged, and list it in the notes.
- **Source:** arfayn; the task (what other packages must change)

## V8 (defect)

- **Where:** packages/slice/looks/contract.ts:71-76, 393-398
- **What and evidence:** The log's reopening after a whole purge has no moment at which it can happen. `since` is written only by startLooks, 'called once, at startup', but a purge runs in a live instance, clears `since`, and tells no package. Until a restart logOpened has no `since` to return, looks are recorded in a log that is not open, and when `since` is written at the restart it is later than looks already held, so a subject that came in between reads as possibly purged. Opening it lazily at the next look would let a look move it, which 394-395 forbids. Fix: a hook on purge from kernel/store, or derive `since` from a purge instant the store keeps; list it in the notes.
- **Source:** kj10z9, jxz31e, t3e882

## V9 (defect)

- **Where:** packages/slice/looks/contract.ts:801-805, 750-753
- **What and evidence:** FrontierLooked carries no channel, foundIn or throughHunch. KnownSubject promises that a hunch 'stays visible wherever the entry goes', but once a subject reached through a hunch, or proposed by the assistant, has been looked at, the entry in `looked` and `candidates` (the list a plan is built from) shows only its latest look's authority. The channel that produced the entry is lost.
- **Source:** 2jc2b0; d8fea6 ('the record keeps which channel produced a frontier entry')

## V10 (gap)

- **Where:** packages/slice/looks/contract.ts:293-319
- **What and evidence:** The one append site does not refuse claims its own conditions contradict. `looked_absent` or `present` with `source_unreachable`, `text_undetermined` or `no_reader` is accepted, though NoReader's comment says it is 'never "the reader found nobody"'. So are `present` with change `gone` and `looked_absent` with `unchanged` or `first`. An unreachable source can thus be stored as a definite absence, which the look states exist to prevent. Fix: a refusal for a definite state on a condition that could not tell, and one for a state and change that disagree.
- **Source:** d42v49, 6wqsfr, cxrek2 (every refusal lives there)

## V11 (gap)

- **Where:** packages/slice/looks/contract.ts:301-306, 377-379
- **What and evidence:** `run_ended` loses looks. 'Its owner hands over every look first' assumes the run's owner records all of them, but a capture the assistant requested is recorded by intake/capture with appendLook in the capture's transaction, and pacing can put it after the run was summed up. That look is refused and recorded nowhere, or the capture fails with it. The assistant cannot know that none is outstanding. Neither the contract nor the notes say what capture does then.
- **Source:** xsbbax, rf0e22, 2frjyx, arfq6z

## V12 (gap)

- **Where:** packages/slice/looks/contract.ts:373-389
- **What and evidence:** endRunLooks takes the bound that stopped the run, but writes no row and answers an empty list when the run looked nowhere, so a run stopped before its first look leaves no word in the log of which bound stopped it, and the caller is not told it was dropped. The item cites weerrh all the same. D3 gives the tradeoff only for rrzspw. Fix: say who records it, or answer that the bound was not kept.
- **Source:** weerrh ('when a bound stops a run, the log says which and where')

## V13 (gap)

- **Where:** packages/slice/looks/contract.ts:120-122, 225, 602-620; docs/engineering/slices/contracts/looks.md:11-20
- **What and evidence:** A look the assistant makes while working a shared lead can never be recorded on the lead: LookGiven excludes UnderLead, recordLeadLook is authored so the assistant is refused it, and run_owed forces the run. The contract lets the assistant read the lead, yet Lead.state then reads `null`, documented as 'nobody has looked', after a run searched for it. The notes do not list this as something a member would meet. Fix: let a run's look name the lead it was working, or correct what `null` means and list the limit.
- **Source:** p206m9, arfq6z; RULES.md 4

## V14 (gap)

- **Where:** packages/slice/looks/contract.ts:486-487, 324-333
- **What and evidence:** The counted revisits cannot be read. The canon keeps a counter and a last-seen date; no read answers either for a look. subjectsLooked answers as `latest` 'the row it repeats', whose `at` may be older than another visible row: A present t1, B absent t2, A unchanged t3 gives latest = the row of t1, with nothing on the row saying why. The reappearance at t3 after a visible absence also writes no row, so 'the latest row for each subject' in the log is B's absence. D2's tradeoff mentions only two first rows. Fix: put the count and last-seen on Look, and state this consequence in D2.
- **Source:** 5j76j9 (counter, last-seen date, a change writes a row), dwgd18, de8atk

## V15 (gap)

- **Where:** packages/slice/looks/contract.ts:539-543, 115-116
- **What and evidence:** textStates reads only looks under `extraction` and `derivation`. A reading taken again because a member asked (`request`) or for a run (`run`, which run_owed forces on the assistant) is a content-level look under another authority, so a newer whole reading is ignored and the old state stands. Nor is it said what 'latest' means where several methods read one capture: a later method that finds nothing would hide an earlier whole reading. Fix: read by what the look did, not only by its authority, or require these authorities of acquisition in the notes.
- **Source:** emxbh9; arfq6z (one row per attempt, per capture, per method; a reading taken again on a member's request is a new row)

## V16 (gap)

- **Where:** packages/slice/looks/contract.ts:169-177, 274-279, 663-664
- **What and evidence:** A result of kind `record` that is kept in a project's scope can be seen by nobody. Looks is in the corpus scope and heldAndVisible reaches 'where the hold is and then each team-wide scope' only (kernel/record/contract.ts:739-742), so a look naming such an id is withheld from everyone, and recordLeadLook refuses it `result_unknown` to a member who sees it. The contract says 'anything else the record holds, by its id'. Fix: limit it to team-wide records and say so, or list the change needed.
- **Source:** m8ym60, jkjtqp

## V17 (gap)

- **Where:** packages/slice/looks/contract.ts:208-215, 274-279; docs/engineering/slices/contracts/looks.md:57 (D4)
- **What and evidence:** LookDetail.values holds any strings, and LookBound.bound any string, with no rule that they name no document, project or person and no refusal for one that does. The visibility rule judges only authority, subject and result, so an id or title in `values` reaches whoever sees the rest. D4's 'a row holds no free text' is untrue of them, and expunging cannot reach them; Q7 mentions only an address and a reference.
- **Source:** jkjtqp (every document it names), gnj4dd, 9vk4q9

## V18 (gap)

- **Where:** packages/slice/looks/contract.ts:107-114; docs/engineering/slices/contracts/looks.md:11-34
- **What and evidence:** A failed capture made in no project (`project: null`) names nothing to fence it, so every member reads who tried which address and when, on the internet frontier too. The notes list this nowhere among what a member would meet; the table mentions only the hidden-project case. It needs to reach Bob: it is close to a record of what a member was looking for.
- **Source:** RULES.md 4; gnj4dd, x2ecqv

## V19 (gap)

- **Where:** packages/slice/looks/contract.ts:124-129, 298-304
- **What and evidence:** The contract says there is no authority for a member's own search 'so none can be recorded'. Nothing enforces it: a look by the interface's class under `run`, `request` or `step`, with a described subject at any level, is accepted. Only the assistant is held to its run; a member's look under a run they did not make is not refused. Fix: refuse `run` from the interface's class, and state what `request` covers as a promise its callers must keep.
- **Source:** x2ecqv, 7senfn, xsbbax

## V20 (gap)

- **Where:** packages/slice/looks/contract.ts:666-689
- **What and evidence:** recordLeadLook does not say what `at` is, and takes no date. A member who looked last week can only record it as of now, and Lead.state and the frontier's order follow that instant. The canon's example finding carries the date of the search. The notes do not list this limit.
- **Source:** p206m9 ('on this date'), 5hfczm; RULES.md 4

## V21 (gap)

- **Where:** packages/slice/looks/contract.ts:857-868, 746-748, 94-99; docs/engineering/slices/contracts/looks.md:72-73
- **What and evidence:** The contract is already built on answers not yet given. dwbk5b (open) says a run's searches and failed captures cannot be read as an internet frontier; readFrontier cites it and does the opposite. 7senfn (settled) lists nine authorities; the contract cites it over a list with four more (watch, follow, request, step). Q1 and Q2 recommend both, but neither the item nor its citation says it is provisional, and the canon is unchanged. The entries need folding before approval, or the items marking.
- **Source:** dwbk5b, 7senfn

## V22 (gap)

- **Where:** packages/slice/looks/contract.ts (whole); docs/engineering/slices/contracts/looks.md
- **What and evidence:** Three entries of the implemented groups are neither cited nor mentioned in the notes: qrmz9n (settled: an indeterminate result never inherits a definite result's lifetime), 82rer0 (the log is never written into a record item's own document) and 40jnx4 (a member's assessment of how a document arrived is not a look). qrmz9n matters most: nothing says how a consumer that looks again by age is kept from treating the two alike, and the notes defer only 6b17e4.
- **Source:** qrmz9n, 82rer0, 40jnx4; jjnbmj

## V23 (standard)

- **Where:** packages/slice/looks/contract.ts:629-638, 646-656, 666-689, 719-732
- **What and evidence:** The doc comments of recordLead, shareLead, recordLeadLook and expungeWords do not say which classes they admit; readLead, listLeads and readFrontier do. A caller learns of the operator's and scheduler's refusal nowhere.
- **Source:** xh1y8s

## V24 (standard)

- **Where:** packages/slice/looks/contract.ts:202-203, 524
- **What and evidence:** Two codes are not declared as codes. LookBound.bound is a plain `string` holding another package's name for a bound, which reaches members, where LookDetail.code is a ForeignCode, so the edge cannot type its words. `no_text` is written inline in NotIndexed, with no declaration or doc comment of its own, unlike every other condition.
- **Source:** 19f91f, xh1y8s
