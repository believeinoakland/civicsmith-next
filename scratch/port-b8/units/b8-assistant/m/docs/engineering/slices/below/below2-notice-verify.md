# `kernel/notice` verified blind

Judged against the canon entries the package implements or cites, `contract.ts`, the contracts of its dependencies, the four standards groups and the task. The builder's report was printed together with the contract, before the probes were run; the findings below rest on the code and on the probes. The package's own tests were not run. Probes ran in plain Node through the contract.

Three defects, six gaps, one standard. Sound: an unregistered or unraised kind is withheld; a producer that throws or refuses is named and never reads as "none"; an addressee or a case naming a hidden project is withheld; no state changes after the catalog is first read. Nothing excluded was brought in (old ids, TODOs, SQL).

## V1 (defect)

- Where: `packages/kernel/notice/src/judge.ts:57-68, :89, :168, :204`; `contract.ts:355-361`; `CLAUDE.md`
- What is wrong: An item whose subject is a project out of the caller's sight is answered, with its title, and counted. The reader checks a project only as the case or the addressee, though a subject, an instance, a thing the item rests on and the thing an act is on can each name one in the same way (`kind: "project"`, the form `projectInSight` itself compares with). `CLAUDE.md` says the reader cannot check a subject; for a project it can.
- Evidence: Probe: a caller who sees only PRJ-2026-0001 reads `{subject: {kind: "project", id: "PRJ-2026-0003", title: "Hidden project's title"}, case: null}` and is given the title. The same id as an instance, in `basis.rests` and as an option's `on` is answered too. No test covers any of them. What names no project (a document, a question) stays the producer's to keep.
- Breaks: canon 2bsz3c; the task ("applies the caller's sight"); survey C §3.3 ("an item on an unseen subject is absent and uncounted")

## V2 (defect)

- Where: `packages/kernel/notice/src/judge.ts:192-215`; `contract.ts:36-38`
- What is wrong: A Status item with nothing a member can do is answered to the feed. The contract says of the Status class that only one a member can act on is an item. Neither the declaration of a Status kind nor the reader asks for an act, so a purely recorded or shown-in-place status reaches the queue.
- Evidence: Probe: a Status item with `door: null` and `options: []` is answered. The tests take that as normal (`test/items.test.ts:158` and `:184`).
- Breaks: canon 13278s; the contract's promise on `StatusClass`

## V3 (defect)

- Where: `packages/kernel/notice/src/set-aside.ts:14`; `src/judge.ts:154-162`
- What is wrong: An item told to one member alone may be set aside when its producer names that member twice. The reader accepts a repeated addressee, and `judgeSetAside` counts entries, not members.
- Evidence: Probe: a Noticed item addressed to `[ada, ada]` is answered, and `judgeSetAside` with one home returns `{ok: true, value: true}` rather than `told_to_one_member`. It takes a careless producer, for instance one that names an author who is also the assignee.
- Breaks: canon dn2z24; the contract's `ToldToOneMember`

## V4 (gap)

- Where: `packages/kernel/notice/src/read.ts:44, :78-80`; `contract.ts:401-404`
- What is wrong: One producer that never settles stops the whole reading, so no member gets any item and the producer is not named. The contract promises that one producer's failure takes nothing from the others, and does not say that a producer that never answers is outside that promise.
- Evidence: Probe: with one pending producer and one that answers, `readItems` had answered nothing after 300 ms. A bound needs a timer passed in; otherwise the contract must state the limit and point the feed to `readItemsAfter`.
- Breaks: canon 8dfj47 ("a failure stays with the part that failed"), b0c12k; the contract's promise on `readItems`

## V5 (gap)

