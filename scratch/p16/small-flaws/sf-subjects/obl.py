import re
def sub(p,*prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,a,s.count(a)); s=s.replace(a,b)
    open(p,'w').write(s)
sub('src/fields.ts',
(""" *  rule; the money facts cited; the reported statuses; and the matter. */
""",""" *  rule; the money facts cited; the reported statuses; and the matter. A due date's rule and an answer quoted that the
 *  version before (`before`) holds already aren't asked of the profiles' lists again, which may have dropped them. */
// canon:hyr2sg — Duties from orders, decrees, grand jury reports and audits are obligations, and a body's reported status is quoted, never graded
"""),
("""  value: unknown,
): Promise<Outcome<ObligationFields, FieldCode, OffendingItems>> {""","""  value: unknown,
  before: ObligationFields | null = null,
): Promise<Outcome<ObligationFields, FieldCode, OffendingItems>> {"""),
("""  if ("rule" in fields.due && !ruleHeld(state, fields.due.rule)) return refuse("rule_unknown");
  const statuses = responseStatuses(state);
  for (const one of fields.reported) if (!statuses.has(one.status)) return refuse("status_unknown");
""","""  const ruleBefore = before !== null && "rule" in before.due ? before.due.rule : null;
  if ("rule" in fields.due && fields.due.rule !== ruleBefore && !ruleHeld(state, fields.due.rule))
    return refuse("rule_unknown");
  const statuses = responseStatuses(state);
  const quoted = new Set((before?.reported ?? []).map(canonical));
  for (const one of fields.reported)
    if (!statuses.has(one.status) && !quoted.has(canonical(one))) return refuse("status_unknown");
"""),
("  amountKey,\n  dateTime,","  amountKey,\n  canonical,\n  dateTime,"))
sub('src/acts.ts',
("judgeFields(state, ctx, value);","judgeFields(state, ctx, value, before?.fields ?? null);"),
(""" *  hypothesis; the focus: a project the member has joined, or the one that stands; and each citation the
 *  version before does not hold already, asked of the record. */""",""" *  hypothesis; the focus: a project the member has joined, or the one that stands; and each citation, answer quoted and
 *  due date's rule that the version before does not hold already, asked of the record and of the profiles. */"""))
sub('contract.ts',
(""" *  name another obligor. A passage or a matter's document the version before cites already is not asked of the record
 *  again: only a new citation is. */
""",""" *  name another obligor. A passage or a matter's document the version before cites already is not asked of the record
 *  again: only a new citation is. Nor is an answer quoted (its status and its citation), or a due date's rule, that the
 *  version before holds already asked of the jurisdiction's lists again: one they have dropped since is kept by a
 *  revision, and only a new one is refused `status_unknown` or `rule_unknown`. */
// canon:hyr2sg — Duties from orders, decrees, grand jury reports and audits are obligations, and a body's reported status is quoted, never graded
"""))
sub('test/workers/support.ts',
("""  readonly holds: Map<string, boolean | null>;
};""","""  readonly holds: Map<string, boolean | null>;
  /** What the jurisdiction in force holds; a case replaces it as the team's profiles would change. */
  jurisdiction: Jurisdiction;
};"""),
("""    jurisdiction: () => current,
    position: (ctx""","""    jurisdiction: () => fakes.jurisdiction,
    position: (ctx"""),
("    notInUse,\n    holds,\n  };","    notInUse,\n    holds,\n    jurisdiction: current,\n  };"),
("\nfunction jurisdiction(","\nexport function jurisdiction("))
s=open('test/workers/citations.cases.ts').read()
m="""      assert.equal(value(await revise(exceptions(0))).written.version, 3);
    },
"""
assert s.count(m)==1
s=s.replace(m,m+"""
  // canon:hyr2sg — Duties from orders, decrees, grand jury reports and audits are obligations, and a body's reported status is quoted, never graded
  "an answer quoted and a due date's rule that the places no longer list are kept by a revision; a new one is refused":
    async (s) => {
      const w = await world(s);
      const { clerk, n } = await start(w);
      const report = captured(w);
      const quote = (at: number) => ({ status: STATUS, cites: page(report, at) });
      const id = await declared(w, fields(clerk, n, { reported: [quote(0), quote(1)] }));
      const { vocabulary, deadlines, ...view } = w.fakes.jurisdiction.view;
      assert.ok(vocabulary !== undefined && deadlines !== undefined);
      w.fakes.jurisdiction = { ...w.fakes.jurisdiction, view };
      const revise = (changes: unknown) => act(w, reviseObligation, { obligation: id, changes, reason: "read again" });
      refusedWith(await revise({ reported: [quote(0), quote(2)] }), "status_unknown", "the same status, quoted anew");
      refusedWith(await revise({ due: { basis: "rule", rule: "another", office: null } }), "rule_unknown");
      assert.equal(value(await revise({ reported: [quote(1)] })).written.version, 2);
      assert.equal(value(await revise({ obligee: clerk })).written.version, 3);
      refusedWith(await revise({ reported: [quote(0), quote(1)] }), "status_unknown", "one taken back already");
    },
""")
open('test/workers/citations.cases.ts','w').write(s)
