# b22-binds: having issued an order or a standard is no ground (nw8ate8de)

Read on origin/main 923f185fd0. Found by reading; nothing was run and no code changed. `NB` = packages/substrate/norm-binding.

## The example
Marlow County Court makes an order in a case between a tenant and the port, in force from 1 March 2024 to 28 February 2026. Asked whether it binds the court on 3 June 2024, Civicsmith says "binds", because the court issued it. The port's own "pier code", issued as a standard and taken on by nobody, is said to bind the port in the same way.
After the mend both read: **whether it binds is undetermined, "because nothing recorded puts it in force for this body at that time"**. Neither "binds" nor "not binding on" is said. If a member records that the port adopted its pier code, or a law of the port takes it in, it binds, and the answer names that.
(Where the order's end isn't recorded, the answer was already undetermined, as `in_force_undetermined`. The flaw shows only where the period is known.)

## The rule
The eight kinds are `standardSourceKinds` (found/jurisdictions, src/lists.ts:359). There is no ninth: an unregistered kind is refused, and "contract" is no norm.

| Kind | Is having issued it a ground for the issuer? | Answer for the issuer, if nothing else is recorded |
|---|---|---|
| statute, regulation, ordinance | yes, as now | binds, `[{issued}]` |
| policy, commitment | yes, as now | binds, `[{issued}]` |
| court (decision, order, ruling, consent decree) | **no** | undetermined, `not_recorded`, `[{kindDefault}]` |
| agency (a decision in a proceeding) | **no** | the same |
| standard | **no** | the same |

- **The kind is the declared one,** as everywhere in the package. Where the profile's source names another kind, norms keeps the declared one and states the difference (`wxcd3j`); that isn't judged again here. A court's own rules declared as a regulation or a policy bind the court; declared as `court`, they read undetermined until an adoption is recorded.
- **Adoption by the issuer counts as anybody's:** `recordAdoption` with the passage that says so, by an event of the body or by a norm that it issued. Then binds, `[{adoption}]`. A standard so adopted holds for the body's parts too; a decision never does (`holdersOf`, from-above.ts:58).
- **A decision that names its own maker** (a consent decree the court is held to, an order on its own rules): nothing here reads whom an order names, for the maker or for any party. So it is undetermined, which is true, and a member may record the adoption where the paper shows one.
- **Parts:** unchanged. `isCarried` (from-above.ts:39) already keeps these three kinds from the issuer's parts. The mend asks the same thing of the issuer itself.
- **Incorporation:** only laws take in, and only standards (standards/src/start.ts:57). A town's ordinance that takes in the town's own standard now gives `[{incorporatedBy}]` where it gave `[{issued}]`, and only as far as it takes it in: where that is one part, the whole reads `portion_undetermined` and a section apart from it `not_recorded`. Each norm on the way passes through `groundsOf`, so no second place needs mending.
- **Never "doesn't bind":** `benchmark` still comes only from a record of an office as outside, which a decision can't have, or from a member's declaration, which the page says settles nothing.

## Code (about 20 lines)
1. NB/src/state.ts, beside `isDecision`: one table, so that a kind added later doesn't compile until it is said of it:
```ts
/** Whether a norm of the kind binds the body that issued it, and by that the parts of the body. */
const BY_ISSUE: Readonly<Record<NormKind, boolean>> = {
  ...{ statute: true, regulation: true, ordinance: true, policy: true, commitment: true },
  ...{ court: false, agency: false, standard: false },
};
export const isByIssue = (kind: NormKind): boolean => BY_ISSUE[kind];
```
2. from-above.ts:39: `isCarried = ({ kind }) => isByIssue(kind)`. Same answers as now.
3. binding.ts:91: `if (isCarried(norm) && "entity" in norm.issuer && isBody(norm.issuer.entity))`. **This is the mend.**
4. binding.ts:575-582, `bodiesBound`: the issuer goes to `found` (`binds: true`) where `isCarried`; of a standard to `compared` (`binds: false`), since a record of an office outside all that the issuer makes still bears on it; of a decision it isn't told. Adopters as now.
5. facts.ts:547: `own_issue` is refused only where `isByIssue(norm.kind)` (decision 3).

