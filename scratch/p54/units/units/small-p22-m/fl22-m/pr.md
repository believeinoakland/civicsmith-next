Units M, J and L of the small repairs, with `claude/sm-b2-x` (unit X). It holds the branches `claude/sm-22-j`, `claude/sm-b2-x` and `claude/sm-22-l`; `claude/sm-22-k` is on `main` since 906.

**A known fault is open, so this waits to merge** (items 481 and 525): the first under "Known faults".

## What it does

Ten packages kept what they had read out of a document after it was expunged. Each now has a consumer made by `whenExpunged` of `kernel/passages`, each run before those beneath it, and `app/plane` registers them all.

- **`substrate/entities`, `people`, `organisations`, `ties`, `money`** (J, phases 37, 31, 32, 34, 33): references, resolutions, identifiers with their values, person facts, contacts, lines, placements and derived connections go. A money fact, a declared relation and an identity claim stay with ids and codes alone. A proposed match keeps its fields' names and no value.
- **`substrate/norm-binding`, `money-sums`, `obligations`** (L, phases 31, 31, 29): an adoption keeps its id without its passage, day and detail. A parameter loses its value with its passage, and the check says `shareSourceGone`. A duty adopted from the text of a law, a policy, a standard or a contract's clause stays (Bob, `qk8kzhwp1` and `qf6yh0hh1`; `te0cnm`), its passages without their places; every document of the contract's text counts, amendments too. Any other duty that cites the document is told once as gone.
- **`substrate/datasets`** (M, phase 28): a table's rows go with the last document that has a claim on them, and its declarations are emptied. The money facts written from it go by `expungeTableFacts`. A frozen table of uses goes with a document that alone states something in it.
- **`substrate/analysis`** (M, phase 27): a calculation that rests on the document, by whatever way, loses all it was computed over and came to; its question, terms, method, author and acceptance stay. `staleSince` tells it once, to whoever could see all that stood behind it.
- **Kept texts.** `substrate/analysis` gives a caller who is not a member no words of a table, a passage or a workbook's file kept inside the team (`membersOnly`, or `not_a_session`). `substrate/entities` leaves out the references read in such a text (X, `registerKeptReader`).
- **`substrate/obligations`**: `occurrencesFor` answers a duty's occurrences to a call of any class.
- **`app/plane`**: the six feeds of what went though a hold stood go to `slice/litigation-holds`. What picks a member's cures for the weekly list is in `src/cures.ts`, with a test.

## How it was checked

- `pnpm check` of `datasets`, `analysis`, `entities`, `obligations`, `app/plane` and `tools/world-analysis` passed on 8d68c4b45 (183 tasks). After `main` was merged in (937, 934; no conflict), `pnpm check` of `money` and `money-sums`, which both sides changed, passed (32 tasks). `ci` runs the rest.
- A blind check of M, which also read 6189da107 (J), L's last commits against Bob's answers, and b9f7806ae and ba1326916 of 871, found fourteen things. In 871 it found none. Thirteen are mended; of the fourteenth a part is mended, and the rest is the first fault below. `openAnalysisProposals`, which `nh2xfqeqs` names too, needed no change: it answers nothing to a caller who is not a member.
- The mends (5f6583d06 to 8d68c4b45) were then read whole by another worker, who found nothing more in them.
- X was read blind twice; what mended the second reading (b6e5be633) was read by no blind check.

**No case shows:** a confidential removal held up by a hold and tried again, or a team's copy put back, in `datasets` and `analysis`; money facts whose crosswalk alone goes; a revised duty as evidence; that detectors run anew; `TriggerItem.documents`; that declaring, revising, proposing and taking up a duty ask again as they write. These rest on reading and on `whenExpunged`.

## Known faults

1. **Open, in this unit: the key of an expunged table stays.** It is a digest of the table's cells, and stays in `data_table` and in every row that names the table (adoptions, draws, crosswalks, calculations). `whenExpunged` asks that each id that is a digest of what was read go, and items 521 and 921 read `d5kpaf` so: whoever can read the store can test a guess at a small table. `tableSources` promises to answer by that key, so that `slice/contradiction` can remove what it keeps of the table; the two promises can't both be kept as they stand. No tombstone holds the key, but for rows held before each kept the number of its declaration, and nothing is installed.
2. In packages this doesn't change, over kept texts: `slice/find`, `slice/contradiction` and `slice/contradiction-acts` answer the assistant by whether a kept text names an entity (`referencesIn`). The merge raises a notice on each.

## Contract changes, and who must act

Whole in `docs/engineering/slices/port/owed/` `fl22-m.md`, `fl22-j.md`, `fl22-l.md` and `flb2-x.md`. The merge raises six notices:

- `substrate/obligations` `occurrencesFor` -> `slice/plans`: call it in `readFrom` of `src/phases.ts` in the place of `occurrencesOf`.
- `substrate/obligations` `TriggerItem`, `TriggerSource`, `registerTriggerSource` (`documents`, optional) -> `slice/action`: name what an item's day or label was read from.
- `substrate/money-sums` `AmountCheck`, `contractChecks`, `flowChecks` (`shareSourceGone`) -> `ui/subjects`: say that the share's source is no longer held and that it may be stated again.
- `substrate/entities` `referencesIn` -> `slice/find`, `slice/contradiction`, `slice/contradiction-acts`: ask `keptFrom` where the assistant is answered by whether a document names an entity.

Nobody has to act on the rest:

- `substrate/datasets`: `DatasetsStart.money`, `SeenThrough`, `countedThrough`, `datasetsExpungedUnderHold`.
- `substrate/analysis`: `AnalysisStart.keptFrom`, `membersOnly` on `Calculation` and `Workbook`, `not_a_session` on `trialEvaluation`, `suggestResolution`, `exportCalculation` and `readWorkbook`, `staleSince`, `analysisExpungedUnderHold`.
- `substrate/entities`: `registerEntitiesExpunged`, `registerKeptReader`, `identifierStatedIn`; `addIdentifier` refuses `identifier_held` for one given again too; `resolutionsFor`, `concerns`, `namingDocuments` and `entitySeen` answer a member as before.
- `substrate/people`, `money`, `ties`, `norm-binding`, `money-sums`, `obligations`: what registers their consumers, and the feeds of what went under a hold, both taken up here. `OrganisationsProposal`: a match's `fields` are names.

## Technical decisions (text of a harvest map §6 item)

> **What the dimensions read out of an expunged document goes with it** (26 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). (1) What others point at stays with ids and codes alone. *Tradeoff:* a nearly empty row for each. (2) *Reading* of `5qbxm3`: rows of several documents or of none go by the whole store's hold. *Tradeoff:* any hold in the team delays a confidential removal of them. (3) What stands behind a calculation is noted by name as it is written and followed as it stands. *Tradeoff:* an expunging looks through every calculation; not measured. (4) A calculation is emptied whole. *Tradeoff:* what other documents gave to it goes too. (5) *Reading* of `m3nb22`: where several documents went between two runs, what was lost without a name is told only to whoever could see them all. (6) Money facts go once no adoption of their binding stands. *Tradeoff:* a table that another document still holds needs a new adoption. (7) A threshold read there goes with its passage, and no earlier one comes back. *Tradeoff:* a member states it again. (8) *Reading* of `te0cnm`: a duty that stays keeps the id of each document it cites in that text, and no place. *Tradeoff:* a revision has to cite a text that is held. (9) *Reading* of `8vc2p7`: `concerns` and `namingDocuments` say `membersOnly` to every caller that is no member. *Tradeoff:* the assistant hears it where nothing is kept.

## Left open

- `ui/subjects` still says that nobody has stated the share where its source is gone; the check is undetermined either way.
- Between a document's deletion and the consumer's first run, an identifier read from it is still answered, without its passage.
- A visit to an expunged table's row keeps that row's number, since a visit is never changed (`pygct7`).
- A purge that is no expunging leaves identifiers, person facts and lines as before.

## Notices

**Closes, each read:** `n3j4w5ps3`, `n0yvv2abf`, `nh2xfqeqs`, `nskt0cra0`, `nkx9tt3h6`, `nnkv475yw`, `nh6ngtmtb`, `nbpt7z43f`, `nm0cjpkhb`, `nr991nqsq`, `nyf25jxyw`, `n9451g4j7`, `n8zddmx2v`, `npgyc4c6c`, `nhetxnjj6`, `nmsnp2n9k`, `np0cg8nfd`. With `np0cg8nfd`, four more on `vkn739`'s new sentence, `neh36vsrc`, `n9kde17j9`, `ndxj3sn5p`, `ngqw1g81r`, ask nothing of these packages: the sentence is about what is found and covered in what is published, and none of them publishes.

**Lands past two on packages it changes**, each a flaw it doesn't touch and that needs a slot of its own for kept texts: `ny5j1sk55` (`substrate/money`: the quoted words of a figure's standing) and `nec5t75vb` (`substrate/ties`: `connectionsOf` and `asserted`). The other notices that `canon notices --below` names are on packages this doesn't change.

**Questions for Bob:** none.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
