# slice/counsel-packets, on paper, before it is built further (27 December 2026)

Read: the head 83fbcb79e, whole (contract, src, tests' cases), against main d75919f00, the canon as it stands, rulings 990, 991, 995, 1010, 1014 to 1023, and the contracts still to come (`action-answers.md` on br-8, `determinations-answers.md` on br-3b). Nothing was run. Lines are those of 83fbcb79e, paths under packages/slice/counsel-packets. The merge of main (974be1ffe, another worker's) changes no line of src named here.

**In short.** The package shows no outcome that a member gave, and lets nobody pick one. It reads two such things (`outcome`, `claimsBreach`) in one place, only to tell that something moved; both can go now. It does let a member word a breach, in five places. The head has two real faults of sight, one of what stays after an expunging and a purge, and one of what the file tells.

**How it lands:** in three units. **A** can be built and landed now, and waits for no job of the rebuild. **B** (a few lines) waits for 3b-3 and 8a. **C** (Civicsmith's statement in a packet) waits for 9b.

## 1. The faults of the head

Each was found by reading; none was run or tested. All are mended in A, before it lands; 1 to 6 are the ones that matter.

| | Where | What is wrong | Mend |
|---|---|---|---|
| 1. Sight | src/eyes.ts:201 | `sees` keeps its answer under `made` and `named`, without `was`. Two versions can pin one thing with a different `was`: a question open to the team in version 1, limited to a project in version 2. Once it is purged, `thingsSeen` says `untold` and `was` decides; the second pin then gets the first one's answer. `barsOf` gives both rows, so a member outside that project may be shown the packet, or one inside refused it, by the order of the rows | `was` into the key |
| 2. Sight | src/stood.ts:49, 57 with 120 | That a norm ended by an amendment or a repeal (`boundBy`) is kept with `by: null`: "only its owner can say, by whether it withholds". But the owner of a norm is always said to be `whole` (`all`), so the part is always told. Where the repeal is known only from a document that a member may not see, the packet reads as moved to them the moment it is made: something they may not see ended that norm | the standing of a norm is `whole: false`, so a part with `by: null` is passed over. *Cost:* that such a repeal was itself taken back isn't told as a move |
| 3. What stays | src/remove.ts:126, 127; src/tables.ts:80 to 95 | A theory taken from a proposal stands twice: in the version's words and, word for word, in `proposal_words`. Expunging the version's act removes the first alone. The second is on no list (`openTheories` lists open ones) and `PacketShown` doesn't give its id, so nobody can find it to remove it. A purge of the packet leaves it too (`bundleColumn: null`), with the purged packet's id | an act's expunging takes with it what each proposal said that its theories were taken from; and both tables name the packet that took them (`packet`, `null` till then) as their bundle, so a purge of it clears them |
| 4. What stays | src/remove.ts:39 | A proposal already taken is asked of the hold as "the whole store" and told to `slice/litigation-holds` with `over: null`, so whoever placed the hold on that packet isn't told what went under it | once taken, both name its packet |
| 5. The file | src/show.ts:318 | The file leaves out `seen` alone. It carries `by`, the handle of whoever made the version, and of whoever wrote each theory, though the member who takes it out chose to be credited as the team, the project or a cover (`credit`), and the others chose nothing | the file names no member: `by` goes everywhere, that a theory is the machine's stays |
| 6. The secret | src/tables.ts:51, src/assemble.ts:227 | The secret covers how a thing stood (`stood`), and that part is right. It doesn't cover `named` of a piece, which holds the piece's address in plain. An address is a digest of the capture and the place, so whoever has the file can test it (`fl23-m2.md` says so for `slice/contradiction`); it stays, and travels with a copy, after the document is expunged (`qx9bnd`) | the address is kept sealed under `mark_key` and opened to read. Whoever reads the rows without the administrators' part tells nothing by it. The same stands in `slice/determinations` (`shown_by`, the rows) and is told below, section 6 |
| 7. Silence | src/show.ts:206 to 230; src/eyes.ts:282 | Main's answers now say what went with an expunged document or passage (`removed` of `Timeline`, `StrengthShown`, `ActShown`, `NormShown`, `Row`; item 1021). The packet drops all of it, and shows an older day or a weaker letter as if nothing had happened (`tnxf4b`) | one field `removed` in `holds` |
| 8. A race | src/show.ts:313, 314 | After what was waited for, the export asks again whether the packet may be known of, and not whether the version is still seen whole. A document limited in between is in the file | ask `whole` of the pins again too |
| 9. Order | src/stood.ts:78, 97 | Reads `claimsBreach` and `outcome`, both a member's word today | see decision 1 |
| 10. Cites | contract.ts:396; src/show.ts:138, 175, 310; test/workers/packets.cases.ts:67, 379 | `mdja54` is retired | `tytt9b` and `hy2tqr`, which say what a packet discloses |

**Judged, and right.** The secret itself: it is of the team's copy, drawn from the randomness given, told by no answer, exempt from nothing, cleared with a purge of the whole store and not with one packet's, and in both kinds of copy for administrators (items 925, 936). The digest over what names the thing and the part (the last commit) does what it says. `PacketSeen` and the bundle's document hold no word. A purge of one packet clears its rows, pins and words. What is kept of an expunging, its reason too, is as in the other packages.

**Not a fault, but said:** words that stand in several versions go with each version's act apart, so a page that offers to remove them must offer each (`what` takes several); whether `ui/action` does wasn't looked at.

## 2. What is decided

Each worded as a ruling; none of it Bob's words; items 208 and 243.

1. **A packet reads no outcome and no claim that a member gave.** `outcome` and `claimsBreach` leave `src/stood.ts` now. *Reason:* today an outcome changes only by another determination, which `standing` tells already, so nothing is lost; and the package then compiles and is right before and after 3b-3, 8a and 12a. *Tradeoff:* until B, that an action came to claim a breach isn't told as a move.
2. **A member's own words in a packet never say whether somebody followed a rule.** The reason, a theory, its remedy and a briefing in own words are refused as `words_accuse` by `accusingUnlessGiven` of `found/rule-questions`; a theory that the assistant or a member proposes too, so that none is taken in that would be refused then. *Reason:* item 990 holds "wherever a member writes in the team's name"; `c02xkd` names conclusions, letters, filings and cases, and a packet leaves the team as they do. *Tradeoff:* "The council violated section 54956.9" must be written "Whether the closed session violated section 54956.9".
3. **A theory is worded as what the lawyer might weigh, and "whether" is how.** The list lets what stands behind "whether" pass, so no second list and no exception is needed, and `g4s4a6` (candidate theories) and item 990 both hold. *Tradeoff:* a cause of action named by such a word ("violation of civil rights") may be stopped; "whether" lets it pass.
4. **A quotation is spared only where its words stand in the text of a norm that a determination of the packet relies on, until C.** After C it is judged as in a letter, by `slice/filings`. *Reason:* by `c02xkd` what can't be told is refused, and whether a paper is the team's own earlier letter or another team's case only `slice/filings` will judge. *Tradeoff:* until C an auditor's "violated" can't be quoted in a packet's own words; the exhibit is there all the same.
5. **The statement that the team is challenged for stands as it was said, whatever its words, and is told as that.** Decided meanwhile; the question is Bob's (section 5). It isn't looked through, and only a defense has it.
6. **A packet carries Civicsmith's statement of each norm of a determination it is about, whole, or none** (C). It is what a letter would carry: worked out by what may stand outside (`mayStandOutside`), with the act called as there, asked of `slice/filings` and worded nowhere here. *Reason:* a lawyer needs what the evidence shows, and else a member would word it; one rule for all that leaves the team. *Tradeoff:* a breach shown only by a paper given in confidence isn't in the packet; the member tells the lawyer.
7. **Where none can be given the page says why, and the file says only that there is none.** `not_live`, `not_stated`, `not_publishable`; or `withheld`, and then the version's file is refused to that member (`withheld` of `holds`), since another's might hold the statement. *Tradeoff:* fewer members can take a packet out.
8. **No bare outcome is shown.** `matters` never gives a code such as "not followed" beside a norm, since the statement is taken whole or not at all (`7tkt9r`). That `determinations-answers.md` §7 has the package read `NormShown.reads` is so for `moved` alone.
9. **A theory shows the proposal it was taken from** (`nmhcyeg4s`). So a later version can name it, and the machine's label stays when the words are edited.
10. **What a proposal said goes with the act of any version that took it** (fault 3). *Tradeoff:* a later version of the packet that has the same theory keeps its own words and loses the proposal's; how it was taken up is kept.
11. **The file names no member, and tells nothing of what was removed.** It leaves out `seen`, every `by`, `removed` and each theory's `proposal`. *Reason:* the credit is the exporter's choice; a note on what went is one call's, and no case carries it either (item 1021). *Tradeoff:* the lawyer doesn't learn which member wrote what.
12. **An action's stake is printed as the member declared it, and isn't looked through.** *Tradeoff:* a stake that accuses is stopped in a letter and not in a packet, until `slice/action` judges it where it is written.

## 3. The contract changes

### A, now

**Head.** In the paragraph "It never says that there is a claim", after "asserts nothing,": `lets no member say in their own words whether anybody followed a rule,`.

After "Rule: whose words" (34 to 36), whose first sentence becomes "... is kept by the act that assembled that version, and is expunged with it, and so is what a proposal said that one of its theories was taken from.":

```ts
// Rule: words that accuse. The reason, a theory, its remedy and a briefing in the member's own words, and a theory
// proposed, are refused where they say that somebody violated, broke or failed to follow a rule, or that they followed one
// (`accusingUnlessGiven` of `found/rule-questions`, by the team's own place). What stands behind "whether" says neither,
// and a theory is worded so: whether a rule was followed is for the lawyer to weigh. A quotation is let stand only where
// its words stand in the text of a norm that a determination of the packet relies on. The statement that the team is
// challenged for is given as it was said, is told as that and never as what the team says now, and isn't looked through.
```

**`COUNSEL_PACKETS_PACKAGE`** (188): after "goes for administrators alone" add `, and so opens the addresses of the pieces pinned, which are kept sealed under it`. "A purge clears what belongs to the packet purged" gains `, the proposals it took among it`.

**`CounselPacketsStart`**, after `demandKinds`:

```ts
  readonly jurisdiction: () => Jurisdiction;
```
with `the team's jurisdiction, by whose language words are looked through;` in its comment, and `import type { Jurisdiction } from "@civicsmith/found-civil-time";`.

**`TheoryAsked`** (300), the comment's first words: "A theory counsel might weigh, unchecked: what it is, worded as what may be weighed ("whether ...") and never as a claim;".

**`PacketShown`.** Comment: "by whom, and whether the machine proposed it" becomes "by whom, whether the machine proposed it, and the proposal it was taken from, `null` for none, by which a next version names it again"; "whether something it pinned ... is held no longer" is preceded by "what the call is told went, with a passage or a document removed since, of what is read here, each document once with its last day (`removed`), an older day or a weaker letter being then what is left;". The cite of `mdja54` goes; in its place:

```ts
// canon:tytt9b — Everything prepared from an action resting on held findings says so
// canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
// canon:tnxf4b — The removal of cited material is never silent
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
```
Form, in `theories` after `machine`, and in `holds` before `gone`:

```ts
      readonly proposal: WorkProposalId | null;
```
```ts
    readonly removed: readonly RemovedNote[];
```
(`WorkProposalId` of `kernel/work`, `RemovedNote` of `kernel/passages`, a dependency more.) `chronology` keeps its form.

**The refusal**, before `assemblePacket`, and `| WordsAccuse` in the refusals of `assemblePacket` and `proposeTheory`:

```ts
/** Words of a member's own say whether somebody followed a rule (rule: words that accuse); facts name the field and the
 *  words. They say what happened, or, in a theory, what is to be weighed: "whether ...". */
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
export type WordsAccuse = "words_accuse";
```
Where `slice/norm-answers` is on main by then, its `WordsAccuse` is imported and this stands not.

**`exportPacket`** (504): "the canonical JSON of the packet but for `seen`, its marks in it" becomes "the canonical JSON of the packet, its marks in it, but for `seen`, what is told of removals, the proposals, and every member who wrote anything: it names none, and says of a theory only that the machine proposed it;".

**`expungeFromPackets`** (from "Takes the acts that assembled"): after "removes all that a member wrote in each for good (rule: whose words)," add "with what the proposals said that a version's theories were taken from,"; and "for one of neither it waits while any hold stands in the team" gains ", and so for a proposal that no packet took".

**Not changed, on purpose:** `PacketMatter`, `Standing` as it stands (`norm_moved` leaves with 3b-3 by itself), `FaceDisclosure` (the override goes from it below, in 12a), the deadlines, the templates.

### B, after 3b-3 and 8a

No item of the contract changes form. The rule "what a version holds" gains, before "It is told of what the call may see alone": "How a determination stood is told with what the evidence showed of each norm (`reads`), and an action's with each statement it carries and how that stands." `src/stood.ts` reads `reads` for each norm and `states` for the action, each with `by: null`, so that whoever is kept from a norm's answers is told nothing. *By `[norm]`, as today, it would tell them that an outcome changed.*

### C, after 9b

In `PacketMatter`, the arm of a determination, after `norms`, with this in its comment: "and, of each norm and portion, Civicsmith's own statement of what the evidence shows, whole and in the words of a letter, or `null`, with why none can be given (`slice/filings`): it is what may stand outside the team, and no member gives or changes a word of it;"

```ts
      readonly states: readonly {
        readonly norm: NormId;
        readonly portion: PortionPath | null;
        readonly says: string | null;
        readonly why: "not_live" | "not_stated" | "withheld" | "not_publishable" | null;
      }[];
```
with the cites
```ts
// canon:7tkt9r — That a rule was broken stands in a letter, a filing or a case only as Civicsmith's own statement, taken whole from a live determination
// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
```
The head's second paragraph: "What an exhibit is worth at a venue, Civicsmith's statement, what must be disclosed ...". `holds.withheld` is so too where a `why` is `withheld`. The file leaves out `why`. `moved` compares the statement's words as well, under the secret. The rule "words that accuse": its sentence on quotations becomes "A quotation is judged as in a letter (`slice/filings`)."

## 4. The open notices, and what left.md and HANDOFF still name

| | |
|---|---|
| `nmhcyeg4s`, flaw | Right. Closed by A. `ui/action` must act: `nextOf` gives `proposal: null` (packages/ui/action/src/counsel-making.ts:110, on ui-action) and must pass on `proposal` |
| `nbakn40zf` (`mdja54`) | Closed by A: fault 10 |
| `nstenfg1y` (`edrpre`) | Closed by A: a member's own words are refused. That Civicsmith states the outcome comes with C and changes nothing at `TheoryProposal`, where it is cited |
| `nqcwmf3bj` (`372vkk`) | Nothing to do: what changed is evidence packages, not made here |
| `nk9r5xhn5` (`6yerxn`), `nwkmgky9w` (`rdgm2h`) | Nothing to do: "recording" for "determining"; the package has no such act |
| `exhibitsFor` in src/show.ts | Done at the head (line 137): the action's id or `null`. Main's form is the same |
| the tests' world with `withholding` | Done at the head (family.ts), and `slice/filing-templates` with it by the merge |
| the page `six-counsel-packets.md` | "How it was taken up is shown nowhere" stays true; the decisions above are added to it |
| `pr-body.md` | "No question for Bob" and "Known faults: none" are no longer so |

## 5. For Bob: one question

Ready for `canon ask 84v8v9`: `question-challenged.md` beside this. *May a packet for the team's defense quote, word for word, what the team said and is attacked for, where those words accuse somebody?* It sets his item 990 (a member never claims that a rule was broken) against `84v8v9` (a defense packet holds each challenged statement). Recommended, and followed meanwhile: yes, as a quotation of what was said.

## 6. What others are asked

**Of Arch, folds** (none stops A, which rests on item 990; all three before it lands is better):
1. `c02xkd`: its first sentence and "is refused as" name a packet for the team's lawyer too; and "There a theory says what the lawyer might weigh ('whether ...')."
2. `g4s4a6` and `7tkt9r`: where a packet is about a determination it carries Civicsmith's statement whole, or none; "a letter, a filing or a case" gains "or a counsel packet". Before C.
3. `84v8v9`: by Bob's answer.

**Of 9b (`slice/filings`), two functions for C,** so that nothing is worded twice:
- one that takes the handle, the call's context, a determination, a norm and a portion, and returns the paragraph as a letter places it ("Civicsmith states what the evidence shows: ..."), judged with `mayStandOutside`, or why there is none (`not_live`, `not_stated`, `withheld`, `not_publishable`). It is what `src/statement.ts` of 9b does for an action's statements, without an action;
- one that takes words and the documents and norms they may quote, and returns the words that accuse by the rule "words that accuse" of that contract (a member's own account, the team's letters and any team's case sparing none).

**Flaw to raise** by the coordinator, on `slice/determinations`: the tables keep the address of a piece in plain after its document is expunged (fault 6). Read in its `src/tables.ts` (`shown_by`, `cause_shown_by`), and no consumer there answers an expunging; whether another package keeps one so wasn't looked for.

## 7. How it lands

- **A can land by itself, now.** After decision 1 nothing in it reads what the rebuild changes: of `slice/determinations` it takes `determinationOf`, `determinationWhole`, `judgeFinding`, `findingStands` and `Standing`, which stay; of `slice/action` only fields that stay; of `slice/filings` `exhibitsFor`, `disclosuresFor`, `stampFor`, `briefingOf`, which stay in form. So "only after 3b-3 and 8a" isn't needed by the code. *My recommendation:* land A as soon as it is green, since the branch otherwise merges main again for each of those jobs. *Cost:* 3b-3, 8a and 9b compile one package more. The order is the coordinator's to change.
- **The filings part can't be cut out,** and needn't be: exhibits, disclosures, the stamp and the template rest on what `slice/filings` has on main today, and every version uses them. What waits for 9b is new: C.
- **B before `slice/plans`** if it can: it is small, and gives `moved` back what decision 1 takes out.
- `ui/action` takes `proposal`, `removed` and `words_accuse` when it is next opened. No other package uses this one but `app/plane` and `edge/words`.

## 8. The code jobs, in order

| Job | Files | Size |
|---|---|---|
| **A1. The faults** | eyes.ts (key of `sees`; `strength` with what went), stood.ts (norms `whole: false`; `outcome` and `claimsBreach` out), tables.ts, theories.ts and remove.ts (proposals with their packet, and gone with the act; the hold and the feed over that packet), state.ts and assemble.ts (addresses sealed), show.ts (`removed`, `proposal`, the file, `whole` asked again) | about 180 lines. The tables' first migration may be changed: no copy is installed |
| **A2. Words that accuse** | new accusing.ts, asked in judge.ts, theories.ts and, for quotations, once the pins are known (assemble.ts, before the transaction); values.ts; start.ts; `app/plane` gives `jurisdiction`; `edge/words`: `words_accuse`, the act's warning | about 90 lines |
| **A3. Tests,** each proving what nothing else does | (1) a question limited between two versions and then purged: known by the later limit, either way round; (2) a norm ended by a repeal in a hidden document: not moved for who can't see it, moved for who can, once made after; (3) an act expunged, and a packet purged, leave no word of the proposal taken (`w.keeps`); (4) the proposal shown, named again with edited words, keeps the machine's label; (5) words that accuse refused in each of the five places, "whether" and a norm's words quoted pass, a challenged statement passes; (6) in the file of a member credited as the team no handle stands; (7) no address in plain in the rows. The determination made by hand in packets.cases.ts goes by `judged` of `tools/world-determinations`, so that 3b-3 changes no test here | seven, three of them added to cases that stand |
| **A4.** Page, pr.md, `pnpm check` of the three folders once | | one worker for A1 to A4 |
| **B.** | stood.ts, one case: an outcome that comes to be another moves the packet for who may see it, and for nobody else | about 20 lines; with 8a's own unit or alone |
| **C.** | show.ts, stood.ts, accusing.ts by the second function; `edge/words`; two cases: a statement whole and marked in page and file; none, with why, and no trace of why in the file | about 100 lines, one short job |

The contract is 35 KB today, about 38 KB after A and 39 KB after C.
