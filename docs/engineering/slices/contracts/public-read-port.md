# `slice/public-read`: report of the contract round

22 December 2026, branch `claude/contract-public-read`.

## Done

- The package is scaffolded as the merged ones are: `contract.ts`, `CLAUDE.md` with its keys generated from the canon, `package.json`, `tsconfig.json`, `test/tsconfig.json`. The root `tsconfig.json` and the lock file name it. There is no `src/`: the round is a contract with no implementation, so steps 3 and 4 of the task (code, tests) do not apply.
- The contract covers the public door and its addresses, every public page as data and as an op, files and the feed, the checker's program and specification, the team's public face with its administrators' acts, the domain's check, the signing keys, the in-band stamp, and the reader of another team's pages.
- The choices, the 16 refusals and limits, what other packages must change and the 5 questions are in `public-read.md`.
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
- the domain: each verdict and reason, a redirect, the older file, a file too long, the pace holding the host, a change of the copy's address, and the retry times;
- the keys: one revoked, an owner who left, a project changing owners, a reader that cannot tell, and the text read back by `readPublishedKeys`;
- a captured HTML file and an SVG named as a picture are only downloaded;
- a hostile page for `readPulledPage`: nesting, size, another page's kind, a later format; markup in every text of a feed.

Old tests worth porting then: `public-read`'s `convert-fence`, `court-orders`, `public-path`, `published-address`, `door`, `docket`, `frozen`, `finding-page`, `group-fields`, `matter-stake`, `dates`, `lowercase`, `sampling`; and `instance-setup`'s on the name, domain, logo and stake. Case-file tests belong to `slice/publication`.

## Decisions and questions

16 choices and 5 questions, in `public-read.md`. Most worth a verifier's eye: the private history kept in the published scope (choice 9), what the key list says and leaves unsaid (choice 8, limit 7), and the rungs (choice 10).
