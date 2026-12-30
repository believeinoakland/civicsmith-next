# Notices unit 12: what a case leaves out, and the choice of what goes in

Read on `origin/main` at 162b966f5, `claude/br-public` 035f8bff5, `claude/br-10d` 7bc56d4d6, `claude/br-act-named` 945f40de5, and in the canon, 29 December 2026. Nothing was run, no code changed, no notice closed. Paths are under `packages/`; `c.ts` is the package's `contract.ts`. Readings are a worker's, none of them Bob's words.

## 1. What is asked: 61 open notices, six requirements

| | Requirement | Notices (37) |
|---|---|---|
| **R1** | What the team holds against a claim and leaves out is shown to the owners and named by the case, or the case says that something was left out. The case is complete about its claims alone (1089, 1112) | `nd82hyj02`; `q0306b`: `nyskmdyhp` `n9zfxmerb` `n25w2cgr4` `nz080tekg` `n96bk01e8` `n9qkjtdmk`; `ndc21mhmk`; `njdw5q2yp`; `nwttc6esm`; `bas156`: `nwr5mm2e9` `nn4d6kwec` `n34ngspv6` `n97w1295j`; `1xppq4`: `nf72d892s` `n3erdvf0q` `nme2dn68p` |
| **R2** | No conclusion conflicts with what is left out (1089) | `nd82hyj02` and the six of `q0306b`, again |
| **R3** | A case says that a cited duty's law had ended (1162). **Holds publishing** | `nn6p5zymg` `nfrfg4ea4` `njvsxkn6w` |
| **R4** | Owners may leave an event out of the timeline; one that bears on a claim is named (1111, 1112) | `nyhxxw9bq` `nwkghgbvj` `n4kn323g6` `nns0mdpkc` `nw9404zyw` |
| **R5** | The statement of what was left out, and the account of the bias, are confirmed anew for each edition, and may say the same (1111) | `nbtxebhr0` `ncb83az69` `naqyr4e4f` `nqp19bajw` `nxtdrgd1x` `n465cntak` `n4qv1da9m` `nv2p0h4gr` `nwnyhrw3f` |
| **R6** | Owners are warned that the sentence on a record not shown may point to a source | `nxnzp31ck` `ntg62x554` `nf9dk4rrp` |

**24 fall away:** met, or asking nothing of their package. To be closed with the unit, by whoever opens it.

- `nw5e3w` (7): a reviewer's comment goes only if chosen, unchanged: `nc60mx8fw` (slice/case-document c.ts:773), `nqp96eqac` (slice/case-drafts c.ts:453, :474), `n8yac5e9v` (slice/review-copies c.ts:743), `nxscmfm0q` (ui/case src/review-said.ts:57), `nnp8qg7aa` (ui/published src/review.ts:390). `n4822qh9v`, `nbg32f7qk`: neither package chooses what goes in.
- `e8rc8v`, `t8gkv3` (6): `nfphhrw1s`, `n7ph0q3zt`: the statement names what and why, and no machine drafts it (slice/case-drafts c.ts:411-419, :536-549). `n7zwbn76e`, `nwgpf1z1n`, `n72aegsxs`, `ntmp672nq`: slice/case-evidence and slice/case-preparation hold no statement.
- `2jr8tk`, `6mjs53` (4): `nhcqk4net`, `n4v8pdg3n`, `n1qwbcdry`, `nhewtg4q9`: the rule grew narrower. Only help texts change (R1).
- `23zjx3`: `nwhrrr1y2`: a reading is bound to the statement's stamp, so an earlier edition's never counts (slice/review-copies c.ts:462-465; slice/case-drafts c.ts:515-523).
- `fzgj82`: `n9hvjxp3x`, `nz60hcr9k`: on what was searched, unchanged. `78563s`: `nqsmhc4sx`: on quoted passages (slice/case-judging c.ts:189-193), unchanged.
- `bas156`: `n6jk5q2gm`: the part of a rule and the reason for no outcome are built (1181). `1xppq4`: `nfjaq9yfw`: on credits, unchanged. `wg1gr8`: `n4j1wk5t4`: an item of the timeline keeps its form.

Marking opinions, which `bas156` names too, is unit 13's by its own notices. **Already there for R1:** *rules* left out (`rulesLeftOut`, slice/case-document c.ts:260-275, :760; `left_out_against`, `left_out_others`, slice/case-check-forms c.ts:780-790), and documents left out of a rule's question (`CaseRule.leftOut`), which cover the third kind of evidence that 1112 names.

## 2. The design

