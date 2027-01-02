# The middle layers, and the flaws above them

30 December 2026, about 04:00 UTC, origin/main at a632f5adb. By a worker of Port B #16, by reading alone: nothing run, changed or closed. Paths are under `packages/`, in the notice's own package where none is named. Sizes are guesses of lines, tests among them. "The joint" is claude/ui-action (e0ca36cad), Port's, with 1240 in it; "joint-36" is claude/br-joint-36 (a98c35306), Port's next.

**There is almost nothing here.** `intake`, `fleet` and `edge` have 7 open notices in all: 3 are fleet/agent's (Arch's), 3 are one entry that waits for a design, and 1 is a sentence on a screen of Port's. Of the 23 flaws above, 4 are on packages of ours, and none of these needs code now. A fifth, `n98e54kzd`, is on a package of Port's and needs code of ours beneath it.

| Verdict | Ours: middle | Ours: flaws above | Port's flaws above |
|---|---|---|---|
| MET ALREADY | 0 | 0 | 0 |
| IN A BRANCH | 0 | 2 (`npp6kxhdv`, `ny9m7gf7q`) | 15 (9 in the joint, 6 in joint-36) |
| FLAW TO MEND | 1 (`nebxk0z4n`, best by Port) | 1 (`n98e54kzd`: its lower half ours, its upper half in Port's packages) | 3 |
| SMALL CHANGE | 0 | 0 | |
| WAITS | 3 (`a6fgd0`) | 2 (`nn913fa1k`, part of it in 1254; `nnmmqe64a`) | |
| WHOSE? | 0 | 0 | |

Nothing can be closed now.

## Flaws

| Id | Package | Key | Asked, beside what the code does | Verdict | Size; paper; others with it |
|---|---|---|---|---|---|
| `n98e54kzd` | slice/norm-answers | stoodFor | Of an act known only to a month or a year, whether a rule was in force, was overridden, or stood beside another law is asked on the first and the last day alone, and the answer is firm where the two agree: a rule overridden from April to June reads in force "in 2024", and the outcome may be "not followed". On main src/list.ts:450-496, src/for-above.ts:239, src/then.ts:130. **The joint mends whether the rule *binds*, and nothing of the rest:** there `stoodThen` still asks `inForce` on two days (src/list.ts:465-478), as do `lawTold`, `overridingOn` and `normThen` (src/then.ts:176-183) | **FLAW TO MEND, the first of these:** a breach may be stated of an act on whose day the rule asked nothing. The handover gives it to us; worker.md forbids us slice/norm-answers. So **two halves: beneath ours, above Port's** | Beneath, 120 to 180 in **substrate/norms**: a read of the days on which `inForce` may turn, for a norm and a portion. Most stands already, inside the package: `turns` (src/inforce.ts:330) gives those of a version, and `heldOver` (:351) reads a stretch by them. What is missing is a portion's relations, its overrides, what ends each and what displaces the one that overrides. Above, some 150 in slice/norm-answers, and **slice/determinations, which the notice doesn't name**: src/forces.ts:34 (`datesOf`) keeps by two days what an outcome rests on. The notice says slice/case-checks has the like; its src/bound.ts asks by `daysToAsk` in the joint. **A new contract item: a short paper.** The contract has 99,402 bytes of 100,000: shorten first. Hides nothing. Any answer becomes less firm, never firmer |
| `nn913fa1k` | app/plane | UNASKED | Nine kinds of work can be asked for by nobody, so nothing proposes amounts, dates, rules, duties, powers, people or lines. src/asked.ts:367-373; none of the five packages calls `askForWork` | **Partly IN A BRANCH, 1254:** a tenth, office acts, can be asked for there, and the comment, untrue on main ("a run is started for directly"), says there that nobody can ask. **The rest WAITS:** the handover puts it after the first walk (part C), and until then nothing is wrong, only unbuilt. It is entered as a flaw all the same: **ask Arch to say so, as it did of `nk11dd1v5`** | By 5e's reader (b15-assist-acts/read.md, 3): rules first (330 lines, the only page that stands), then dates (time's contract has 99,974 bytes), then duties with powers, then people with lines; amounts later; the match of two people never (Arch folds that at `m3dd1t`). **One cause with 1261, by order:** each new asking opens the way for more free words, and money, obligations and norm-binding stand in 1261's table. So no new asking before that package has 1261's part |
| `ny9m7gf7q` | slice/docket | HomeDetailsPrinted | On a docket nobody can say where anybody can get a document. contract.ts:362 has four answers and not that one; src/bars.ts:249-265 | **IN A BRANCH, the joint** (item 1250): `is: "public"` with `where`, who said it told before signing (`publicSaid`, src/held.ts there; `publicBy` of `placeEntry` in slice/docket-signing); slice/docket-inbox takes it. It is in Port's ids.txt | Nothing for us. `6mfsp9` says "Not built yet" of it: Arch folds that when the joint lands. Not of one cause with 1264: that is what a covered copy still tells |
| `npp6kxhdv` | slice/registers | rowsMovedAfter | A removed row is told under one id alone. src/barring.ts:153, :192 | **IN A BRANCH, 1294**: `tellRemoved`, src/barring.ts there, tells each id by `into_row`, from both places. It is in that list of ids | Nothing left |
| `nnmmqe64a` | slice/ai-catalog | AskedBy | The signed list has no place for a protocol: added words by model and kind of work, each with a version. contract.ts:333-336 | **WAITS, by Arch's word** (30 December, in the handover): with the measurements, once a model is shown to need words of its own; something unbuilt, no fault. Its other half is `n7hc53vkf` | docs/engineering/slices/port/owed/protocols.md. A changed contract, drawn first |
| `nebxk0z4n` | edge/words | ScreenWordKey | Four sentences on a case's screens were wrong. Three are right on main (src/words/screens.ts:12017, :12185; src/words/codes/slice-case-judging.ts:83), and `calculation_undisclosed` goes with joint-36. The last, "An owner prepares the case and signs it." (screens.ts:12738; shown at ui/case src/ceremony-sign.ts:486), stands so in every branch | **FLAW TO MEND, by Port:** its plan leaves it to 14b, after units 12b and 13. But from the joint on every owner must agree, so the sentence becomes untrue of the program too. Ask Port to put it into joint-36 | 1 line: "Every owner agrees to the case, then one of them signs it." No contract, no paper, no new case (ui/case test/ceremony.test.ts:165 goes by the key) |

