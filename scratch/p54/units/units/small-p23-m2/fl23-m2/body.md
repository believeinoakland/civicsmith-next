Units M, M2, J and L of the small repairs, with `claude/sm-b2-x` (unit X). It holds the branches `claude/sm-22-j`, `claude/sm-b2-x` and `claude/sm-22-l`; `claude/sm-22-k` is on `main` since 906.

The fault it waited for is mended: no key of an expunged table stays (item 925).

## What it does

Ten packages kept what they had read out of a document after it was expunged. Each now has a consumer made by `whenExpunged` of `kernel/passages`, each run before those beneath it, and `app/plane` registers them all.

- **`substrate/entities`, `people`, `organisations`, `ties`, `money`** (J, phases 37, 31, 32, 34, 33): references, resolutions, identifiers with their values, person facts, contacts, lines, placements and derived connections go. A money fact, a declared relation and an identity claim stay with ids and codes alone. A proposed match keeps its fields' names and no value.
- **`substrate/norm-binding`, `money-sums`, `obligations`** (L, phases 31, 31, 29): an adoption keeps its id without its passage, day and detail. A parameter loses its value with its passage, and the check says `shareSourceGone`. A duty adopted from the text of a law, a policy, a standard or a contract's clause stays (Bob, `qk8kzhwp1` and `qf6yh0hh1`; `te0cnm`), its passages without their places; every document of the contract's text counts, amendments too. Any other duty that cites the document is told once as gone.
- **`substrate/datasets`** (M, phase 28): a table's rows go with the last document that has a claim on them, and its declarations are emptied. The money facts written from it go by `expungeTableFacts`. A frozen table of uses goes with a document that alone states something in it.
- **`substrate/analysis`** (M, phase 27): a calculation that rests on the document, by whatever way, loses all it was computed over and came to; its question, terms, method, author and acceptance stay. `staleSince` tells it once, by the input that went, to whoever could see all that stood behind it.
- **No key of an expunged table stays** (M2, item 925). `substrate/datasets` gives each table a stand-in as it is first held, a digest under a secret of the team's copy (`tableStandIn`). As the table's last document goes, the stand-in takes the key's place in declarations, crosswalks, adoptions and draws; `substrate/analysis` and `slice/contradiction` name a table by it from the start. The keys of bindings, ingests and draws, the key of a table read through a crosswalk, and what `slice/contradiction` knew a conflict by are made so too.
- **`substrate/organisations`**: what is kept of a source's row whose line was expunged is a digest under a secret (`njqwzy8gz`).
- **Kept texts.** `substrate/entities` leaves out the references read in a text kept inside the team (X, `registerKeptReader`). What `substrate/analysis` keeps from a call is as 939 has it, which reached `main` first; what this branch had built of it is gone.
- **`substrate/obligations`**: `occurrencesFor` answers a duty's occurrences to a call of any class.
- **`app/plane`**: the six feeds of what went though a hold stood go to `slice/litigation-holds`. What picks a member's cures for the weekly list is in `src/cures.ts`, with a test.

## How it was checked

- After `main` was merged in with 939 and 944 (conflicts in `app/plane`, `analysis` and `datasets`), everything was type-checked, and `pnpm check` passed for `app/plane`, `edge/words`, `slice/export`, `slice/follow-readings`, `analysis`, `datasets`, `money`, `money-sums`, `ties` and `tools/world-analysis` (195 tasks). `slice/contradiction` and `organisations` passed before it. `ci` runs the rest.
- A blind check of M, which also read 6189da107 (J), L's last commits against Bob's answers, and b9f7806ae and ba1326916 of 871, found fourteen things. In 871 it found none. Thirteen are mended; the fourteenth, the key of an expunged table, is what M2 mends. `openAnalysisProposals`, which `nh2xfqeqs` names too, needed no change: it answers nothing to a caller who is not a member.
- The mends (5f6583d06 to 8d68c4b45) were then read whole by another worker, who found nothing more in them.
- M2 was read blind once (3f541c6c0), which found four things, all mended. The mends (88d55a766) and the merge had no blind check.
- X was read blind twice; what mended the second reading (b6e5be633) was read by no blind check.

