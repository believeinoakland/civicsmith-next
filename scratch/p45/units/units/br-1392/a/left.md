# br-1392-a: left. On commit 0 (61d0231c33) of 01d38abdf4; main not taken in since
The builder's seven commits (7f56bbc521 to dce089594a) are read by reader 1 (read-1.md). **Reader 1's own commit, the head, nobody else has read.** Each new small file passed once (listed below); no suite ran. Types are green over every package; **app/plane is red until the lander's lines are in.**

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

- `codes/slice-docket.ts:68` (branch f holds this file and slice/docket's contract.ts, so it isn't edited here): `no_one: "Nobody gave it, as when it was fetched."` becomes `no_one: "No person gave it: an office did, a member took it from a public place, or it was fetched."` That is true in each state in which slice/docket answers it. In `packages/slice/docket/contract.ts`, at `ArrivalShown`: "and whether a person gave it, no person did, as when it was fetched," becomes "and whether a person gave it, no person did, as when it was fetched or an office gave it,". No code changes. A response that an office gave still makes the docket ask which arrival it was (`reached` is `null` there), as after "nobody": one question more, and nothing untrue.

## Lists made by program, for the lander
`canon package-keys` over the changed packages: no key list in a CLAUDE.md was made again here.

## What was decided, to be held against the design
- The arrival's shape (`Arrival`) stands in intake/gathering's contract, not in intake/capture's: capture's is untouched.
- A receipt's own word (`gaveAtFirst`, intake/sources src/origin.ts) counts only for what came into this very Civicsmith. After a copy is put back it reads `unstated`: a correction ("a person gave it") may be in a part still closed, and the older word would undo the withholding.
- `Attribution` has `handed: { at, by, office } | null` and not `office` alone: where a withheld person gave the same bytes first, the case must take its member and instant from the office's arrival, not from the first receipt. `null` where a fetch stands beside it, which is told as before.
- **A leak found beside it and closed:** with a fetch or an office beside a withheld person, the project's attestation, who wrote it "as of", and a member's word were told with the hour of the first or the last receipt, which could be that person's. Now they take the instant of the arrival told (`asItCame`, slice/case-checks src/materials.ts).
- (Overruled by reader 1.) "I downloaded it from a website" sent `no_one`. It isn't always so: a link that somebody sent is downloaded too, and the case would then call a withheld person's file taken from a public place and print its hour. Add now asks of a download the same one question. The design's "Downloaded asks nothing" (§1, 3) is departed from for this.
- What a member says on Matter isn't kept as the giver where they said in Add that a person gave it.
- The words on Matter are kept in another scope than the giver, so after that transaction. Cut off between the two, the word stands and the document's page still asks.
- The paid-service form stands no more on a file cut from an archive: the act refused there, as the giver did.

## Left open, known
- A document's title in a case is the name its file had at its first arrival, and so the name of an unnamed person's file where an office, or a fetch, brought the same bytes later (slice/case-checks `nameTold`; intake/capture src/facts.ts:45). It was so for a fetch before. Capture's `Arrived` gives no name by arrival, and its contract is full. No notice is raised: the coordinator decides.
- In a copy put back, before a part is opened, Matter's words on who handed a paper over go outside though its source may have been stated and unnamed before (`undetermined`, and the receipt says no person). As before this branch.
- read-1.md, 10: a letter that gave way, brought in again twice.
- The member who sees "Who gave it" is the bringer alone, as before; anybody else reads.
- What a case prints is the office's name as a member wrote it. Whether it names a person nobody checks but the member; both places say "name no person".
- Another reader of an arrival that is read as `unstated` with "a person": slice/case-evidence treats it as withheld, as before.

## Test files to run, lowest package first
New, each passed by `once`. Passed on reader 1's commit: intake/sources given-by-office, slice/case-checks how-it-came, ui/intake who-gave. The others on the builder's, and what they cover hasn't changed:
- kernel/provenance test/gave.test.ts
- intake/gathering test/given-as.test.ts
- intake/sources test/given-by-office.test.ts
- slice/case-checks test/how-it-came.test.ts
- slice/norm-answers test/handed-office.test.ts
- ui/document test/arrival-written.test.ts, ui/intake test/who-gave.test.ts, ui/matter test/handed.test.ts (older file, one case added)
Mended and not run: intake/sources told.cases.ts; slice/success-records whole.cases.ts (the last fault, `custody_incomplete`, is now none); ui/document document.test.ts; the worlds of slice/norm-answers, slice/determinations and tools/world-answers (a new start field).
Packages due: kernel/provenance, intake/{gathering, sources}, slice/{case-evidence, case-checks, norm-answers, determinations, success-records}, edge/words, ui/{document, intake, matter}, app/plane, and what rests on the contracts of the first three and of slice/norm-answers.

## Added by the coordinator (07:30), for the last mender of a
- ui/document reading.ts:222 (ours): a capital after "Undetermined,", part 7 of n5q042jw6. Part 6 there (two people of one name) by ui/apart once c is joined.
