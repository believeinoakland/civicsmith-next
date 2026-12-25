import re
def sub(p,*prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,a,s.count(a)); s=s.replace(a,b)
    open(p,'w').write(s)
for p in ('law','standards','policies'):
    sub(f'{p}/src/outcome.ts',
     (" *  it concerns, why that document is held, and the bound a passage lies outside. */"," *  it concerns, why that document is held, the bound a passage lies outside, and the facts it tells of its own. */"),
     ("whyOf = ({ items, heldFor, outside }:","whyOf = ({ items, heldFor, outside, facts }:"),
     ("  ...(outside === undefined ? {} : { outside }),\n","  ...(outside === undefined ? {} : { outside }),\n  ...(facts === undefined ? {} : { facts }),\n"))
sub('standards/src/incorporate.ts',("      // An op's refusal has no place for a layer's own code, so the edition's stays with the core's answer.\n","      // What is wrong with the edition is among the facts the core tells: standards' own code, as standards'.\n"))
sub('policies/src/acts.ts',('"not_a_policy" : released.code);','"not_a_policy" : released.code, whyOf(released));'))
sub('policies/contract.ts',
("""/** Takes a policy captured from confidential material and a reason, and releases it to the team through the core, as
 *  the act of an owner of one of its projects. A release is never undone: what the policy was drawn from can't be
 *  limited afterward while others see the policy, as `releaseNorm` of `substrate/norms` says. To any other caller the
 *  policy is answered as absent, so this refuses with `norm_unknown` there. */""",
"""/** Takes a policy captured from confidential material and a reason, one sentence, and releases it to the team through
 *  the core, as the act of an owner of one of its projects. A release is never undone: what the policy was drawn from
 *  can't be limited afterward while others see the policy, as `releaseNorm` of `substrate/norms` says. To any other
 *  caller the policy is answered as absent, so this refuses with `norm_unknown` there. */"""),
(""" *  policies' validator, and answers the detail the core would hold, or the code the validator refuses with, which the
 *  core's `declareNorm` carries only as `detail_refused`: so a member can be told why. Writes nothing. A kind not
 *  policies' is refused `not_a_policy`. */""",
""" *  policies' validator, and answers the detail the core would hold, or the code the validator refuses with, which the
 *  core's `declareNorm` tells as the reason of its `detail_refused`. Writes nothing. A kind not policies' is refused
 *  `not_a_policy`. */"""),
(""" *  (`null` for a mandatory force), or the code the validator refuses with, which the core's `recordForce` carries only
 *  as `detail_refused`. Writes nothing.""",
""" *  (`null` for a mandatory force), or the code the validator refuses with, which the core's `recordForce` tells as the
 *  reason of its `detail_refused`. Writes nothing."""))
sub('law/test/workers/relate.cases.ts',('  "a portion and its whole are two ends":','''  // canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
  "a refused relation says which end is of a kind the role doesn't take": async (s) => {
    const w = await world(s);
    const { a } = await two(w);
    const policy = await norm(w, { kind: "policy", citation: "HSO 4/21" });
    assert.deepEqual(await act(w, relateLaw, amends(a, policy)), {
      ok: false,
      code: "relation_ends_refused",
      facts: [{ name: "field", code: "to", owner: "@civicsmith/substrate-norms" }],
    });
  },

  "a portion and its whole are two ends":'''))
sub('standards/test/workers/incorporate.cases.ts',('  // canon:m2h4y2 — A norm binds a body on a date when the body issued or adopted it, a binding norm incorporates it, or a held law imposes it\n  "a standard a binding law','''  // canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
  "a refused incorporation says what is wrong with its edition": async (s) => {
    const w = await world(s);
    const lawDoc = captured(w);
    const law = await norm(w, {}, lawDoc);
    const code = await standard(w);
    const args = {
      law: { norm: law.id, path: null },
      standard: code.id,
      edition: "2023",
      cites: page(lawDoc, 0),
      reason: "Section 3 adopts the code.",
    };
    assert.deepEqual(await act(w, incorporate, args), {
      ok: false,
      code: "detail_refused",
      facts: [{ name: "reason", code: "edition_mismatched", owner: "@civicsmith/substrate-standards" }],
    });
  },

  // canon:m2h4y2 — A norm binds a body on a date when the body issued or adopted it, a binding norm incorporates it, or a held law imposes it
  "a standard a binding law'''))
sub('policies/test/workers/acts.cases.ts',('  "release refuses projects_unreadable where','''  // canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
  "a release refused for its reason's length says which text it is, its size and its limit": async (s) => {
    const w = await world(s);
    const p = await policy(w, { restrictedTo: [PROJECT_A] }, captured(w, { restrictedTo: [PROJECT_A] }));
    assert.deepEqual(await act(w, releasePolicy, { policy: p.id, reason: "x".repeat(501) }, w.ctx.ada), {
      ok: false,
      code: "text_malformed",
      facts: [
        { name: "field", code: "reason", owner: "@civicsmith/substrate-norms" },
        { name: "size", value: 501 },
        { name: "bound", value: 500 },
      ],
    });
  },

  "release refuses projects_unreadable where'''))
