import re
P='packages/'
def ed(f,*prs):
    s=open(P+f).read()
    for a,b in prs:
        assert s.count(a)==1,(f,s.count(a),a[:70]); s=s.replace(a,b)
    open(P+f,'w').write(s)
ed('found/civil-time/contract.ts',
("""(`law`); a report's, which recommends
 *  it (`report`); the body's own (`body`); or the team's own (`team`). */
// canon:f1g411 — Every due date carries its basis kind from the start
export type StatedBy = "law" | "report" | "body" | "team";""",
"""(`law`); a report's, which recommends
 *  it (`report`); a contract's, which binds its parties to it (`contract`); the body's own (`body`); or the team's own
 *  (`team`). */
// canon:f1g411 — Every due date carries its basis kind from the start
// canon:008vds — A contract's deadline is a commitment that binds its parties, never a legal deadline unless a law or order makes it one
export type StatedBy = "law" | "report" | "contract" | "body" | "team";"""),
(""" * a law or an order states is of the kind `rule`; one a report recommends is told as the report's, under `commitment`,
 * and no law sets it. `statedBy` is absent from what is counted.
""",""" * a law or an order states is of the kind `rule`; one a report recommends or a contract states is told as the report's
 * or the contract's, under `commitment`, and no law sets it. `statedBy` is absent from what is counted.
"""),
('readonly statedBy: "body" | "report" }','readonly statedBy: "body" | "report" | "contract" }'),
(""" * What `due` derives: a rule's count; a date that a law or an order states itself, or that a report recommends, each
 * with its citation; the body's stated date with its citation; the team's own date; or a lead before the event it must
 * precede, with why. That the citation is of a law, an order or a report is the caller's to know.
""",""" * What `due` derives: a rule's count; a date that a law or an order states itself, that a report recommends or that a
 * contract states, each with its citation; the body's stated date with its citation; the team's own date; or a lead
 * before the event it must precede, with why. That the citation is of a law, an order, a report or a contract is the
 * caller's to know.
"""),
("""  | { readonly basis: "commitment"; readonly statedBy: "report"; readonly date: When; readonly citation: JsonValue }
""","""  | {
      readonly basis: "commitment";
      readonly statedBy: "report" | "contract";
      readonly date: When;
      readonly citation: JsonValue;
    }
"""),
(""" * What sets a due date, by its basis kind and, for a day that a law or an order states or a report recommends, whose it
 * is: `lawSet` is worked out here alone, and whoever answers of a due date without `due`, as that nothing is owed, says
 * so by this.
""",""" * What sets a due date, by its basis kind and, for a day that a law or an order states, a report recommends or a
 * contract states, whose it is: `lawSet` is worked out here alone, and whoever answers of a due date without `due`, as
 * that nothing is owed, says so by this.
"""),
('{ readonly basis: "commitment"; readonly statedBy?: "report" }','{ readonly basis: "commitment"; readonly statedBy?: "report" | "contract" }'),
)
ed('found/civil-time/src/rules.ts',
('{ readonly basis: "commitment"; readonly statedBy?: "report" }','{ readonly basis: "commitment"; readonly statedBy?: "report" | "contract" }'),
("""  report: { basisKind: "commitment", lawSet: false, statedBy: "report" },
""","""  report: { basisKind: "commitment", lawSet: false, statedBy: "report" },
  contract: { basisKind: "commitment", lawSet: false, statedBy: "contract" },
"""))
ed('found/civil-time/test/rules.test.ts',
("a report's and the body's own, no law's, are told apart","a report's, a contract's and the body's own, no law's, are told apart"),
("""  const own = due({ basis: "commitment", date, citation: "the body's letter" });
  assert.deepEqual(
    [report, own]""","""  const contract = due({ basis: "commitment", statedBy: "contract", date, citation: "Franchise, section 4.2" });
  const own = due({ basis: "commitment", date, citation: "the body's letter" });
  assert.deepEqual(
    [report, contract, own]"""),
("""      ["commitment", false, "body", "body", "the body's letter"],
""","""      ["commitment", false, "contract", "contract", "Franchise, section 4.2"],
      ["commitment", false, "body", "body", "the body's letter"],
"""),
("""// canon:fgdedr — Only a rule may be called a deadline the law sets
test("a day that an order""","""// canon:fgdedr — Only a rule may be called a deadline the law sets
// canon:008vds — A contract's deadline is a commitment that binds its parties, never a legal deadline unless a law or order makes it one
test("a day that an order"""),
)
ed('substrate/calendar/contract.ts',
(""" *  own stated date with its citation; a day that a report recommends (`statedBy` is `report`), told as the report's and
 *  set by no law, with its citation; the team's own date; or a lead before an event, with why.
 *
 *  That what is cited is a law, an order or a report is the asker's word: calendar holds no source of a duty, and
 *  whoever holds the duty judges it. */
""",""" *  own stated date with its citation; a day that a report recommends (`statedBy` is `report`) or a contract states
 *  (`contract`), told as the report's or the contract's and set by no law, with its citation; the team's own date; or a
 *  lead before an event, with why.
 *
 *  That what is cited is a law, an order, a report or a contract is the asker's word: calendar holds no source of a
 *  duty, and whoever holds the duty judges it. */
"""),
("""      readonly statedBy: "report";
""","""      readonly statedBy: "report" | "contract";
"""),
(""" *  the sources answered. A year's holidays are due from 1 November of the year before on the profile's local day; an unconfirmed year not yet
 *  due is not listed, even where a count reads it. Where the profile has no zone the engine knows, there is no local
 *  day: no year is added, and every unconfirmed year a count reads is listed. */
""",""" *  the sources answered. A year's holidays are due from 1 November of the year before on the profile's local day; an
 *  unconfirmed year not yet due is not listed, even where a count reads it. Where the profile has no zone the engine
 *  knows, there is no local day: no year is added, and every unconfirmed year a count reads is listed. */
"""),
)
ed('substrate/calendar/src/due.ts',
("""    if (cites === null || ("statedBy" in value && statedBy !== "report")) return "arguments_malformed";
""","""    const another = statedBy === "report" || statedBy === "contract";
    if (cites === null || ("statedBy" in value && !another)) return "arguments_malformed";
"""),
('return statedBy === "report" ? {','return another ? {'))
ed('substrate/calendar/src/model-uses.ts',
("""        record("A day that a report recommends, which no law sets.", {
          basis: word("Always commitment.", ["commitment"]),
          statedBy: word("Always report.", ["report"]),
          date: dateTime("The day it recommends."),
          cites: passage("The passage of the report that states it."),
""","""        record("A day that a report recommends or a contract states, which no law sets.", {
          basis: word("Always commitment.", ["commitment"]),
          statedBy: word("Whose day it is: the report's or the contract's.", ["report", "contract"]),
          date: dateTime("The day."),
          cites: passage("The passage of the report or the contract that states it."),
"""))
ed('substrate/obligations/contract.ts',
("""a day that a law or an order states itself, with its citation, which is a rule's too (`statedBy` is `law`);
 *  the body's own stated date with its citation; a day that a report recommends, with its citation, told as the
 *  report's and set by no law (`statedBy` is `report`); the team's own date; or a lead before the trigger's event, with
 *  why. A stated date of `null` is the trigger's own. The other side's stated deadline is never a duty's basis.
 *
 *  A day is taken as law's only of an obligation whose source is a held norm that is a law or an order (a statute, a
 *  regulation, an ordinance, or a court's or an agency's), so a contract's clause, which cites what it may, sets no
 *  legal deadline; and as a report's only of one whose source is a recommendation (`StatedDayRefused`). That the
 *  passage cited states the day is the member's to say, as of every citation. The day stands though the law or order is
 *  no longer in force, which `InForceRead` says beside it. */
""","""a day that a law or an order states itself, with its citation, which is a rule's too (`statedBy` is `law`);
 *  the body's own stated date with its citation; a day that a report recommends or that a contract states, with its
 *  citation, told as the report's or the contract's and set by no law (`statedBy` is `report` or `contract`); the
 *  team's own date; or a lead before the trigger's event, with why. A stated date of `null` is the trigger's own. The
 *  other side's stated deadline is never a duty's basis.
 *
 *  A day is taken as law's only where a held norm that is a law or an order (a statute, a regulation, an ordinance, or a
 *  court's or an agency's) states it: the obligation's source, where `norm` is `null`; else the norm that `norm` names,
 *  whatever the source, as where a law makes a contract's deadline a legal one or sets the day by which a report's
 *  recommendation is answered. So a contract's clause alone sets no legal deadline. A day is taken as a report's only of
 *  an obligation whose source is a recommendation, and as a contract's only of one whose source is a clause
 *  (`StatedDayRefused`). That the passage cited states the day is the member's to say, as of every citation. The day
 *  stands though the law or order is no longer in force, which `InForceRead` says beside it of a source, and
 *  `substrate/norms` of a norm named here. */
"""),
("""      readonly statedBy: "law";
      readonly date""","""      readonly statedBy: "law";
      readonly norm: NormId | null;
      readonly date"""),
("""      readonly statedBy: "report";
""","""      readonly statedBy: "report" | "contract";
"""),
("""/** A due date is said to be a day that a law or an order states, and the obligation's source is no held law or order; or
 *  one that a report recommends, and its source is no recommendation (`DueBasis`). */
""","""/** A due date is said to be a day that a law or an order states, and the norm named as stating it, or the obligation's
 *  source where none is named, is no held law or order; or one that a report recommends, and the source is no
 *  recommendation; or one that a contract states, and the source is no clause (`DueBasis`). */
"""),
)
ed('substrate/obligations/src/fields.ts',
("""/** A day said to be a law's or a report's, from outside: the date, or `null` for the trigger's, and its passage. */
function stated<const B extends string, const S extends string>(
  value: Readonly<Record<string, unknown>>,
  basis: B,
  statedBy: S,
) {
  if (!keysAre(value, ["basis", "statedBy", "date", "cites"]) || value.statedBy !== statedBy)
    return "arguments_malformed";
  const cites = passage(value.cites);
  if (cites === null) return "arguments_malformed";
  const date = value.date === null ? null : when(value.date);
  return isCode(date) ? date : { basis, statedBy, date, cites };
}
""","""/** A stated day from outside: the date, or `null` for the trigger's, and the passage that states it. */
function stated(value: Readonly<Record<string, unknown>>) {
  const cites = passage(value.cites);
  if (cites === null) return "arguments_malformed";
  const date = value.date === null ? null : when(value.date);
  return isCode(date) ? date : { date, cites };
}
"""),
("""      if ("statedBy" in value) return stated(value, "rule", "law");
""","""      if ("statedBy" in value) {
        const { statedBy } = value;
        if (!keysAre(value, ["basis", "statedBy", "norm", "date", "cites"]) || statedBy !== "law")
          return "arguments_malformed";
        const norm = idOrNull(value.norm);
        if (isCode(norm)) return norm;
        const read = stated(value);
        return isCode(read) ? read : { basis: "rule", statedBy, norm: norm as NormId | null, ...read };
      }
"""),
("""      if ("statedBy" in value) return stated(value, "commitment", "report");
      if (!keysAre(value, ["basis", "date", "cites"])) return "arguments_malformed";
      const cites = passage(value.cites);
      if (cites === null) return "arguments_malformed";
      const date = value.date === null ? null : when(value.date);
      if (isCode(date)) return date;
      return { basis: "commitment", date, cites };
""","""      const { statedBy } = value;
      const another = statedBy === "report" || statedBy === "contract";
      if (!keysAre(value, ["basis", "date", "cites", ...(another ? ["statedBy"] : [])])) return "arguments_malformed";
      const read = stated(value);
      if (isCode(read)) return read;
      return another ? { basis: "commitment", statedBy, ...read } : { basis: "commitment", ...read };
"""),
("""/** The entities the fields name, a matter's proceeding aside. */
""","""/** The norms the fields name beside their source: the one a clause commits to, the one a power is delegated by, the one
 *  reviewed, and the law or order that states the due date. */
export const normsBeside = ({ commitsTo, delegation, reviews, due }: ObligationFields): readonly NormId[] =>
  [commitsTo, delegation?.norm ?? null, reviews, "norm" in due ? due.norm : null].filter((norm) => norm !== null);

/** The entities the fields name, a matter's proceeding aside. */
"""),
("""/** Whether the due date is said to be a law's or an order's day under a source that is neither, or a report's under one
 *  that is no recommendation. `law` is whether the source is a law or an order. */
""","""/** Whether the due date is said to be a law's or an order's day where what states it is neither, a report's under a
 *  source that is no recommendation, or a contract's under one that is no clause. `law` is whether what would state it
 *  for the law is a law or an order. */
"""),
("""  "statedBy" in due && !(due.statedBy === "law" ? law : source.kind === "recommendation");
""","""  "statedBy" in due &&
  !(due.statedBy === "law" ? law : source.kind === (due.statedBy === "report" ? "recommendation" : "clause"));
"""),
("""  const kind = proposed === undefined ? (norm?.kind ?? "none") : proposed;
""","""  let kind = proposed === undefined ? (norm?.kind ?? "none") : proposed;
  if ("norm" in fields.due && fields.due.norm !== null) {
    const stating = normOf(state.norms, ctx, fields.due.norm);
    if (!stating.ok) return "norm_unknown";
    kind = stating.value.kind;
  }
"""),
)
ed('substrate/obligations/src/held.ts',
("""  for (const norm of [fields.commitsTo, fields.reviews, fields.delegation?.norm ?? null])
    if (norm !== null && !normOf(state.norms, ctx, norm).ok) return false;
""","""  for (const norm of normsBeside(fields)) if (!normOf(state.norms, ctx, norm).ok) return false;
"""),
("the norms it commits to, delegates by or reviews, every passage it cites,\n *  the","the norms named beside it, every passage it cites, the"),
)
ed('substrate/obligations/src/resting.ts',
("""      fields.commitsTo,
      fields.reviews,
      fields.delegation?.norm ?? null,
""","""      ...normsBeside(fields),
"""),
('import { passagesCited }','import { normsBeside, passagesCited }'))
ed('substrate/obligations/src/find.ts',('["law", "report", "body", "team"]','["law", "report", "contract", "body", "team"]'))
ed('substrate/obligations/src/model-uses.ts',
("""              "A day that the law or order it rests on states itself. Only for a source that is a law or an order.",
""","""              "A day that a law or an order states itself: the one it rests on, or another held one that is named.",
"""),
("""                statedBy: word("Always law.", ["law"]),
""","""                statedBy: word("Always law.", ["law"]),
                norm: orNull(
                  text("The id of the held law or order that states it; null where it is the source, a law or an order."),
                ),
"""),
("""            record("A day that a report recommends, which no law sets. Only for a source that is a recommendation.", {
              basis: word("Always commitment.", ["commitment"]),
              statedBy: word("Always report.", ["report"]),
              date: orNull(dateTime("The day; null for the trigger's.")),
              cites: passage("The passage of the report that states it."),
            }),
""","""            record("A day that a report recommends or a contract states, which no law sets.", {
              basis: word("Always commitment.", ["commitment"]),
              statedBy: word("report only for a source that is a recommendation; contract only for a clause.", [
                "report",
                "contract",
              ]),
              date: orNull(dateTime("The day; null for the trigger's.")),
              cites: passage("The passage of the report or the contract that states it."),
            }),
"""))
ed('substrate/obligations/src/proposals.ts',
("""the norms proposal, the portion's path and the kind of norm
 *  proposed; `null` where the
 *  source is another kind, or the code. */""","""the norms proposal, the portion's path and the kind of norm
 *  proposed; `null` where the source is another kind, or the code. */"""))
