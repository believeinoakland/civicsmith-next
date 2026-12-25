# `six-case-signing-contracts`: the contract of `slice/case-signing`, on paper

The paper is [`slice-case-signing.ts`](../../splits/contracts/slice-case-signing.ts), made from the package's contract as `main` had it at `ad953ee07`. No package has changed. What it needs beneath and the papers of wave 13 lacked is written into two of them, `slice-case-preparation.ts` and `slice-case-checks.ts` ("Owed by others"). Sizes in bytes, formatted, and as a contract bound to its code:

| | Formatted | Bound |
|---|---|---|
| `main`'s contract | 39,786 | 40,935 |
| `slice-case-signing.ts` | 51,415 | 52,521 |

With what they gained, `slice-case-checks.ts` is 88,889 formatted and some 89,840 bound, so 160 are left under 90,000: whoever adds more cuts it first. `slice-case-preparation.ts` is 49,723 and some 51,000.

One package, as `6b2qe8` asks, and one checker. No cut was needed.

`main` has 50 exported items. 11 stand word for word, 26 are changed as said under "Met", 13 are gone and 6 are new. It was type-checked with every paper on `main`, in a scratch copy, and `openRequestsFor` of `slice/action-dates` against the slot it fills. No package imports anything of this one.

## Met

On paper, for the unit that writes the code to make true. The notices are closed by the pull request that brings the code, not by this one.

- *The design, `contracts/case-signing-build.md`:* its tables stand once each, as rules in the head: who may act (F1), where a signing stands (F2, F3, T1), a file carried (F4, T2), what follows publishing (T3), what was judged of a thing (F6, F7, T6), and from the signature to the public edition (F8, "Between the signature and the published edition"). T4 stands with `held-references`, T5 with `askToSign`, F5 with `signCase`.
  - **T1 in another order:** `stopped` before `published`. A case signed again after a stop has the very same text, so by the design's order the stopped signing would read `published` once the second is out. A stop is never written of one that is public, so nothing is lost.
  - C1 (item 82): publishing at a set time is out. The list is under "Owes".
  - C2: `goOnPublishing`, which asks for the password (521 (1) (e)). `case-publishing` publishes nothing. `away` is out of the start.
  - C3, `nczn60sdx` (its first point): the signing that a `SigningRef` names is looked for before anything is asked of the prepared case, and the same signatures are answered as it stands also where the case was signed again since. A digest of them is kept for good to know them by, given to nobody and never exported; so after a copy is put back they are others.
  - C4, `nczn60sdx` (its second): **against the design,** what is withheld goes by the record's own digest, as `slice/project-stances` and `slice/case-checks` have it. `preparedWithheld`, below, gives it. It is kept, compared and given to nobody.
  - T1, T2: once its hours are over no call carries or publishes, and whoever comes first writes the stop. No file is left behind: one that was ever begun is dropped when its signing stops, `owed` again or not, and while another live signing of the project has it among its own it waits, still named, until that one ends.
  - C5, `nfkf51p9g`: `ThinkingJudgedSince`. "Since" is from the instant read before the case was composed (`PreparedShown.at`), since the thinking is read while it is composed and recorded after. It also covers an edition published since that withholds another source, by which a thing judged before is `not_judged` again: the held text would carry it for good.
  - C6, `nfkf51p9g`: `TextOutlived`: the three codes, with the format, the method and `team_differs`, all refused by `whatToSign`, which asks `foreseeEdition` of the text. `signer_not_owner` is told as `not_an_owner`.
  - C7, `n83t174zr`: `StoppedBy`. A check that can't be told stops nothing; before signing it is refused `not_held`, with the `state` as a fact.
  - C8: `stances` beside `projects`; `caseSigningRebuild`; `dropCarried`.
