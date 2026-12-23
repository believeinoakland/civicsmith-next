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

`sdhvdk` asks for "a few hundred lines". `src/` is about 2,480 with its comments, and `compose.ts` about 1,090 of them, 325 being imports. It is starts and slots, one after another, and no rule. The door (505) and the lists (256) are most of the rest. It will grow with thirteen packages more. *Recommend* that the entry say "a table of starts and slots, with no rule", in place of a count.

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

**Not tested:** `failed` from inside the object; a drawn feed; `safe_view`, `safe_copy`, `waiting_view`, `picture` and `copy` over HTTP; the sign-in page's connection; the redactor, the spreadsheet engine and `ownNetwork`; the parts' report.

## Notices

`app/plane` and `e2e/journeys` have none. Read against the code, and needing no change here: instance `n18yza06p`, `n3f3f5akd`, `nqwehxy5x`, `nb2035v5j`, `n3dwwm8vr`, `nhkpzbp8f`; authority `nqrtjhc7a`, `nvxtz4cmm`, `nw2gtepgw`, `n3c15azyv`, `n4tse9mde`, `nbcr47gyk`, `nhs0g68yb`. **Left open:** authority `nn5n66949`: `zfxwwe` now speaks of a member leaving a project too, and I did not work out whether authority owes something for it.

## What the program refuses until others have code

Any AI work (no gate, no adapter); limiting an open document to projects (`rests_elsewhere`, four readers missing); expunging as confidential, and purging (no check of holds); a commitment in a policy (`text_origin_unreadable`). `OWED.md` rows on the composition root can go, but for what is given to packages without code.

## Questions

- *Perhaps Bob's:* does a member stay signed in after closing the browser? As built, no; the old program kept them. No ruling found. *Recommend* as built, for shared computers.
- *Technical:* `sdhvdk`'s size, above. Both packages' entries have no `implements` links, so their `CLAUDE.md` lists no keys.
