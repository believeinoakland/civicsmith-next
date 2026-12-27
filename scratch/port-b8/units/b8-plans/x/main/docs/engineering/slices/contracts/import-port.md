# `slice/import`: report of the contract round

22 December 2026, branch `claude/contract-import`. Contract only: every item is declared, none is bound. The package type-checks and Biome is clean on it. No test was run or written (`RULES.md` 6).

**Done.** The package was scaffolded (it did not exist; its entry `vesff0` did, so none was made): `contract.ts` (about 1,660 lines), `package.json`, the two `tsconfig.json`, `CLAUDE.md` with its 12 keys, the root `tsconfig.json` reference and the lockfile. The notes are `import.md`: 38 points a member would meet, 11 choices of structure, what others must change, the folds.

**Canon.** Not folded. The 107 entries cited in the contract carry their titles as they stand today.

**Notices.** None open on this package. No other package was changed, so none of theirs were taken.

**Old tests, for the code's round** (listed by name and by their requirements, not read whole or run):

- *Keep, by behavior:* `import`, `accept`, `withdraw-op`, `flags`, `watch`, `reads`, `regrade`, `rerun`, `matter-stake`, `imported-list`, `calculations`, `g50-import`, `real`; of `accepted-work`: `legs` (now `slice/inquiry`'s), `moves`, `flags`.
- *Drop:* `words`, `voice`, `names`, `declared-ops`, the `fixtures-*` files, `group-fields`' shape checks, `accepted-work`'s `registration` and `promotion`.
- *New:* copies that disagree; a link brought in with an archive unwritten, broken off, or withheld; a forged docket (each `EntryFault`); a withdrawal by an unlisted key; an acceptance suspended and resumed; a hidden project's rerun answered as unknown; a stop at every step of each consumer.

**Contract changes elsewhere:** one, made at the landing (below). Those needed before the code are in `import.md`: `kernel/store`, `kernel/provenance`, `intake/fetch`, `intake/capture`, `slice/public-read`; and, for what a case discloses, `slice/case-document`. Their users, by `grep` over contracts and `src`:

| Item | Used by |
|---|---|
| `FileKind`, `NamedBytes` | `slice/export` |
| `DirectingActKind`, `ImportedEdition` | `intake/fetch` (with code), `intake/capture` |
| `readPulledPage`, `PulledPage` | none but its own tests; this package |

**Decided.** See `import.md`, "Decided by the session" (16 to 38) and "Choices of structure". Those a second reader should weigh first: 17 (copies that disagree), 24 (a suspended acceptance), 31 (a court order on the publisher), and structure 1 (no kernel project).

**Questions.** None for Bob. Technical, each with what the contract does meanwhile:

1. `c0y74n` is open in the canon and answered by Bob's DEC-96 of 1 October 2026. *Recommend* closing it by that. *Now:* as he ruled.
2. `zp4ajy` says regrade is yet to be built; it is, in the checker. *Recommend* closing it.
3. `ds9cqz`: a hold-off before filling from another instance. *Recommend* none.

**Not read.** The old sources but for the head of `case-import`; the old tests' names alone. Behavior comes from the requirements of both modules, read whole, and Bob's decisions DEC-92, 96, 101, 112, 116, 236 and 374. Of the contracts it rests on, `tool/case-checker` to its opened seals, the slots and readers of the others and the items named. The contracts written beside this one were not seen. The blind check is `import-verify.md`; what came of it is below.

## Fixes

After the blind check (`import-verify.md`, 31 findings): 31 fixed, none rejected. Each was read against the canon and the contract first. No code exists, so no behavior could be tested; where the types can hold a fix, `test/contract-types.ts` does, and the type-check fails if it is undone (V1, V3 to V7, V9, V11 to V13, V20, V24, V25). The rest are promises in words, for the code's tests.

| Id | | Why, and how |
|---|---|---|
| V1 | fixed | `PublisherShown` on every edition, finding and answer to a case; what is not shown (`Caveat`) is a gap that acceptance must state, and `acceptedWork` carries it. Not refused: `ba6par` accepts what is disclosed |
| V2 | fixed | `of_an_edition` asks for an edition of this very case, signature holding, `shown` to be the team's |
| V3 | fixed | The check says the address asked and who gave it; a key listed at the file's own address is `address_of_the_case`, which shows nothing. `checkAgain` takes an address, so a member can put it right |
| V4 | fixed | `published` is `null` for a finding beneath, which can't be accepted (`only_beneath`) |
| V5 | fixed | `withdrawAcceptance` answers no `seen` |
| V6 | fixed | `applied` is out of the history; the tombstone stands where the statement is |
| V7 | fixed | `takenBack` on `new_edition` alone; an entry that takes back a withdrawal is refused `takes_back_nothing` |
| V8 | fixed | What is taken back is raised no longer, its To-do leaves, and the move is told again in the feed |
| V9 | fixed | A gap found later is raised (`unstated`, `gap_not_stated`); `keepAcceptance` states it; `acceptedWork` answers `null` for words nobody gave |
| V10 | fixed | Each edition has its own id, which a leg names; the cascade starts from it, for the two events `aef3q8` lists. The rest goes by the feed |
| V11 | fixed | Places for a docket entry, with the moves drawn from it, and for what the publisher says of itself. File names are dropped when a bringing in ends |
| V12 | fixed | An application has an id, by which it is taken off and expunged |
| V13 | fixed | `addFile` and `putPiece` refuse `capability_missing`; `stopWatching` is a named exception. `creditAcceptance` is gone (V25) |
| V14 | fixed | Filed by itself only where `shown`; otherwise by `fileMaterials`, with a reason, and the provenance says so (`kernel/provenance` must change) |
| V15 | fixed | Editions share a project only where one key signed both or each is `shown` (`one_publisher_not_shown`) |
| V16 | fixed | A newer edition brought in beside raises the older one's acceptance; one kept apart raises nothing |
| V17 | fixed | A signed text not the manifest's is refused (`document_altered`); a sound file takes an altered one's place |
| V18 | fixed | `NotCome` says why, by file and by gap: withheld with the order, unreachable, over a limit, not sent, removed here |
| V19 | fixed | The 1,000 bounds what a member sends |
| V20 | fixed | Counts, with paged `importedCheck`, `importedGaps` and `importedEditions`; missing files are one gap for each part and cause; a page may hold fewer |
| V21 | fixed | `edition_expunged` everywhere, the tombstone in `importedCase`; the id stays, so a leg resolves; brought in again only knowingly (`again`) |
| V22 | fixed | One name everywhere, the other team's question id (`ImportedFindingId`, `FindingAsked`); the document's key only in the checker's answers |
| V23 | fixed | Shown as not bearing, and not weighed; taken off by its id whatever its statement's state (`takeOffStatement`, `application_unknown`) |
| V24 | fixed | Required: Bob ruled that accepting asks it (DEC-96 (1)) |
| V25 | fixed | Chosen in the act and never `null` (`g7jv8z`); a member changes it by withdrawing and accepting again |
| V26 | fixed | `BRINGING_PAUSED`, a To-do for nobody yet |
| V27 | fixed | `entries_gone`: not a whole reading |
| V28 | fixed | The first reading's entries are told in one item |
| V29 | fixed | (a) `not_published_by_us`, told to the member. (b) the caveat `rests_on_ours`, which acceptance states and a case discloses |
| V30 | fixed | Each code has one declaration and its meaning; the page codes come from `slice/public-read`; `GapStated` is what the acts take |
| V31 | fixed | The words are gone from the comment |

**Contract changes.** All in this package, which no other contract imports (`grep` over `packages/*/*/contract.ts`: only a comment in `slice/inquiry` names it), so no notice is owed. Ops added: `importedEditions`, `importedCheck`, `importedGaps`, `fileMaterials`, `takeOffStatement`; removed: `creditAcceptance`. Now asked of others too: `kernel/provenance` (`ImportedEdition` says whether the publisher was shown; `intake/capture` takes it) and `slice/case-document` (`AcceptedWork` has a place for the caveats; users by `grep`: this package and `slice/case-document` itself).

**Left as it is.** `slice/inquiry`'s check that no question rests on itself can't see through another team's case; the caveat of V29 is what tells a member.

## Landing

22 December 2026. `origin/main` merged in without a conflict; the whole tree type-checks.

- **Made here:** `kernel/store` has the file kind `imported`, with its tests (173 pass, that package's alone). It is new beside the others and changes none of them, so its users need nothing.
- **Left listed, with why:** `kernel/provenance` and `intake/capture`, which the capture unit is changing now; `intake/fetch` (a directing act of the new kind comes with provenance's); `slice/public-read` (reading the case's page) and `slice/case-document` (a place for the caveats), which are more than small; `NamedBytes.files` with `slice/export` and `slice/restore`.
- **New since the contract was written:** `mtb4xp`, an edition deleted by its publisher. What this package does then is in `import.md`; it waits for `slice/publication`'s docket entry.
- **Corrected afterward, with harvest map §6 item 358:** a flag was seen by every member, against DEC-96 (2). It is seen by those who may see the work that cites the edition, and by who raised it (`Flag`, `EditionSeen`, `EditionMoved`, `FlagNotOpen`, `clearFlag`, `importHistory`, `acceptedWork`, `importChangesAfter`; words alone). *Tests the build owes:* a flag by a hidden project's member read by one who sees no citing work, field by field as if there were none, `flagged`, `seen`, the history and the refusals among them; the same once a question they see cites the edition; a preparer given every open flag.
- **Notices:** none open on this package.
- **For Bob:** nothing, so there is no `FOR-BOB-import.md`.

## Technical decisions, as text for a harvest map §6 item

> **Importing another team's case** (22 December 2026, decided by the session under Bob's delegation, items 208 and 243; `../engineering/slices/contracts/import.md`, which holds every other point with its tradeoff). (a) *One read-only project for each case, all its editions in it; copies that disagree are kept apart, each naming the other* (`ctgmk2`). *Tradeoff:* two projects for one case until somebody looks, against a forged copy that keeps the true one out. (b) *It is no project of the kernel's.* *Tradeoff:* a second list to show, against a read-only kind every package must refuse. (c) *Flags follow Bob's answer of 1 October 2026* (`c0y74n`, DEC-96), who sees them included. (d) *An acceptance is suspended while a later check says its finding did not recreate* (`hb48e3`). *Tradeoff:* a question's answer turns undetermined with no member's act. (e) *One watch for a case, read once a day* (`pvj60k`). *Tradeoff:* a day's delay, against asking the publisher once for each member. (f) *A court order on the publisher does not empty this team's copy* (`0dzqr5`). *Tradeoff:* we may show what they no longer may, against obeying an order never addressed to us; Bob's words in item 351 (a) agree. (g) *Files of imported cases have a store of their own* (`kernel/store`, file kind `imported`). *Tradeoff:* a document is stored twice.
