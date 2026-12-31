
## 15. What the owners choose, which reason is given, and which part of a rule

Written on 29 December 2026, after Bob's items 1095, 1102, 1112 and 1114. It governs over all above; what it overturns there is corrected in place. Nothing of it was run. "The act" is one event and one office; "a rule" here is one norm, with its portion, of one determination (`RuleOf`).

It keeps true: nothing is stated in a case that its owners didn't put there; what they put there stands whole; what is said of a rule, and what the owners are warned of, is the same whichever of them prepares the case; and no outcome is given without the part of the rule that it speaks of.

### 1. The owners choose act by act and rule by rule (`1vvs96`)

**The choice is a part of the draft,** as its findings are: the determination, the norm and the portion. Not the act and the norm. "A determination … goes into the next one only if they put it there", and with a key of that kind another member's later determination of the same act would go in without anybody putting it there. It is `RuleOf`, by which `mayGo`, `holdBack` and the notices go already. *Cost:* where another determination takes the place of a chosen one, the owners choose again, and are told (`rule_not_given`). A part that was never written, or is empty, gives a case that states no rule; that is no fault and is wanted of nobody. A draft of a next edition is begun with none, whatever the last had.

**`slice/case-drafts`.** Before `DraftWords`, where a part `rules: readonly DraftRule[] | null` stands after `findings`:

```ts
/** A rule beside an act that the owners put into the case: a determination, and one norm of it with its portion. The case
 *  states of it what the evidence shows, whole, and nothing of any that isn't here. It chooses no outcome, and names none. */
// canon:1vvs96 — A case may claim no broken rule: whether it sets an act beside a rule is its owners' choice, in every edition
export type RuleChosen = {
  readonly determination: Id<string>;
  readonly norm: Id<string>;
  readonly portion: string | null;
};
/** The same as an entry of the draft; one whose determination the caller may not see is told as unseen. */
export type DraftRule = { readonly key: EntryKey; readonly rule: RuleChosen | Unseen };
```

`DraftWordsAsked` has `rules: readonly (AsData<RuleChosen> | { readonly key: string })[] | null`. It is judged as a cite of its determination is (`CiteUnknown`); the same rule twice, or more than `DRAFT_LIMITS.entries`, is `TooMany`. No machine's draft may stand in it (`NeverDrafted`). `startDraft`, its comment: "nor the rules it sets beside an act, which are chosen anew for each edition". It is kept, held, stamped, exported and expunged as `findings` is, and what rests on a determination (`draftsResting`) finds it there. Whether a determination has that norm this package can't tell: the composer passes over one it hasn't, and says so.

**`slice/case-evidence`.** `ReachAsked` gains `chosen: readonly RuleChosen[]`, which `askedOf` reads from the draft; and `of` of `RuleEvidenceReader` gains `rules: readonly RuleChosen[]`, which it hands on. So nobody is asked to look through a paper of a rule that isn't put in.

**`slice/case-checks`.** The `of` of `couldBring`, `settles`, `read`, `offices` and `movedAfter` gains `rules: readonly RuleOf[]`. Their comments: "every determination of the project that the call may see, stands, and rests on one of the findings, or that an outcome names" becomes "of each rule in `rules` whose determination stands and rests on one of the findings, or that an outcome carried to the case names, what is stated; and nothing of any other rule". `CasePins` keeps the choice as the case was prepared (`rules` of `src/pins.ts`, in form 4, which nothing on `main` has yet), and `composedAgain` goes by that, as by its findings. So changing the draft later moves no prepared case.

What follows, each from the choice and from nothing beside it:

| Of | |
|---|---|
| a determination with some of its rules chosen | it is stated with those alone, in its own order; with none, not at all. Its cause is stated where one of those was not followed |
| `couldBring`, `settles`, `brings`, `restsOn` of a case | go by the chosen rules alone, so the papers of a rule left out are in no text, file, count, day or list (`vby91z`) |
| an outcome that a member carried | goes only where the breach is a chosen rule that reads not followed, and the later act of a cure a chosen one that reads followed; else it is `outcome_left_out`, `breach_not_stated`, and stays carried. It brings no rule in by itself |
| `offices`, `againstOfficeStated`, `states` of `slice/action-dates` | go by what is stated, as they did |
| a check | none refuses for what is left out. `determination_misstated` is that what is stated, or what §15, 2 names, isn't what comes out composed again |
| a determination cited in a sentence of the draft and not stated | the cite names nothing in the case, and the sentence is wanted out as any such is |

