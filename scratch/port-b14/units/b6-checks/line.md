# How `slice/case-checks` is cut in two

*Built on 27 December 2026 as job 5 of [`civicsmith-states-breach.md`](../port/owed/civicsmith-states-breach.md). The contract stood at 99,995 bytes, 5 under the limit (item 528). Measured on the two contracts as they are.*

**In short**
- **Two packages:** `slice/case-check-forms` (54106 bytes): the one table of the checks, with what each wants, what voids it and what tells of that, and the words in which what they find is told. Above it `slice/case-checks` (48319 bytes): composing a case, judging it, what moved, what an owner acknowledges, and the two slots.
- **Nothing changes but where a name is imported from.** No table, act, feed, slot or secret moves; nothing is named otherwise to a member. A refusal that tells one of these codes still names `slice-case-checks` as whose it is, and the words stand under the same keys.
- **The name** goes by `kernel/record-forms` and `substrate/obligation-forms`, which were parted for the same reason. Unlike there, the package above doesn't pass the items on: each has one name to be imported by.

## The line

| Piece | Items |
|---|---|
| `slice/case-check-forms` | `CHECKED`, `CheckedLine`, `MoveTold`, `WANTED_AS`, `UNREAD_AS`, `CHECK_VOIDS`, `FORESEEN_VOIDS`; `CaseFault`; `CaseWant`, `Wanted`, `ConflictStated`; `MovedCause`; `CaseNotice`, `OnlyAReader`, `Waiting`, `RestsOnLeft`; `Acknowledged`, `DocumentShown`, `FindingWeighed`, `ConcernsShown` |
| `slice/case-checks` | all else: the start and the handle, `acknowledgeForCase`, `composeCase`, `judgeCase`, `whatMoved`, `judgeCaseNow`, `seenOfCase`, `caseStates`, closing, expunging, its feeds, `registerOutwardActs`, `registerDeterminations` and what they are given |

- **It is clean:** nothing beneath asks anything of what stands above. What a check covers and what it is told by is held beneath; whether it holds is judged above, and nowhere else. Neither side works out a fact of the other's.
- **What the forms ask of `slice/case-checks`:** nothing. **What `slice/case-checks` asks of them:** the table and what is read from it, and the types it answers in.
- **Users:** `ui/case` and `slice/case-signing` take the words from the forms alone, and `slice/case-signing` rests on `slice/case-checks` in its tests only; `slice/case-preparation` takes from both; `slice/success-records` and `app/plane` change nothing.

## The work that follows

What a case is held to (job 6 there, with job 6 of [`repeated-reads.md`](../port/owed/repeated-reads.md)) is done in `slice/case-checks`: stating what Civicsmith says of a determination, whether that stands by its mark, the slot of determinations, the calculation asked once. That contract has some 52 KB of room. What it adds to or takes from the list of wants and notices is a line in the forms, which have some 46.

## Turned down

- **The composing half as a package of its own,** as [`ORDER.md`](ORDER.md) guessed. Judging reads what composing gathered as it stands: some 25 fields of `Making`, the 30 of `Pins`, and the marks by which `whatMoved` holds each thing to what was pinned. All of that would become promises of a contract, and both halves would know what a pin means, so the line goes through a fact both sides use. The work that follows would lie on both sides of it. It is drawn if the source, which stays whole (some 480 KB), comes to be too much for one builder.
- **What moved, apart from judging:** the same pins, and the checks themselves, asked from both sides.
- **The judgment of texts that are sold (`src/unfree.ts`):** 53 KB of source, and next to nothing of the contract.
- **The two slots:** 13 KB, too little, and the work that follows changes them together with the code that asks them.
- **The acknowledgments, with the tables:** an owner's act composes the case, and composing asks how acknowledgments stand: a cycle.
