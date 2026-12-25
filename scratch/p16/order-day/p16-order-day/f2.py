P='packages/substrate/'
def ed(f,*prs):
    s=open(P+f).read()
    for a,b in prs:
        assert s.count(a)==1,(f,s.count(a),a[:70]); s=s.replace(a,b)
    open(P+f,'w').write(s)
T='obligations/test/workers/'
ed('obligations/src/held.ts',
('import { judgeMatter, obligorBinding,','import { judgeMatter, normsBeside, obligorBinding,'),
(""" *  report's passage, practice's passages), the norms named beside it, every passage it cites, the money facts its performance cites, and its matter. A public document a hidden project captured is held
 *  team-wide and seen by all; only what rests on confidential material or a project's own thinking is withheld. */""",
""" *  report's passage, practice's passages), the norms named beside it, every passage it cites, the money facts its
 *  performance cites, and its matter. A public document a hidden project captured is held team-wide and seen by all;
 *  only what rests on confidential material or a project's own thinking is withheld. */"""))
ed(T+'citations.cases.ts',('statedBy: "law", date','statedBy: "law", norm: null, date'))
ed(T+'proposals.cases.ts',('statedBy: "law", date','statedBy: "law", norm: null, date'))
ed(T+'resting.cases.ts',('statedBy: "law", date','statedBy: "law", norm: null, date'))
ed(T+'find.cases.ts',('due({ basis: "rule", statedBy: "law" })','due({ basis: "rule", statedBy: "law", norm: null })'),('statedBy: "law", date','statedBy: "law", norm: null, date'))
ed(T+'occurrences.cases.ts',('{ basis: "rule", statedBy: "law", cites }','{ basis: "rule", statedBy: "law", norm: null, cites }'))
ed(T+'acts.cases.ts',
('"a day is held as law\'s only under a law or an order, never under a contract\'s clause, and as a report\'s only under a recommendation"',
 '"a day is held as law\'s only where a law or an order states it, never by a contract\'s clause alone, as a report\'s only under a recommendation, and as a contract\'s only under a clause"'),
('statedBy: "law", date: day("2026-04-01"), cites: passage };','statedBy: "law", norm: null, date: day("2026-04-01"), cites: passage };'),
("""      assert.deepEqual([await taken(law), await taken(report)], [["order", "bylaw"], ["recommendation"]]);
""","""      assert.deepEqual([await taken(law), await taken(report)], [["order", "bylaw"], ["recommendation"]]);
      assert.deepEqual(await taken({ ...report, statedBy: "contract" }), ["clause"]);
      // A law that is named may state the day of any duty: a contract's, or the reply to a report.
      assert.deepEqual(await taken({ ...law, norm: order.id }), Object.keys(under));
      assert.deepEqual(await taken({ ...law, norm: policy.id }), []);
      refusedWith(await declare(under.clause, { ...law, norm: "STD-2026-nothing" }), "norm_unknown");
"""),
("""      const { basis, date, cites } = report;
      value(await revise({ source: under.clause, due: { basis, date, cites } }));
""","""      value(await revise({ source: under.clause, due: { ...report, statedBy: "contract" } }));
"""))
ed('calendar/test/workers/due.cases.ts',
("one a report recommends as the report's, and neither rests","one a report recommends or a contract states as theirs, and none rests"),
("""      const report = { basisKind: "commitment", statedBy: "report" };
      assert.deepEqual(await told({ basis: "commitment", statedBy: "report", date: at, cites }), {
        due: at,
        lawSet: false,
        ...report,
        trace: { ...report, date: at, citation: cites },
      });
""","""      for (const statedBy of ["report", "contract"]) {
        const theirs = { basisKind: "commitment", statedBy };
        assert.deepEqual(await told({ basis: "commitment", statedBy, date: at, cites }), {
          due: at,
          lawSet: false,
          ...theirs,
          trace: { ...theirs, date: at, citation: cites },
        });
      }
"""))
