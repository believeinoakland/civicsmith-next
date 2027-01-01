# substrate/norm-binding: having issued a standard, an order or a judgment binds nobody by that

Meets nw8ate8de. A county court's own order was said to bind the court, and a port's own "pier code", which nobody had taken on, to bind the port, on the ground that each had issued it. Now only a law, a policy or a commitment binds the body that issued it. An order or a judgment binds whom it names, and a standard binds a body once it has taken it on, or a law or another norm holds it to it.

## Rulings
1. **Issue is a ground for a law, a policy or a commitment alone.** `isCarried`, which said so of a body's parts, now says it of the body itself. The kind is the declared one. *Tradeoff:* a norm declared with the wrong kind gets the wrong ground, as its parts did before.
2. **Of its own standard, order or judgment a body reads "undetermined", `not_recorded`, and never "not binding on".** No reason is added. *Tradeoff:* an order may name the body in its text, and "nothing recorded puts it in force" speaks of what members entered, not of that text.
3. **An adoption by the issuer counts as anybody's,** from its day, and for its parts too.
4. **An office may be recorded as outside a standard that it issued itself.** The refusal (`own_issue`) rested on the ground that falls. With it, a port whose city adopted the port's standard would read "binds" though a paper exempts it, and that paper couldn't be entered. For a law, a policy or a commitment the refusal stays. *Tradeoff:* one condition beyond the notice.
5. **A court's order entered as an adoption stays the court's own adoption** (`nxfm3b`), and isn't refused, since courts and agencies do adopt standards by order. *Tradeoff:* it rests on the member's reading of the passage.
6. **`bodiesBound` names a standard's issuer with `binds: null`:** its issue settles neither that the standard binds it nor that it doesn't. The issuer stays in the list, since an office may be outside all that it issues. The maker of an order or a judgment is no longer named. *Tradeoff:* a third value in `BodyBound`; its one reader needs no change.
7. **Nothing kept is rewritten.** Whether a norm binds is never stored as a fact; what an outcome or a package said earlier stays in its history. *Tradeoff:* an outcome may be found anew though only Civicsmith's rule changed.

## What each reader now says of a body's own standard, order or judgment
By reading the code, not by a run of these packages.

| Reader | Before | Now |
|---|---|---|
| `bindsAt`, the assistant's tool | binds | undetermined, `not_recorded` |
| An outcome for a rule (slice/norm-answers) | "yes" | not known |
| A determination's page | it binds the office | undetermined |
| A case's leg (slice/case-checks) | binds: issued by itself | undetermined |
| An override by such a norm (substrate/obligations) | the maker's duty is displaced | the duty stands, with the doubt beside it |
| A person as obligor under their own order | bound | undetermined; the duty may still be recorded |
| Limits (substrate/analysis), the edition in force (substrate/standards) | not reached by it | the same |

What such a standard or order itself takes in is no longer carried to its maker either. Where a member declared a body's own standard a benchmark for it, that now shows; before, its issue outweighed it.

The page of a norm (ui/subjects) asks none of this, and still tells of every kind that it binds its maker until claude/sm-b22-money lands, which mends it.

## For Arch, `m2h4y2`
First line of the list: "the body issued it, where it is a law, a policy or a commitment;". After the list: "A decision or an order of a court or an agency binds whom it names, and a standard binds a body only once the body, or one it is part of, has taken it on, or a law or another norm holds the body to it. That a body issued one doesn't by itself bind it: until something else shows whether it does, that is undetermined." The title stays.

## Tests
New: `test/issued.test.ts`, three cases. The whole suite of the package and `rule-not-shown` of slice/case-checks passed. The types of the package and of the 34 that use it pass. One older case, in slice/case-checks (`rule-not-shown`), had a sold standard bind the board because the board had issued it; there the board now adopts it by a resolution, and what the case proves is as it was.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekyGjxgZcNDsUfBhyc
