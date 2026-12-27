# The words: the blind verification

23 December 2026, `claude/e-words` at `548bcdeb`, against the canon, the contracts and the four standards. The packages' tests were not run. The probes are this verification's own small programs. All 536 acts and 1,053 refusals were read beside their contracts' comments (the first part of each); of the 4,049 words of answers, about half were read, and only some beside their types, so more like V3 to V7 may stand among the rest.

11 defects, 10 gaps, 5 departures from a standard. Line numbers are at that commit.

## V1 (defect)

`packages/edge/words/src/words/acts.ts:898, 903`

The warnings before `make_team_question` and `take_up_for_team` say that every member can read "all it rests on". They can't: what the question rests on keeps its own sight. A member deciding on an act that is never undone is told of a disclosure that doesn't happen, or takes a limited document to be opened.

**Evidence.** The contract of `makeTeamQuestion`: "What it rests on keeps its own sight, so a document limited to the project stays so, and others are told only that something is withheld". `takeUpForTeam` opens "with all that `makeTeamQuestion` says of opening", steps included, which its words leave out.

**Source.** slice/inquiry contract (makeTeamQuestion, takeUpForTeam); a7gkpc; 72kdx3

## V2 (defect)

`packages/edge/words/src/words/acts.ts:770`

The warning before `approve_redaction`: "The copy with parts covered becomes the one your team shows." The copy becomes a separate document at `collected`, still to be released, and may stay limited as the original is; the original stays seen by whoever saw it. The words also leave out what is decided and can't be undone: whether the copy opens to the whole team.

**Evidence.** The contract of `approveRedaction`: "The copy becomes a document of its own at `collected`, released like any other"; "The original stays as it is"; it takes "whether the copy opens to the whole team or stays limited".

**Source.** intake/capture contract (approveRedaction); a7gkpc; 8rmqvz

## V3 (defect)

`packages/edge/words/src/words/codes/slice-case-document.ts:111`

`case-document.acknowledgment` reads "Who has agreed that it leaves this out". The code is the kind of statement in which the publisher acknowledges the bias the case was made under; it is nobody's agreement, and not about what was left out, which is `left_out`.

**Evidence.** `StatementKind`'s comment, slice/case-document/contract.ts:1395-1399: "the publisher's acknowledgment of the bias it was produced under".

**Source.** slice/case-document contract (StatementKind); 19f91f

## V4 (defect)

`packages/edge/words/src/words/codes/slice-case-drafts.ts:137; packages/edge/words/src/words/refusals.ts:1222`

An outside reader's or a member's word that they READ what the draft leaves out is said as agreement: `case-drafts.acknowledgment`, "Somebody agreed to what it leaves out.", and the refusal `statement_missing`, "nothing to agree to yet". It puts an assent in the mouth of somebody who gave none. The same package's other words (lines 169, 177) have it right.

**Evidence.** `ReadingSent`: "that they have read what the case leaves out, in their own words"; `acknowledgeStatement`: "records that they read what the case leaves out".

**Source.** slice/case-drafts contract (LastChange, ReadingSent, acknowledgeStatement); zds795; n55d14

## V5 (defect)

`packages/edge/words/src/words/codes/substrate-ties.ts:22, 31`

Two kinds of connection are said as something else. `ties.step_source`, "A step led to it": it is a passage a member attached that states a declared relation. `ties.pair`, "Two captured documents refer to each other": the rule connects two documents that both name one person, body or thing, and neither need mention the other, so a reader is told of a link that doesn't exist.

**Evidence.** substrate/ties/contract.ts:193, 212: "`step_source`, evidenced, a passage a member attached that states a declared relation"; "`pair`, two captured documents resolving to one entity are connected". The old list's approved name for the first is "Stated in a source" (setup-words/rows.mjs:251).

**Source.** substrate/ties contract (ConnectionKind, SystemRuleKey); w669qr

## V6 (defect)

`packages/edge/words/src/words/codes/substrate-money.ts:87`

`money.attribution` reads "Whose money it is". The set gathers payments counted toward one contract where no identifier joins them, and says nothing of whose money it is. The canon has the words.

**Evidence.** substrate/money/contract.ts:978-982; canon v2ykzt: "counted toward this contract".

**Source.** v2ykzt; ra05bn; substrate/money contract (SetPurpose)

