# `w8-inquiry-contracts`: the contracts of `slice/question-keeping`, `slice/inquiry`, `slice/question-reading` and `slice/citing`, on paper

The papers are `slice-question-keeping.ts`, which is now the [contract](../../../../../packages/slice/question-keeping/contract.ts) of that package, [`slice-inquiry.ts`](../../../../../packages/slice/inquiry/contract.ts), [`slice-question-reading.ts`](../../../../../packages/slice/question-reading/contract.ts) and [`slice-citing.ts`](../../../../../packages/slice/citing/contract.ts), made from the contract of `slice/inquiry` as `main` had it at `be1e053c3`. The last three stand as the contracts of their packages, whose code has landed; what changed in them since is in [`w8-question-family.md`](w8-question-family.md), and what the canon was asked is folded (item 640). Sizes in bytes, formatted, and as a contract bound to its code:

| Paper | Formatted | Bound |
|---|---|---|
| `slice-question-keeping.ts` | 67,897 | 69,467 |
| `slice-inquiry.ts` | 43,194 | 45,176 |
| `slice-question-reading.ts` | 73,036 | 74,994 |
| `slice-citing.ts` | 74,904 | 77,562 |

**Four pieces, where three were drawn.** Written whole as drawn, `slice/inquiry` came to 99,591 bytes before its code was bound: `HeldQuestion`, `writeHeld` and what goes with them take some 40 KB where the drawing guessed 12. Leaving out what was said twice would have brought it to about 91,000. So the question as it is held, with the one way to write it, is a package of its own beneath: `slice/question-keeping`. The cut follows the drawing's own line, the keeper beneath and the acts above, one step further down. Each fact keeps one holder, and **no user moves:** three packages are given its handles, and everybody else finds each item where it was, passed on by `slice/inquiry` (39 items, and the new `QuestionOver`) and `slice/citing` (3). Two other cuts were looked at and left: waits and drawings apart from the question (a wait ends in the commit that concludes, so the upper piece would need a slot), and drawings in `slice/question-reading` (`slice/steps` would need a second handle, and setting aside would have to move).

`slice/citing`, over 75,000 bytes bound, has two checkers, and the halves part at the section "accounts of the support". The others have one each. `slice/question-reading` is 6 bytes under: if its binding comes out longer it has two as well, parted at "reading strength".

`main` has the 247 items of the drawing's list, none more and none fewer. Each stands in exactly one paper, but for `RegistrationRefused`, which each start has, and the private `ActRefused`, in two. 166 read as they did but for how a constant is declared and where lines break. 19 differ only by a handle's name, a package named beside an item, or an entry's title of today. The other 62 are changed as said under "Met". 42 are assigned to `slice/question-keeping`: 39 of `slice/inquiry`'s and, from `slice/citing`, `ExpungedPlace`, `NothingThere` and `ChangedFirst`, since what stands at such a place is the keeper's to say. `questionsExpungedUnderHold` goes to `slice/citing`, whose act removes. The papers were type-checked together with those of waves 4 to 7, and with the contracts and the source of their users on `main`. What stands under "Met" holds on `main` once the piece's code has landed.

## Met

On paper, for the units that write the code to make true. The notices are closed by the pull request named with each, not by this one.

