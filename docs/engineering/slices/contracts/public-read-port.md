# `slice/public-read`: report of the contract round

22 December 2026, branch `claude/contract-public-read`.

## Done

- The package is scaffolded as the merged ones are: `contract.ts`, `CLAUDE.md` with its keys generated from the canon, `package.json`, `tsconfig.json`, `test/tsconfig.json`. The root `tsconfig.json` and the lock file name it. There is no `src/`: the round is a contract with no implementation, so steps 3 and 4 of the task (code, tests) do not apply.
- The contract covers the public door and its addresses, every public page as data and as an op, files and the feed, the checker's program and specification, the team's public face with its administrators' acts, the domain's check, the signing keys, the in-band stamp, and the reader of another team's pages.
- The choices, the refusals and limits, what other packages must change and the questions are in `public-read.md`.
- Nothing the canon asks of this package was put off. The notices and team translations of a case wait by Bob's ruling (§6 item 82).

## Checks

- The package type-checks (`turbo run typecheck`), and Biome is clean on its folder.
- No test was run, kept, dropped or added.
- Every citation's title was written from the canon today: 73 keys, two provisional (`3a0xv6`, `e21jw9`).

## Contract changes and notices

- No other package's contract was changed, and no package uses this one yet, so no notice is owed.
- Open notices on this package (`cjkatt`): none.
- `slice/basis`, `slice/case-document`, `slice/publication` and `tool/case-checker` were not edited; what they need is in `public-read.md`.

## Departures from the task and survey E

| Said | Here | Why |
|---|---|---|
| The task: the package is pure | It is not: it has tables, ops and two consumers | `nb52nx` and `j9bded` are its entries. `publicPath`, `readPublicPath`, `writeFeed`, `writePublishedKeys`, `domainFile` and `readPulledPage` are pure |
| Survey §1.2: imports `kernel/instance` and `kernel/credentials` | Neither: readers are given | the door reads one scope, and `keyRoster` answers only a session |
| Survey §2.4: public reads as ops alone | also a door of its own | bytes are not JSON, and a stranger should not pass through the head |
| Survey §1.3: a slot for later public reads | none | nothing before the notices would fill it |

## Old code read

`public-read/door.mjs`, `reads.mjs` and `credit.mjs` whole, `index.mjs` by its method list; the identity and domain parts of `setup.mjs`; the requirements of `public-read`, and R5-R11, R77, R84-R86 of `instance-setup`. Its tests were listed by name only.

## Tests the build owes

One for each refusal code, and these:

- run over a store with no other scope: every public read answers; and none writes a row;
- a member's handle, a hidden project's title, an unverified domain, an unshown account and a photo's original, each planted, then searched for in every page, file, header and refusal;
- a case prepared, hidden, half signed and never made give one answer, byte for byte;
- each effect of a court order on a case, a finding's page, a docket, a feed, a file and a file half read; and a tag held from before the order;
- every target's path read back is the target; a fixed list of paths, so that no release changes one;
- the domain: each verdict and reason, a redirect, the older file, a file too long, the pace holding the host (nothing recorded, a verified domain still shown), a change of the copy's address (hidden at once), an answer that comes after another claim, two checks that overlap, and the retry times;
- the keys: an owner of only unpublished projects never listed, whatever they do; one key untold while another is revoked; the slug copied while the keys can't be told; one revoked, an owner who left, a project changing owners, a reader that cannot tell, and the text read back by `readPublishedKeys`;
- a captured HTML file and an SVG named as a picture are only downloaded;
- an order on each part of a finding's opening, one axis, a key, a question, one finding, all findings and the edition: said on the case's page, and a finding's page the same, length and `next` too, as for a question never published;
- every page that gives a case has its matter's stake, declared, none and never told;
- the feed's ids after the copy's address changes; a text of two paragraphs taken for the stake and refused for the name;
- the largest docket page given is one `readPulledPage` reads;
- a hostile page for `readPulledPage`: nesting, size, another page's kind, another case's docket, another position, a later format; markup in every text of a feed.