## V7 (defect)

`packages/edge/words/src/words/codes/substrate-organisations.ts:74`

A member's identity claim is labeled "The same person", as a fact. The canon forbids it: a claim is said as claimed.

**Evidence.** `ClaimKind` `same_as` is what a member claims; canon cm48q0: Civicsmith's words are "claimed the same person, grade B, because ...", never "is the same person". `not_same_as` (line 75) has the same fault.

**Source.** cm48q0; dk21v7

## V8 (defect)

`packages/edge/words/src/words/refusals.ts:1306`

After `conflict_unknown`, the member is told "Open it to see which projects hold its sides." Which projects hold them is just what is kept back until every one has asked, and the code answers alike for a conflict that is not there. The recommendation promises what the product refuses, and hints that there are hidden holders.

**Evidence.** `ConflictUnknown`: "or there is none. All answer alike", cited to pqp2ac (told "nothing about the other side") and 8vc2p7.

**Source.** pqp2ac; 8vc2p7; bectt8

## V9 (defect)

`packages/edge/words/src/words/refusals.ts:1668`

`leg_unplaced` ends "Each is named here." Where the leg is one the member may not see, none is named, and the code alone tells them. They are sent to look for a name that isn't there.

**Evidence.** slice/inquiry/contract.ts:2036: "A leg the member may not see is never named: they are told of it by this code alone"; src/life.ts:375 refuses with no items.

**Source.** slice/inquiry contract (LegUnplaced); bva8mf

## V10 (defect)

`packages/edge/words/src/words/acts.ts:927`

`delete_step` says "nothing else is lost". A wait for the step goes with it and is shown no more. And where other questions still refer to the step, only this question's reference goes: the step is not deleted, which the label says it is.

**Evidence.** The contract of `deleteStep`: "only the question's reference goes"; "a wait for it goes with it: no read shows that wait again". (The act may not tell the member which of the two happened, so the words have to cover both.)

**Source.** slice/steps contract (deleteStep); a7gkpc

## V11 (defect)

`packages/edge/words/test/contracts.ts:25-27; packages/edge/words/test/bound.test.ts ("every package is a dependency")`

The list of packages "below the edge" leaves out the folder `edge` alone, so the other edge packages (`app/*`, `ui/*`, `e2e/*`, `dist/bundler`, `dist/installer`, `app/browser-tool`) count as below it. The first of them to merge fails this package's test, and the remedy the test asks for, making it a dependency, is a cycle for every one that uses the words (`ui/*`, `app/plane` for FEED_WORDS, `dist/*` for the programs' words).

**Evidence.** Read against the worktree of claude/e-plane, where packages/app/plane and packages/e2e/journeys have a contract.ts: neither is filtered out, neither is in package.json. Canon 5nqts2 lists them as edge packages, tier `edges`.

**Source.** shz139 and 5nqts2 (nothing imports the edges)

## V12 (gap)

`packages/edge/words/test/bound.test.ts ("every type of a contract that writes codes"); packages/edge/words/CLAUDE.md ("When a package changes")`

A new code can go unworded without anybody noticing, which the notes and CLAUDE.md say can't happen. The test takes a type's code as worded if the same text is (a) any refusal of any package, (b) said by any item of any package, (c) in the package's `UNMET`, or (d) a word of any other type of that package, whatever it means there. A type that writes its codes through a type that is not exported, or in an op's answer itself, isn't read at all.

**Evidence.** Probe (e-words/pool.mjs): to slice/standing's contract were added `NewA = "threat_found" | "asker_left" | "to_resolve"`, `NewB = "last_owner" | "hold_unknown"`, `NewC = "no" | "member" | "off"`, an op answering `{ state: "brand_new" | "never_worded" }`, and an exported type over a non-exported one. None is reported missing; `foreignCodeWord(standing, "threat_found")` is null. (d) is how V3 passes unseen.

**Source.** 19f91f; the task ("a code with no words fails the type-check or a test")

## V13 (gap)

`packages/edge/words/src/words/remedies.ts; packages/edge/words/src/words/refusals.ts:2618`