- *"To be settled before code":*
  - One turn, two commits: the published scope and the project's each commit by themselves, and `kernel/store` throws on a transaction opened within another. So `publishEdition`, `showStake` and the note are three commits in one turn. A defect in the second or third leaves the edition out, found by the published record.
  - How much a call may carry: at most 2 GiB and 5,000 files, a part in memory at a time. The call must stop by itself, since past its CPU limit an invocation ends with nothing recorded (`hvkc0q`). *The bytes:* at the most the platform allows (300 seconds, `z6j3h0`) 2 GiB needs some 7 MB a second, digest included, and 15 at the 150 that were seen to run. *Not measured* for the digest. *The files:* a call may make 50,000 requests (`subrequests` of `app/plane`), and the last road makes one for each of up to 20,000 files (`readyEdition`). 5,000 at up to four each leave 10,000 for the parts of large files and the checks; a case of 20,000 files takes four calls. *Tradeoff:* each further 2 GiB or 5,000 files costs the signer one more password.
  - Whether an act that is never undone may say `false`: it may (`OpSpec`), and it isn't needed, by C2.
  - Which things keep their id while their words change: no act does. A question does, and is judged at the version it stood at (`ThinkingStamp`, `RecordHold`).
  - A To-do that ends by itself: a producer answers only what stands, so it answers it no more. The general "resolve" is the member's way to put it away before.
- *Judgments add up:* by `main`'s words a thing judged over one case and then over another would hold against the second's sources alone, and never be cleared for both. What each judgment covered is now joined, since the last that it tells.
- `OWED.md`: wants, faults and notices passed on unsoftened, documents and their signatures by the fingerprint the text gives (s-cover-hold); signatures whole, with what follows the armored block (s-device-signatures); `dropCarried` (p9-kernel); `asksPassword` for `signCase`. *Not met, and not promised:* fetching again the parts of a page that an earlier copy stood in for. It is put off until the package stands (521 (1) (d)).
- *A copy older than its last publishing* (`qpbfggyy6`): the published record refuses with `numbers_unsure`. An owner is told before signing, among the faults, and which acts settle it; every signing that was live is stopped (`put_back`).
- `ndjefycm8` (`j69h1r`, item 556): the tables that travel are said by the package's own declaration. None is a source's; what is withheld by digest and what was judged travel for administrators only, which is new, since that a thing tells of a source is such a detail itself.
- `nnkqn7m54` (`zvg7vw`): `HoldsReader`, the one place that cited it, is out; nothing here asks for a hold.
- `RefusalFact`: the rule of what a refusal tells. No expunging is here: no words are kept.
- `SigningStands`, `CASE_SIGNING_ITEMS`: why a signing stopped is told whole to an owner who may see all of the case. Anyone else is told `not_held` with what changed, as the prepared case tells them itself, `gave_up`, or `case_not_ready` for every other reason alike, and never what failed. Masking one reason alone would show by the fields beside it, or by the case being held still. *Tradeoff:* a member who asks why is told less than `main` told, a key no longer accepted among it, and asks an owner.
- `OpenRequest` is `slice/action-dates`' and is taken from there: `main` has the name twice, in two shapes, and what the slot is given wouldn't have fitted. The slot is given the case's findings. *Tradeoff:* a type is taken from a package that starts later. The handles still go one way, and nothing of the action family uses this package.

## Owed by others

**Beneath, before this package's code.** Written into the papers of wave 13 by this unit, since nothing here could be kept without them. Whoever makes a contract or code from either paper takes them with it; where that was begun from the paper as it stood at `c3aa3bc9f`, these are to be added:

- `slice/case-preparation`: new `PreparedWithheld` and `preparedWithheld`. Without it nothing can be judged, and no case of a project opened can be signed. What it answers travels in a team's copy for administrators only (`CASE_PREPARATION_PACKAGE`).
- `slice/case-preparation`, `RecheckDetail`: `state` reads `undetermined` where all that stands against the case is that something could not be read, and never where anything was found to fail. Without it a file store that doesn't answer for a moment would stop a signing.
- `slice/case-preparation`, `PreparedShown`, and `slice/case-checks`, `CaseAsked`: the instant a case is prepared is read before it is composed. Without it a thing judged to tell of a source in between would be published for good.
- `slice/case-checks`, `CaseComposed`: new `withheld`, what it gives `thinkingOf`, which `slice/case-preparation` keeps.
- On paper already, and counted on: `registerOpened` (`slice/project-stances`), `showStake` (`slice/projects`), `chainOf` with `dividedFrom` (`slice/question-reading`), `foreseeEdition` (`slice/publication`), `openRequestsFor` (`slice/action-dates`), `settlePrepared` and `heldStateOf` (`slice/case-preparation`).

