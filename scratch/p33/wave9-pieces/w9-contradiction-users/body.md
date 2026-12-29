The first job of contradiction's family ("In what order", 1, of `docs/engineering/slices/port/owed/w9-contradiction-contracts.md`), while the code of `slice/contradiction` still stands whole. No promise changes and nothing a member meets.

**What it does**

- `slice/contradiction-acts` has its declaration, its readings, which name no table yet, a start that is given `slice/contradiction`'s handle and answers it as its own, and its handle's type. It passes on the nine items that move up as well: `RespectUnknown`, `CandidateClosed`, `CandidateTakenUp`, `SideNotHeld`, `NotStanding`, `RecommendationUnknown`, `PAIRING_KEYS`, `EvidenceAsked`, `CONTRADICTION_REBUILD`.
- `tools/world-contradiction`, new: `startContradictionFamily`, the one starter of both for tests' worlds. It registers `contestedReader` and `restingReader`, answers `contradictions` and `acts`, and has the lists `CONTRADICTION_FAMILY` and `CONTRADICTION_FAMILY_RESTING`. It stands in `pnpm-workspace.yaml`, `biome.json` and the pattern of `ci.yml`.
- `tools/world` and the tests' world of `slice/docket` start the family by it. No case is changed.
- `app/plane` calls the second start, and has the package in its lists of packages and of readings.
- `ui/feed` and `tools/template` name the new starter among what their tests read, since they start by `tools/world`.

**How it was checked.** `pnpm check` of `slice/contradiction-acts` and `app/plane`, then of `slice/docket` and `ui/feed`: all passed. `edge/words` and `tools/template` type-check. No standing test starts contradiction by `tools/world`, so its new starter was run once by hand, through the world of `tools/template`, with contradiction named in `resting`; that change isn't in the branch. No test is added.

**Contract changes, and who must act.** `slice/contradiction-acts` alone: the declaration, the readings and the start are new, nine items more are passed on, and `ContradictionActs` is the type it was. Nobody must act. `canon merged --dry-run`: the merge would raise no contract notice.

**Technical decisions, as the text of an item of harvest map §6**

> **`slice/contradiction-acts` is started before its code moves, and tests start contradiction's family by one starter** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; a reading marked, and none of it Bob's words). The first job of the family, for items 525, 528 and 529. (1) The start is given what its paper names and can be given truly today, and contradiction's handle, which it answers as its own. Left out until the code lands: `acting`, which `slice/contradiction` doesn't answer yet; and `work`, `items` and `opener`, since a kind is bound to the package that receives or produces it, and a question belongs to the package that opened it, and that is `slice/contradiction`. *Tradeoff:* the start gains these fields at the landing, inside `app/plane` and the starter alone. (2) `startContradictionFamily` of `tools/world-contradiction` registers the two readers itself, where `startQuestionFamily` leaves that to the world. What rests on a document is registered only where the world names the package in `resting`, the list it gave capture, since a world of `tools/world` may leave it out. *Tradeoff:* a world hands that list over twice. (3) A world gives the starter `safety` already, which only the landing uses, so that no world changes then. (4) *Reading:* the starter has no list of readings, unlike that of inquiry's family, since neither world that takes it makes an export.

**Left open.** What the landing of the two pieces still does, by name, is in `docs/engineering/slices/port/owed/w9-contradiction-users.md`, "Owes".

**Notices.** Closed by this pull request, each raised by the fold that divided the family's entries and asking nothing of the code: `n0yspaf7k`, `n2np8e0hf`, `n3nrvtyhv`, `nacsfa7gs`, `nf1vh3zbq`, `npc5fezxp`, `nszz8nbwj`, `nwh14p7bs`.

`canon notices --below` names others, and the branch touches none of what they speak of:

- `slice/docket`, whose tests' world alone changes here; all are wave 10's: `n0hpsbvde`, `n94a77hjq`, `nyfgf1s8y`, `ng4reptpa`, `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `n74nm8zmk`, `nrfdfpwrn`, `n5e0wt0r1`, `naw8jef0m`, `ng6t9m0y6`, `nv5nq3h98`, `n5cqa3wqb`, `nab5ntm9r`, `ne7b6y98g`, `nj9dh2yzk`, `nmkxs8sep`, `nc11kfe82`, `ngn8kckds`, `nk6kedcxf`, `ntsgh90b4`, `nvctm8q8h`, `n6qvcnjc7`.
- `slice/contradiction`, not changed here; they wait for the landing of its code: `n0febwv3y`, `np4yqcjs2`, `nvjy63jwf`, `n8r6sp0a0`.
- On packages that the changed ones only use, each with its own job: `slice/inquiry` `nsebscrpg`, `nh6bnf90p`, `nc31fb0qs`, `n67v3w6ae`, `np5jffa8d`; `substrate/entities` `nxztk9rnq`; `intake/capture` `nee07ts06`, `n37hemscx`, `nv22nhc78`; `intake/sources` `n4hm1vaqs`; `slice/publication` `nsge677kq`, `n66wnxbqy`, `n8a83rg7f`, `n2vk7fsz0`, `n4v0831jb`, `njm2e91yz`, `n7h0qgxn4`; `slice/case-document` `nacsc5zn1`, `npm2gc6pc`; `slice/case-facts` `njmxs004w`; `kernel/provenance` `nc81j0dzq`, `nzc2vycb5`; `slice/looks` `npn44n0kg`; `slice/public-read` `njxj772mg`, `nacj7yq2f`; `slice/case-drafts` `nk27zmq85`; `slice/export` `n3f7kadte`, `ng9whkjat`, `nmdz5sztv`; `slice/operations` `naj2pg6qt`; `slice/restore` `n049b2t3n`, `neqnpx95g`.

**Known faults** of this unit: none. **Questions for Bob:** none.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