Recommendations and owners' refusals are bound by half. That an act can refuse with the code, or that the owner refuses with it, is checked by nothing: a remedy for a refusal its act no longer gives, or an `OWNERS_REFUSALS` entry under a misspelled package, stays for ever. The test of the owners' words builds every owner as `slice-<short>`, so even the name isn't held to a package. And a package that begins to mean something else by an existing code is said in the general words, silently.

**Evidence.** `REMEDIES` is typed `Record<string, Partial<Record<keyof REFUSALS, string>>>`, `OWNERS_REFUSALS` likewise; bound.test.ts checks only that the act exists. `RefusedBy` could give the codes for each op.

**Source.** 19f91f; bectt8 ("Distinct conditions get distinct codes")

## V14 (gap)

`packages/edge/words/src/words/remedies.ts; docs/engineering/slices/contracts/words.md (choice 5)`

The canon asks for the act's own fixed sentence of what to do next ("each act keeps its own remedy"). 16 pairs have one, for 536 acts; every other refusal gives the condition's general remedy. It is a decision against a settled entry, made in the notes; the entry is not changed, and no question or ruling is named.

**Evidence.** Canon bectt8 in full; `Object.keys(REMEDIES)` has 15 acts.

**Source.** bectt8

## V15 (gap)

`packages/edge/words/src/words/marks.ts:19-20`

Two of the weights don't say what the canon says the rung is. `terminal`: "opening it again takes a reason"; the rung is one with no way out. It stands beside warnings that say "never" (`expunge_from_case_draft`, `clear_standing`, `record_team`). `attested`: named "You sign this"; the canon says that members read it as "Signed". Both are wordings Bob approved in the old list, so the conflict between the two has to be settled by him, not here; the notes don't mention it.

**Evidence.** Canon 21ce86: "Internal, and cannot be walked back: the target state has no way out"; "Members read it as 'Signed'". Old rows 13-14.

**Source.** 21ce86; a7gkpc

## V16 (gap)

`packages/edge/words/src/words/marks.ts (MARKS)`

The mark "Hint · machine work" is missing, and no word anywhere says "hint". The canon has it on everything Noticed that reaches a member, and asks that what the machine raised be called one. It was in the old list as approved (`mark.hint.label`, `.means`), with `mark.strength`, `mark.due`, `mark.band` and `weight.dots`; the port report says that one alone was dropped of the fixed terms.

**Evidence.** `grep -i hint` over the 7,900 words: none. Old rows 21, 62-64, 67, 70. e-words-port.md, "From the old words".

**Source.** sj6f3n; je0ar1

## V17 (gap)

`packages/edge/words/src/words/codes/substrate-norms.ts:36, 37, 54, 55, 57; packages/edge/words/src/words/codes/substrate-standards.ts:17-18; packages/edge/words/src/words/codes/slice-case-document.ts:168-171`

The canon fixes what members read of a norm, and the list says it in other words: "Only a citation of it is held." for "Cited, not seen"; "It was looked for and not found." for "Looked for, not found"; "Must be followed" for "Required"; "At the office's discretion" for "At the discretion of" the holder; "A yardstick, not binding" for "Benchmark · not binding on"; "Can be read in a reading room" for "Reading room only"; "Must be paid for" for "Behind a paywall".

**Evidence.** Canon qczjb6, each in quotation marks; settled.

**Source.** qczjb6

## V18 (gap)

`packages/edge/words/src/list.ts:45-52`

Only "Undetermined" is held to be one fixed term where a package answers it. The other marks stand again in the vocabularies as separate words, unprotected and with no note, so a translation can make them say different things and a change to one isn't recorded: two keys for one thing.

**Evidence.** Probe: `basis.unrated`, `inquiry.unrated`; `basis.machine`, `contradiction.machine`; `case-document.withheld`, `public-read.withheld`, `publication.withheld`; `case-document.search-outcome.never_looked` (Nobody looked); `ties.hunch`, `traverse.hunch`; `basis`/`dimension` `.capture`, `.connection`, `.testimony`; `content.capture`, `.testimony`; all `protected: false`, `note: null`.

**Source.** mmg9wy; 99egr2; a7gkpc ("every mark"); cbck84 ("one fixed treatment")

## V19 (gap)

`packages/edge/words/src/words/acts.ts:378, 680`

Two warnings of what is never undone are not protected: `open_observation` ("This can't be undone.") and `expunge_organisations_item` ("This can never be undone."). The words are right by both contracts; the ops' weights don't say `neverUndone`, and the test here holds the words to the weight, so they can't be protected. slice/content and substrate/organisations owe the weight, and the notes' list of what others must do doesn't say so.

