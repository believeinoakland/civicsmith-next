# `w13-case-checks`: `slice/case-checks` with its code

Being written in parts. This page holds what the first writer met, needs and decided.

## Owed by others

- `slice/public-read`: `TeamIdentity.stake` tells what the team has at stake and not since when, which a case states (`DeclaredStake.since`). Until something tells it, a case of a team with a declared stake has the part `stakes` unread, so it can't be prepared.
- `slice/action-dates`, or the contract here: `OutwardActsReader` gives its acts with no id, so a sentence of a draft that cites one (`{ to: "action", action }` of `slice/case-drafts`) can't be brought to its place in the case. Recommended: `acts: readonly { action: Id<string>; act: OutwardAct }[]`.
- Nobody's yet: `ChainFinding.againstOffice`, the form of a finding against an office (`nh6ewp`). No record holds the office, criteria, condition, cause and effect of a finding, so a case states `null` for every one. The nearest is a determination, which states them of an act.
- `substrate/organisations`: `DisclosedTie` carries no words of the member's, and `TieAttestation.ties` of `slice/case-document` asks for the tie in their words. A case names whom the tie is to, and not its kind.

## Owes

- `slice/case-checks`: what stands in its `CLAUDE.md`, "Left to write".

## Decided

- `slice/case-checks`, `CaseFault`: the field `order` of `not_publishable` is `entry`, of the type `EntryRef`: `slice/public-docket` has no `OrderRef` since court orders came out.
- `slice/case-checks`: where each feed stands is found by reading it from its start, since no feed tells its end and composing writes nothing. *Tradeoff:* the cost of composing grows with what the team ever did.
- `slice/case-checks`: a case whose sources or documents moved while it was composed is composed again, three times at most; then its documents, and what is made from them, are unread. *Tradeoff:* a case may have to be asked for again.
- `slice/case-checks`: a comment whose words, or whose reader's name, were expunged is left out of the case, as nobody's any more.
- `slice/case-checks`: a finding whose falsifier nobody stated, nor accepted the want of, can't be stated, so its part is unread.
- `slice/case-checks`: only what the thinking concluded, took back or dismissed, with the questions it drew on, is opened. A question put off, a version chosen, a bias statement applied and a second look have no form in a case.

## Must act

- `slice/case-checks` `CaseFault`, `CaseChecksStart` -> none: `slice/case-signing` takes `CaseFault` whole and names no field, and nobody starts the package yet.