**What ends a held case.** What moves a chosen determination, as before. Of the others on the case's findings, only one of the same act as a chosen one: it may have to be named now (2). So `standsNow` of `src/moved.ts` takes these two kinds, and reads their feeds. `determinationsOnFindings` of `slice/determinations` gives the `event` and the `office` too, from its own row, since asking more could ask how a prepared case stands. A determination merely made on another act voids nothing. *Cost:* something laid before a rule of the same act that isn't in the case voids a held one.

**The owners are told,** in `CaseNotice`:

```ts
  /** A rule that the owners put into the case isn't in it: another determination took this one's place, and is chosen in
   *  its stead if that is to be said (`replaced`); or it rests on no finding that this case or an earlier edition states
   *  and no outcome carried names it, or the determination sets the act beside no such rule (`not_of_case`). */
  // canon:1vvs96 — A case may claim no broken rule: whether it sets an act beside a rule is its owners' choice, in every edition
  | ({ readonly notice: "rule_not_given"; readonly why: "replaced" | "not_of_case" } & RuleOf)
```

`read` answers it as `notGiven`. One that reads undetermined since a finding fell, waits for publication, or whose act no paper shows any more, has its notice already; each of these, and `rule_reads_otherwise`, is now of chosen rules, but for the next sentence. `otherwise` is also asked the other way round: each outcome that an earlier edition stated last of a rule, an act and a part, and that this case states no outcome of, whether the rule was left out, has none now or speaks of another part, is told with `reads: null`, by the determination that the edition names. The page says nothing of it (1102, 1114).

### 2. One left out that points against a claim is named

**When it does.** A member's own words never say whether a rule was followed (`c02xkd`), so the only claims of a case that an outcome can point against are the outcomes that the case itself states. So: the case states of an act that a rule was followed, and leaves out one that reads not followed for that act; or it states not followed, and leaves out followed. Whatever rule that is, since who reads the one takes it for how the office did in that act. Only of determinations on a finding of the case, as `q0306b` has it of evidence ("as far as it has been connected to the question"). A rule that the case states of the act already isn't left out; "asked nothing", "undetermined" and "no measure" point nowhere. The steps decide it, by the outcomes alone, and no member is asked.

*Turned down:* naming every one left out that reads "not followed". On a case that claims no broken rule the page would then say what its owners chose not to say. *What it doesn't reach:* that a paper behind such an outcome contradicts what a finding claims. That is evidence against a claim, which is named, or keeps the conclusion out, by `q0306b` itself; it isn't built, and is no part of this unit.

**How it is told.** `CaseDocument` gains, after `determinations`:

```ts
  /** What Civicsmith states of an act of this case, that its owners left out though it points the other way than what is
   *  stated here: `at`, the determination here that is of the act; the rule; and the part of it that the outcome speaks
   *  of. `others`, that something was left out so which can't be told of: no more is said than that. Left out where there
   *  is neither. It is Civicsmith's, and stays while the rule is left out. */
  // canon:1vvs96 — A case may claim no broken rule: whether it sets an act beside a rule is its owners' choice, in every edition
  // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
  readonly rulesLeftOut?: {
    readonly named: readonly (Pick<RuleNamed, "norm" | "title" | "citedAs" | "portion"> & {
      readonly at: number;
      readonly part: ListPart | null;
    })[];
    readonly others: boolean;
  };
```

It is `case_malformed` with neither, and `determination_unsupported` where `at` names no determination that states an outcome, or one that states that very rule. It stands beneath the determination, and beneath the exclusions, where `others` stands too: `rule.left_out_against`, "Left out of this case by its owners, though it points the other way: what Civicsmith states of this act by {cited_as}." with the sentence of the part (4); `rule.left_out_others`, "Something that points the other way was left out of this case."