**What the program works out (R1).** For each finding whose claim the case states, those beneath included: every leg that `cuts_against` it in any account of the question, and is in no leg of the version published. The accounts are the live basis, each accepted version, the legs withdrawn, and the hunches cleared as `holds_without`, which aren't among the withdrawn. The same passage, or an overlapping one, counts as in. slice/question-keeping holds it all (`HeldQuestion`, c.ts:729); `basesHeld` of slice/question-reading (c.ts:1167) gives only the first two, so a new read, `evidenceOn`, gives all four.

- **By the project's sight, not the caller's:** what is limited to nobody or to this project. It comes out alike for every owner. Of anything else nothing is told to anybody, not even that there is something. Conflicts with a hidden project go on as they do (`w6sevv`).
- **It doesn't count** once it was removed for good, or is out of use: the record holds it no more, and the owners are told so already (`rests_on_what_is_left`).
- **Named or not.** It is named where it is a document, a rule or a published finding that may be told: `cannotCarry` finds nothing, its source isn't withheld, it is no private list (`private_list`, 1204), and its title passes the checks of names, homes, accusing words and hours. Anything else, such as a member's account, a calculation or an unpublished question, stands only behind "something was left out".

**What the owners choose.** To bring it in: `restoreLeg`, then conclude again; or to leave it out. Nothing is asked, and nothing takes the sentence away while it stays out. *Events (R4):* a new part of the draft, `timeline_out`, a list of events, written like `rules` and never carried into the next edition. An event *bears on a claim* where a leg cites the passage that dates it, a cited duty or connection rests on it, or it is the act of a stated rule: then the case names it. Otherwise only the owners are told.

**No conclusion against it (R2).** Refused, as `conclusion_contradicted`, where the record holds a standing conflict between the conclusion, or what it rests on, and something left out so: a duty of slice/contradiction, or one held irreconcilable. `conflictsToDisclose` gives these already. The ways on are `q0306b`'s: reword, bring it in, or drop the finding; or resolve the conflict. No new judge and no AI.

**A duty whose law ended (R3).** `CitedOccurrence` gains `ended`: `{lastDay, exact, shownIn}` or `null`, from `Derivation.sourceEnded` (slice/case-checks src/cited.ts:278-284 drops it today). It is stated *always*, whichever way it points: it is true, and no program can tell which way a claim points. The document that shows the end comes into the case, through `reachOf`. If it can't go, the case says that something was left out.

**The statements (R5).** `statement_repeated` goes (slice/case-checks src/checks.ts:178-187). A new draft begins without both parts, as today. One gap remains: a draft whose place another draft took becomes the next edition's, with its old statement. So `statement_unconfirmed` refuses a part written before the last edition was published, and a write of the same words then renews the part's writer, time and stamp. The page shows the last edition's words beside the empty field, with "Say the same again": an act, never a prefilled field.

**Before signing, the owners are told** (owners alone; the first two while drafting too):
- `evidence_left_out`: the finding, the thing, whether it was for or against, how it left, and whether it is named. What was *for* the claim is only shown; its author names it (1112, reading 2);
- `event_left_out`, with whether it is named; `duty_ended`;
- on a conflict with a record not shown (R6), in the draft, the ceremony and the docket: "This sentence could point to a source. You can leave the finding out instead." Words alone, as `rule_not_stated` has them.

Members who aren't owners see the text of the draft, as today.

**What the public reads,** right after the author's statement, set apart and marked as Civicsmith's, on the page, in the complete edition and in a review copy:
- "Against finding 2: *Memo of 3 May 2041*. Somebody on the team once connected it to this question as evidence against the finding. It isn't in this case." That is true even where the connection was a mistake, and the author can say so in their own statement;
- "Left out of the timeline: An award, 2041-05-03.", with its document;
- "Something that points the other way was left out of this case.", once, whatever it stands for: rule, evidence or law;
- at the duty: "The law behind it ended on 30 June 2041, so nothing fell due.", or "on 30 June 2041 at the latest".

**The published form,** free until a first case is signed: `rulesLeftOut` becomes `leftOut?: {rules, evidence, events, others}`, so that one `others` never tells which kind it was; `CitedOccurrence.ended`. The type `RulesLeftOut` stays as what slice/success-records answers, so that package isn't opened. `CASE_FORMAT` and `CHECKS_VERSION` keep their number.

**What the checker makes again:** that `leftOut` isn't empty; that each finding is in the case, and none of its legs is what is said to be left out; that an event left out isn't in the timeline and its document is listed; that a duty has no day where it says `ended`, and its document is carried (`left_out_inconsistent`). That nothing more was left out it lists as only the publisher's record can say (`left_out_misstated`, a record check).

**A prepared case** goes void by a new cause, `left_out_changed`, where any of this moved. *Cost:* something laid against a finding after preparation means preparing again.

## 3. The cut

**On `main` first:** 1204 (`private_list`, `reachOf`), 10d (the same files of `ui/case`), `act-named` part B and unit 11 (the same files of slice/case-document, slice/case-judging and the checker; 11 also holds the exclusions to evidence). R3 needs none of these but 1204: if a first case were near, it could go alone.

| | **12a: what the record holds against a claim** | **12b: the choice, the duty, the statements** |
|---|---|---|
| Does | R1, R2; the whole new form, with `events` empty | R3, R4, R5, R6 |
| Packages | slice/question-reading, case-document, case-judging, case-check-forms, case-checks, review-copies, tool/case-checker, ui/published; ui/case and edge/words (the notices) | slice/case-drafts, case-facts, case-evidence, case-document, case-judging, case-check-forms, case-checks, tool/case-checker, ui/published, ui/case, edge/words |
| Contracts | `evidenceOn`; `CaseDocument.leftOut`; one notice, three checks, one cause | `timeline_out`; `CitedOccurrence.ended`; two notices; `statement_unconfirmed` for `statement_repeated` |
| Notices | R1's 17, and the 24 that fall away | R3 to R6's 20 |
| Size | about 2,300 lines, half of them tests; 420,000 tokens | about 1,900 lines; 380,000 tokens |

If 12a passes 350,000 tokens before `ui/published`, it stops there and a fresh worker draws the page. **Contracts near 100,000 bytes:** slice/case-facts is at 96,217 on 1204, and `act-named` B adds to it: measure before 12b. slice/case-evidence is at 91,977 there.

## 4. Where two readings are possible

1. **What only an AI suggested as evidence against a claim, and no member took up. Bob's: [`q-12.md`](q-12.md).** The option he chose in 1112 counts what "Civicsmith [has] noticed"; `w82k0g` says that an uncited suggestion is no part of a finding, `nw5e3w` that no AI decides what a case says. (a) Owners see it, the case is silent: about 150 lines. (b) The case names it: about 400 lines, new causes for a prepared case to go void, and an AI's mistakes in print. *Recommended: (a).* 12a goes on without it; the answer adds one reader and one notice, or (b) after.
2. **A known conflict with something left out: refused, or enough that it is disclosed?** `1a89rd` says that disclosing never blocks, and reading 4 of 1089 that a disclosed conflict isn't left out. *Recommended: refused.* `1a89rd` speaks of a conflict in the finding's basis, while here one side was taken out of it, and `q0306b` says "whether the evidence is named or not". What nobody ever connected to the question stays disclosed as today. *Cost:* owners must bring it in as a leg against, or resolve it. Not his: his second sentence in 1089 says it, and it is one check. Tell him as a reading.
3. **Something connected by mistake, then withdrawn.** (a) Named all the same; (b) an owner may say that it doesn't bear. *Recommended: (a),* with the words above: `q0306b` counts what was withdrawn and lets nothing take the sentence out. *Cost:* a mistake shows in every edition. A way round stays: put back as *for*, then withdrawn again. The owners still see it, and the question's history has it. Not his.
4. **A duty that ended: always said, or only where it points against?** *Recommended: always,* as above. *Cost:* a sentence more, and sometimes a document more. Not his.
5. **An event left out that bears on a claim: named by the case or by its author?** 1112 says "judged alike", which would leave one that supports to the author. *Recommended: the case, both ways,* since which way an event points no program knows. Not his.
6. **Must an owner confirm the statement again when the findings change within one edition?** *Recommended: no;* the two stand side by side before signing. Not his.


**Added 29 December, 21:10 UTC:** `nd82hyj02` holds a second report since: `CaseFault` names an act and a rule by their places alone (`S/p19/units/br-10d/notice-fault.md`). 12a gives the fault the act, the norm and the portion themselves, and only then closes it.

**Bob answered the question of q-12.md** (viewer, 29 December, 21:00 UTC, "As recommended."; item 1227): option 1. 12a builds it: the reader and the notice to owners; the case is silent.

**Arch #32, 21:10 UTC:** the readings of 1227 stand in docs/harvest/rulings/1227.md: marked as the AI's, holds nothing up, asks no reason; one that a member set aside isn't shown again. Both halves of q0306b (1089 and 1227) belong to 12a.