**One more, which no notice says yet** (told in low.md, and Arch gave the rule for it): slice/answer-check src/figures.ts:187-193 takes "3 March" out of "page 3 March 17". Ours, slice/answer-check alone, 40 to 60 lines, stricter only, no contract. Raise it and mend it together.

**New in the low layers since low.md:** `ndcgpp9s7` (kernel/work, `registerRunQuestions`), item 1261 itself. It closes last of all, once every package asks.

### fleet/agent: Arch's, for completeness

- `n0tbg9zbq` (flaw, 7zhxq4): a run with one model may be refused, since what stands before a returned thinking block changes: empty texts dropped (src/adapters/messages.ts:205), and `max_uses` of the search by what is left (:94, :108). Not tried; before members can use that model, and the walk doesn't need it. slice/assistant src/desk.ts gives the number of searches, so a mend may reach one of ours.
- `n7hc53vkf` (flaw, instructionsFor): the other half of `nnmmqe64a`; waits with it.
- `n4m3khrpp` (requirement, fxg4qc): poor pages; waits with `nrevdhwvp` of low.md.

## By package, bottom up

| Id | Package | Kind, key | Asked, beside what the code does | Verdict | Others with it |
|---|---|---|---|---|---|
| `n2kq37rra` | fleet/ocr-worker | requirement, a6fgd0 | A scanned page that seems to hold a table is read by the team's AIs too, and the readings are compared figure by figure. The worker gives words, lines and how many were legible (contract.ts:87, :112-116, :143) and says nothing of a table | **WAITS**: items 1120 and 1122, a design first, after the walk; Arch says who draws it. The entry says itself that how to tell a table is still to be tried | found/images `n45rm6ksy`, found/reading `n1xepga2c` and the two below; one worker, all five. Beside them the settings (`y830vm`: kernel/members, slice/ai-use, ai-accounts, ai-catalog, ui/settings), kernel/work `nd8q50g4p` and fxg4qc |
| `ny64mq0yw` | intake/acquisition | requirement, a6fgd0 | It would ask the AIs beside the OCR worker as it goes through a document. It asks the OCR worker first, and a model where that isn't there or didn't read (contract.ts:494-501, :525-534, :719) | **WAITS**, the same | |
| `nh2b3mcp7` | intake/text | requirement, a6fgd0 | It would hold several readings of a page, and what differs for a member to settle, and warn where no AI reads. It holds one reading, marked partly legible or not (contract.ts:340-380), and warns of nothing in tables | **WAITS**, the same. All of it may change a contract and shows something: paper first. The warning alone needs no AI, but it needs the same telling of a table | |
| `nebxk0z4n` | edge/words | flaw, ScreenWordKey | above | | |