**Users:**

| Package | Uses today | What changes |
|---|---|---|
| `edge/words`, its `package.json` alone | nothing yet | with the code: the acts `sign_case`, `go_on_publishing`, `ask_to_sign`, `judge_thinking` and the looks; every code of the paper, among them `thinking_judged_since`, `thinking_moved`, `publishing_stopped`, `gave_up`; the facts `state`, `check`, `want`; no words for a set time |
| `ui/signing`, a comment | `whatToSign` | nothing |
| `ui/case`, not written | nothing | it calls `goOnPublishing` while a case is `publishing`, asking for the password each time, and says until when; `settlePrepared` for one whose state can't be told; the stamp of each thing judged is read before the thing's words |
| `slice/action-dates`, paper | `openRequestsFor` | nothing: it fills the slot as it is |
| `slice/litigation-holds`, paper | `publishingHeld` | nothing. Nobody takes it until publishing at a set time returns; the shape it answers is the one below |
| `kernel/credentials`, two comments | `AwayCredentials`, `awayCredentials` name "the one that publishes signed cases" | when next opened: nobody takes it for that until publishing at a set time returns |
| `app/plane` | nothing | with the code: below |

- **The plan of the splits, for the coordinator:** `splits/README.md`, if it lists the six: `case-signing` 51 (53 bound), one checker; `case-preparation` 50 (51 bound).

## Owes

For whoever writes the code. There is none of today's, and none to look for.

- *The package's own files change with its contract.* The rules in its `CLAUDE.md` fall where the paper says otherwise (2, 5, 6 and the acts for a set time): it points to the head of the contract in their place. `package.json` and `tsconfig.json` gain `kernel/record`, `slice/action-dates`, `case-checks`, `case-evidence`, `project-stances` and `question-reading`, and lose `slice/inquiry`; the code adds `found/signatures` and `slice/case-facts`. It needs no `found/civil-time`.
- *Writing, in two parts,* some 90 KB of source and 70 of tests by the design's estimate:
  1. "binding", "before signing", "signing, and publishing", with `case-publishing`: the tables, who may act, where a signing stands, the road to the edition, the files, what follows, the rebuild. Some 60 KB. One writer has all of it.
  2. "asking an owner", "what of a project's thinking would tell of a source", the slot, the items, with `held-references` and the reader for `registerOpened`. Some 30 KB. It begins once the first part's tables stand.
- *Tables:* signings, with their withheld digests and who and which session; files carried (never leaves); held references; askings; judgments, with what each covers and the thing's version. Signatures and uploads are never in a table whose rows leave.
- *For the shape:* one function says where a signing stands, one is the last road, and one tells whether a thing tells of a source, for `registerOpened`, `judgeThinking`, `thinkingJudged` and `ThinkingJudgedSince`. The digest of the signatures sent, over their canonical JSON, is kept when they are cleared, to tell the same call from another. `clearEdition` is always given the recorded time. A judgment made in the very instant a case was prepared counts as made after, and takes its time in the transaction that records it. A thing whose id is of no kind the record holds is an act, and is judged by its id alone. One whose id is of such a kind and that the record doesn't give the caller, hidden or absent alike, is `not_judged`, and nothing is recorded of it.
- *The tests' world* starts `slice/case-evidence`, `case-checks` and `case-preparation` for real, over `tools/world-drafts` and `tools/world-stances` (both come with waves 12 and 13) and `tools/world-published`. The slot for open requests is filled by hand. No starter of its own: nobody above needs a signed case but `slice/assistant`, if it does. First those tests of the design's §7: a stop at every step; each refusal at signing and again while files are carried; the pairs; an old request; two editions that withhold different sources, the first deleted; who is told.
- `app/plane`: `startCaseSigning` after `startCasePreparation`, with `stances`, `reading`, the record's hold in projects' scope and the scheduler's context as `whole`; in `src/own.ts` the package, readings and rebuild; `CASE_SIGNING_ITEMS`; `registerOpenRequests` filled from `openRequestsFor` once `slice/action-dates` stands; no `awayCredentials`.

