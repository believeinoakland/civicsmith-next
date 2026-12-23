# The composition root, and the first walks over the whole program

23 December 2026, branch `claude/e-plane`. Choices, tradeoffs and what others owe: [`../contracts/plane.md`](../contracts/plane.md). Nothing was deployed, no pull request opened, and the canon not folded.

## What was done

- **`app/plane`** (new, tier edges): every package with code, started as one program over one storage object: 42 with a declaration of their own, the record and the scheduler. It fills the slots they offer each other, registers readings, rebuilds, forgetters and resting readers, and binds the fleet, two R2 buckets, the watchdog and the door.
- **`e2e/journeys`** (new): the program bundled as a release would be and asked over HTTP in workerd. One walk of nine steps on one copy: claimed; a member let in; a file given, scanned, read, found and cited; a question concluded; a copy taken by `tool/team-copy` and put back into a second copy, where the founder gets in, reads the conclusion and finds the words again. The scanner is a stand-in. No browser, container, OCR or AI was run.
- **No queue exists.** No package declares a Cloudflare queue; work goes by feeds and the one alarm.
- **No check of the repository needed mending** for the new tier: none lists tiers.

## What the walk found, and nothing else had

1. With one project in the record, search and putting a copy back threw: no package binds the record in projects' scope until `slice/projects` has code. The root binds it.
2. `substrate/analysis` writes a row that travels as its consumer first fires, so no copy could be put back into a new Civicsmith. The root runs no clock before the claim.

## Size: over what the canon says

`sdhvdk` asks for "a few hundred lines". `src/` is about 2,590 with its comments, and `compose.ts` about 1,110 of them, 325 being imports. It is starts and slots, one after another, and no rule. The door (540) and the lists (256) are most of the rest. It will grow with thirteen packages more. *Recommend* that the entry say "a table of starts and slots, with no rule", in place of a count.

## Measured

On this shared machine, in workerd; limits read today at developers.cloudflare.com.

| | Measured | Limit |
|---|---|---|
| Script, minified | 5.5 MB (1.8 MB gzipped) | 64 MiB |
| Evaluating it (Node, parsing included) | 0.43 to 0.60 s | 1 s |
| Memory after a first start; after 120 calls | 27 MB; 23 MB | 128 MB |
| First start of a new object | 7.6 to 10.2 s | about 30 s, from memory and not re-read |
| Any later start | 0.26 to 0.41 s | the same |
| `own_facts`; an empty search | 4 to 5 ms; 20 ms | |

The first start is nearly all `kernel/store`'s migrations (`contracts/plane.md`, "What others must do"). These are figures of an almost empty record: a large file, a large record and Cloudflare's own machines were not measured. `subrequests` is set to 50,000, of 10 million allowed.

## Contract changes

| Item | Why | Users |
|---|---|---|
| `kernel/instance` `profilesReader`, `teamZoneReader` | the root is told to read both, and only ops answered them | `app/plane` |
| `kernel/authority` `coverReader` | organisations and case-drafts ask the root for it, and only an administrator's op answered | `app/plane` |

All added, none changed.

## Tests

Old: the 24 or so files of `plane`'s tests were listed and not read one by one; none was kept, since they drive the old wire and world. Its watchdog, its processor limit and its headers taken away at the entry were carried over from its code. Added: 8 for `app/plane` (4 in workerd), the walk, 1 for authority, 1 for instance. `turbo run typecheck test` passes on the four packages, and Biome is clean.

**Op names:** 894 ops in the packages with code, none held twice; a test holds it. Six pairs are foreseen in contracts without code (`contracts/plane.md`).

**Not tested** (as the fixes below left it): a drawn feed; `safe_copy`'s bytes, which need the scanner's container; the sign-in page's connection; a slot that takes several and was given too few.

## Notices