No other package of `intake`, `fleet` or `edge` has an open notice.

## Port's flaws, in a sentence each

**In the joint (9; all in its ids.txt; none read against the code by me):**
- `ntj47tvbf` slice/action: a refused statement doesn't say which portion it is of.
- `n7jtqhner` slice/action-dates: before starting, a refused statement is told as a code without which or why.
- `n816kt1ft` slice/action-dates: a proposal that names something gone keeps its words, and nobody is told of it.
- `neeqbgg9j` slice/case-drafts: the same of a draft's proposals.
- `n38vdrv8e` slice/determinations: the same of a comparison's notes.
- `nkp073y4d`, `n6swc2pq4` slice/case-checks: nobody is told where a case's act fits another too; a detail read in a document not public stands in a review copy.
- `nc2rz2qs7` slice/case-document, `nks0t6wat` slice/success-records: an act has no number, parties or larger event by which a reader can tell it.

**In joint-36 (6; by the ids of units 11 and 12a):**
- `ngtdbhcp6` slice/case-check-forms: an owner isn't told of a flagged sentence before signing.
- `nd82hyj02` slice/case-check-forms: evidence against a claim can be dropped untold; and a fault names its act by place alone.
- `nrtk4xzqd`, `nkxs3prpn` slice/case-document: a claim counts as its own evidence; so do members' own words and the title's names.
- `nv0t7k1dz`, `n9afd50dk` slice/case-judging: titles and exclusions are held to no evidence, and a private party is named without a cite; an outcome may stand on what the case doesn't carry.

**In no branch (3):**
- `nn6p5zymg` slice/case-checks: a case doesn't say that a cited duty's law had ended (Port's unit 12b).
- `ny98cshqq` slice/case-checks: nobody is held to a basis for a person whom a signed account names.
- `n7jbxzpjs` slice/case-evidence: a timestamp over an archive isn't shown of a file cut from it.

`n98e54kzd` (slice/norm-answers) stands above. The packages of ui/, tool/ and dist/ have no open flaw.

## One cause with 1261, 1264 or 1265?

- **1261 (an AI's free words):** `n816kt1ft`, `neeqbgg9j` and `n38vdrv8e` are kin, with another cause. There what the proposal *itself names* is gone, and its words stay; in 1261, something else that the run had read. The joint mends the three by letting a member remove, all at once, what names something gone (`proposals_of_gone`, `proposalsOfGone`, `comparisonsOfGone`). 1261's forgetter will take the same words by itself where a machine wrote them and its run had read a document that went. It takes neither a member's words nor what named a calculation, an event or a norm that went. So both are needed, and **1261's parts in these three packages are written on the joint, not on main:** its paper was drawn on 6270d90b4, which has none of the three. Port knows of 1261 and doesn't mend it there.
- `nn913fa1k`: by order, as said above.
- **1264 (redaction):** none here. Only a sentence of low.md's holds: tell Port if `followed` changes, since joint-36 shows it (`nv8y23w3r`).
- **1265 (duties by sight):** none. `nn6p5zymg` is about duties too, but its cause is what a case says and not who may see it.

## Branches

None of these has a package in common with another; the first two are ours and can begin now.

1. **`norm-days`** (substrate/norms): the lower half of `n98e54kzd`. Its paper, short, is read blind; Port agrees to the form first, as with `nzaxfgg19`. It lands with the first joint pull request of the lower layers (redaction, duties, offices, words, 1261's kernel part), none of which opens substrate/norms. The upper half (slice/norm-answers, slice/determinations) is Port's, after 1240 and after ours. The notice closes with that one.
2. **`answer-day`** (slice/answer-check): the day beside its month, by Arch's rule. High enough to land by itself.
3. **`owners-say`** (edge/words): one line, best put by Port into joint-36, which opens that file anyway.

Everything else lands with what is written: `npp6kxhdv` with 1294, `ny9m7gf7q` and Port's nine with the joint, its six with joint-36. After the walk: the five of `a6fgd0` with their design; the askings of `nn913fa1k`, rules first.

For Arch, in one line each: is the rest of `nn913fa1k` a requirement that waits, as `nk11dd1v5`; and the fold of `6mfsp9`'s last sentence once the joint is on main.
