def ed(f,*prs):
    s=open(f).read()
    for a,b in prs:
        assert s.count(a)==1,(f,s.count(a),a[:70]); s=s.replace(a,b)
    open(f,'w').write(s)
ed('packages/ui/subjects/src/due-working.ts',("""and a stated day is told
 *  as whose it is, by civil time's own words for it. */""","""and a stated day is told as whose it
 *  is, by the words for `StatedBy` alone. */"""))
ed('packages/substrate/obligations/test/workers/find.cases.ts',("""    assert.equal(JSON.stringify(found(w, {}, w.ctx.bo)).includes("PRJ-"), false);
  },
""","""    assert.equal(JSON.stringify(found(w, {}, w.ctx.bo)).includes("PRJ-"), false);
    // Nor is one told whose day a law states that the caller may not see.
    const { id } = await norm(w, {}, true);
    const due = { basis: "rule", statedBy: "law", norm: id, date: day("2026-04-01"), cites: page(captured(w)) };
    const timed = await declared(w, fields(clerk, open, { due }));
    assert.deepEqual([bo(), ids(w).includes(timed)], [seen, true]);
  },
"""))
ed('packages/substrate/obligations/CLAUDE.md',("""A day is held as law's only under a held law or order, and as a report's only under a recommendation (`misstated` in `src/fields.ts`)""","""A day is held as law's only where a held law or order states it, the duty's source or one the due date names (`norm`); as a report's only under a recommendation; and as a contract's only under a clause (`misstated` in `src/fields.ts`)"""))
ed('docs/engineering/slices/port/owed/p16-order-day.md',
("""and one that a report recommends is told as the report's and set by no law.""","""and one that a report recommends or a contract states is told as theirs and set by no law. A law or an order that isn't the duty's source may state its day too, and is named (`norm`)."""),
("""If he agrees, Commitment reads: "**Commitment:** a stated date that no law sets, cited: the body's own, or one that a report recommends, which is told as the report's.\"""","""If he agrees, Commitment reads: "**Commitment:** a stated date that no law sets, cited: the body's own; one that a contract states, which binds its parties; or one that a report recommends. Each is told as whose it is.\" A contract's day under Commitment is settled already (`008vds`). Raised in the viewer: QID."""),
("""{ basis: "rule", statedBy: "law", date: null, cites: source.passage }""","""{ basis: "rule", statedBy: "law", norm: null, date: null, cites: source.passage }"""),
("offer two more choices of what sets the date","offer three more choices of what sets the date"),
("""`{ basis: "rule", statedBy: "law", anchor: { at: on }, cites: source.passage }`; and a day that a report recommends, asked as `{ basis: "commitment", statedBy: "report", date: on, cites: source.passage }`.""","""`{ basis: "rule", statedBy: "law", anchor: { at: on }, cites: source.passage }`; and a day that a report recommends and one that a contract states, asked as `{ basis: "commitment", statedBy: "report", date: on, cites: source.passage }`, with `"contract"` in place of `"report"` for the second."""),
("is remembered for both.","is remembered for all three."),
("which `basisSaid` reads already;","which `basisSaid` tells already by `edge/words`' words for `StatedBy`, in place of `screen.due-date.set-by-commitment` and `set-by-window`, which are gone;"),
("""and one that a report recommends (`basis` `commitment` with `statedBy` `report`); its comment says that a rule comes by its key in a profile alone. Say""","""and one that a report recommends or a contract states (`basis` `commitment` with `statedBy` `report` or `contract`). Two comments are untrue of these: that of `ClockBasis`, that a rule comes by its key in a profile alone and a commitment is a body's own; and that of `ClockAsked`, "The date is never given for a rule: it is worked out", which holds only of a rule named by its key, a day that a law or an order states being given as its `anchor`. Mend both, and say"""),
("since calendar takes the asker's word and a contract's date is never law's (`008vds`)","since calendar takes the asker's word and a contract's date is law's only where a law or an order makes it so (`008vds`)"),
)
