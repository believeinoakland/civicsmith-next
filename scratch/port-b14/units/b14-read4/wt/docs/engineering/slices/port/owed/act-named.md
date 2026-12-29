# Unit `act-named`: a case says exactly which act it speaks of

Item [1157](../../../../harvest/rulings/1157.md) (Bob's words, and what is only read); canon `s4een1`, `bcw5xd`, `jehzrp`, `cg6zej`. **When:** in the main line after part 3a of notices unit 10, and in any case before a first case is published. **9b-3 doesn't wait for it:** it serves the team's own cases by event and office.

Today `actCalled` gives "An award of 2041-05-03", and two awards of one evening read alike.

## What the record holds

- **A register's own row** (`{system, key}`) attests only events that `importSourceRows` wrote: a meeting, and what the register numbers in it. An event from a document or a member has no number. Its day may be unknown or removed.
- **No field is needed on the event.** What it `concerns` is an entity, such as the contract (`4f0xx6`), and an entity holds its numbers each with its passage (`SchemeIdentifier.basis`). But `idSpaces` of `found/jurisdictions` has no space for a contract's number, so `addIdentifier` refuses one. *Smallest change:* the space `contract`, with its forms in the profiles (Oakland's purchase orders have theirs in `standard_sources`). A resolution has `enactment`. Warrants and invoices have none and aren't needed: a payment is named by its contract; payee and amount are the money fact's.

## In this order

1. `found/jurisdictions`: that space.
2. `substrate/time` `Event`: by which attestation each of `concerns`, and `within`, is stated. Its tables hold it; without it nobody can tell whether a detail's paper may go.
3. `slice/follow-readings`: a proceeding's entry is keyed by this copy's own id of the proceeding, which no other team shares. It takes the proceeding's number.
4. `slice/case-facts`: `ActNamed` and `isSameAct(a, b)`, pure.
5. `slice/determinations`: `actCalled` makes the words of an `ActNamed` that its caller filled: "An award of 2041-05-03 to Acme Paving, of contract 1204, at a meeting of that day". Its own page fills it by the call's sight.
6. `slice/case-document`: `act.named` (version 1 is open until a first case is signed). `slice/success-records` fills it, each detail only where its passages go as they travel. `tool/case-checker` works the words out again.
7. `slice/case-checks`: the refusal below; `ui/case` shows it. `slice/filings`: by what may stand outside.
8. `slice/import-keeping`: what an edition states of its acts and rules. `app/plane` gives `slice/action-keeping` what rests on a finding in force as accepted; `RuleInCases` gets the arm `accepted`, with `ActNamed` and the list's digest for this team's ids; `caseStating` compares.

## What a case carries

```ts
type Numbered = { scheme: string; value: string }; // published; the scheme names the profile; never a copy's own id
type ActNamed = {
  kind: EventKind | null;
  days: { first: CaseDay; last: CaseDay } | null;
  office: { name: string; numbers: Numbered[] };
  concerned: { name: string; numbers: Numbered[] }[]; // not the office, which every imported row "concerns"
  parties: { name: string; numbers: Numbered[] }[]; // `party` on the event, or the contract's lines; not `actedBy`
  within: { kind: EventKind; days: ActNamed["days"]; rows: Numbered[] } | null;
  rows: Numbered[]; // the act's own
  settles: boolean; // false where a detail was left out, or another act fits: never which
};
```

A contract's number is that identifier, else its instrument key where its terms are held. "Unpublished at source" is none. A person is named by the rules for people in a case (`277yj4`; `qy8bfg5vf` is open).

## How two are compared

The same only if both settle, and one row stands in both; or all of this holds:

- one kind, that happens once to a thing: `award`, `adoption`, `enactment`, `renewal`, `termination`, `expiry`;
- one certain day, the same;
- an office with a number in common;
- the same things concerned, none missing on either side, each by a number in common;
- no party, meeting or row numbered otherwise in the same scheme.

Nothing else counts: no name, amount, shared document or likeness. The team's own act is read by its project's sight.

## What is refused, and told

- `act_not_told_apart`, before signing: a case states an outcome, and another event that the project sees holds all that the case would say of the act. It names that event and the kind of detail that is missing, in the same words whether that is unknown or can't go. *Ways on:* a document that gives it; merging the two if they are one; taking the act out.
- With no outcome, the reason stands as today (`d35sdn`).
- A letter: `no_case`, saying where an accepted case has the rule and part but isn't known to be of the act.

## Hard cases, each a test

| Case | Comes out as |
|---|---|
| Two contracts in one vote | Two awards within one vote. The vote itself concerns both, and is matched only by its row |
| One contract, several payments | Never matched; named by day and contract, and refused where two fit |
| No number | Named in words; never matched, so the team prepares its own case |
| The only paper can't go | "An act", with no outcome |
| A day loose, unknown or given twice | Words as today; matched only by a row |
| One act held as two events | Told where both fit. Until merged, a case on one doesn't serve a letter on the other |
| A detail comes or goes | An unsent letter's statement reads `moved`; a prepared case is judged again; a signed edition stays |

## Not covered

An award in the minutes that nobody recorded; warrants and invoices; `bcw5xd` on a page, which will use `isSameAct`.
