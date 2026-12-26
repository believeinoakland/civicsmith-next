# `w13-names`: the contracts of `slice/case-evidence`, `slice/case-checks` and `slice/case-preparation` in their places

The names job of [`w13-case-preparation-contracts.md`](w13-case-preparation-contracts.md), "In what order", 2. `slice/case-evidence` and `slice/case-checks` are packages with a contract alone, and the paper of `slice/case-preparation` is its contract. Every item is declared and none is bound. Contracts in bytes: `slice/case-evidence` 71,086; `slice/case-checks` 87,888; `slice/case-preparation` 49,750, which was 116,625. Bound to its code each comes to some 1 to 1.3 KB more. Nothing is passed on. `slice/case-signing` takes `CaseFault` and `CaseWant` from `slice/case-checks`, and `ProjectUnknown` from `slice/case-evidence`; its comment on `CreditShown` names `slice/case-evidence`.

**What changed since the papers were written.** Every item of another package that the three import or name was looked up on `main`, and each compared by script with what it said when the papers were written. All are there but the type `DocketSigning` ("Owes"). Of 25 whose text had changed, most only got their code; none says otherwise than the papers rest on, so for this nothing is worded anew. Read against them and found to hold:

- `documentsGone` of `intake/withholding` names the very file of an edition that a document stands in.
- `importChangesAfter` of `slice/import` doesn't tell that a publisher deleted a document from an edition that stands. The case states nothing of that (`AcceptedWork`), so `acceptance_lapsed` lacks nothing by it.
- `unlawfulOver` of `slice/public-docket` answers for an archive of a document too.
- `contradictionsChangedAfter` of `slice/contradiction` tells of a conflict on a finding published before it was found.

**Worded anew,** for "Decided": `expungeFromEvidence` and `expungeMyCredit` of `slice/case-evidence`; `acknowledgeForCase` and `expungeFromChecks` of `slice/case-checks`, with fewer words elsewhere in the same two comments; `expungeFromPreparation` of `slice/case-preparation`.

## Met

- `slice/case-preparation`: `n2vew06pb` (`originalSeal`), `ng0jzntfn` (`photoMarks`) and `n6x14482q` (`coveredText`): the three name `slice/renditions`, now in `readyEvidence` and `homeDetails` of `slice/case-evidence` and in `readOwedFile` of `slice/case-preparation`.
- `slice/case-signing`: its row of `w13-case-preparation-contracts.md`, "Owed by others", but for what comes with its code.
- `slice/case-preparation`: `LookAgain` and `OpenedTo` come from `slice/project-stances` ([`w12-users.md`](w12-users.md)).

## Owed by others

- `slice/projects`: `slice/case-preparation` no longer takes `LookAgain` and `OpenedTo` from it. `slice/assistant`, `slice/action` and `slice/answer-check` are what is left of those that `slice/projects` passes types on for.
- Comments that name `slice/case-preparation` for what is `slice/case-checks`' now, each with its package's next change or by its paper:
  - `slice/docket`: what fills `registerLateDisclosures`.
  - `slice/action`: the slot `registerOutwardActs`.
  - `slice/determinations`: the slot `registerDeterminations`.
  - `slice/case-judging`: the checks that need the record.
  - `slice/case-facts`: the notice that an edition states a document's own fingerprint.

## Owes

- `slice/case-checks`, for `claude/w13-case-checks`: two lines of its paper are left out, since `slice/docket-signing` is no package yet. That unit puts them back, with the package in `package.json` and `tsconfig.json`; until then nobody calls `startCaseChecks`, and its comments on `registerLateDisclosures` stand as the paper has them:
  - `import type { DocketSigning } from "@civicsmith/slice-docket-signing";`
  - in `CaseChecksStart`, after `copies`: `readonly docketSigning: DocketSigning;`
- `slice/case-checks`, `slice/case-preparation`: their comments name `slice/determinations` for what fills the slot and is told of outcomes, which will be `slice/success-records`' ([`six-determinations-contracts.md`](six-determinations-contracts.md)), once that is a package.
- The other notices on `slice/case-preparation` stay open for the code. Which package each is now for:
  - `slice/case-evidence`: `nhg82s7ke`, `nqety7pt7`, `n457ejwd5`, `n99pzm20s`; `nharcm5p6` and `njfae2s9h`, which changed no entry's words.
  - `slice/case-checks`: `nrqwadcb6`, `n1psj4xka`, `npg7vb2t8`, `nq3g8n7s6`, `nf6xb9f2p`, `n7e1g96ge`, `nx91ycmhc`, `nnzwed7d9`; `n90qcvydc`, `nbp3376gf` and `nnvay34ry`, which changed no entry's words; and, since its code states a calculation and a register's row, `njt9s1e25` and `nh7s4k1g3` (what was chosen of a calculation's figures, and the figures behind its result), `n6538aa8d` (`weekBegins`, `fiscalYears`), `nxvmjcb0z` (an address that is `null`) and `n94ktr9yw` (the handle of `slice/renditions`, which `slice/case-evidence` takes too). No comment of the three says otherwise than these five ask.
  - `slice/case-preparation`: `n6h98r47s`, `ncq1cdkmv`, `n1ns85q53`, `nd8qpwt1t`; `nvpd6wp8s`, the entry of the package itself, whose key list has the new title.
  - Each of the three, for its own tables: `n87qzr6va`.

## Decided

- `slice/case-evidence`, `slice/case-checks`, `slice/case-preparation`: a member's reason that nothing could cut later is refused as `text_malformed` where it begins with a web address (`pv4be6`; items [769](../../../../harvest/rulings/769.md) (e) and [790](../../../../harvest/rulings/790.md)). That is why something is expunged, in the four acts that expunge; and the reason of `acknowledgeForCase` for a document, since the case states it in public and a published edition doesn't change. Why a hold was ended and why a credit was chosen can be expunged, and are taken as they are. *Tradeoff:* a word before the link.
- `edge/words`: its `package.json` names the two new packages, in one line each, since its tests ask for every package. Their words come with their code.

## Must act

- `slice/case-preparation` * -> none: what moved is used by `slice/case-signing` alone, which is brought into step here, and nobody uses what changed.
- `slice/case-signing` * -> none: an import and the name of a package in a comment.
- `slice/case-evidence` * -> none: new.
- `slice/case-checks` * -> none: new.
