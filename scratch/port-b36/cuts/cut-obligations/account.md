# cut-obligations 2/2: account of the whole unit (25 December 2026)

Worktree /home/user/cut-obligations, branch claude/cut-obligations, main merged up to pull request 777 (sp-6 and rw-1 in it). Everything is committed; part 2's commits are NOT pushed. No pull request is open. Left to do: the blind check and the landing.

**Done**
- (a), (b): `substrate/obligation-forms` with 32 items of `substrate/obligations` and nine new ones; obligations passes the 32 on by name. By script, each of the 150 items stands in one contract, word for word; `bindingReader`'s comment (asked for) differs, and by (g) `TextMalformed`'s comment and the refusals of `setAsideObligationsProposal` and `proposeToObligations`. Read against the whole of main's contract: nothing lost or doubled. Sizes: 76,907 and 31,857 bytes.
- (c): the code is moved by exact cuts: `src/fields.ts`, `lists.ts`, `occurrences.ts`, `shapes.ts`, `told.ts` of the forms. In obligations there stays what judges against the record.
- (d): the root's tsconfig.json, the lockfile, `LIBRARIES` in app/plane, edge/words' manifest, tsconfig and test/read.ts. No word and no key of a word moved.
- (e): two tests: `test/named.test.ts` of the forms (a field that names a passage, norm or entity and that `namedIn` leaves out fails), and in obligations' acts.cases.ts one that a declaration takes and refuses a form as `readFields` does.
- (f): the page docs/engineering/slices/port/owed/cut-obligations.md. `canon merged --dry-run` raises no notice. The key lists are what the canon says.
- (g): `memberReason` in obligations' src/shapes.ts, for revising, withdrawing, matching, linking a use, setting a proposal aside, sending one in a member's own session, and taking one up where the member wrote its `why` anew. Two cases stand for it (a withdrawal, a proposal set aside).

**Checks:** `pnpm check` of the two packages and edge/words, the four tests of app/plane's names.test.ts and `pnpm typecheck` of the whole pass. The first `pnpm check` had failed on one line that I had listed in edge/words' test/read.ts without need; it is taken out.

**Contract changes, with users**
- `substrate/obligations` `setAsideObligationsProposal`, `proposeToObligations`: may refuse with `text_malformed`. No other package calls either.
- `TextMalformed` (the forms): its comment says it of a member's reason that begins with a web address.
- `readFields` (new): the comment also says that a lead's units and closures are answered as given, which part 1 left out.
- "Must act": `substrate/obligations` `*` -> none.

**Notices to close by the pull request's number** (all of `substrate/obligations`): `nrh3zb8ea`; `n6mw5wwy0` (the entry says of the forms what this builds); `n6x31f2qa` (a reworded entry, cited nowhere here; asks nothing). The canon is folded already.

**Decisions, each with its tradeoff**
- The nine new items stand in one last section of the forms' contract, passed on by nobody. An item's place tells whether it is passed on.
- The words of the lists stay under `obligations` in edge/words, where the drawing would have them under the forms: a test of ui/subjects holds the key `obligations.overdue`, a word keeps its key, and the tests ask only that the forms' types be listed (test/read.ts). Cost: the words stand in the file of the package above the one that declares them.
- The keys that a revision's `changes` may name are a `Record<keyof ObligationFields, true>` in src/acts.ts, held to the type by the compiler. They then stand in two packages, but no caller sees a difference.
- `passage`, `dateTime`, `keysAre`, `idText`, `isWords`, `memberText`, `textTold` and the outcomes are written in both packages (item 595). `TEXT_MAX` and the four lists are held by the forms alone. The number 500 stands in both: in the forms the most a list of the fields holds, in obligations a page's limit.
- `Named` keeps doubles, as the code did; whoever needs each once makes a set.
- A proposal taken up: its `why` is judged as the member's only where it differs from the proposer's. An address that the assistant wrote and the member left stays.
- `proposeToObligations` judges `why` only of a proposal sent in a member's own session, which the op admits though no screen offers it; of the assistant's nothing is judged. The notice didn't name this act, nor taking a proposal up. No test was added for either, as the task allows two.
- A reason for setting a proposal aside is now held to 2,000 characters too, since it is read by the same `memberReason`; before, only its being blank was refused.
- The words of the refusal are `REASON_TEXT_MALFORMED` as rw-1 brought it to main.

**For the records job** (on the page, not edited): splits/obligations.md, splits/README.md and splits/ORDER.md still say that it waits. No line of OWED.md or port/faults-now.md needs a change.

**Possible questions for Bob:** none.