`bindingTurnsOn`, `fromOf`, `outsideAt`, `whomOf` and src/removed.ts stay: none of them gives the issuer as a ground.

## Contract (NB/contract.ts): no type, code, op or refusal changes; the words do
```ts
// head, line 20, added to the rule of the parts:
//   What a body issued binds that body itself where it is a law, a policy or a commitment. A decision of a court or an
//   agency binds whom it names, and a standard whoever took it on: neither binds a body because that body issued it.
//   Until something else is recorded, that is `not_recorded`, never that it doesn't bind.
// lines 27 and 75: "What the office issued" / "What a body issued" -> "The laws and policies that ... issued"
export type OutsideRefusedFor = "court" | "own_issue" | "one_body"; // `own_issue`: "the office issued the law or policy itself"
export type BindingBasis = | { readonly issued: true } /* "the body's issue of the norm, a law, a policy or a commitment" */ | ...;
export type BodyBound = { readonly body: EntityId; readonly binds: boolean }; // `bodiesBound`: the issuer of a standard with
//   `binds` false, since only a record of an office outside bears on it by that body; of a decision not told
```
Commit 7bf5e01ca8 (br-case) changes contract.ts at 204, 858 and 1034, and binding.ts at its imports and after `adoptionsOf` (672). None of the lines above is among these. Step 4 is the nearest, some 90 lines off.

## Readers, before and after (of an order or a standard, asked for its own issuer)

| Reader | Today | After |
|---|---|---|
| app/plane tools `norm_binds_at` (tools.ts:224-275, assisting.ts:185) | binds, issued | undetermined, not_recorded. The tool's words to the AI (model-uses.ts:29) don't say that undetermined isn't "doesn't bind"; what an AI is told is held, so they stay (open 1) |
| obligations: an override by such a norm (displaced.ts:26-60) | the issuer's duty is displaced | "unsure": the duty stands with that doubt beside it |
| obligations: a person as obligor (fields.ts:284, 335) | a judge is bound by their own order | undetermined; the duty may still be recorded (only `benchmark` refuses) |
| obligations `ruleStands`, analysis limits (compute.ts:565, 665) | - | not reached: a target stands only on a policy or a commitment |
| standards `editionInForce` (reads.ts:263) | reads `removed` and adoptions alone | the same |
| norm-answers `binds` (then.ts:195, list.ts:762) | "yes": an outcome may read "not followed" | "not known, not_recorded": such an outcome reads undetermined |
| norm-answers `overriding` (list.ts, `overridingOn`) | the issuer's own order overrides | not known, so the outcome isn't either |
| determinations: page and `below_benchmark` (comparisons.ts:269) | "It binds the office" | "undetermined", with the words above. A row stays `diverges`; it becomes `below_benchmark` only if a member had declared a benchmark |
| determinations `bodies.ts`, case-checks `measuredPin.by` | look again when the issuer is corrected | the same of a standard; no more of a decision |
| determinations `holdersOf` (grounds.ts:57, `NOT_CARRIED`) | leaves the three kinds out already | the same |
| case-checks (cited.ts:219, bound.ts), for a leg | "binds: it issued this itself" | undetermined: "what this case carries doesn't show it". case-judging (determined.ts:300) then lets no breach rest on it |
| success-records (said.ts:25) | "the office issued it" | said of laws, policies and commitments alone |
| the page of a norm (ui/subjects standard.ts:802) | "A rule binds the body that made it", of every kind | not ours: `sm-b22-money` says it rightly already, and agrees with this table |