**Item 1228 (Bob, in chat to Arch #32, 29 December, about 21:20 UTC, as Arch passed it on):** "Set aside suggestions should still be visible in the project, though not factored into the project, and visually indicated to have been set aside (and perhaps even kept separate from those that have been accepted)." It replaces the reading of 1227 that one set aside isn't shown again. Build that part only from docs/harvest/rulings/1228.md once it is on main.

**1228 is on main (1262), confirmed by Bob in chat, as Arch says:** at signing the owners are shown the untaken AI suggestions against the claims, and beside them how many were set aside, with the way to them; the case mentions neither. That is 12a's. The rest, from kernel/work up, is item 1229, Port B #14's, which also gives the read of the set-aside ones: settle its shape with it before 12a is built.

**HOLD (Arch #32, 21:30 UTC):** which set-aside suggestions the owners are told of at signing, and that the case is silent on them, are readings that Bob reviews in the viewer now (3 of 6 and 4 of 6). Build nothing that hangs on those two before Arch passes on his answers.

**Settled with Port B #14, 21:43 UTC:** the AI's open suggestions come by one look of its own, `suggestedAgainst` (up to 20 questions) in slice/citing, which ui/case calls itself; slice/case-checks and case-check-forms need nothing for it. Drawn in port/owed/set-aside.md on claude/sm-b14-aside.

**Arch #32, 21:42 UTC:** the owners are shown also what the AI's exploring judged `cuts_against` a claim's question and no member took up; `suggestedAgainst` gives both (asked of Port B #14).

**BOB'S ANSWERS, by Arch #32, 21:46 UTC (items 1232 to 1237; read the rulings on main before building; they go over everything above on suggestions):** `qp7hd160h` (21:39 UTC), "As recommended.": at signing the owners are told of the set-aside suggestions against the case's claims, as far as each may see them. `qmq8p7kxw` (21:42 UTC), "option 3": "The case names each, with the reason where one was given." So the PUBLISHED CASE names every set-aside AI suggestion against its claims, with its reason; it still doesn't mention those that nobody took up (`qh1pyjqna`). So the form of the case, slice/case-checks, the checker and the published page need them after all, and Port B's read must give the reason. A new question stands on `2jr8tk`: must the owners decide on each untaken one before signing? What depends on it waits for Arch's word.

**Arch #32, 21:51 UTC:** 1232 to 1237 are on main (1263). The published case names a set-aside suggestion only where all that it rests on is open to the whole project; of one that rests on something limited it says nothing, not even that there was one; the owners who may see it are told at signing. The open question is `qxp0c7258`.

**Reads agreed with Port B #14, 21:56 UTC:** docs/engineering/slices/contracts/set-aside-beside.diff on claude/sm-b14-aside (8ed22c5a0): `suggestedAgainst` (ui/case, the owner's sight) and `setAsideAgainst` with a `mark` (slice/case-checks, the project's sight), both in slice/citing. Built after its kernel/work part, which lands after 1221.

**Order (Arch, by Port B #14):** 12a lands only after Port B's 2a, which holds the two reads and the notice, where a member writes a reason, that it may be published in a case.

**BOB'S LAST ANSWER (item 1239; Arch #32, viewer, 29 December, 21:57:57 UTC, `qxp0c7258`), "As recommended.", option 1:** "Before signing, an owner decides on each one: connect it to the question, or set it aside, with a reason if they wish. The case then names every one, as evidence or as set aside." So an untaken AI suggestion against a claim HOLDS UP THE SIGNING until an owner decides on it. 1227's readings that it holds nothing up and that the case is silent on it no longer hold. Arch's reading: an owner decides only on those they may see; one that rests on something limited is decided by an owner who may see it; where no owner may, it holds nothing up and isn't told. So slice/case-checks needs the open ones too (a want before signing), not only ui/case: agree that with Port B #14 (`setAsideAgainst` or a third read).

## Addition, 29 December 2026, 23:45 UTC (Port #34): item 1244, over the page

Bob, in the viewer (`qrpw1x5ws`, 23:40:15 UTC, told by Arch #32): "As recommended.", option 1: "The owners decide on each such answer too, and say whether it speaks against the claim. If it does, it is handled as you decided: connected, or set aside and named in the case. If it doesn't, they say so with one click, and the case doesn't name it." Such an answer is a differing one that the AI suggested to the same question. The limits of 1239 hold: an owner decides only on what they may see, one owner's word is enough, and the wait shows only as an agreement still missing. See docs/harvest/rulings/1244.md once it is on main.
- 00:04 PORT B #15: after 1278 the signing reads take a project and findings as {question, version}; final signatures follow. 12a waits for them.
- 00:08 PORT B #15: FINAL signing reads on claude/sm-b15-contrary (suggestedAgainst {project, findings:[{question,version}]}; suggestionsAgainst -> {question,suggestions,takenUp,mark}[]; undecidedAgainst -> boolean; act sayWhetherAgainst). case-checks: compare the mark AND look for waiting entries; count takenUp's evidence as against. 'For Port' at the end of scratch/port-b15/units/b15-contrary/unit.md on claude/port-b15-scratch. 12a can be written against these.
- 00:41 PORT B: 1244 = PR 1285, in ci. For 12a reread slice/citing's rules 'suggested against a claim', 'another answer', WhetherAgainst, acceptSuggestedVersion: a thing held as cutting against ANOTHER claim doesn't count as decided for this one.
