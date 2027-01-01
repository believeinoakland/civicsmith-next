# br-1392-a: left. On commit 0 (61d0231c33) of 01d38abdf4; main not taken in since
Nobody but the builder has read any of it. Each new small file passed once (listed below); no suite ran. Types are green over every package; **app/plane is red until the lander's lines are in.**

## Lines for the lander: app/plane, `packages/app/plane/src/compose.ts`
1. In the import from `@civicsmith/intake-sources`: add `giveOffice`, `isSourceUnnamed`, `officeGiven`; take out `restsOf` (its one use goes).
2. In `startNormAnswers` put in the place of `isSourceUnnamed: (document) => { const stands = restsOf(...) ... },`:
   ```
   isSourceUnnamed: (document) => isSourceUnnamed(sources, document),
   offices: {
     given: (ctx, document) => officeGiven(sources, ctx, document),
     give: (ctx, document, said) => giveOffice(sources, ctx, document, said),
   },
   ```
   (`isSourceUnnamed` is now true too where the member said in Add that a person gave it and nobody has said who; before, such a paper's giver could be told outside by two members' words.)
No package is new to compose, so nothing for dist/bundler. No `ops.ts` line, and no op is new.

## Lines for `edge/words` (not edited here)
- `refusals.ts` `handed_day_refused`: "That is no day, or it is earlier than the paper's own day, or later than the day on which this copy came in." The second sentence stays.
- `acts.ts` `record_giver`: its second sentence, "The source is recorded as the giver of this document.", isn't true of an office. Better: "Who gave this document is recorded: a source, an office or nobody. A published case may print the office's name."
- `handed_by_member` is now declared by intake/sources as well; its words fit (test/read.ts `SAME_CONDITION` has the line).
- Done here in `edge/words`: given-screens.ts, codes/intake-sources.ts (`office`, `not_carried`), test/unmet-types.ts (`GivenAs`), test/read.ts.

## Lists made by program, for the lander
`canon package-keys` over the changed packages: no key list in a CLAUDE.md was made again here.

## What was decided, to be held against the design
- The arrival's shape (`Arrival`) stands in intake/gathering's contract, not in intake/capture's: capture's is untouched.
- A receipt's own word (`gaveAtFirst`, intake/sources src/origin.ts) counts only for what came into this very Civicsmith. After a copy is put back it reads `unstated`: a correction ("a person gave it") may be in a part still closed, and the older word would undo the withholding.
- `Attribution` has `handed: { at, by, office } | null` and not `office` alone: where a withheld person gave the same bytes first, the case must take its member and instant from the office's arrival, not from the first receipt. `null` where a fetch stands beside it, which is told as before.
- **A leak found beside it and closed:** with a fetch or an office beside a withheld person, the project's attestation, who wrote it "as of", and a member's word were told with the hour of the first or the last receipt, which could be that person's. Now they take the instant of the arrival told (`asItCame`, slice/case-checks src/materials.ts).
- "I downloaded it from a website" sends `no_one`: nobody gave it. Before, such a file read as not said, and its case was held back.
- What a member says on Matter isn't kept as the giver where they said in Add that a person gave it.
- The words on Matter are kept in another scope than the giver, so after that transaction. Cut off between the two, the word stands and the document's page still asks.
- The paid-service form stands no more on a file cut from an archive: the act refused there, as the giver did.

## Left open, known
- A response on the docket that an office gave reads in the docket's choice of arrivals as "no person gave it", and its instant of reaching the team as not known, so the member is asked which arrival: as for "nobody" before. Slice/docket's `gave` has no word for an office.
- The member who sees "Who gave it" is the bringer alone, as before; anybody else reads.
- What a case prints is the office's name as a member wrote it. Whether it names a person nobody checks but the member; both places say "name no person".
- Another reader of an arrival that is read as `unstated` with "a person": slice/case-evidence treats it as withheld, as before.

## Test files to run, lowest package first
New, each passed once by `once` in its last state:
- kernel/provenance test/gave.test.ts
- intake/gathering test/given-as.test.ts
- intake/sources test/given-by-office.test.ts
- slice/case-checks test/how-it-came.test.ts
- slice/norm-answers test/handed-office.test.ts
- ui/document test/arrival-written.test.ts, ui/intake test/who-gave.test.ts, ui/matter test/handed.test.ts (older file, one case added)
Mended and not run: intake/sources told.cases.ts; slice/success-records whole.cases.ts (the last fault, `custody_incomplete`, is now none); ui/document document.test.ts; the worlds of slice/norm-answers, slice/determinations and tools/world-answers (a new start field).
Packages due: kernel/provenance, intake/{gathering, sources}, slice/{case-evidence, case-checks, norm-answers, determinations, success-records}, edge/words, ui/{document, intake, matter}, app/plane, and what rests on the contracts of the first three and of slice/norm-answers.