**In what order, and in how many pull requests:** two, `main` whole after each, and the job beneath before the second.

1. *The contract,* as a contract alone, with `package.json`, `tsconfig.json` and `CLAUDE.md`. One package. After the contracts of waves 8, 12, 13 and 14 are on `main` as contracts. Wave 13's job of the names changes three imports here meanwhile; this one takes its place where both are open.
2. *The code,* with `app/plane` and `edge/words`. Three. It needs the code of waves 5, 8, 12 and 13; not that of wave 14.

**Publishing at a set time (item 82), for the day it comes back.** All of it stands in this package's contract at `main` before the first of these: `at` of `signCase`, `LocalTime`, `TimeMalformed`, `TimeNotOne`, `TimePassed`, `TimeRefused`; `ToSign.setTime`, `NoZone`, `ZoneReader`, `zone` in the start; the states `waiting` (with `tellsHour`) and `canceled`; `movePublishing`, `cancelPublishing`, `NotWaiting`, and a stamp that is another at each change; `HoldsReader`, `registerHolds`, `HoldInPlace` in `StoppedBy`; `set_time_stopped`; `away` in the start; the citations of `rab5ae`, `e4yyk8`, `f354y7`, `rtryvj` and `zvg7vw`. What was decided of it is in `contracts/case-signing.md` (12 to 14, 16, 17, 24, 26, 27). It needs reading a case for a signer who is away: `attributionOf`, `conflictsToDisclose` and `carry` for a member away.

**To raise in the viewer by whoever lands this,** decided meanwhile as recommended (Bob's word of 25 December 2026). No open question asks it.

- On `28se92`. **A large case is published only while its signer stays: how?** *Context:* a case's files are copied to the public store after the owner signs. A few files take one call. Many large ones take several. Before each batch and at the end Civicsmith asks again whether a source has withdrawn, and it may tell that only to the signer, signed in. You ruled that publishing always asks for the password (`0ww3af`). *Options:* (a) the signer keeps Civicsmith open or comes back within 24 hours, and gives the password again for each further 2 gigabytes or 5,000 files; otherwise nothing is published and the case is signed again. *Cost:* a very large case takes some attention, and nobody is reminded before the 24 hours end. (b) The same, with the password asked once, at the signing. *Cost:* somebody at the signer's open computer could finish what the signer began, and your rule would need an exception. (c) Civicsmith finishes alone. *Cost:* it would have to be allowed to read what sources said while the member is away, which waits with publishing at a set time. (d) No limit of time. *Cost:* a case could come out weeks after it was signed. *Chosen:* (a). Do you agree, Bob?

## For the canon

By the architecture role, once this has merged and before the code lands.

- `6b2qe8`, body: "The act of publishing: the order of signatures, the checks run once more, the files carried, the publisher's choice for a hidden project's thinking and what of that thinking would tell of a source, and references held until their evidence is published."
- `rab5ae`, `e4yyk8`, `f354y7`, `rtryvj`, `tk2hrm`, `5fms5n`, `28se92`, `0ww3af`, `98qhc1`, `hcfewr`, `50fjkk`, `zvg7vw` and `j69h1r` hold as they are. Until a time can be set, an owner told that the hour would show signs on a later day.

## Must act

- `slice/case-signing` * -> none: no contract on `main` changes; the papers are documents.
- `slice/case-preparation` * -> none: the same.