- `slice/inquiry`: "A way to hand back a question opened by `slice/contradiction` or `slice/understanding`": `handBack` of `slice/citing` (C2).
- `slice/projects`, `slice/understanding`: "In their code: a thing purged answers `null`", inquiry's part, `n67v3w6ae`. `kernel/record`'s contract settles what the design left open: `wholeRestriction` answers for a thing deleted or expunged as it stood when it went, in a copy put back too, and its `null` then says that everybody could see it; only one purged answers `null` and must be hidden. So the record decides for every bundle, and the limit kept with a leg decides for rows alone. The third word, `purged`, is written once a day while `purgedBundle` answers it, and leaves with the copy. Between a purge and that turn the leg is hidden all the same: the record has no history of a bundle which a leg names, and it was held when it was cited (`targetsSeen`).
- `slice/inquiry`, "Citing several things in one act" (`crnvxr`): **not written.** A leg states its own role, which is the member's to say, stands in no set of reasons, and takes no `seen`, so that several can be cited side by side: one press of "Cite these together" can send `citeLeg` for each and show each outcome. An op for several would add nothing to that.
- `slice/inquiry`, "how many questions name somebody, in the caller's sight" (`p14-subjects-1.md`): **written,** since `3j471j` has the directory of people show "how many documents, questions and projects name them and when the newest was added": `questionsNaming` of `slice/question-reading`.
- After a copy is put back every citation is handed over again (`w6-acquisition-contracts.md`): `citingRebuild`.
- The design's C1 to C12, all of them, and which code closes their notices:
  - C1, `nwn652cc4`, `nwzbapbnm`: a member who concludes or divides a question nobody had asked asks it by that, and is warned of the persons it names. The table is `slice/question-keeping`'s, the acts `slice/citing`'s; both land in the second pull request below.
  - C2, `nwzbapbnm`: `slice/citing`, with `slice/contradiction`'s call of `handBack`.
  - C3, `nsebscrpg`: `slice/question-keeping`, `MachineRaised` on both arms of `QuestionOrigin`.
  - C4, `nmrthqe10`: `slice/citing`, `writeVersion` and `LegIn`; `writeHeld` refuses to write such a leg unmarked. What follows from it:
    - A thing is a hunch in both roles or in neither (`hunchOwed`). None becomes a hunch beside a leg on the same thing that is none (`held_unmarked`), and `clearHunch` clears the thing, in both roles and for what was withdrawn. *Tradeoff:* to make a hunch of a thing cited in both roles, a member withdraws one leg, changes the other and puts the first back.
    - A leg put back, narrowed or moved onto such a thing becomes a hunch, and wherever one becomes so a letter stated on it comes off.
    - A version older than the hunch, which has that thing as evidence, is neither accepted nor concluded on (`hunch_uncleared`), and `VersionStanding.unmarkedHunch` tells a project of it. *Tradeoff:* the member writes another version first, which is one act.
  - C5, `nh6bnf90p`: `slice/question-reading`, `LegUncitable`; `slice/citing`, the argument `limited`, on `narrowLeg` too, where it speaks of the leg narrowed.
  - C6, `nc31fb0qs`: `slice/inquiry`, `RequirementHeld`.
  - C7, `n0x4kyta4`: `slice/question-keeping` keeps `removed` and `ground`, `slice/question-reading` shows them. Why a question was set aside, or a version moved, is `null` once expunged.
  - C8, `nb2csc3hn`: `slice/inquiry`, `inquiryRebuild`; each of the four has its own.
  - C9: `RestsOnLimited` no longer counts a rejected account, and says what holds between two limited questions. Taken: one careless account could else keep a question shut for good.
  - C10, `nhcsqv9qm`: `slice/citing`, `LegMoved`.
  - C11, `nv84d3xgn`: `slice/citing`, `acceptSuggestedForTeam`, as item 521 (1) (a) has it.
  - C12: a question that another rests on may be deferred, and not dismissed. Taken: `gse9ge` guards retirement alone, and `deferred` isn't retired.
- `flagged` and `waits` in `QuestionChanged.what` (understanding C10, projects C7), `ended` on a wait (projects C7), `limited` on `acceptOwnVersion` (projects C4), the drawings told anew (projects C11: `drawingsAllTold`), and that a plan holds nothing back (plans C2: `INQUIRY_TYPES`).
- What no design named, and the papers now say:
  - A leg changed where it stands cites nothing new (`standing` of `LegToJudge`), so one on what was since dismissed, removed or limited can be changed, or cleared, like any. It keeps how the thing stood when it was cited, by which what became of it is still told.
  - An act within another package's transaction judges a carried leg by `citableStill`, which takes the leg itself.
  - An act of a member's whose words would make the question longer than the record holds answers `question_over`, where it adds neither a leg nor a version.
  - The statements of a project's lens come off by `writeHeld` itself as a question opens, by `takeUpForTeam` too, and the change is told, so that a search's letters follow.
  - The parts of a question surfaced in a member's own private matter have that member for their asker, whoever divides it.
  - A suggestion held to a hidden project is unknown to whoever may not read that project, by its id too, and its expunging has a line of the history which that project alone sees. *Tradeoff:* an expunging that names nothing else leaves the rest of the question's past as it is.
  - A suggestion set aside is read by every read that takes a version, as `versionsOf` lists it.
- `ne355a6s9`, `n967ph92p`, `nnc7r9c5w`: two things in `LegConditionCode` were untrue. An edition is never deleted whole nor withheld by an order ([727](../../../../harvest/rulings/727.md), [734](../../../../harvest/rulings/734.md)), so `edition_deleted` and `edition_withheld` are gone; and it now says that a document destroyed alone is no condition of a leg. The entry on that, `693q64`, is cited. `ne3wdazfm`: each piece says which of its tables travel; none is a source's.
- Of the design's "to be settled before code": since when each condition stands is a table before `LegConditionCode`. `stale` and `underived` say `null`, since `gradeFactsOf` and a derivation tell that it is so and not since when, and `gone` does for a row; `Content.earlierSince` serves `read_again`, so `readingsAfter` isn't needed for it. What must be waited for is said at `judgeLeg`: `cite`, `occurrenceAt` and `portionEarns`, and nothing else.
- What a refusal names that has no id is told as a fact: a leg by its key (`leg`), a version, a set of reasons (`ground`), a place, a bound. On `main` these comments speak of `items`, which take ids alone.

## Owed by others