- Where: `packages/kernel/notice/src/kinds.ts:43-45`; `contract.ts:129-132`
- What is wrong: An act open to a machine as well as a member is accepted as resolving a To-do. `memberMayAuthor` asks only that the op admits the interface's class. The contract says that no machine resolves for a member.
- Evidence: Probe: a To-do kind whose resolving op admits `interface`, `scheduler` and `operator` is declared without refusal. The assistant's class is safe, since ops refuses an authored op that admits it. The test covers only an op that leaves members out.
- Breaks: canon 7e02jj ("a machine credential may not resolve"); the contract's `ResolvingActClosed`

## V6 (gap)

- Where: `packages/kernel/notice/src/judge.ts:164-169, :185-186`; `contract.ts:208-211`
- What is wrong: An act's target is never compared with the kind of object its op declares it acts on (`OpDescription.target`). An item can lead with an act on the wrong thing, or on nothing. The door taken from the kind is always put on the item's subject, whatever the ops' target, so a kind whose act is on something else gives a door that would be refused, and nothing says so when the kind is declared or read.
- Evidence: Probe: an op with target `reminder` is answered as a door on `{kind: "document", id: "D1"}`, and also with `on: null`. Every op in the tests has target `null`, yet the kind's door puts it on the subject.
- Breaks: canon z23afj, aaf77f; the contract's `ItemAct` ("`null` where it acts on nothing in particular")

## V7 (gap)

- Where: `packages/kernel/notice/contract.ts:148-151`; `src/judge.ts:63`
- What is wrong: A `null` title means two things: the thing has no title, or the caller may not see it. The feed cannot tell them apart, so a screen would say that a thing has no title when it has one. The contract and the code disagree: the comment in `judge.ts` says `null` is the producer stating that the thing has none.
- Evidence: Read in the two places; canon says an item names its subject's title "or states it has none".
- Breaks: canon 2bsz3c

## V8 (gap)

- Where: `packages/kernel/notice/src/read.ts:58-68`; `contract.ts:374-385, :414-426`
- What is wrong: How far a class was read is answered only for the first page of each producer. After `readItemsAfter` nothing says that a class is now read to its end, or that a later page failed, although only `ClassRead` may say "none". A class whose first page is empty with more to come can therefore never be said to be clear through this contract. The four values also overlap as documented: a class with one kind unraised and another with more to read fits both `more` and `no_producer`, and a class nothing can raise fits `read` as worded.
- Evidence: Probe: two Noticed kinds, one unraised and one whose producer has more, read `no_producer`, which hides that there is more. No test covers a class with an unraised kind beside one that has more or that failed.
- Breaks: canon b0c12k; the contract's `ClassReading`

## V9 (gap)

- Where: `packages/kernel/notice/src/judge.ts:41-44, :77, :89-90, :179-180, :198`; `src/read.ts:28-29`; `contract.ts:213-215, :355-361`
- What is wrong: The judge and the contract differ on what is malformed. Too loose: a list with holes passes as if it had members, so an item can rest on nothing or have an empty door; values that are no plain object read as no values. Too strict for what is written: the key's 300 characters are counted as UTF-16 units, a key of spaces is refused, and a producer's refusal whose code is not lower-case words, or is one of the reader's own two, becomes `items_nonconforming`, none of which the contract says.
- Evidence: Probes: `rests: new Array(1)` and `door: new Array(1)` are answered; `values: new Map([["a", 1]])` is answered as `{}`; a key of 151 emoji and a key of one space are withheld. The holes and the Map need a careless cast.
- Breaks: canon mb132s; xh1y8s (the contract states each item's promise); the contract's `Item.key` and `ItemsNonconforming`

## V10 (standard)

- Where: `packages/kernel/notice/test/read.test.ts:133-145`
- What is wrong: The test cited to 2bsz3c proves its own stub. The producer in the test does the filtering, and the assertion is that two producers which both answer an empty page read alike. It shows nothing the package does about an item on an unseen subject, and makes that requirement look covered.
- Evidence: Read in the test: `read` answers `[]` for anyone but `ada`, and is compared with a producer that always answers `[]`. V1 stands beside it unseen.
- Breaks: canon 2nzkzj, c5whws