## Rows and answers kept from before
- The answer itself is never stored (`0b5p2p`), and no fact row says "issued". So there is no migration, and nothing is rewritten.
- norm-answers `NOTED`/`HAD`: an outcome that rested on this is found anew at the next act or firing. The old one is then kept in the history as it was stated, until that instant. Nobody is told before that; every read already gives the new answer.
- determinations: a pin of bodies kept before may hold the issuer with `binds: true`. It only means a needless "look again" if that body is corrected. A `seen` stamp taken before is refused once, and the page is read again.
- A case being prepared reads anew at its next preparing. A signed package keeps its words, as any does.

## New cases: NB/test/issued.test.ts and test/workers/issued.cases.ts
1. Of the eight kinds, each issued by one town and in force: five bind it by `issued`; an order, an agency's decision and a standard read `not_recorded`, `kindDefault`, and never `benchmark`.
2. The town's own standard, and an order that it made, bind it by an adoption that the town recorded, from its day and not before; the standard its port too, the order not.
3. The town's own standard, taken in by its ordinance, binds it by `incorporatedBy`; taken in only by section 3, the whole reads `portion_undetermined` and section 5 `not_recorded`.
4. `bodiesBound`: the issuer of a policy `true`, of a standard `false` until it adopts and then `true`, of an order not named.
5. An office may be recorded as outside a standard that it issued and its city adopted, and then reads `benchmark`; of its own policy that is still refused.

## Old cases made untrue
None found. No case with a standard, court or agency norm issued by an entity asks for that issuer: `own` and `decided` in held-to.cases.ts:98-131 ask for the port alone, and every other such norm that is asked about has its issuer as a name. The nearest, which stay true: outside.cases.ts:119-139 (`own` is a policy), binding.cases.ts:695 and held-to.cases.ts:225 (`bodiesBound` of an ordinance and a policy), law, policies and judgments start.cases.ts:61, :49, :64.

## Size
Code about 20 lines, contract about 14 (words), tests about 110, NB/CLAUDE.md 1. One package. The writer runs the types and the new file. The last reader runs `pnpm check packages/substrate/norm-binding` once. The suites of the readers aren't run here: none holds such a case, and ci runs them.

## m2h4y2, for Arch
First line of the list: "the body issued it, where it is a law, a policy or a commitment;"
After the list: "A decision or an order of a court or an agency binds whom it names, and a standard binds a body only once the body has taken it on. That a body issued one doesn't by itself bind it; until something else shows whether it does, that is undetermined."
The title can stay. It is cited in 37 source files, which a new title would all change.

## Decisions, as rulings
1. **The issuer's own order reads `not_recorded`; no new reason is added.** The words are the same for a party that the order names. *Tradeoff:* the held order may name the body in its text, and "nothing recorded puts it in force" speaks of what members entered, not of that text. A reason of its own ("a decision binds those it names; who that is isn't entered here") would be plainer, but it adds a code to `BindingUndetermined`, which substrate/analysis's contract and edge/words carry too, for a page that says it already.
2. **The kinds stand in one closed table, and the declared kind counts.** *Tradeoff:* a wrongly declared kind gives a wrong ground, as it does for the parts today.
3. **An office may be recorded as outside a standard that it issued itself.** The refusal rested on the ground that falls. Kept, an office whose city adopted that standard would read "binds", and a paper that names it as exempt could be entered only for all of the city's standards. *Tradeoff:* one condition beyond the notice; without it the notice itself is still met.
4. **An adoption recorded by a member is believed, whatever its act.** A court's order that adopts a standard for a party, entered as an adoption, would still read as the court's own (`nxfm3b`: the adopting body is the act's issuer). It isn't refused here, since a court does adopt standards for itself by order. *Tradeoff:* it rests on the member's reading of the passage.
5. **Nothing is told anew because of the mend.** *Tradeoff:* a history may show an outcome ending on a day when only Civicsmith's rule changed.

## Open, not built here
1. The assistant's tool text could say that undetermined never means "doesn't bind". Held: what an AI is told.
2. Reading or entering whom an order names, by which it would bind a party. Belongs to what waits by item 1255.
3. `nzpppar33` isn't met by this mend. Commit 7bf5e01ca8 on br-case is written for it, and it closes with that branch.
