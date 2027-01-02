# The landing of item 1392, drawn on paper (1 January 2027)
Scope by S/p19/units/walk-case/arch-1393.md, which governs. Read on origin/claude/sm-b24-joint f24e2a78ea (our br-case-words, br-clean
and br-cover are in it) and held against origin/claude/sm-b25-withdraw 9bf9be138c. By reading alone; nothing was run. **(?)** marks what I
did not trace to its end: the builder settles it first. Notices read whole are kept in `n/`. Sizes are guesses, cases included.

## 0. What is common to all
- **Commit 0, before anybody else builds** (branch b, some 40 lines, pushed first; a, c and d begin on it):
  1. `edge/words`: three empty groups `src/words/given-screens.ts`, `outcome-screens.ts`, `people-screens.ts` and `low-screens.ts` (four files,
     one for each branch), taken in by `screens.ts` as `money-screens.ts` is (`screens.ts:13`), and named in `test/say.test.ts` where that lists them.
     **No branch edits `screens.ts`, `acts.ts` or `refusals.ts` after that;** a sentence that changes gets a new key, the old key is
     removed by the lander. (b25-withdraw changes acts.ts, refusals.ts, twice-screens.ts and four files of codes.)
  2. The basis `gave_it` of a named source: `slice/case-facts` `NamedSource` (contract.ts:119), `slice/case-document`
     src/document-shape.ts:190, `slice/case-words` `source.gave_it` ("it gave the document to the team"), edge/words
     codes/slice-case-facts.ts:116. Two branches would else touch these files.
- **Contracts that are full** (limit 100,000 bytes): intake/capture 99,986; ui/shell 99,985; slice/case-facts 99,975. So nothing is
  added to the first two, and case-facts gets one word (12 bytes), its prose shortened where it says "they published it".
- Key lists (`canon package-keys`) in CLAUDE.md files, and ui/intake's `src/ops.ts`, are made again by the lander where two branches meet.

## 1. How a handed paper reached the team: 1-14 with 1-3, 1-12, 1-13 (`nwaka3m63`, `nq156avry`, parts of `n5q042jw6`; and `nw0abr6yk`). Branch a
**Wrong:** what a member says in Add, or two say on Matter, of who gave a paper is not read by a case; no answer on the document's page is
true of an office; the way by a source's page refuses; the second member can't see what they are asked to agree to.

**Cause, and where the finding's was not right.**
- Add does send `from` and the custody (ui/intake src/bring.ts:115-131), and the receipt keeps both (kernel/provenance src/chain.ts, "upload":
  `who = source.giver`). Lost is only their meaning: they are free words, which may name a person, so `hopsStated` may not repeat them.
- `hopsStated` (slice/case-checks src/materials.ts:376-395) gives `unrecorded` because `HOPS` (src/said.ts:18) has no row for an upload's
  hop (`did === undefined`), not because a holder is null. `saysWhence` (slice/case-judging src/checks.ts:608) then refuses.
- **A leak behind it, found here:** `namedStated` (materials.ts:400-412), for `no_source`, returns `origin.who` with the basis
  `published_it`. Of an upload that is the free words of Add. Said "Nobody", with "Jane, a friend" written in Add, the case would name her
  as the publisher. Only the refusal of the custody hides it today. **So the custody is never mended without this.**
- recordGiver knows `{source}`, `someone_new`, `no_one` (intake/sources contract.ts:391-430): an office is none of them.
- ui/document src/record.ts:149: `/SRC-[0-9A-Za-z]+/` stops at the second hyphen of `SRC-2027-sxdl...`.
- A file cut from an archive: `sourcesOf` answers the archive's arrivals; the page then names the cut file in `recordGiver`, which refuses.
- Nothing in ui/document reads `custody`, `deviceOrSetting` or `attestation`; `sourcesOf` doesn't answer them.

**The mend: one place says who gave an arrival, intake/sources, and everybody else asks there.**
1. **`recordGiver` takes `{ office: string }`:** an office or a public body gave it. One line, at most 200 characters, no member's handle (as
   `isMember` in slice/norm-answers src/handed.ts). Kept in `GIVER` (a new column `office`, null for the others; that table's rows leave
   locked already, and so does this). A source is a person (`d5fzkw`), so none is made.