f='edge/words/src/words/codes/'
s=open(P+f+'substrate-obligations.ts').read(); s=s.replace('["law", "report", "body", "team"]','["law", "report", "contract", "body", "team"]'); open(P+f+'substrate-obligations.ts','w').write(s)
ed(f+'found-civil-time.ts',("""  body: "The body stated""","""  contract: "A contract states this day. It is no deadline the law sets.",
  body: "The body stated"""))
ed('edge/words/src/words/refusals.ts',
("""    "A day is the law's only where the duty comes of a law or an order, and a report's only where it comes of a report's recommendation.",
    "Choose what the duty comes of, or hold the day as one the body stated itself.",
""","""    "A day is the law's only where a law or an order states it, a report's only where the duty comes of a report's recommendation, and a contract's only where it comes of a clause.",
    "Name the law or the order that states the day, or say whose day it is.",
"""))
s=open(P+'edge/words/src/words/screens.ts').read()
s,n=re.subn(r'  "screen\.due-date\.set-by-(commitment|window)": \{ en: "[^"]*" \},\n','',s); assert n==2
open(P+'edge/words/src/words/screens.ts','w').write(s)
ed('ui/subjects/src/due-working.ts',
("""and a day that a law or an order states, or a report
 *  recommends, is told as theirs. */""","""and a stated day is told
 *  as whose it is, by civil time's own words for it. */"""),
("""  "statedBy" in told && (told.statedBy === "law" || told.statedBy === "report")
    ? said(codeWord("civil-time", told.statedBy))
    : said(
        told.basisKind === "rule"
          ? "screen.due-date.set-by-law"
          : told.basisKind === "commitment"
            ? "screen.due-date.set-by-commitment"
            : told.basisKind === "dependency"
              ? "screen.due-date.set-by-dependency"
              : "screen.due-date.set-by-window",
      );
""","""  said(
    "statedBy" in told
      ? codeWord("civil-time", told.statedBy)
      : told.basisKind === "rule"
        ? "screen.due-date.set-by-law"
        : "screen.due-date.set-by-dependency",
  );
"""))
ed('ui/subjects/test/subjects.test.ts',
("""  const due = (basisKind: string) => ({
    due: day("2026-10-30"),
    basisKind,
    lawSet: false,
    trace: { basisKind, date:""","""  const due = (basisKind: string, statedBy: string) => ({
    due: day("2026-10-30"),
    basisKind,
    lawSet: false,
    statedBy,
    trace: { basisKind, statedBy, date:"""),
('due("commitment")','due("commitment", "body")'),('due("window")','due("window", "team")'),
('held.includes("screen.due-date.set-by-commitment")','held.includes("civil-time.body")'),
('own.includes("screen.due-date.set-by-window")','own.includes("civil-time.team")'),
('basisKind: "commitment", lawSet: false, trace: {} }','basisKind: "commitment", lawSet: false, statedBy: "body", trace: {} }'),
)
