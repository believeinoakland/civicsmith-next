# The cut of slice/determinations: where the line runs

Sizes: slice/determinations 79171 bytes (was 92,818); slice/breach-effects 29082. Both well under 100,000.

| Goes to slice/breach-effects | Stays in slice/determinations |
|---|---|
| the whole of "what a breach did" and "what cured a breach": the parts of a harm, whom they reached, how much, whether it came of the act and was put right; the links of cures; their ops, codes, id kind HARM, bundle type `consequence`, team text, edge kind `cures` | the judgment, looks, standing, comparisons, the one feed, the one To-do, the one expunging op with its feed for holds |
| the rule "where a breach is read" | the line itself (`determinationLine`) |
| `consequenceOf`, `cureOf`, `outcomeStands`, `BreachRestored`, `breachEnded` | `breachStands`, `figureNow` with `FigureFrom`, `FigureRead`, `FigureRefused` (rows and success records name figures too) |
| `BREACH_EFFECTS_PARTS_MAX` (was `DETERMINATIONS_MAX.parts`) | `CureShown`, since a determination's page shows its cures and nothing may change in what it answers |

**What the new one asks of determinations:** `determinationLine`, `determinationStands`, `restsOnHeld`, `determinationsMark`, `determinationSight`, `flaggedUnder`, `copiesWithout`, `figureNow`; and it tells through `tellOfBreach`. Never its tables.

**What determinations asks of the new one:** one slot, `EffectsOfBreach`, filled by `startBreachEffects` through `registerBreachEffects`. It imports nothing from above, so there is no cycle. The slot is there because the page shows cures, a look settles what moved under the harm, the stamp counts it, the round compares its pieces, and one act expunges words of both in one commit: each would change if either package answered alone. Unfilled, nothing followed any breach.

One holder each: how a determination stands, a figure, a flag, a copy that lost a piece, the feed: determinations. Under which determination a breach is read, how much, whether it came of the act, put right, whether a cure stands: breach-effects.

For unit 3b: `DeterminationInLine.norms[].determined` is where the new outcome comes in; `slice/breach-effects` tests it in one file.