**No case shows:** a confidential removal held up by a hold and tried again, a hold that lets one consumer go on and not another, or a whole copy of a team's put back, in `datasets` and `analysis`; `slice/contradiction`'s new digests by name; `staleSince` where every input still stands; money facts whose crosswalk alone goes; a revised duty as evidence; that detectors run anew; `TriggerItem.documents`; that declaring, revising, proposing and taking up a duty ask again as they write. These rest on reading and on `whenExpunged`.

## Known faults

None is open in what this changes. Of faults that `main` has already, and that it doesn't touch:

- `slice/find`, `slice/contradiction` and `slice/contradiction-acts` answer the assistant by whether a kept text names an entity (`referencesIn`, `5cajqx`). The merge raises a notice on each.
- What is removed once a document is expunged goes from a page with nothing told (`tnxf4b`; `nedtcxjvg` on `kernel/passages`, and `nyvvgkc2t`). It is so of every package that uses `whenExpunged`, and so of the ten that use it from here on, but for a calculation, which `staleSince` tells, and a duty, told once as gone. It was decided to be a unit of its own, after 935.

## Contract changes, and who must act

Whole in `docs/engineering/slices/port/owed/` `fl22-m.md`, `fl23-m2.md`, `fl22-j.md`, `fl22-l.md` and `flb2-x.md`. The merge raises six notices:

- `substrate/obligations` `occurrencesFor` -> `slice/plans`: call it in `readFrom` of `src/phases.ts` in the place of `occurrencesOf`.
- `substrate/obligations` `TriggerItem`, `TriggerSource`, `registerTriggerSource` (`documents`, optional) -> `slice/action`: name what an item's day or label was read from.
- `substrate/money-sums` `AmountCheck`, `contractChecks`, `flowChecks` (`shareSourceGone`) -> `ui/subjects`: say that the share's source is no longer held and that it may be stated again.
- `substrate/entities` `referencesIn` -> `slice/find`, `slice/contradiction`, `slice/contradiction-acts`: ask `keptFrom` where the assistant is answered by whether a document names an entity.

Nobody has to act on the rest:

- `substrate/datasets`: `DatasetsStart.money` and `.randomness`, `tableStandIn`, `TableSource.standIn`, `SeenThrough`, `countedThrough`, `datasetsExpungedUnderHold`; the comments of `TableKey`, `BindingKey`, `DrawKey`, `IngestKey`, `TableSourcesReader`, `startDatasets` and `DATASETS_READINGS`. Whoever starts it gives both here, and `slice/contradiction`, which alone reads the sources, takes the stand-in here.
- `substrate/organisations`: `OrganisationsStart.randomness`, given here by all who start it; the comment of `expunge`.
- `substrate/analysis`: `staleSince`, `startAnalysis`, `analysisExpungedUnderHold`.
- `substrate/entities`: `registerEntitiesExpunged`, `registerKeptReader`, `identifierStatedIn`; `addIdentifier` refuses `identifier_held` for one given again too; `resolutionsFor`, `concerns`, `namingDocuments` and `entitySeen` answer a member as before.
- `substrate/people`, `money`, `ties`, `norm-binding`, `money-sums`, `obligations`: what registers their consumers, and the feeds of what went under a hold, both taken up here. `OrganisationsProposal`: a match's `fields` are names.

## Technical decisions (text of a harvest map §6 item)

> **What the dimensions read out of an expunged document goes with it** (26 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). (1) What others point at stays with ids and codes alone. *Tradeoff:* a nearly empty row for each. (2) *Reading* of `5qbxm3`: rows of several documents or of none go by the whole store's hold. *Tradeoff:* any hold in the team delays a confidential removal of them. (3) What stands behind a calculation is noted by name as it is written and followed as it stands. *Tradeoff:* an expunging looks through every calculation; not measured. (4) A calculation is emptied whole. *Tradeoff:* what other documents gave to it goes too. (5) *Reading* of `m3nb22`: where several documents went between two runs, what was lost without a name is told only to whoever could see them all. (6) Money facts go once no adoption of their binding stands. *Tradeoff:* a table that another document still holds needs a new adoption. (7) A threshold read there goes with its passage, and no earlier one comes back. *Tradeoff:* a member states it again. (8) *Reading* of `te0cnm`: a duty that stays keeps the id of each document it cites in that text, and no place. *Tradeoff:* a revision has to cite a text that is held. (9) *Reading* of `8vc2p7`: `concerns` and `namingDocuments` say `membersOnly` to every caller that is no member. *Tradeoff:* the assistant hears it where nothing is kept. (10) *Reading* of item 925 (3): a table has its stand-in from the time it is first held, and whoever keeps something said of it names it so from the start, so nothing is swapped in other packages and no order of consumers matters. It is made with the number of the table's first declaration. *Tradeoff:* a table that comes in again after an expunging has another. (11) *Reading* of 925 (2): the stand-ins' secret leaves in no copy (`5871np`), since these marks are never made again to be compared; a copy put back draws its own. The secret of a removed line's source goes along in either kind of copy, marked for administrators, or a copy put back would write the line again. *Tradeoff:* whoever holds a copy can try which row it was. (12) A table read through a crosswalk names it by its stand-in. *Tradeoff:* its key is the same within one team's copies alone.

## Left open

- For the discussion session (technical, item 208): `5871np` says that neither kind of copy carries a secret, with one exception, and item 925 (2) sends along the secrets that marks are keyed by. Built by the newer ruling; recommended: `5871np` says so.
- Rows written before this keep what they held. No team's copy is installed; one kept from before would need a migration.
- `ui/subjects` still says that nobody has stated the share where its source is gone; the check is undetermined either way.
- Between a document's deletion and the consumer's first run, an identifier read from it is still answered, without its passage.
- A visit to an expunged table's row keeps that row's number, since a visit is never changed (`pygct7`).
- A purge that is no expunging leaves identifiers, person facts and lines as before.

## Notices

**Closes, each read:** `n3j4w5ps3`, `n0yvv2abf`, `nskt0cra0`, `nkx9tt3h6`, `nnkv475yw`, `nh6ngtmtb`, `nbpt7z43f`, `nm0cjpkhb`, `nr991nqsq`, `nyf25jxyw`, `n9451g4j7`, `n8zddmx2v`, `npgyc4c6c`, `nhetxnjj6`, `nmsnp2n9k`, `njqwzy8gz`, `np0cg8nfd`. With `np0cg8nfd`, four more on `vkn739`'s new sentence, `neh36vsrc`, `n9kde17j9`, `ndxj3sn5p`, `ngqw1g81r`, ask nothing of these packages: the sentence is about what is found and covered in what is published, and none of them publishes.

**Lands past, on packages it changes** (item 533), none of them touched here:

- `nq7gh8sab` (`substrate/analysis`, `addWorkbook`): a telephone number that only its column's heading names, in a workbook's cell; it rests on 945 and was raised as this landed.
- `n26b73pzg`, `nqahw480a` (`slice/citing`), `ne831swm0`, `nx8c354we` (`slice/question-reading`), `n175gtpax` (`slice/contradiction`), `nbtqrtpws` (`slice/contradiction-acts`): item 904, whether a conclusion is a finding against an office, a build of its own. These packages change here in what starts their tests, or in the names they keep of a table.
- `n04n9c37c` (`slice/case-drafts`) and `nrbc6ntyd` (`slice/export`): `vkn739`'s new sentence, for what is published; only their tests' start changes here.

The other notices that `canon notices --below` names are on packages this doesn't change, and stay with their own jobs.

**Questions for Bob:** none.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