2. **`Gave`** (src/origin.ts:16) gets `{ office }`. For `attributed` (src/attribution.ts) an office is no person: it counts as `no_source` does
   now ("came from no person"), with the timestamps `any` where nobody else is withheld. `Attribution` gets
   `office: string | null`, the office of the arrival that the case tells of. `sameGiver` is unchanged: two papers of one office are not
   papers of one person (**say so in the contract**; whether they are independent evidence is asked elsewhere, by who issued them).
   **Order, by protection:** where any arrival came from a person who is withheld and another from an office, the case tells the office's alone, exactly as
   it tells a public fetch today, and nothing of the person. `timestamps` stays `{ since }` then.
3. **Add asks once.** Under "handed" and "sent" a choice without a preselection: "An office or a public body" / "A person" / "Nobody. I took it
   from a public place". Beneath "A person": nothing of them goes outside unless they agree. "Downloaded" asks nothing: nobody gave it.
   The answer must outlive a large upload and a failed second step, so it belongs on the receipt: `StatedGiver` (kernel/provenance
   contract.ts:276) gets `gave?: "office" | "person" | "no_one"`, kept with `source` in the receipt's own row; absent of every older one and
   of a caller that doesn't ask. **(?)** `sourceHeld` (chain.ts:140) drops what it isn't told of, and `withholding`/`givenWithheld` (rows.ts:110-175)
   take the giver's name out of the row: `gave` may stay there, since it names nobody. The arrival's shape that the browser sends is
   `Arrival` (find it from `came: "given"`; its parser lies in intake/capture or intake/captured-files): a parser may change, intake/capture's **contract
   may not grow**. If the type stands there, shorten first by as much.
