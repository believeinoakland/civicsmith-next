# flb2-kept2: account

Branch claude/sm-b3-kept2 in /home/user/sm-b3-kept2, two commits, not pushed. `pnpm check` of slice/looks, slice/steps, slice/register-imports, app/plane, edge/words and slice/case-checks passes (198 tasks). The design is design.md beside this; what others must know is docs/engineering/slices/port/owed/flb2-kept2.md. origin/main has moved by 945 since the branch began: not merged in.

## Done
- slice/looks: slot `registerKeptReader`, filled in app/plane from `keptFrom`; unfilled, or where it throws, everything is kept from all but a member (signed in or away) and the scheduler. A reference in a kept document: words `null`, `membersOnly`; `result` `null`; `purged` doesn't name what was found.
- slice/steps: hands on what the log answers; a look still waiting for the log, and later finds, mended here (`waitingShown`, `Eyes.later`).
- slice/register-imports: `readingAs` asks `keptFrom` (new `text` in the start); cut without words, `leftOut` and `emptied` empty, `membersOnly`.
- What the assistant is told of `read_frontier`, `step_finds`, `register_imports` and `register_import_readings` says what `membersOnly` means.
- edge/words: `KeptReaderRegistered` listed among the codes of starting (test/unmet-types.ts); no new words are needed.

## Beyond the notices, found while designing
- `Look.result` at a reference is the entity the text names. The notice named the words alone; it goes too.
- A guess could be confirmed: by `subjectsLooked` with the words; by a run's own look at a guessed name (count, `lastVerified`, the not-looked list); by `later` of a step. All closed.
- A look under an extraction or derivation from a kept document that names an entity otherwise is withheld whole. No package gives one today; the contract admits it.
- A kept file of rows counts as well as the document a reading takes them from.

## Contract changes, all with "Must act ... none" (`canon merged --dry-run`: no notice would be raised)
- slice/looks (now 91.7 KB): head rule "what is kept inside the team"; `SubjectSeen`, `SubjectNotLooked` (`membersOnly`); `Look`, `FrontierLooked`, `FrontierSource` (comments; the last now promises that neither order nor position tells words); new `KeptReader`, `KeptReaderRegistered`, `registerKeptReader`. Users: slice/steps, slice/case-checks, ui/find, ui/intake, intake/*.
- slice/steps: `StepLook` (comment). User: slice/projects.
- slice/register-imports: `RegisterImportsStart.text`, `ImportReading.membersOnly`. Users: app/plane, the tests of slice/case-checks (in step), ui/find, ui/subjects. ui/find, ui/intake, ui/subjects, slice/projects and slice/run-web type-check.

## Notices
- `n9mqv0s0c`, `ng824g28q`: done here; close them with the pull request.
- `n63npa5s1` (slice/register-imports, `vkn739`): read, nothing to change. The new sentence is on numbers in published copies; what is left out of rows is judged by found/register-files. Close it with this pull request.
- `nskt0cra0` (app/plane, `mainProgram`): open, not taken. It asks for `registerEntitiesExpunged`, `registerPeopleExpunged` and `registerMoneyExpunged` once claude/sm-22-j is merged; compose.ts names none of them. It stands on a package this unit changes, so whoever lands this must settle by whom it is taken.
- `canon notices --below` also lists some twenty notices on slice packages, tests' worlds and others that this unit doesn't change: look again before landing.

## Technical decisions, with their tradeoffs
- One slot in looks that answers for a whole document, since a look holds no place. An open name in a document with a kept text is withheld too.
- A run's own look at a kept reference is read by its id and under its run, and passed over in the frontier and its counts. A run doesn't find its own such looks there.
- While a look waits for the log, each reference reads as kept to whoever is no member. For a moment an open document's does too; the alternative was the rule a second time in slice/steps.
- An import's cut gives `covers: null` where the period could have been told: its type has `words` that can't be `null`, and an expunged document's cut already reads so. Changing the type would have reached slice/register-list and ui/find.
- `openRegisterProposals` is left until the assisted part comes, as the notice says: until then every proposal is refused, so none is held. On the unit's page under "Owes", with what `readingRows` must then say.

## Tests
One case each: looks frontier.cases.ts, steps finds.cases.ts, register-imports imports.cases.ts. Existing cases of slice/looks read as the operator, so their world now fills the slot (nothing kept) unless told not to; no assertion was changed.

## Questions for Bob
None.
