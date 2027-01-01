# `six-filings-contracts`: the contracts of `slice/filings` and `slice/counsel-packets`, on paper

The papers are [`slice-filings.ts`](../../../../../packages/slice/filings/contract.ts) and [`slice-counsel-packets.ts`](../../../../../packages/slice/counsel-packets/contract.ts), made from the contract of `slice/filings` as `main` had it at `4cdde6ff3`; the drawing of the cut is [`filings.md`](../../splits/filings.md). No package has changed, and no other paper. Sizes in bytes, formatted, and as a contract bound to its code:

| | Formatted | Bound |
|---|---|---|
| the contract on `main` | 79,486 | 81,905 |
| `slice-filings.ts` | 89,485 | 91,889 |
| `slice-counsel-packets.ts` | 32,711 | 34,035 |

The first has two checkers: the halves part at "a text's sentences" (42 KB, 47 KB). **Two packages, not one:** with what is asked, one would be some 108,000 bound. Counsel's packets go above, by the line the design names. The lower one stands 1,900 past the 90,000 at which a paper is looked at for another cut, as `substrate/norms` does (90,904), and 8,100 under the limit. *Not cut again:* the next line, the hold notice and a member's own words, would part one check of sentences between two packages. *Tradeoff:* whatever is added next is weighed against that line first.

Of the source's 128 items 48 read as they did, but for blank lines between them; 72 are changed as said below; two of all these stand in both papers, each its own (`Written`, `ActRefused`); 4 are renamed (`readText`, `TextShown`, `PrepareRefused`, whose names others have, and `setFilingsProposalAside`); 4 are gone: `OwnHiddenReader`, `NotOwnHidden`, `registerOpened`, `PointingStands`. The two were type-checked with every paper on `main`, and with the contracts of their users. No error is in either; `slice/plans` takes `Filings` as it is, and its other errors, with those of `slice/escalation`, are the imports that [`w14-action-contracts.md`](w14-action-contracts.md) divides. The slots were filled in the same check: `registerBundleAction`, `registerRemovedUnderHold`, `registerRestingReader`, `registerOwnWordsChecker`, and the receivers of both kinds of work.

Written to `slice/determinations` as it is on `main` (pull request 654).

## Met

On paper, for the units that write the code to make true; the notices are closed by the code of the piece named.

- *The design's facts and tables:* in the lower head, once each: who sees a text and may act (F1), what is so and what is shown (F3), what is disclosed (F4, F5), what moved (F11), how a text stands (T1), an approval (T2), a sentence (T3, T7), a blank (F6, T4), the label (F9, T5), whose words (F10, T9), one spelling (its §3), acts that meet (§4), what a refusal tells. F7 is in `beforeApproving`, F8 in `PointedOut` and `SentenceShown`, F12 in `checkOwnWords`, T8 in `FILINGS_ITEMS`. In the upper head: who sees a packet (F2, T6), what a version holds, how a proposed theory stands (T7).
- *The design's points.* `slice/filings` but where another is named:
  - C1: `text_withheld`, where a sentence cites something withheld, or `disclosuresFor` or `exhibitsFor` says that something of the file is; not wherever `OutgoingShown.withheld` is true, which covers anything of the action. A sentence with a cite withheld reads `faults: null`: not checked, and not "not borne out".
  - C2, `nycr84pmv`: `FaceLine`, `disclosuresFor`; and `PacketShown`, by the same function.
  - C3, `nn26qb5gn`: the table of a text; `TextListed.sent`, `TextOfAction.sent`.
  - C4, `nd769mwqm`: `TextCite.withheld`, **against the design in its form:** one stands for all that a sentence cites unseen, and names the sentence, so that nobody learns how many and a member may move or reword it. *Tradeoff:* a colleague drops all of them or none.
  - C5, `npkrne1nr`: `not_for_all`, and the rule of a blank. **Beyond it:** what a member wrote in a question or a determination, the claim of a finding not yet published among it, fills no blank by itself. Else it would stand in letters after it was expunged where it stands, and neither package tells anybody of that. *Tradeoff:* the member writes such a claim in; `beforePreparing` shows it among the points. And `expunged`: where words of an action filled a blank, that blank alone opens again.
  - C6: `slice/counsel-packets`. (a) the table; (b) `PacketMalformed`; (c) `seen`, `packet_moved`; (d) `TheoryAsked`; (e) "what a version holds", with `gone`; (f) `startCounselPackets` and `packetsResting`. The same rule of edges holds for a text's bundle, with `textsResting`.
  - C7, `n4n4mt5xs`: `TextSeen`, `TextMoved`, `resolved.covers`. `TextSeen` is of the version read, so nobody approves a later one by having read an earlier.
  - C8: `TemplateListed.purpose`, `writeTemplate`. `null` keeps the purpose of what it is made from; a member may state another.
  - C9: `stake`, `jurisdiction`, `stances`, `ownMatter`; `held`, `position` and `joined` leave the start, since `gate` answers both.
  - C10: `FaceLine`, `stake` first; `PacketShown.holds.stake`.
  - C11: (a) `OutgoingShown`; (b) `Approval.replaced`; (c) `SentenceMark`; (d) `asApproved`, on the page alone; (e) "what is so, and what is shown", with `NothingToDocument`: it goes by what is so, and of an action that rests on hidden things alone `withheld` is said; (f) `AnswerDayMissing`.
  - C12, `nb42zqkk4`: `Approval.file`, `text`, `gone`; `TemplateListed.title`; `TemplateReview.act` and `named`; `CounselShown`; `Written.gone`. An approval is named by its own act.
  - C13, `nhhkz177h`: `startFilings` fills `registerWordsCopied` itself, so the root has nothing to do for it.
  - C14: `judgeFinding` takes `null`. C16: `registerOpened` is gone. C17: below.