**What may not go.** A left-out outcome is worked out by `statementOf` with the case's own `mayGo`. Its papers are judged in the rounds as those are by which a rule stood: they are only judged, never carried, wanted of nobody, and watched once the case is held (`judgedAlone`). Where the outcome comes out so, it is named. Where only all that counts in the project comes to it, it is `others`: to name it would tell an outcome that can't be published. `asCarried` isn't asked, since no word of a paper is given. `settles` asks for these beside what it answers, only where the case states followed or not followed of the act, and `read` answers `leftOut`, of that type. A determination so named that the call may not see makes the case wait (`unseen`), as a stated one does.

The owners are told which: `({ readonly notice: "left_out_against"; readonly named: boolean } & RuleOf)`, `named: false` for one behind `others`, only to who may see the determination.

### 3. The reason, one of four (`d35sdn`)

**`slice/case-facts`.** `not_stated` goes. The comment that forbade telling them apart is replaced by a shorter one:

```ts
/** The kind of reason why a rule that has a list has no outcome here, and all that a case tells of it: the rule's words
 *  couldn't be read; a document tied to the act hasn't been read yet; something was removed for good; or the team holds
 *  something it can't publish. Nothing says which document. */
// canon:d35sdn — A case that cites a rule and can state no outcome gives the reason, and its owners are warned first
export type WhyUntold = "words_unread" | "unread" | "removed" | "held_back";
export type WhyNoneStated = "no_list" | "other_wording" | "other_body" | "other_citation" | "overridden" | WhyUntold;
```

`stateRule` returns `(RuleNamed & OutcomeTold) | null`: `null` where its comment says `not_stated` today, since it can't know the reason. `slice/success-records` gives that, in one place (`src/unstated.ts`).

**Which one,** the first row that holds, by what counts in the determination's own project alone, and so alike for every owner:

| It is | Where |
|---|---|
| `words_unread` | the rule's words can't be read inside the team either |
| `unread` | something that counts and is tied to the act was neither laid nor left out; or the case still waits for a text or a copy, which only a draft shows |
| `removed` | a question, the act's days or how the rule stood is held by the removal of something removed for good; or the words of a reason for leaving something out, or of what a sum is, were expunged |
| `held_back` | anything else: a document can't go, the words that travel don't hold or come to something else, it is out of use or was limited since, the rule's words may not be published, or that another list isn't for this office, or another rule overrode this one, rests on what may not go |

*Why this order:* it is the canon's own. Each is true where it is told; the first three are what the team can mend; and the last, which can point to a source, is said only where nothing else is the reason. Where several hold, the owners learn the rest as they mend the first. `stoodFor` of `slice/norm-answers` gains what it is told by, read as it reads the rest, with nothing that another project alone holds: `lacks: { readonly unread: readonly Id<string>[]; readonly held: readonly { readonly question: string; readonly gone: boolean }[] }`, `""` for the act's days or how the rule stood.

**A rule without a list keeps its own code,** whether or not its words can be given: "no list" is then the reason, and tells nothing of any paper. Its words are `null` where they may not be published or are more than `LIST_MAX.text`; then it has no rows, and the page says "Its words are not given here." A rule with a list is never too long, since the list holds its text within that bound.

**`slice/case-document`,** `rule.none.*`, each beginning "Civicsmith states no outcome here: ": "the rule's words couldn't be read."; "a document tied to the act hasn't been read yet."; "something was permanently removed."; "the team holds something it can't publish." No rows beside any of the four; `words_unread` only with `words: null`. `determination_unsupported` of `slice/case-judging` asks for rows only of a rule without a list whose words are given. `slice/case-judging` can't check which reason is right, and its specification says that the reason is the team's record's to tell. `tool/case-checker` and `ui/published` show the four; `cut-rules.ts` has nothing to cut in them.

**Two cases that differ only in why a document can't go** have the same bytes; two that differ in the kind of reason differ in that sentence alone.

**The warning, and what is behind it, are two notices,** so that the first is letter for letter the same for every owner (`m8t6ry`, `d35sdn`):

