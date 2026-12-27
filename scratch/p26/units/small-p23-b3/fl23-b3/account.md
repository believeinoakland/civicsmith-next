fl23-b3, branch claude/sm-23-b3, worktree /home/user/sm-23-b3, head 7d881de1c. It holds origin/main up to 950 and claude/sm-23-b1 as pushed (82a757f6d).
Not pushed by this run: origin/claude/sm-23-b3 stands at the older 6c5f7b353 (the push is a fast-forward). No pull request.
`pnpm check packages/slice/case-checks packages/edge/words` on this very state: passed (21 ran, 0 failed). Biome clean on both folders.

DONE
- The finding against an office: src/office.ts, used by findingStated. Criteria and condition from the legs named; `none_cited` where no duty leg is named; a cause without a leg reads "not_established", an effect without a leg is left out, both told to the owner. An answer due and missing, of another version, or with words gone is wanted (`office_answered`) and holds the case back.
- Checked again for a held case: a new conclusion or an expunging voids it by the stances feed (`finding_moved`); judging the kept case compares the answer too.
- The office is among those a case concerns (ties); names in its two sides are judged where they stand at the legs.
- Cited looks: a reference (or an entity read) out of a document held to its passages isn't stated, by the judgment of unfree.ts (`tellsUnfree`), unless a finding's passage says the same words; notice `search_left_out`; mayShowCited follows.
- A review copy's marks of its quotations are made with the project's secret; bare figures of 7 digits or more are left out of quotations nobody looked through.
- Mended in this second run, older than the unit: the salt of an acknowledgment's mark lay in the same exported row (qx9bnd). It stands in `acknowledged_salt` now, export class administrators_only, as item 936 has it; `acknowledged` has a migration step 2. So the flaw notice that the first run left to raise (flaw.md) isn't needed.
- The later commits of sm-23-b1 (`office_duty_unnamed`) were read: they refuse at concluding, so nothing here had to change.
- Words of the 4 new codes in edge/words. Package CLAUDE.md. Page: docs/engineering/slices/port/owed/fl23-b3.md.

TESTS: new against.test.ts (3 cases); one case of after.cases.ts extended (bare figures). Its pattern "345" could match a random id by chance and did once; it names the printed numbers now. In documents.cases.ts a local `conclude` gives `againstOffice: { against: false }`.
Not tested: a side said by an occurrence, a connection, a published or an imported finding, a workbook, a comparison; the entity branch of a look; `not_asked` and an answer of another version; the migration of an acknowledgment that was there before.

CONTRACT (slice/case-checks): CaseWant +office_answered; CaseNotice +search_left_out, cause_not_established, effect_left_out; CHECKED row chain_incomplete. Comments shortened; 98,997 bytes, under the 99,000. User: slice/case-preparation, which passes them on: must act none.

NOTICES
- Taken: ng8hb8z2k, njtd3tgv7, n9v8469zv (both points), nnp66pceb (the office form and the cited looks).
- nnp66pceb stays open until its last point (attachments; composeCase, nteejx6fw; a claude/sm-b* session) is on main.
- None left to raise. No flaw found in claude/sm-23-b1.

DECISIONS, with tradeoffs (all on the page)
- `againstOffice` (op) is asked, not `officeAsked`, so that CaseChecksStart and app/plane don't change: a little more is read, for old conclusions alone.
- A passage stands at the leg and in the form too.
- A workbook with several results is said to be stated with the calculation.
- An effect with no leg is left out, since office_finding_unsupported refuses one.
- A copy already taken covers a sentence whose cited reference may be kept, though a finding's passage says the same.
- Bare figures go by form alone, no file read: large amounts printed without marks are left out until somebody has looked.
- An acknowledgment made before the salt moved reads as moved and is asked for again.

QUESTIONS FOR BOB: none.

LANDER: push first; open the pull request only once claude/sm-23-b1 is on main; merge origin/main again then; another session changes slice/case-checks too. The first run's call that would have raised the flaw notice was refused by the permission check and not repeated.