- *`ny5y1n583`* (`j69h1r`, item 556): each package's comment says which tables travel, in a copy of either kind; none is a source's; none is sorted into the class of a complete copy alone (`qs50tj6m6`). Both packages.
- **Approved files as a colleague reads them.** An approved file holds what its approver saw, disclosures and exhibits among it. A colleague who may not see all of that gets `gone: "withheld"` in its place; by `main`'s words they would have read it whole. *Tradeoff:* they read the words on the page, and can't check the stamp.
- **After the blind check:**
  - *A template made from a text the reader may not see* says `withheld` of that, and gives no id: `TemplateVersion.from`.
  - *A project's stake in a stamp* goes from every approval as it is expunged where it was declared (`stakeCopies`), and reads `expunged`. It is in no digest.
  - *Another language than English.* `checkSentences` reads English. A sentence stated as fact in another, in which it finds nothing, reads `language_unread` among its faults, and own words `not_supported` by it, so that none passes as borne out. It stops no approval, as nothing else not borne out does. *Tradeoff:* each such sentence shows it. `slice/project-journal` keeps the code as it is.
  - *Which template a text began as* is the one its words were last taken from; the label goes by every version up to the one approved.
  - *A proposal* is open while the latest version has one of its sentences unresolved and the text can be revised; none is asked for or taken on a text sent, or of an ended action.
  - *A version whose words read `null`* shows no sentences, blanks, lines or exhibits.
  - *A packet about something purged* is known to whoever sees the project that was of when it was pinned; where that is gone too, to who made a version of it alone. *Tradeoff:* a colleague who joined later never learns of such a packet.
- **What is told of another team's finding outside this team:** `FaceDisclosure`. `Disclosure` of `slice/action-dates` carries all of `acceptedWork`, with why this team's member accepted it and what they found missing; printed in a file that is sent, those words would leave. The file has whose it is, which edition, when it was accepted, and that team's identity and stake.
- `OWED.md`: templates read with their purposes and blanks; the label (443, 466); own words, by `slice/project-journal`'s slot; `readText`, now `readOutgoing`; the resting readers; the password (462, 463). `calendar: Calendar` is in the start of `slice/counsel-packets` alone: `slice/filings` passes on a date that `clockOf` worked out. `src/phrasings.ts` is used as it is, and nothing is measured.
- `slice/plans`' C7: `TextOfAction.sent`, with the entry and the instant it was recorded.
- *Refusals* (`p16-refusal-facts.md`): `BlankUnknown`, `SentenceContradictedHeld`, `SentenceUnresolved`, `BlankOpen`, each naming every one; a rule in each head.
- *Expunging:* asks for the password, `terminal`, never undone, repeated after a stop; `over` in both feeds, by `RemovedUnderHoldSource`. Retiring a template and setting a theory aside can't be undone either, lose nothing, and ask for none. Item 606 asks nothing here: what was sent is a document.
- *"To be settled before code":*
  - *A held finding's claim and legs* are read by `chainOf` of `slice/question-reading` at the version pinned; a published one's from its edition (`publishedEdition`, by `caseEvidence`), an accepted one's from `importedDocument`. The last is a promise, so the check waits, and the transaction asks `findingStands` of each pin.
  - *What a case opened, within a transaction:* `actionOf`, `sightOf` and `gate` answer at once.
  - *An edge to a thing limited elsewhere* shows: `dependentsOf` gives every edge whose source the call may see. Hence the rule of edges.
  - *Which deadlines bind a claim:* those of the profile with `applies_to` `claim`; for a defense those with `defends`; and those of the action's kind that the team owes. Each is counted from the event of a determination's act; without one `due` is `null`.
  - *A document whose text isn't read yet:* `passageText` over the whole document refuses, or gives less than the whole; `asApproved` is then `undetermined`.