- `kernel/dimension`, the comment on `DimensionDeclaration`: "the record types it owns (which it also gives `kernel/record`)" *becomes* "the record types it answers for, which it owns and also gives `kernel/record`, or whose owner is another package of its family that declares none here". Its code checks neither. It blocks nothing.
- `slice/contradiction`, once `handBack` stands, in wave 9 with its own pieces: its consumer calls it as it removes a candidate whose question it concludes itself.
- `slice/projects`, `slice/understanding` (then `slice/reevaluation`), contracts alone: `reading` for `chainOf`, `flagOf`, `settleFlag`; `citing` for `acceptOwnVersion`, `versionStanding` and, by the root, the opener. `slice/projects` calls `drawingsWillBeTold` in its start and `drawingsAllTold` once its rebuild has told every drawing; takes `limited` in `conclude`, and refuses `hunch_uncleared` there and wherever it comes to stand on a version whose standing says `unmarkedHunch`; and drops what it wrote about quiet waits. The comments on `flagOf` and `settleFlag` name `slice/understanding`; wave 11 names `slice/reevaluation` there.
- `slice/action`, `slice/determinations`, contracts alone: nothing in their starts. Each is given its opener by the root, from `bindQuestionOpener(citing, ...)`. `slice/action`, then `slice/litigation-holds`: `questionsExpungedUnderHold` takes `citing`.
- `slice/case-preparation`, `slice/case-signing`, contracts alone: `reading` for `chainOf`, with their own contracts.
- `slice/case-drafts`, `docket`, `steps`, `filings`, `plans`, `assistant`: nothing in their source or contracts. `Inquiries` keeps its name, and every item they take from `slice/inquiry` is passed on there.
- `slice/restore` needs no line: the root registers the four rebuilds, `slice/question-keeping`'s first. `slice/export`: the four packages in place of one, by the root's lists.
- `ui/subjects`: People shows the figure of `questionsNaming`, up to 200 rows at a call. `ui/find`: "Cite these together" as one press that sends `citeLeg` for each, each with its own role. When next opened.
- `ui/document`, `ui/find`, `ui/settings`, `ui/intake`: nothing at the landing. The arguments that are new in `writeVersion`, `moveVersion`, `narrowLeg`, `concludeQuestion`, `divideQuestion` and `LegIn` may be left out, and are then not said; a screen that concludes gives both, and one that narrows gives `limited` once the member has said so.
- **The plan of the splits, for the coordinator:**
  - `splits/ORDER.md`, the row of wave 8: **W** `question-keeping`, `inquiry`, `question-reading`, `citing`; 2 + 7 + 2, the two for the users of this family; in "In short" one piece and three jobs more. "How a split goes", point 4: "In that of `inquiry`, `question-keeping` lands first, by itself, then the other three together." "Contract first": "all of `question-keeping`". "What each wave makes stale": before the family, the starts of `contradiction` and `import` and the worlds of `case-drafts`, `contradiction`, `docket`, `import` and `steps`. "Canon entries": one new, for `question-keeping`.
  - `splits/README.md`, the row of inquiry: `question-keeping` 68 (69 bound), `inquiry` 43 (45), `question-reading` 73 (75), `citing` 75 (78, two checkers), measured on the contracts.
  - `splits/inquiry.md`, at its head: "The contracts are in `contracts/`. The question as it is held is a fourth piece beneath, `slice/question-keeping`, since `slice/inquiry` came to 99.6 KB: what this page gives to the keeper is there, and `slice/inquiry` keeps asking, setting aside, waits and drawings. The cascades and the flag are the keeper's, not `question-reading`'s; `standingNow` and `strengthOfHeld` are `citableStill` and `basisRead`: see [`w8-inquiry-contracts.md`](../port/owed/w8-inquiry-contracts.md)."

## Asked of Bob

- **Asked of Bob** in the viewer, each decided meanwhile as recommended (25 December 2026); his answers govern:
  - `q0pxqcr2b` on `gse9ge` (Bob agrees with (a), item [751](../../../../harvest/rulings/751.md)): may a question that another question rests on be set aside for now? *Options:* (a) deferred yes, dismissed no; (b) neither, as today; (c) both. *Costs:* (a) an answer may rest on a question the team has put off, which each reading of it says; (b) one question that others lean on can't be put off until each has let go of it; (c) an answer rests on what the team has thrown out, which the entry forbids. *Chosen:* (a).
  - `qx8tc345z` on `m9mq7p` (Bob agrees with (a), item [752](../../../../harvest/rulings/752.md)): may a member open a private question to the team while an account they rejected rests on another question the team can't see? *Options:* (a) yes, and the rejected account then shows that something is withheld; (b) no, as today, where nothing can undo it, since an account is never changed; (c) let the member remove the account first, which only an expunging does, and on four grounds alone. *Chosen:* (a).

## Must act

- `slice/inquiry` * -> none: no contract on `main` changes; the papers are documents.