Old tests worth porting then: `public-read`'s `convert-fence`, `court-orders`, `public-path`, `published-address`, `door`, `docket`, `frozen`, `finding-page`, `group-fields`, `matter-stake`, `dates`, `lowercase`, `sampling`; and `instance-setup`'s on the name, domain, logo and stake. Case-file tests belong to `slice/publication`.

## Decisions and questions

18 choices and 6 questions, in `public-read.md`. Most worth a verifier's eye: the private history kept in the published scope (choice 9), what the key list says and leaves unsaid (choice 8, limit 7), and the rungs (choice 10).

## Fixes

After the blind verification (`public-read-verify.md`), 22 December 2026. All 19 are fixed, none rejected. There is no code, so no test could catch any; the tests each calls for are in the list above. Lines of the choices, limits and questions are of `public-read.md`.

| Finding | Outcome | Why |
|---|---|---|
| V1 | fixed | every page that gives a case, the list of cases too, has `matterStake`; none and never told are two codes |
| V2 | fixed | each field of a finding's opening, each axis of its bar and strength, one finding and all of them can be said as withheld; a signature that would tell a withheld key or question is withheld too |
| V3 | fixed | such an edition is left out, unseen in length or `next`, and `someWithheld`, the same on every question's page, keeps the page from being false |
| V4 | fixed | `readPulledPage` takes the target asked for; a list's page says the position it begins after; `public_page_other` refuses another page |
| V5 | fixed | only owners of projects that have published are listed; question 6 and limit 19 say so |
| V6 | fixed | keys that signed are read live, so no date is needed for them; the owners' part says whether it is still so; the advice by dates is withdrawn |
| V7 | fixed | slug, owners' keys and each revocation are judged apart; `team` has two codes in place of `null` |
| V8 | fixed | a line break is taken in the stake and in why the team exists, and nowhere else |
| V9 | fixed | every address is listed on `publicPath`; `publicDataPath` asks for data; the tag is of the data alone |
| V10 | fixed | `PUBLIC_PAGE_BYTES` and `PUBLIC_PAGE_DEPTH` bind the giver and the reader; the one exception is said, with a refusal of its own |
| V11 | fixed | ids are digests of signed texts, the same wherever the copy is |
| V12 | fixed | where the pace holds the host nothing is recorded, and the answer says until when |
| V13 | fixed | an answer is kept only for the claim, address and slug it was asked for; the check begun last is the latest; a verdict of another address shows nothing |
| V14 | fixed | the stake states an effect outside; the name, logo and domain state none, with the reason |
| V15 | fixed | the history stays, since a package has one scope; choice 9 and the proposed fold now say plainly what private thing the scope holds |
| V16 | fixed | limits 3 and 17 to 22 |
| V17 | fixed | `readCase` names no code |
| V18 | fixed | all six reads are named |
| V19 | fixed | every doc comment is within 120 characters |

**Contract changes:** `OwnerKeyReader.owners`, `TeamIdentity.team`, `TeamKeys`, `writePublishedKeys`, `TextRefused`, `declareStake`'s weight, `DomainCheck`, `claimDomain` and `checkDomain`'s answers, `showMatterStake`, `publicPath`, `readPublicPath`, `CasesPage`, `FindingOpening`, `CasePage`, `FindingPage`, `DocketPage`, `EntryPage`, `FeedPage`, `writeFeed`, `readPulledPage`, `PublicPageMalformed`. New: `TeamKey`, `TeamUnrecorded`, `TeamUntold`, `DomainAsked`, `MatterStake`, `StakeNone`, `StakeUntold`, `PageTarget`, `PublicForm`, `publicDataPath`, `PUBLIC_PAGE_BYTES`, `PUBLIC_PAGE_DEPTH`, `BarShown`, `StrengthShown`, `PulledTarget`, `PublicPageTooLarge`, `PublicPageOther`. The reason of each is its finding's. No package's contract uses this one, so no notice is owed.

**Checks:** this package type-checks and Biome is clean on its folder. No test was run.