- **Besides:** a signature's account is this package's own words (`Signatory.held`), so that it can be expunged here; by `main`'s type its act was `slice/action`'s. A credit by cover needs the roster's (`cover`). `packet_offered` stays a code: nothing here knows whether a packet exists. A theory is one proposal, not several in one, since a packet takes each by itself. A question in a packet has a letter on each axis (`FrozenStrength`), where `main` had one for both.

## Owed by others

**Beneath, before this code** (one job, small, in two packages):

- `slice/import`: "`registerPublisherWordsCopied`: Takes the handle, a package's name and what empties its copies, and registers it: `slice/filings`', whose approved files print a publisher's identity, stake and case. `expungeImported` asks it before it removes an edition whole or what a publisher says of itself, as the same member's act, and once more after." In the form of `registerWordsCopied` of `slice/action`: `(ctx, of: { imported: ImportId; edition: ImportedEditionId | null }, ground, reason) => Promise<Outcome<true, HoldInPlace | HoldUnknown, OffendingItems>>`. `edition` is `null` for what a publisher says of itself, which is of the imported case and of no edition: then every file goes that prints it, whichever edition of that case it cites. Without it such words stay in the approved files that print them.
- `slice/import`, too: "`workNamed`: Takes the handle and what a leg names, and returns at once what everything resting on it names: the team, case, edition, what shows it to be theirs, what that team says of itself as last read, and when it was last accepted, that acceptance ended since or not; `null` where nothing of it is held. Internal: it applies no sight." Its form: `(importing, of: ImportedFindingRef) => (Pick<AcceptedWorkFacts, "team" | "case" | "edition" | "shown" | "says"> & { acceptedAt: Instant }) | null`. `acceptedWork` is a promise and refuses where no acceptance is in force, so by it neither a file whose lines fit its own commit, nor the name of a team whose acceptance ended, could be promised.
- `kernel/authority`: "`registerStakeCopied`: Takes authority's hold, a package's name and what empties its copies of a stake a project declared, and registers it. `expungeWords` asks each before it removes a stake, as the same member's act, and once more after." In the form `stakeCopies` returns: `(ctx, project: Id<string>, since: Instant, ground, reason) => Promise<Outcome<true, HoldInPlace | HoldUnknown, OffendingItems>>`. `expungeWords` refuses with both codes already. Without it an expunged stake stays in the stamp of every approval.
- Nothing more. **Counted on, on paper:** of wave 14 `actionOf`, `sightOf`, `entryOf`, `claimStands`, `kindNow`, `registerWordsCopied` (`slice/action`), `recordSentFor`, `clockOf`, `actionWhole` (`slice/action-dates`), `litigationHoldOf`, `pressureSeen` (`slice/litigation-holds`), `judgeFinding`, `findingStands`, `determinationOf`, `determinationWhole`; of 12 `gate`, `tellsOfSource`, `openToAll`, `barOf`, `thingsSeen`, `registerOwnWordsChecker`; of 8 `chainOf`, `strengthOf`; of 6 `passageText`; of 4 `gradeOf`, `registerRestingReader`. `ownMatter`, `StakeReader`, `needsLawyerReview`, `checkSentences` and `stampRendering` are on `main`.

**Users.** Taken anew from `main` and the papers; none has code behind it but `edge/words`.