4. intake/sources reads `gave` where no statement governs (`statedOf` answers `unstated`): office, with the receipt's words as its name; `no_one`; of
   `person` it stays `unstated` (a source is made only by a member's act) and the case treats it as withheld, as today. It reaches the
   receipt by `receiptsOf` of kernel/provenance, which the package already rests on. **(?)** whether its start is given the handle; if not,
   app/plane gives it (one line there, then `dist/bundler`'s list).
5. **The case** (materials.ts). With an office: custody is "the office: gave it to the team", no hour, then the member who brought it in; the source
   is the office, basis `gave_it`. With `no_one` on a receipt of an upload: one hop, the member, "took it from a public place, and brought it
   into the team's record"; the source is "the team", basis `consent`, as for a redacted copy. **The receipt's free words are never told outside**
   but as the office's name, which the member said is an office's. Everything else stays as it is, a withheld source above all.
6. **Matter** (slice/norm-answers src/handed.ts). `g7b99s` keeps its two members. But: (i) where the document has an office as giver,
   `handedShown` answers it (`known: string | null`) and the form begins with it, so only the day is asked; (ii) as `sayHanded` is recorded by the
   member who brought the paper in, and nobody has said who gave it, the same words are recorded as its office too, through what app/plane
   hands in beside `isSourceUnnamed`. By anybody else it isn't, and the document's page asks whoever brought it. Since a word on
   Matter can be taken back, and a giver isn't: taking it back leaves the giver, and the screen says so.
   With it 1-4 (`nw0abr6yk`, weight 3, in the same file): a day of handing over before the paper's own day is refused, `handed_day_refused`, where that day is known; its sentence then says which days are open.
7. **The document's page** (ui/document src/record.ts, reading.ts). Each arrival shows what was written as it came in: from whom, who has held it, and of
   one made in person the day, the device or setting and the member's word. `ArrivalGiver` gets `document` (the one it is of) and `wrote`
   (those fields, or `null`; `"not_carried"` after a copy). Four answers under "Who gave it", the office with a field for its name. `recordGiver` is sent with the
   arrival's own `document`, which mends the cut file. The id is read by `/SRC-[0-9A-Za-z]+(?:-[0-9A-Za-z]+)*/`. Look for the same slip in the other
   readers of a pasted id in `packages/ui` and mend it there only if the file is this branch's; else a notice.
8. **The case's line** "It isn't said how a document reached the team" leads to the document's page: in ui/case src/case-needs.ts, which is branch b's
   file, so b writes the link (§8).

**Who sees what.**

| Reader | Before | After |
|---|---|---|
| The member who brought it | not their own words | their own words, and the giver they said |
| A teammate who may see the document | "Nobody has said yet whether a person gave it" | what was written as it came in (Add says already: "Whoever sees the document reads this"), and the office |
| A teammate who may not see the document, or sees a cut file and not its archive (`originUnseen`) | nothing | nothing |
| An administrator | as a teammate | as a teammate |
| Outside | nothing: no case goes | an office's name, no hour; that a member took it; of a person what today's rules say, never Add's words |

**Canon:** `877fx6`, `yt47r5`, `zaczyy`, `d5fzkw`, `hpw9ba`, `170x29`, `y8kt8x`, `r6x1v0`, `tk2hrm`, `g7b99s`, `jszacq`. To be folded by Arch: that an office may be said to have given a
document, and that it is no source. **Contracts that change, and who is told:** kernel/provenance `StatedGiver`; intake/sources `recordGiver`, `ArrivalGiver`, `Attribution`;
slice/norm-answers `HandedShown`; slice/case-facts `NamedSource` (commit 0). To be told: intake/sources, slice/case-evidence, slice/case-checks, slice/docket-inbox, ui/document, ui/matter, ui/published; the list is made by `canon merged --dry-run`.

**Older cases to hold against it:** intake/sources test/workers/told.cases.ts; slice/case-evidence reach and credits; slice/case-checks after, chosen, settled; docket, docket-signing, filings, counsel-packets, action, action-dates,
escalation, success-records whole-world.ts, which all say `no_one` or `no_source` in their worlds (they must go on passing unchanged: that is the test of 2); ui/intake intake.test.ts (Add), ui/document's page on arrivals, ui/matter handed.
Any `deepEqual` of a whole `sourcesOf` or `attributionOf` answer lacks the new fields.
**New files:** intake/sources `given-by-office` (five cases: office; office beside a withheld person; taken from a receipt; `no_one` from a receipt; a handle refused), slice/case-checks `how-it-came` (office; nobody, with a person's name in Add's words: **the name is nowhere in the case's text**; nothing said: still refused), ui/document `arrival-written`.
**Size:** 650.

## 2. What the signed text says wrongly (1-15 `nc42pcy04` and the screen half in `nafw5bzyr`; 1-19 `nr0rnnrm5`). Branch b
**Wrong:** the public page says of a paper that wasn't counted that nothing that answers was read there. **Cause:** ui/published src/rules.ts:230 and slice/case-document
src/rules.ts:109 look only whether a paper stands in `read.gave`, and never at its `why` (found/rule-questions contract.ts:996).
**Mend:** one function in slice/case-document, used by both **(?)** (if ui/published may not import it, the same table of codes in case-words, which both read), that sorts `NotReadCode` into four sentences:
- `says_nothing`, `not_that_document`: as now, "Nothing that answers the question was read there."
- `not_from_body`, `handing_unsaid`, `handing_unagreed`: "It isn't counted: it isn't shown that this copy came from the public body itself." Never who gave it, nor that nobody said so: that could tell of a source.
- `other_day`, `day_missing`, `day_unsettled` and the codes of days: "It isn't counted: it doesn't surely speak of every day asked for."
- all else: "It isn't counted: what it says doesn't settle the question."
The table is total over the type, so a new code stops the compiler. Canon `g7b99s`, `yt47r5`, `m8t6ry`. Contract: slice/case-words' keys. New file: ui/published `not-counted`; case-document one case. Older: the cases that look for the old sentence. Size 110.
**1-19, in the same commit, since both change the text that is signed.** "read by [{"calibration":null,...}]" stands in a reader's sentence: `label.passage` (slice/case-words src/words.ts:730) is filled with the reading's chain as it is kept. Mend: the sentence says how it was read in words, one for each `step` ("from the file's own text layer", "by text recognition"), total over the steps; the
chain itself stays in the case's data, where the checker reads it. Look first whether the checker or anybody reads the chain back **out of the text (?)**: then it stays there, in a line of its own for programs. A step that has no word is told as "by a step this text has no name for", never as JSON. Size 50.

## 3. The record not shown, and the rule (1-16, `nafw5bzyr`). Branch b
**Wrong:** "disagrees with how this case says that a rule stood", where it is the act's day. **Cause:** the sentence alone, edge/words src/words/outside/screens.ts:1237 (`side-hidden-rule`, drawn by ui/published src/about.ts:318).
**Mend:** the words of the signed text (case-words words.ts:638): "A record not shown here disagrees with what this case says of when the act was, or of how a rule stood that it is judged by. The record, and who holds it, are not named." Which of the two is not told:
that would say more of the hidden paper. Look whether the review copy draws its own. `w6sevv`. No contract. Size 10.

## 4. Why a case states no outcome (1-11, `nak7qjn3r`). Branch b
**Wrong:** "because the rule's own words may not be published" of a public bylaw of which nobody said who gave it. **Cause:** slice/success-records src/unstated.ts:55 answers `words_not_given` before it asks why the documents can't go.
`asked` holds the rule's own documents already (`wordsOf`, ruling.ts:222). **Mend:** work out `cannotGo` first; `words_not_given` is answered only where `rule.words` is null and none of the rule's own documents is in `cannotGo` (words too long, or a text that is sold). `maySeeBehind` stays before all of it, so nobody is told of a paper they may not see.
No contract. New file `why-no-words` (the bylaw; a sold text, as before; a paper this owner may not see: still `null`). Size 60. **b25-withdraw changes src/successes.ts of this package and not unstated.ts.**

## 5. A second certificate of fewer days (1-1, `nn22r65fj`). Branch b
**Cause:** found/rule-questions src/silence.ts, `silenceOf`: what `keptFor` answers as `off` goes to `gave` with `aside: false`. **Mend** (Arch): after the loop, where `kept` has a paper that shows every day, each of the keeper's papers that is off **only for its days**
(`other_day` and the codes of `keptFor`, not `first_unknown` with an unknown against) is set aside. One whose words say it was done (`says_both`), hold unknown words (`words_unknown`), or were read by a machine alone stays open: it may speak against. So the pass runs over codes, in one named set beside `silenceOf`.
Without a paper that shows every day nothing changes. Canon `g7b99s`, `1c4vfe`. The recipe changes, so a case's open checker does too: the contract's rule "silence" gets one sentence. **(?)** whether the package numbers its recipe; then the number rises. Older: test/bounded.test.ts (`WITHOUT`), which
has single papers and must stay. New file `two-certificates` (fewer days beside all; before it and after it in order; one that says a vote was taken: still open). Size 70.

## 6. A case prepared anew (1-10, `nqefxvxcx`; the page's half in `ncxmcpcwh`). Branch b
**Cause.** slice/determinations src/findings.ts, `current`: a pin moves to the edition only where **its own** preparation reads `published`. "Prepare it again" makes another, the pinned one is void for good, and publishing the other never reaches the pin. So `check_void` stands (`FALLS`), and "The same ones" is refused, since `judgeHeld` finds no
such preparation. "Others": ui/matter src/making-seen.ts asks for `published`, `prepared` and `imported` only as one is set out anew (the block under `address.subject === NEW` and its neighbours **(?)**), while src/again.ts:119 draws them on the page of one that stands.
**Mend.** One judge, slice/case-preparation: beside `stands` (src/resting.ts:43) `heldNow(project, preparation, finding)`: the preparation itself while it is held or can't be told; else the newest one **of the same case and edition** that holds that finding, held or published; else void. `current` asks it and goes on from there, so a new check and
a publication both reach the pin, and the outcome is worked out anew by what the finding now says (`pqeqn9`, `t1ys5v`). Where the finding's own version is another than the pinned, the outcome still moves, and the member is told by what the package tells already of an outcome that moved (`outcome_moved`). Withdrawn or left out of the new edition: void, as now.
`pinPublished` takes the same way. What a call may not see is told as now: `heldNow` names nobody and applies no sight, like `stands`.
ui/matter: the three readings also where `view.memory.others` is true. Contract: slice/case-preparation gets one function (68,545 bytes, room enough); told: slice/determinations, slice/success-records.
Older: every case that expects `check_void` after a second preparation (search `check_void`, `pinPublished`). New: determinations `prepared-anew` (void and nothing new; held anew; published; finding left out), ui/matter `others-read`. Size 260. **b25-withdraw changes changed, flags, forces, moves and reading.ts of slice/determinations; findings.ts is free. Touch none of its five.**

## 7. A rule in a first edition (1-7, `n8kzxc041`), and the days not covered (1-2, `ndb1pnwrh`): words. Branch b
- **1-7.** Beside the rule, where it waits for its own finding: "Its finding is first published with this edition. The rule can go into the next one: publish this one, then put it in." And where such a rule stands, "What it still needs" says, in place of "Every check was made, and nothing is missing" (ui/case src/case-needs.ts:264): "Every check was made, and nothing stops this edition. A rule put into it isn't stated yet: its finding is first published with it."
  What tells it is there: the row's own "rests on a finding that isn't published yet". Canon `pqeqn9`. Older: `needs-nothing` in ui/case's cases. Size 50.
- **1-2.** In ui/matter, where a keeper's paper is off by its days alone: the last day wanted is the day it is held against; say "It doesn't speak of <the days not covered>" and "Ask the office to write 'on or before <day>' or 'up to and including <day>'." found/rule-questions answers `missing` only for looks; the one day is known in `keptFor`. **Mend:** `gave` gets `lacks?: { from, to }`, filled where the paper's days end or begin short by a stretch that is surely known, and nothing else.
  Contract found/rule-questions (`QuestionRead.gave`); told: norm-answers, ui/matter, case-facts' readers. The public page doesn't tell it. New: in §5's file, and ui/matter `day-lacking`. Size 90.

## 8. A way out of "It isn't said how a document reached the team" (1-14). Branch b
ui/case src/case-needs.ts `faultRow`/`statedPlace`: where the check is `custody_incomplete` and names a material, its row has the document's name and a link "Say who gave it" to the document's page. `of.material` is there already. Only where the owner may open it, by the reading that answers the title; else the sentence alone. Size 30.

## 9. Two people of one name (`n8tf0qj4w`, `nrjt3hmg1` weight 1, `njy39pcmw` 4-9; then `n93g8msyj`, part 6 of `n5q042jw6`). Branch c
**Cause:** ui/settings src/ties.ts:294 and src/bias-writing.ts:345, ui/intake src/source.ts:977 word each person by label and kind. ui/subjects has the judge: src/choosing.ts (`alikeIn`, `lookForWhom`, `apartIn`, `apartSaid`) over src/people-rows.ts (`askWho`, `whoSaid`).
**Mend:** one small package `ui/apart` (as ui/signing is one for two screens), because no screens' package rests on another and ui/shell's contract is full and knows no person. It offers `lookForNamed(ops, words, kinds, now)`, `apartSaid`, and `namedApart(ops, ids, now)` for those already chosen. Three uses, no copies.
ui/subjects is Port B's: it keeps its own until Port B moves its callers; **ask it to do that, so that two judges don't stay.** Only people of one name are told apart, as there.
- **Where it is shown afterward:** the member's own list, the administrators' page and the bias statement: the name with what tells it apart, and a link to the person's page. An old tie has no stored "apart"; it is asked anew for each reader.
- 4-11 in the same file (source.ts:639, 666, 713: an instant handed to `day`): the calendar day by the clock of `isDayAlone` (src/when.ts:30).
- `nt7a1dzdd` (substrate/people src/people.ts:320, weight 3, a protected source): each reader is asked whether they are an active member, as `readersOf` in intake/sources src/disclose.ts:72; the refusal names the one who isn't. Links kept already with such a reader: shown as "nobody on the team has this name", not changed.
  The package needs to be told who is active: **(?)** given at its start already or from app/plane.

**Who sees what.**

| Reader | Before | After |
|---|---|---|
| The member who chooses | two lines alike | posts, numbers and since when, **only what they may see themselves** (`linesOf` and `personAt` apply their own sight) |
| A teammate | nothing of another's ties (`Your ties`: their member and the administrators alone); a bias statement by its name | the same; a statement's person told apart by that reader's own sight |
| An administrator reading ties | "Tobias Fenn" | told apart by the administrator's own sight. A post that only a hidden project's paper shows is told to neither as being hidden: the line then says only since when each is followed |
| Outside | a case tells the tie as now | unchanged |

Where what tells them apart can't be read, the line says so and never that they are the same (`9yzbj1`). Canon `b2hfhj`, `96be7r` (never a probability), `s51pvn`, `3jyfzs`, `8fbmdz`. Contract: the new package's; substrate/people `linkSourceToPerson` gets a refusal. Lists of BUILDERS.md: the ops that ui/settings and ui/intake newly ask (`lines_of`, `person_at`; `misnamed` in each one's case); a package's birth wants its key in the canon (**Arch**), the workspace and `dist/bundler`.
Older: ties, bias and source pages' cases, which count words of a kind; the made-up `subjects_named` answers must have `aliases`, `identifiers`, `registered`. New: `ui/apart` its own; one file each in ui/settings and ui/intake (`people-apart`). Size 430.
`n93g8msyj` (ui/projects src/looking.ts:67): **the joint changes that file**; look first whether it is met. ui/document's (part 6) is two lines once `ui/apart` is there, but the page is branch a's: a calls it only if c has landed first in the join; else it stays open, said so.

## 10. kernel/members. Branch d
**`n19tny7rv`, weight 1 in kind.** `MEMBERS` (src/tables.ts:62) is `exported` and holds `cover` beside `member`. **Mend,** as kernel/provenance does with its givers (src/locked.ts, `GIVERS`): the cover goes into a table of its own, `covers`, of class `leaves_locked`; each administrator's part of a complete copy holds all, each other member's their own; a reduced copy has none and says so.
Put back without it, a member's cover reads `null`, which `MemberFacts.cover` allows, and credit by cover isn't offered until one is there. **No act gives an active member a new cover today (none found by name): (?)** if that is so, one is needed for an administrator, or a complete copy is the only way; that is the first thing to settle, and it is in `question.md`. `INVITATIONS` and `ADDITIONS` (tables.ts:112, 158) hold covers too: whether a row there pairs one with the handle that joined; the same remedy.
The votes to remove somebody, with their reasons, are `administrators_only`, and both kinds of copy carry that class open (slice/export src/carried.ts:10). It is so by a stated rule for every such table: nothing is changed here; the page of copies says it in one sentence.

| Reader of cover and handle together | Before | After |
|---|---|---|
| The member | their own | the same |
| A teammate | only where the pairing is published | the same |
| An administrator | all | the same; in a complete copy under their own passphrase |
| Whoever holds the hosting account, or is given a copy's files | all, in the open | none in a file. In the store itself as before: "Your account" says so, or the sentence stays untrue |
| Outside | only by the member's choice | the same |

Migration: a table's step may change only itself, so the covers are moved as the package starts, in one transaction, and the old column is emptied (`''`, as it is NOT NULL); the 19 statements that read `MEMBERS` get the cover by one reader. Canon `0mywrp`, `e02e5x`, `m99y27`, `5871np` (Arch: one clause in each of the last two). Contract: `LacksCode` of slice/export gets `cover_names`; kernel/members offers `membersLocked`. Told: slice/export, slice/restore, tool/team-copy, ui/settings, app/plane, intake/source-parts. Size 360.
**`nrtrfw6hf`:** src/access.ts:173, `alone` is given to every item. Only the newest end of all gets it, and only while one administrator is left. Newest of all ends, not of those this reader is told: count before the filter. **`na0664eqm`:** `actsSince` tells an invitation that was withdrawn: it is left out where its state is withdrawn (its row has `state`); one that was used or ran out stays told. Administrators alone read either, before and after. Size 60. New file `told-once`.

## 11. slice/export, `ng8jds25j`. Branch d
src/lacks.ts lists codes and nothing of what members wrote in tables of class `never`. Six codes in both kinds: `own_ties`, `people_contacts`, `standing_questions`, `reminders`, `security_tools`, and `cover_names` in a reduced one; each with its words on the page and in the program, and one line that members enter these anew after a move. Alike in every copy, whether or not there was any. That they stay behind is on purpose (`j328nb`). "Your ties" says beside "It is kept with your team's records": "A copy of the team's record leaves it out."
The joint's `held_copies` stands there: add behind it. Older: export complete.test.ts ("what a copy lacks"), asking.cases.ts, team-copy's. New: none beyond those rows, and one case that each code has words (`say.test.ts` does it). Size 90.

## 12. ui/projects, `n4v5zecds` 6-5. Branch d
The project's page shows its open proposed steps: `open_step_proposals` with `question: null` is asked by src/aside-kinds.ts:336 for those set aside alone. The same for the open ones, each with its words, the mark of machine work, who asked, and the two acts, as ui/question (src/doing.ts:53, seen.ts:686). The sentence "No page shows one for a project ... yet" (the joint's) loses the project, and keeps the whole team: **that sentence is in ui/ai's words, Port B's.**
It is a screen; it changes nothing of the exchange with an AI, so the limit doesn't hold it. Sight: only members who read the project's thinking, by the op's own gate. The first half of the notice (closing a project) isn't taken in: the notice stays open. Size 130.

## 13. found/images, `n9kwmdb60`. Branch d
**Mended already in the joint** (br-clean: pdf-unseen.ts, package.ts): the notice's whole first report; of `left.md` nothing else is owed by code. **Left:** that the member is told. In this landing the smallest that is true: one sentence beside `screen.case.cleaned-without` (ui/case src/case-documents.ts:206, docket-sign.ts:199): "It may still hold what no page shows, such as a hidden sheet, a layer that is off, or notes, and names in them. Open the copy and look before it goes out."
**Not in this landing:** the list of what a copy holds unseen (the third report; some 500 lines over found/images, slice/renditions and ui/case, a contract of its own) and descriptions that a member lets stand (the second). Both stay open under the same notice; the first should be drawn next, before a team publishes an office file. Canon `k8jkfx`. The mend belongs to ui/case files that b doesn't touch. Size 15.

## 14. What else goes along
Since all suites are due. By weight and size:
| Notice | What | Where | Taken |
|---|---|---|---|
| `nw1p4hg6t` (2) | a review copy tells its readers that a finding moved by a hidden paper | slice/review-copies src/consumer.ts: asks `slice/case-checks` which findings of the copy moved for all who read it, as `questionMoveTold` (src/moved.ts) | **yes, d;** 140. moved.ts itself is changed by b25-withdraw: export what is there, from another file, and don't edit it |
| `n0pdprcp6` (3) | `stillShown` is dropped | slice/renditions src/covering.ts, `makeCover`; the evidence's screen | **yes, d;** 70 |
| `nt7a1dzdd` (3) | readers of a link who are no members | substrate/people | **yes, c** |
| 4-5 `n4bas7xyw`, 4-4 `npeghwa7q` (3) | things handed in without a name; the covered copy said to be risky | ui/intake inbox.ts, file.ts | if c has room; else stay |
| 4-6 `n6ba6t6mm` (3) | an empty file | ui/intake bring.ts (a's) and slice/renditions | no: leave open |
| `nx139b0s0`'s kind, `nq3es252q` and the walk's single screens | | | Port B's |
| `n6f0x640p`, `n324bj9j8`, `n83s5dtva`, `ncgn9nxaj`, `nqvhe7y3p`, `ndb1bk05e` (3, 4) | single | ui/entry, found/jurisdictions, substrate/analysis-proposals, ui/feed, ui/settings keys.ts | no; no weight, and another worker has found/jurisdictions |
| `n1kzr03j2`, `nmyakq5ef` and all of ui/ai | the exchange | | the limit, or Port B's |
| 1-5 `njstsv6a8`, 1-8 `n58qrh78v`, 1-20 `n8hqp1eqq`, 1-9 `nhnaq1p6t` (3, 4) | the walk's rest | slice/determinations items.ts, case-judging, case-check-forms, ui/shell | no: after this landing by weight; the last is Port B's screen |
The requirements in group D of notices-order.md wait by rulings; none is taken. `nj1rr41cy` (unit 9) is a landing of its own.

## 15. The branches
| | What | Packages opened | Lines |
|---|---|---|---|
| **b** `claude/br-1392-b` | commit 0; §2 to §8 | found/rule-questions, slice/{case-facts, case-words, case-document, case-preparation, determinations, success-records}, ui/{published, matter (again, making-seen, the reasons), case (case-needs)} | 730 |
| **a** `claude/br-1392-a` | §1 | kernel/provenance, intake/{sources, capture or captured-files}, slice/{case-checks (materials, said), norm-answers (handed)}, ui/{intake (bring), document, matter (handed)}, app/plane | 650 |
| **c** `claude/br-1392-c` | §9 | new ui/apart, substrate/people, ui/{settings (ties, bias-writing and their lists), intake (source)} | 430 |
| **d** `claude/br-1392-d` | §10 to §14 | kernel/members, slice/{export, restore, renditions, review-copies}, tool/team-copy, ui/{projects, settings (account, copies), case (case-documents, docket-sign)}, app/plane | 810: two builders, one after the other: first §10 and §11, then the rest |

**No file twice.** Packages that two open, by file: ui/matter (a `handed.ts`; b `again.ts`, `making-seen.ts`, the reasons' file), ui/intake (a `bring.ts`; c `source.ts`, `when.ts`), ui/case (b `case-needs.ts`; d `case-documents.ts`, `docket-sign.ts`), ui/settings (c `ties.ts`, `bias-writing.ts`; d the account's and the copies' pages), slice/norm-answers (a alone).
Both a and d need a line in app/plane's start, and a and c may (§9): each writes it into its `left.md` and **the lander puts them in**; types of app/plane are red on the branch until then. Each `src/ops.ts` of ui/intake, ui/settings, ui/matter: a line at most, said in `left.md`, joined by hand.

**With claude/sm-b25-withdraw** (9bf9be138c). Packages both open: `edge/words`, `slice/case-checks`, `slice/determinations`, `slice/success-records`. Files of its there: acts.ts, refusals.ts, twice-screens.ts, codes/{kernel-record-declared, slice-reevaluation, substrate-calendar, substrate-obligations}.ts; case-checks src/moved.ts; determinations src/{changed, flags, forces, moves, reading}.ts; success-records src/successes.ts. **None of ours is among them, if commit 0's rule is kept.**
Near misses: a new refusal of `recordGiver` or `linkSourceToPerson` wants words in refusals.ts: use codes that have words (`words_malformed`, `not_a_member` and the like **(?)**), or hand the line to the lander. It moves on: compare again before the join.

**What can begin now:** commit 0 and **b**, **c** and **d**'s first half, at once on f24e2a78ea: the joint's later commits are words and mends. **a** once commit 0 is pushed. Each takes the joint in again before its last reading, and main once 1390 is there.

**Order of reading and running.** Each branch: a blind reading by somebody new, all at once. a and §10 get a second, narrow one: "who learns what they may not?" Then join b, a, c, d, then b25-withdraw, by one worker; types; `parse.mjs`; the new small files by `once`; the whole list once, by whoever is ready last (Port B #25's agreement, 06:28). No suite before.
To land by weight if time runs short: b and a alone are a whole landing; c and d wait for the next that opens a low package, but then the suites come due twice. So rather hold.

## 16. To ask Port B #25
1. Are `slice/case-preparation`, `found/rule-questions`, `slice/case-document`, `slice/case-words`, `slice/renditions` and `slice/review-copies` closed on its side (they stand in the joint, and not in b25-withdraw)?
2. ui/document, ui/settings, ui/intake and ui/projects stand in its unit 10 and in notices of item 1388: none begun, we take `n4v5zecds` 6-5, `n93g8msyj` if still open, and part 1 of `n5q042jw6`?
3. Will it move ui/subjects src/choosing.ts and people-rows.ts to `ui/apart` in its next landing?
4. The sentence in ui/ai on proposed steps of a project (§12).
5. Does b25-withdraw go on to open any file in §15's list; and its `moved.ts`, which §14's `nw1p4hg6t` reads?
6. By walk-case/notices.md three of the walk's mends stand on **its screens**: ui/document (`n5q042jw6`), ui/matter (`ncxmcpcwh`, `ndb1pnwrh`), and ui/projects (`n4v5zecds`). May we, in the files of §15 alone?
## 17. To ask Arch
The key for `ui/apart`; the folds named in §1 (an office as giver), §5 (a paper of fewer days set aside) and §10.