```ts
  /** Of this rule the case says that no outcome is stated, and gives this reason, which could point to a source. The owners
   *  publish with it, or take the rule out of the draft and publish the facts alone. It is told alike to each of them. */
  // canon:d35sdn — A case that cites a rule and can state no outcome gives the reason, and its owners are warned first
  | ({ readonly notice: "rule_not_stated"; readonly none: WhyUntold } & RuleOf)
  /** What stands behind that reason, for who may see all of it. To any other nothing is told, not even that there is more. */
  // canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
  | ({ readonly notice: "rule_held_by"; readonly why: RuleUnstated } & RuleOf)
```

`read` answers `unstated` as `RuleOf & { none: WhyUntold; why: RuleUnstated | null }`; `whyNot` stays as it is. In `edge/words` the first shows the case's own sentence and then: "This sentence could point to a source. You can publish with it, or take the rule out and publish the facts alone." It never says that anything is out of the reader's sight.

### 4. The part of a rule (`d738cc`)

**`found/rule-questions`.** `RuleList` gains `part: ListPart | null` after `rule`, and `TextPart` an arm:

```ts
/** The part of a rule that its list asks about, where it doesn't ask about all of it. `speaksOf`, in words that follow
 *  "On": "when and where the agenda was posted"; `notLookedAt`, each thing that the rule asks and the list doesn't, in
 *  words that follow "Not looked at:". `key` names the part: it stays through a list's versions, and in a list for
 *  another wording of the same rule, while what is asked about is the same; a list that asks about more or less has
 *  another. An exception that bears on the part is asked about, and is never among what wasn't looked at. */
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
export type ListPart = { readonly key: string; readonly speaksOf: string; readonly notLookedAt: readonly string[] };

  | { readonly is: "not_looked_at"; readonly why: string }

/** Whether two outcomes of one norm and portion speak of the same part: of all of it, or of parts with one key. */
export const samePart: (one: ListPart | null, other: ListPart | null) => boolean;
/** Whether an outcome on `later` says of all that `broken` is about how it came out: the same part, or the whole. */
export const coversPart: (later: ListPart | null, broken: ListPart | null) => boolean;
```

`why` says what other duty the words are, or why an exception in them doesn't bear on the part. New `ListFaultCode` `part_untold`: a part is named and no words are marked as not looked at, or the other way round. A blank in `speaksOf`, `notLookedAt` empty or a blank `why` is `field_invalid` (`exception_unplaced` where the words hold an excepting word, as for `asks_nothing`), and the words of a part go through `accusingWords` like every sentence of a list. No outcome turns on it, so `OUTCOME_METHOD` stays; and `ListForm` stays `/1`, open as the case's format is until a first list is published.

**A list without the field isn't read:** `readList` refuses it, `field_invalid`. Taking it for a list of the whole rule would say "followed" of a part as if it were the whole. None is published, so nobody holds one: the three of Port Ellery and the eight drafts are changed in the same pull request.

**Where the part comes from.** The list alone: whoever writes it names the part, and its second reader holds that to the text (`rk77wf`; one more thing in the rule on what a second reader looks for). For the drafts it is what each says it "speaks of" in [`rule-lists.md`](../port/owed/rule-lists.md), and what stands there under "Other duties" is not looked at: a stretch now marked `asks_nothing` for being another duty takes the new arm. Whether a draft can then come out both ways is a matter of its questions, and left to whoever finishes the lists.

**Where it goes.** One holder, `RuleList.part`; the rest copy it:

- `slice/case-facts`: `OutcomeTold` gains `part: ListPart | null`, "the list's own". `civicsmithSays` says it in the outcome's sentence and in that of a comparison: "On when and where the agenda was posted: the rule was followed. Not looked at: what the agenda says of each item." Of a list that asks about all: "The rule was followed. This speaks of all that the rule asks." All five outcomes alike. So whatever gives the whole of what Civicsmith says, a letter among them, has it.
- `slice/case-judging`: `checkStated` holds `part` to the list's, as it does the questions; a cure needs `coversPart(later, breach)`.
- `slice/norm-answers`: `Shows` with an outcome, and `OutcomeHad`, gain `part`, the second as it was noted. `slice/determinations`: each norm of a listing has it beside `reads`. `slice/breach-effects`: a later act cures only where `coversPart`; else it is refused as one that doesn't read as followed.
- `slice/case-document`: `readBefore`, and `Editions` of `slice/success-records`, compare outcomes of one part only (`samePart`). The rule named beneath a cure or a harm addressed has its part (`rule.part`, "It speaks of {speaks_of}. Not looked at: {not_looked_at}."; `rule.whole`, "It speaks of all that the rule asks."). `tool/case-checker` gives it with how a rule reads.
- **Screens:** `outcomeWord` of `ui/matter`, and the same place in `ui/subjects`, take the part, and give the outcome with it and with what wasn't looked at. Where a line has no room for both (`outcomesInLine`, a row of a list), they say "Civicsmith states an outcome", which leads to it. Whoever writes it goes over every use of `reads`, `called` and `had` in `packages/ui`.

It is nothing missing: it stands in no `Missing`, and no question is asked for it.

**Owed to others, not done here:** 8b, that a cure and "no breach" name the part (`src/outward.ts`, `ExitShown`); 9b, a statement in a letter only where a case states the same part, by `samePart`; Port B's packages take `NormRead` as it comes.

### 5. A proposed determination that a member agreed to (1125, 1127)

Nothing is built for it, and nothing here stands in its way:

- the choice names a determination by its id, so one of a second kind can be chosen by the same part of the draft;
- a rule of which `determinations` gives no outcome, or "undetermined", says why Civicsmith states none. No type, check or fixed word says that nothing else may stand beside it. A proposed one gets a field of its own in the case, since it is never Civicsmith's statement, and `rows` stays none beside the four reasons all the same;
- `couldBring` and `RuleEvidence` say which documents a rule brings and not that an outcome was worked out from them by steps;
- `rulesLeftOut`, `againstOfficeStated` and `before` are of what Civicsmith states, and say so. No comment says that this is the only way in which a case tells that a rule was broken;
- a part has a key, by which a proposal can speak of one too.

### 6. The parts