| Package | What changes |
|---|---|
| `slice/plans`, contract | nothing in types. With its paper: `TextOfAction.sent` in place of `sentAt` |
| `slice/filings`, its test of types | `readOutgoing`, `OutgoingShown`; `asApproved` on it; the tests of packets and of setting aside go to `slice/counsel-packets`; that a pointing is refused `pointing_stands` goes; `TextWithheld` is refused; `language_unread`; `OwnSentence` from `slice/project-journal` |
| `edge/words`, source | at the first landing: `TextShown` is `OutgoingShown`, the two `propose` codes go, `PacketAsked`, `PacketShown`, `PacketMarks` from `slice/counsel-packets`, the words of `stake` in a face line. With the code: `text_withheld`, `language_unread` (kept own words show it too), `words_removed`, `packet_moved`, `not_for_all`, `expunged`, the ops of both, the label's words (`filings.starter` stands), each `FaceLine` in the text's language, the facts `sentence` and `blank` |
| `slice/assistant` | `THEORIES_WORK` beside `FILINGS_WORK`; the fields a draft may be made for: the words of `prepareText`, `reviseText`, `writeTemplate`, `holdNotice`, and of `assemblePacket` |
| `slice/litigation-holds`, paper | the comment of `registerBundleAction` names `slice/filings` for packets too: they are `actionOfPacket`'s, when next opened |
| `slice/action-keeping`, `slice/action`, `slice/project-journal`, papers | nothing: what they say of `slice/filings` holds |

- `app/plane`: `startFilings` after `startActionDates`, then `startCounselPackets`. In `src/own.ts` both packages, readings and rebuilds, and both in `RESTING` (`textsResting`, `packetsResting`). `registerBundleAction` twice (`actionOfFiling`, `actionOfPacket`); `registerRemovedUnderHold` twice; `registerOwnWordsChecker` from `ownWordsChecker`; `registerStakeCopied` from `stakeCopies`; `FILINGS_TEAM_TEXTS`; `FILINGS_ITEMS`; `FILINGS_WORK` and `THEORIES_WORK`.

**The plan of the splits, for the coordinator:** `splits/ORDER.md`, after `action-dates`: "**W** `filings`, `counsel-packets`". `splits/README.md`: a row `filings` | 82 | `filings` 89 (92 bound, two checkers), `counsel-packets` 33 (34 bound), measured on the contracts.

## Owes

**In what order, and in how many pull requests:** four, `main` whole after each.

1. *The contracts, before any code.* Both papers become contracts, as contracts alone, with the tests of types and `edge/words`' lines. Three. Needs the contracts of `slice/determinations`, of waves 6, 8, 9, 12 and of `slice/action`'s family on `main`.
2. *Beneath:* `slice/import`'s slot and `workNamed`, and `kernel/authority`'s slot. One.
3. `slice/filings`, with `app/plane` and `edge/words`. Three. Needs the code of `slice/action-dates`.
4. `slice/counsel-packets`, with `app/plane` and `edge/words`. Three.

- *Source of `slice/filings`,* about 230 KB, in five parts, each one worker's: **(a)** the spine, 50: tables, bundles and their edges, who sees and may act, `Written`, one spelling, positions, expunging, the words copied, the feed, the rebuild; **(b)** templates and the label, 35; **(c)** what the record gives, 50: blanks, points, exhibits, disclosures, what moved, the stamp, `briefingOf`; **(d)** sentences, pointings and own words, 40; **(e)** texts, approvals, sendings, signatures, the hold notice, the To-do, search, 55. (a), with the signatures of (c) and (d), first; then (b), (c) and (d) side by side; (e). (b) and (d) can begin before the family beneath stands.
- *Of `slice/counsel-packets`,* about 65 KB, one worker's.
- *Tables:* `slice/filings`: a template; a version; a review; a text; a version with its blanks, each with its source; a sentence with its mark, cites and pins; an approval with its file; a signature; an act and its words. Not exported: proposals, the feed's positions, the secret of `seen`, the index of what blanks and exhibits were read from. `slice/counsel-packets`: a packet; a version; what it pins; a theory in it; an act and its words. Not exported: proposals, the feed's positions, the index.
- *For the shape:* one `judge` for `beforeApproving` and `approveText`, with the one body of `TextPrepareRefused` in it; one `checked` that alone calls `checkSentences`, and gives it `own_doing` as `own_reason`, with the names of the team, addressee, partners and official as those any sentence may use; own words never reach what points out. A blank keeps the act or the thing it was read from; the words as filled are put together at each read, so what `registerWordsCopied` empties is a row. `disclosuresFor` is given the pins' findings and puts each once, by what `judgeFinding` said it is. What another team says of itself is kept nowhere but in an approved file: it is read by `workNamed` at each look, also when the acceptance has ended.
- *Worlds of tests.* Both start over `tools/world-actions` (wave 14), which holds what stands beneath the family of actions and starts that family by one call. `slice/counsel-packets` starts `slice/filings` over it. No starter of their own: `slice/plans` starts `slice/filings` as they do.
- *Tests,* first those of the design's §7: T1 and T2 walked together, with a sending taken back; a member who sees less, against every read, refusal and file; packets over two versions; each code of `ApproveRefused` by both roads; the label; expunging over every slot, in an action too.