**Evidence.** `openObservation`'s contract: "opens it to the team, which nothing undoes"; both are listed with weight `reasoned` and `neverUndone: false`.

**Source.** a7gkpc; 3t497w; jzwjqt

## V20 (gap)

`packages/edge/words/src/words/acts.ts:848, 865, 174, 198, 828`

Acts told by half. `grant_review`: leaves out that the reader can also comment, and that the link has a last day, naming only two of its ends. `ask_to_resolve`: "may tell them which project yours is"; asking names it to the others' members once all have asked, a hidden project too, and the screen has to say so first. `reactivate_member`: doesn't say that a former administrator comes back as an ordinary member. `set_pairing_published` and `mark_paid_result`: say only what happens when it is switched on, though the same act switches it off or takes the mark back.

**Evidence.** The contracts of grantReview ("read and comment"; `last_day_passed`, `edition_published`), askToResolve ("each is named ... a hidden one among them ...; the screen says so first"), reactivateMember, setPairingPublished (`published: boolean`), markPaidResult (`null` "takes back a mark").

**Source.** a7gkpc; pqp2ac; nehpw2; the contracts named

## V21 (gap)

`packages/edge/words/src/words/acts.ts:14, 425, 489, 926`

`decline_reading`, `decline_follow`, `decline_standing` and `decline_step` say "set aside for good, with your reason". The reason may be left out in all four (`null`), and then there is none.

**Evidence.** "Takes a proposal and why, or `null` for no reason given" (declineReading); "a reason, or `null`" (declineFollow, declineStanding); "why, or `null`" (declineStep).

**Source.** the four ops' contracts

## V22 (standard)

`packages/edge/words/test/say.test.ts ("no word uses an exclamation mark ..."); packages/edge/words/src/words/codes/*`

The test of avoided words covers some of the canon's list and says so of "the words Civicsmith avoids everywhere". Left out: "content", "data", "instance", "plane", "op", "token", "knows", "network", "conflict", "AI" as a label. "Know(s)" stands in 32 words (`refusal.zone_unknown.says`, `recognisers.no_type_registered`, `ai-gate.civic_work`); "Read by an AI" and "Typed out by an AI" label machine work (found-text-chain.ts:29-30).

**Evidence.** Search of the list; canon wjc65w. (The API fields named by outside tools, "token" and "instance", are those tools' own words and may stay.)

**Source.** wjc65w; xrekea

## V23 (standard)

`packages/edge/words/src/words/codes/slice-content.ts:78`

"A number plate" is British; American English says "license plate". The test's list of British spellings doesn't catch words.

**Evidence.** Canon fz0wsb.

**Source.** fz0wsb

## V24 (standard)

`packages/edge/words/src/words/refusals.ts:2346 and about ten others; packages/edge/words/CLAUDE.md`

A refusal "never says that nothing was changed: `nothingWritten` does". `when_stale` says "so nothing was changed", shown beside "Nothing was changed."; `hold_unknown`, `tools_changed`, `set_refused`, `projects_unreadable`, `hypotheses_unreadable`, `focus_unreadable`, `digest_mismatch` and others say it in other words.

**Evidence.** Search of `refusal.*.says` for "so nothing was", "not kept", "not done".

**Source.** the package's own CLAUDE.md, How a word is written

## V25 (standard)

`packages/edge/words/src/list.ts:87-101`

`let list` is module-level state that is assigned on a request and outlives it. It is a copy of constants, so no request sees another's data; the rule makes no exception, and nothing says why this is safe.

**Evidence.** Code read.

**Source.** kr2j97

## V26 (standard)

`packages/edge/words/contract.ts:47, 71, 131, 135; packages/edge/words/test/bound.test.ts (last case); packages/edge/words/test/say.test.ts (`led > 3500`)`

Doc comments run to 126, 143, 166 and 219 characters on one line where the rest wrap at 120. And "the list holds every vocabulary, refusal, act, item and mark" checks only that there are more than 7,000 words, which proves nothing its name says; the other cases prove each part.

**Evidence.** awk over the files; the test's one assertion.

**Source.** c5whws; 2nzkzj