| Part | Where | What | Waits for | Tokens, about |
|---|---|---|---|---|
| **P1. The part, beneath** | a branch of its own from `main`, `claude/br-6b2-part` | §15, 4 in `found/rule-questions`, `found/jurisdictions` (three lists and their digests), the eight drafts, `slice/case-facts`, `slice/norm-answers`, `slice/determinations`, `slice/breach-effects`, `edge/words` | nothing | 370,000 |
| **P2. The part, shown** | the same branch; its pull request, before E | `slice/case-document` (`src/rule-shape.ts`, `rules.ts`, `before.ts`, the outcomes' lines), `slice/case-judging`, `slice/success-records` as `main` has it (its form of `had`, nothing of D), `tool/case-checker`, `ui/published`, `ui/matter`, `ui/subjects` | P1 | 300,000 |
| **B2. The form and the words** | `claude/br-6b2`, after C2's suite | contracts of §15, 1 to 3 in `slice/case-drafts`, `slice/case-evidence`, `slice/case-facts`, `slice/case-document`, `slice/case-judging`, `slice/case-check-forms`, `slice/case-checks`; the code of `slice/case-facts` (`stateRule`), `slice/case-document`, `slice/case-judging`, `slice/case-check-forms`, `tool/case-checker`, `ui/published`; `edge/words`. `rulesLeftOut` without `part`, which E adds | C2 | 320,000 |
| **B3. The draft's part** | the same | the code of `slice/case-drafts` and `slice/case-evidence` (`src/door.ts`, `src/reach.ts`); the records by part in `slice/review-copies` and `ui/case` | B2 | 230,000 |
| **D. What is stated of an act** | `claude/br-6b2-d` | first what its `left.md` has, with `showedBy`, the four failing cases, `lacks` of `stoodFor`, and `event` and `office` of `determinationsOnFindings`. Then it merges B2, and writes §15, 1 to 3 in `src/for-cases.ts`, `ruling.ts`, `unstated.ts`, `earlier.ts` (`otherwise` for what is no longer stated), `moved.ts` | for its second half, B2 | 380,000 |
| **C3. How it is judged** | `claude/br-6b2` | `slice/case-checks`: the choice in `src/compose.ts`, `settling.ts`, `slots.ts`, `pins.ts`, `feeds.ts`, `moved.ts`; `src/notices.ts`; `rulesLeftOut` in `src/compose.ts`, `checks.ts`, `copied.ts` | B2; beside B3 and D | 250,000 |
| **E. All together** | `claude/br-6b2` | merges D, and `main` with P: `part` in `rulesLeftOut`, `samePart` in `src/earlier.ts`, `coversPart` in `src/outcomes.ts` and `for-cases.ts`; then as §14, 5 has it | B3, C3, D, P2 | 350,000 |

The rule's part goes by itself because it stands beneath the case, `main` has all that it changes, 8b and 9b wait for it, and it can be read alone; what it shares with this branch is a few lines of `slice/case-document` and `slice/case-facts`. Between B2 and the end of D and C3, `slice/success-records` and `slice/case-checks` don't compile, which is known.

**Bytes.** `slice/case-facts`, 95,105: the comments of `WhyNoneStated`, `LeftOutTold` and `stateRule` lose more than what §15 adds; nothing is moved out, and it is to end under 95,500. `slice/determinations`, 89,904, `slice/case-evidence`, 88,011, and `slice/case-document`, 86,752, take some 300, 400 and 2,500.

**On a screen** the choice comes with 10d, which sets a case's findings too. Until then a case made from the screens states no rule, which it may; any other caller of `writeDraft` can choose.

**The tests that are owed,** beside those of §14, 5, each where its part is written:

- P: a list without `part`, and one that marks words as not looked at and names no part, are refused; `civicsmithSays` names the part for each of the five outcomes, and says of a whole list that it is one; a case whose part isn't its list's is refused; an earlier edition on another part gives no `before`; a later act that followed another part cures nothing.
- B2: each of the four is read, printed and shown by its sentence, and refused with rows; a rule without a list whose words aren't given stands without rows; `rulesLeftOut` refused with neither, and where it names a rule that is stated.
- B3: a rule is chosen, read back as unseen by who may not see its determination and kept by its key; a next edition begins with none.
- D: of two rules of one determination one is chosen: the other, its papers and its day are nowhere; none chosen, no determination, and an outcome carried on it is `breach_not_stated`; each kind of reason, and the first where two hold; the same `none` for an owner who sees the paper and in a call that doesn't, and `why` to the first alone; followed left out beside not followed is `named`, and `others` where it needs a confidential paper, which isn't named then; not followed left out of a case that states no rule is told nowhere; a rule that the last edition stated and that is left out is in `otherwise`.
- C3: a determination made on another act leaves a held case held, one on the same act ends it; the draft's choice changed after a case was prepared changes nothing of that case.
- E: the case of §14, 5 with one rule chosen and one left out, whole.

### 7. Decided here, for the pull request's description

Each is this session's, for Bob to overturn.

1. *What a determination points against:* the opposite outcome that the case states of the same act, by whatever rule. *Tradeoff:* a case that claims no rule says nothing of an outcome that would speak for the office, or against it; only its owners are told, on the matter's page.
2. *One that can't be published* is told by "something was left out", and by nothing more. *Tradeoff:* a reader learns that there is something.
3. *The choice names the determination,* not the act and the rule. *Tradeoff:* the owners choose again after one took another's place.
4. *Of several reasons the first in the canon's order is told.* *Tradeoff:* a reader isn't told that there is a second.
5. *A rule without a list says that,* though its words can't be given either. *Tradeoff:* none seen.
6. *The part is named by a key of the list.* *Tradeoff:* it rests on the list's two readers that a key is kept only while the part is the same.
7. *A list without a part isn't read,* and is no list of the whole.
8. *An outcome carried to a case brings no rule in.* *Tradeoff:* the owners choose the rule too, or the outcome stays out.