### For Bob

In the viewer since 25 December 2026, each decided meanwhile as recommended, and all answered (items 765 and 766): the papers stand, and nothing here waits for him.

- **C1,** answered in his own words (item 765), and the paper stands: `q5w09mp0n`, on `vfprv3`: "May a member approve a letter that rests on something they may not see?" *Context:* a letter must say what it rests on, and one that the record contradicts is never approved. A colleague who can't see one finding cited can't be told either. *Options:* (1) they are refused, and told that somebody who sees it approves and sends it. Cost: in a rare case the member who wanted to send can't. (2) Civicsmith checks with its own sight, and they approve what they can't read. Cost: a member signs a disclosure they have not seen, and learns from it that the thing exists. (3) They approve, and the letter says that something was not checked. Cost: a letter may go out that the record contradicts, or without what it must disclose. *Chosen:* (1). "Do you agree, Bob?"
- **C8,** answered "As recommended." (item 766 (b)): `qg9pw6yc9`, on `mnvwe4`: "May a team's own template be for an account, or for an offer to put things right?" *Context:* two starter letters are offered for those alone. A team that improves one would find its own version offered only for other letters. *Options:* (1) a team's template has a purpose, kept from the letter it was made from unless the member says otherwise. Cost: one more thing asked when a template is made. (2) Every team template is offered for every purpose. Cost: a member writing an offer to fix picks among letters that offer nothing. (3) As before. Cost: the improved letter can't be used where it was meant. *Chosen:* (1). "Do you agree, Bob?"
- **Blanks,** `qpsm5fvwj`, on `0c0fxw`: "When may Civicsmith fill in a blank by itself?" *Context:* a letter is prepared by one member and read by all who see the action. What one may see, another may not; and words removed for good elsewhere would live on in the letter. *Options:* (1) only from what every reader of the letter may see, and never from words a member wrote in a question or a determination that isn't published; anything else the member writes in. Cost: more typing, and most of all of findings not yet published. (2) From all that the preparer sees. Cost: a letter tells a colleague what is hidden from them. (3) As (1), but unpublished findings too. Cost: words that had to be destroyed stay in letters until somebody finds each. *Chosen:* (1). "Do you agree, Bob?"
- **The cut,** `qwvjn97v8`, on `g137f4`: "The package that prepares letters is full. May it be divided in two, as drawn?" *Context:* his limit is 100,000 bytes a contract; with what his rulings and the design ask, it would be some 108,000. *Options:* (1) as drawn: letters and templates stay, 92,000; the packets for a lawyer go above, 34,000. Cost: four functions written for the upper one, and little room left in the lower. (2) Templates go. Cost: letters and templates each need the other. (3) Approving and sending go. Cost: whether a letter was approved or sent stands on every page of it, and would have to be asked upward. (4) Nothing goes: it can't be built under the limit. *Chosen:* (1). Members see no difference. "Do you agree, Bob?"

## For the canon

By the architecture role, once this has merged and before a piece lands.

- `g137f4`, title: "`slice/filings`: filings and communications". Body: "Preparing what goes out: filings and communications from templates, the check of each sentence before it is approved, the approval, and the record of its sending."
- New, in `kb1zwa`, tier slices: "`slice/counsel-packets`: the packets that brief counsel". Body: "What is prepared for a lawyer the team names, for a claim or for the team's defense: the matters as they stand, a chronology, exhibits, norms, candidate theories and deadlines; and the theories proposed. What a packet must disclose, and its stamp, it asks of `slice/filings`." Why: "A packet and a letter say the same things alike and are otherwise two capabilities; together they would pass the size a package is held to."
- `kb1zwa`: "filings;" *becomes* "filings, with counsel packets above them;".
- The keys: `slice/filings` keeps all that `g137f4` implements but `ngtezr`, which `slice/counsel-packets` implements, and with it `07m27g`, which both have.
- `vfprv3`, folded in other words (`cvaxr09sn`): its body gains "A member who may not see something the text rests on can't approve it, since it could be neither checked nor disclosed in full for them; another who sees it approves and sends it."
- `mnvwe4`, folded (`c9zsa6wm5`): its body gains "A template is offered for texts of its own purpose alone: an account, an offer to fix, or anything else an action sends."
- `mdja54`, `tytt9b`, `hy2tqr`, `7tkt9r`, `9vk4q9`, `etn4a5`, `xcm3zz` and `j69h1r` hold as they are.

## Must act

- `slice/filings` * -> none: no contract on `main` changes; the papers are documents.