`app/plane` and `e2e/journeys` have none. Read against the code, and needing no change here: instance `n18yza06p`, `n3f3f5akd`, `nqwehxy5x`, `nb2035v5j`, `n3dwwm8vr`, `nhkpzbp8f`; authority `nqrtjhc7a`, `nvxtz4cmm`, `nw2gtepgw`, `n3c15azyv`, `n4tse9mde`, `nbcr47gyk`, `nhs0g68yb`. **Left open:** authority `nn5n66949`: `zfxwwe` now speaks of a member leaving a project too, and I did not work out whether authority owes something for it.

## What the program refuses until others have code

Any AI work (no gate, no adapter); limiting an open document to projects (`rests_elsewhere`, four readers missing); expunging as confidential, and purging (no check of holds); a commitment in a policy (`text_origin_unreadable`). `OWED.md` rows on the composition root can go, but for what is given to packages without code.

## Questions

- *Perhaps Bob's:* does a member stay signed in after closing the browser? As built, no; the old program kept them. No ruling found. *Recommend* as built, for shared computers.
- *Technical:* `sdhvdk`'s size, above. Both packages' entries have no `implements` links, so their `CLAUDE.md` lists no keys.

## Fixes, after the blind verification

[`e-plane-verify.md`](e-plane-verify.md): 18 findings, 17 fixed, one rejected in part (V17). Each fix has a test of the case the verifier found, but where a line says otherwise. The new tests were not run against the code before the fixes.

| Finding | | Why, and how |
|---|---|---|
| V1 | fixed | The later healing waits again while requests ended during its wait |
| V2 | fixed | A failed start is tried again, at most once in ten seconds; an alarm meanwhile throws, so the platform fires it again |
| V3 | fixed | `null` from a member reads as no answer |
| V4 | fixed | A `SEAL_KEY` that is missing, published or under 32 characters stops the start, as the contract said |
| V5 | fixed | The alarm is not set while the copy is nobody's or is being put back, whoever arms it |
| V6 | fixed | Each kind of file has its own fields, all judged before the package is asked |
| V7 | fixed | The alarm is healed after a request that failed too |
| V8 | fixed | The ids no longer held are left out once, for the view and the zone |
| V9 | fixed | The alarm is armed after a refusal at the door that left an attempt waiting |
| V10 | fixed | The build is read from a file of the interface's own (`Release.interfaceBuildAt`), and is `null` where none states it |
| V11 | fixed | The message is cut whole off the head of the stack |
| V12 | fixed | `after` with no producer is malformed. The timer starts after the checks and is cleared; no test sees the timer |
| V13 | fixed | The contract states what the door does, 410 and 451 among it; words alone, so no test |
| V14 | fixed | `AWAITED` is gone: a package with code that is not started fails, an import alone does not pass |
| V15 | fixed | The case is named for what it shows; a new test fails for any slot neither filled nor on its list of 31 empty ones. Which package will fill each was not worked out |
| V16 | fixed | Tests of all it names; `safe_view`, `waiting_view`, `picture` and `copy` are walked to their bytes, `safe_copy` to its refusal |
| V17 | in part | *Fixed:* why there is no kit is now said (`contracts/plane.md`, 17). *Rejected:* making the root smaller. `outside.ts` and `door.ts` hold the adapting of one contract to another and HTTP, which are nobody else's; the rest is starts and slots. The count is the canon's to change (above) |
| V18 | fixed | The comments say how things are, and the owed work stands in `contracts/plane.md` |

**Found on the way:** the platform dropped `content-length` from every file, so no download said its size. It is told now, and the walk checks it.

**Contract changes, `app/plane` alone:** `Release.interfaceBuildAt`, new and required (V10); what is said of statuses, of a failed start and of `NotStarted` (V13, V2). No package's contract uses them; `e2e/journeys`' entry gives the new field, and `dist/bundler` will.

**For whoever lands next:** `test/names.test.ts` fails once `slice/import`, `slice/docket` or `slice/registers` has code and is not started here. `ci` runs only what a change affects, so it may first fail in another pull request that touches `app/plane`. `fleet/agent` has code on `main` since this branch began, and is not bound here yet.

**Questions:** none new for Bob.
