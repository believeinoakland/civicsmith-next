import re
def sub(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,s.count(a),a[:70])
        s=s.replace(a,b)
    open(p,'w').write(s)
sub('src/ops.ts',[
 ('''Pick<typeof obligations, "arisingIn" | "namesOfObligations" | "occurrencesOf" | "readObligation">''','''Pick<
      typeof obligations,
      "arisingIn" | "declareObligation" | "namesOfObligations" | "occurrencesOf" | "readObligation"
    >'''),
 ('''  declareProgression: opRef(''','''  declareObligation: opRef("declare_obligation"),
  declareProgression: opRef('''),
])
sub('src/proceeding-page.ts',[
 ('"copy" | "link"','"copy" | "order" | "link"'),
 ('WhomKey = "forum" | "party";','WhomKey = "forum" | "party" | "obligor";'),
 ('''  /** The law or rule a decision is linked to''','''  /** Whether a duty comes of a decision held here, or of a report that recommends it. */
  readonly from: DutyFrom | "";
  /** The law or rule a decision is linked to'''),
 ('''export type Law = Pick''','''export type DutyFrom = "court" | "recommendation";
export type Law = Pick'''),
 ('''  readonly line?: Timeline;
''','''  readonly line?: Timeline;
  /** The time zone of the team's place, asked for once a duty is to be held by a day. */
  readonly zone?: string | null;
'''),
 ('party: NOWHERE },\n  kind: null,','party: NOWHERE, obligor: NOWHERE },\n  kind: null,\n  from: "",'),
])
sub('src/proceeding.ts',[
 ('  passageNamed,\n','  passageNamed,\n  placeZone,\n'),
 ('import { aCopy, aLink, aParty,','import { aCopy, aLink, anOrder, aParty,'),
 ('= ["forum", "party"];','= ["forum", "party", "obligor"];'),
 ('function ordersOn(view: ProceedingView): View {','function ordersOn(view: ProceedingView, id: string, { given: { facet } }: Read): View {'),
 ('''  const judged = atTimes(readings.judged);
  const decisions: readonly Judged[] = judged?.is === "read" ? judged.value.given.items : [];
''',''),
 ('''      layout("acts", opens(view, "link", "screen.proceeding.link")),
      memory.form === "link" ? section("screen.proceeding.link", aLink(view, decisions)) : null,
''','''      layout(
        "acts",
        opens(view, "order", "screen.proceeding.hold-order"),
        opens(view, "link", "screen.proceeding.link"),
      ),
      memory.form === "order" ? section("screen.proceeding.hold-order", anOrder(view, id, facet.forum)) : null,
      memory.form === "link" ? section("screen.proceeding.link", aLink(view)) : null,
'''),
 ('  type Judged,\n',''),
 ('{ source, whom, law, turned, turnedFollows, turnedDecisions }','{ source, whom, law, turned, turnedFollows, turnedDecisions, form }'),
 ('''            line: look(OPS.timeline''','''            ...(form === "order" && { zone: placeZone(now) }),
            line: look(OPS.timeline'''),
 ('ordersOn(view),','ordersOn(view, id, whole),'),
])
sub('src/proceeding-forms.ts',[
 ('its register, or giving a copy of one that needs an account; and what a decision makes of a law or rule.','its register, or giving a copy of one that needs an account; what an order or a report requires, of whom and by when; and\n// what a decision makes of a law or rule.'),
 ('''import type { LinkKind,''','''import type { EntityId } from "@civicsmith/substrate-entities";
import type { LinkKind,'''),
 ('proceedingAt } from "./parts.ts"','proceedingAt, zoneIn } from "./parts.ts"'),
 ('import { FORUMS, type Judged, type','import { type DutyFrom, FORUMS, type Judged, type'),
 ('// ---- its decisions ----','// ---- its decisions, and what they require ----'),
 ('''const LINKS = {''','''/** Draws what is chosen among the decisions held, of which the page's list shows a page at a time. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
const amongDecisions = ({ readings, memory }: ProceedingView, drawing: (judged: readonly Judged[]) => View): View =>
  state(atTimes(readings.judged) ?? { is: "waiting" }, ({ given: { items, next } }) =>
    items.length === 0
      ? note("screen.proceeding.no-decisions")
      : together(
          drawing(items),
          next === null && memory.turnedDecisions.length === 0 ? null : note("screen.proceeding.decisions-paged"),
        ),
  );

const DUTY_FROM = {
  court: "screen.proceeding.order-from-decision",
  recommendation: "screen.proceeding.order-from-report",
} as const satisfies Readonly<Record<DutyFrom, Phrase>>;

// canon:w3rmsn — The member holds an order's paragraphs or a grand jury's recommendations as obligations with their reply dates
// canon:hyr2sg — Duties from orders, decrees, grand jury reports and audits are obligations, and a body's reported status is quoted, never graded
export function anOrder(view: ProceedingView, proceeding: string, forum: EntityId): View {
  const { memory, remember, readings } = view;
  const { made, from } = memory;
  return form(
    field({
      name: `from-${made}`,
      label: "screen.proceeding.order-from",
      takes: { one: Object.entries(DUTY_FROM).map(([value, words]) => ({ value, words: said(words) })) },
      choices: "plain",
      atOnce: { stands: from, choose: (value) => remember({ from: value as DutyFrom }) },
    }),
    from === "court"
      ? amongDecisions(view, (judged) => menu(`order-${made}`, "screen.proceeding.which-order", judgments(judged)))
      : null,
    whomIn(view, "obligor", "screen.proceeding.obligor", "screen.proceeding.obligor-help"),
    field({ name: `act-${made}`, label: "screen.proceeding.order-act", takes: "lines", ownWords: true }),
    field({
      name: `clause-${made}`,
      label: "screen.proceeding.order-clause",
      help: "screen.proceeding.order-clause-help",
      takes: "line",
    }),
    field({ name: `by-${made}`, label: "screen.proceeding.order-by", takes: "day" }),
    sourceIn(view, "screen.proceeding.order-source"),
    layout(
      "acts",
      act(OPS.declareObligation, {
        key: "order",
        label: "screen.proceeding.hold-order",
        tone: "primary",
        args: ({ typed, chosen }) => {
          const [what, clause, by] = ["act", "clause", "by"].map((name) => typed(`${name}-${made}`).trim());
          const [obligor, source, order] = [memory.whom.obligor.chosen, memory.source.chosen, chosen(`order-${made}`)];
          if (from === "") return { missing: "screen.proceeding.order-from-needed" };
          if (from === "court" && !order) return { missing: "screen.proceeding.order-needed" };
          if (obligor === null) return { missing: "screen.proceeding.obligor-needed" };
          if (!what) return { missing: "screen.proceeding.order-act-needed" };
          if (!clause) return { missing: "screen.proceeding.order-clause-needed" };
          if (!by) return { missing: "screen.proceeding.order-by-needed" };
          if (source === null) return { missing: "screen.subject.source-needed" };
          // canon:5zvp8j — Every wait says by when; dates are written out, and times carry their zone
          const place = zoneIn(atTimes(readings.zone));
          if ("missing" in place) return place;
          const cites = source.passage;
          return {
            clause,
            fields: {
              modality: "duty",
              obligor: obligor.id,
              obligee: null,
              actingFor: null,
              performance: { act: what, moneyFacts: [], reaches: [] },
              source:
                from === "court"
                  ? { kind: "court", norm: order, path: null }
                  : { kind: "recommendation", cites, by: forum },
              commitsTo: null,
              trigger: { kind: "date", date: { value: by, precision: "day", zone: place.zone } },
              // canon:fgdedr — Only a rule may be called a deadline the law sets
              due:
                from === "court"
                  ? { basis: "rule", statedBy: "law", norm: null, date: null, cites }
                  : { basis: "commitment", statedBy: "report", date: null, cites },
              exceptions: [],
              enforcer: null,
              observers: [],
              matter: { proceeding },
              reported: [],
              delegation: null,
              reviews: null,
              focus: null,
            },
          };
        },
        then: () => remember(recorded(memory)),
      }),
    ),
  );
}

const LINKS = {'''),
 ('''export function aLink(view: ProceedingView, judged: readonly Judged[]): ViewPart {''','''export function aLink(view: ProceedingView): View {'''),
 ('''  if (judged.length === 0) return note("screen.proceeding.no-decisions");
  return form(
    menu(`decision-${made}`, "screen.proceeding.which-decision", judgments(judged)),
''','''  return form(
    amongDecisions(view, (judged) =>
      menu(`decision-${made}`, "screen.proceeding.which-decision", judgments(judged)),
    ),
'''),
])
sub('src/due-date.ts',[
 ('from a rule of their places, a date a document states, an event it comes before or their own.','from a rule of their places, a day that a document states, an event it comes before or their own.'),
 ('''type Basis = DueAsk["basis"];
''','''/** Whose a day is that a document states: the law's or an order's, the body's own, a report's or a contract's. */
type Stated = "law" | "body" | "report" | "contract";
/** What may set the date, as the member chooses it: more than the four basis kinds, since a rule either is counted or
 *  names the day, and a commitment is told as whose it is. */
type Sets = "rule" | Stated | "dependency" | "window";
'''),
 ('  readonly basis: Basis | "";','  readonly sets: Sets | "";'),
])
s=open('src/due-date.ts').read()
a=s.index('const BASES = {'); b=s.index('// canon:pmgp2e')
s=s[:a]+'''const SETS = {
  rule: ["screen.due-date.by-rule", "screen.due-date.by-rule-means"],
  law: ["screen.due-date.by-law", "screen.due-date.by-law-means"],
  body: ["screen.due-date.by-commitment", "screen.due-date.by-commitment-means"],
  report: ["screen.due-date.by-report", "screen.due-date.by-report-means"],
  contract: ["screen.due-date.by-contract", "screen.due-date.by-contract-means"],
  dependency: ["screen.due-date.by-dependency", "screen.due-date.by-dependency-means"],
  window: ["screen.due-date.by-window", "screen.due-date.by-window-means"],
} as const satisfies Readonly<Record<Sets, readonly [Phrase, Phrase]>>;

/** What is asked of a day that a document states, as whose it is. */
// canon:008vds — A contract's deadline is a commitment that binds its parties, never a legal deadline unless a law or order makes it one
// canon:fgdedr — Only a rule may be called a deadline the law sets
function statedAsk(by: Stated, on: string, cites: CitedPassage): DueAsk {
  if (by === "law") return { basis: "rule", statedBy: by, anchor: { at: on }, cites };
  if (by === "body") return { basis: "commitment", date: on, cites };
  return { basis: "commitment", statedBy: by, date: on, cites };
}
const isStated = (sets: Sets): sets is Stated =>
  sets === "law" || sets === "body" || sets === "report" || sets === "contract";

'''+s[b:]
open('src/due-date.ts','w').write(s)
sub('src/due-date.ts',[
 ('  const { basis } = memory;\n','  const { sets } = memory;\n'),
 ('if (basis === "") return','if (sets === "") return'),
 ('    if (basis === "rule") {','    if (sets === "rule") {'),
 ('''        basis,
        rule,''','''        basis: sets,
        rule,'''),
 ('    if (basis === "dependency") {','    if (sets === "dependency") {'),
 ('return { basis, precedes','return { basis: sets, precedes'),
 ('if (basis === "window") return { basis, date: on };','if (sets === "window") return { basis: sets, date: on };'),
 ('''    return source === null ? { missing: "screen.subject.source-needed" } : { basis, date: on, cites: source.passage };''','''    return source === null ? { missing: "screen.subject.source-needed" } : statedAsk(sets, on, source.passage);'''),
 ('''  const fields: Readonly<Record<Basis, readonly ViewPart[]>> = {''','''  const stated = [
    field({ name: "due-day", label: "screen.due-date.stated-day", takes: "day" }),
    chooseSource({
      key: "source",
      label: "screen.subject.source",
      stands: memory.source,
      change: (source) => remember({ source }),
      found: atTimes(readings.source),
    }),
  ];
  const fields: Readonly<Record<Sets, readonly ViewPart[]>> = {'''),
 ('''    commitment: [
      field({ name: "due-day", label: "screen.due-date.stated-day", takes: "day" }),
      chooseSource({
        key: "source",
        label: "screen.subject.source",
        stands: memory.source,
        change: (source) => remember({ source }),
        found: atTimes(readings.source),
      }),
    ],
''','''    law: stated,
    body: stated,
    report: stated,
    contract: stated,
'''),
 ('name: "due-basis"','name: "due-sets"'),
 ('Object.entries(BASES)','Object.entries(SETS)'),
 ('atOnce: { stands: basis, choose: (value) => remember({ basis: value as Basis, asked: null }) },','atOnce: {\n            stands: sets,\n            choose: (value) => remember({ sets: value as Sets, asked: null, missing: null }),\n          },'),
 ('...(basis === "" ? [] : fields[basis]),','...(sets === "" ? [] : fields[sets]),'),
 ('basis === "" || (basis === "rule" &&','sets === "" || (sets === "rule" &&'),
 ('cited: basis === "commitment" ? memory.source.chosen : null','cited: isStated(sets) ? memory.source.chosen : null'),
 ('''              note("screen.due-date.nothing-kept"),''','''              memory.cited === null ? null : note("screen.due-date.not-checked"),
              note("screen.due-date.nothing-kept"),'''),
 ('memory: { basis: "",','memory: { sets: "",'),
 ('{ basis, asked, source }','{ sets, asked, source }'),
 ('...(basis === "rule" && { rules','...(sets === "rule" && { rules'),
])
sub('test/subjects.test.ts',[
 ('memory: { basis: "rule" },','memory: { sets: "rule" },'),
 ('["party", "register", "copy", "link", "correct"]','["party", "register", "copy", "order", "link", "correct"]'),
 ('''test("each form of a proceeding can be drawn with''','''// canon:w3rmsn — The member holds an order's paragraphs or a grand jury's recommendations as obligations with their reply dates
// canon:fgdedr — Only a rule may be called a deadline the law sets
test("what an order or a report requires is held of whoever it names, by its day, which the order sets as law and a report only recommends", () => {
  const office = { words: "", chosen: { id: "ENT-2", label: "City Clerk", kind: "office" } };
  const typed = { "act-0": "Produce the 2024 rent schedules", "clause-0": "paragraph 4" };
  const heldFrom = (from: string) => {
    const { act } = matter(
      registered,
      { form: "order", from, source: CHOSEN, whom: { ...proceeding.memory.whom, obligor: office } },
      { zone: yes("America/Halifax") },
    );
    const args = act(OPS.declareObligation)?.args;
    const chosen = { "order-0": "STD-1" };
    assert.deepEqual(args?.(typing(typed, chosen)), { missing: "screen.proceeding.order-by-needed" });
    const { clause, fields } = args?.(typing({ ...typed, "by-0": "2026-10-30" }, chosen)) as {
      clause: string;
      fields: Record<string, { date?: object }>;
    };
    assert.equal(clause, "paragraph 4");
    assert.equal(fields.obligor, "ENT-2");
    assert.deepEqual(fields.matter, { proceeding: "ENT-5" });
    // The day is the place's, whoever records it and wherever they are.
    assert.deepEqual(fields.trigger?.date, { value: "2026-10-30", precision: "day", zone: "America/Halifax" });
    return fields;
  };
  const order = heldFrom("court");
  assert.deepEqual(order.source, { kind: "court", norm: "STD-1", path: null });
  assert.deepEqual(order.due, { basis: "rule", statedBy: "law", norm: null, date: null, cites: FROM });
  const report = heldFrom("recommendation");
  assert.deepEqual(report.source, { kind: "recommendation", cites: FROM, by: "ENT-9" });
  assert.deepEqual(report.due, { basis: "commitment", statedBy: "report", date: null, cites: FROM });
});

test("each form of a proceeding can be drawn with'''),
 ('''// canon:w3rmsn — The member holds an order's paragraphs or a grand jury's recommendations as obligations with their reply dates
test("a duty that falls due on a day it names''','''// canon:008vds — A contract's deadline is a commitment that binds its parties, never a legal deadline unless a law or order makes it one
// canon:fgdedr — Only a rule may be called a deadline the law sets
test("a day that an order, a report or a contract states is asked as whose it is, and only the order's as law's", () => {
  const askedOf = (sets: string): unknown => {
    const { view, remembered } = drawn(dueDate, { memory: { sets, source: CHOSEN }, readings: FACTS });
    pressed(view, "work-out")(typing({ "due-day": "2026-10-30" }));
    const [{ asked, cited }] = remembered as [{ asked: unknown; cited: unknown }];
    assert.equal(cited, CHOSEN.chosen);
    return asked;
  };
  const on = "2026-10-30";
  assert.deepEqual(askedOf("law"), { basis: "rule", statedBy: "law", anchor: { at: on }, cites: FROM });
  for (const statedBy of ["report", "contract"])
    assert.deepEqual(askedOf(statedBy), { basis: "commitment", statedBy, date: on, cites: FROM });
});

// canon:w3rmsn — The member holds an order's paragraphs or a grand jury's recommendations as obligations with their reply dates
test("a duty that falls due on a day it names'''),
])
W='../../edge/words/src/words/screens.ts'
def add(before, text):
    sub(W,[('  "'+before+'": {', text+'  "'+before+'": {')])
sub(W,[
 ('''  "screen.due-date.by-rule": { en: "A law or an order" },
''','''  "screen.due-date.by-report": { en: "A day that a report recommends" },
  "screen.due-date.by-report-means": {
    en: "Such as a grand jury's or an audit's, with the passage that says so. It is the report's day, neither the office's own word nor a deadline the law sets.",
  },
  "screen.due-date.by-rule": { en: "A rule of your places, counted from a day" },
'''),
 ('''    en: "Counted as the rules of your places say, from the day that starts it. Only this is a deadline the law sets.",
''','''    en: "Such as ten days from when a request came in. The rule gives the time, and the days are counted here. It is a deadline the law sets.",
'''),
])
add('screen.due-date.by-dependency','''  "screen.due-date.by-contract": { en: "A day that a contract states" },
  "screen.due-date.by-contract-means": {
    en: "It binds the contract's parties, with the passage that says so. It is no deadline the law sets, unless a law or an order makes it one: then choose that.",
  },
''')
add('screen.due-date.by-report','''  "screen.due-date.by-law": { en: "A day that a law or an order names itself" },
  "screen.due-date.by-law-means": {
    en: "Such as the day by which a court's order wants papers filed, with the passage that says so. Nothing is counted. It is a deadline the law sets.",
  },
''')
add('screen.due-date.not-cited','''  "screen.due-date.not-checked": {
    en: "That this passage states the day, and whose day it is, is what you said here. Civicsmith has not checked it.",
  },
''')
add('screen.proceeding.enter-decision','''  "screen.proceeding.decisions-paged": {
    en: "Only the decisions on the page shown in the list above can be chosen. Turn its page for the others.",
  },
''')
add('screen.proceeding.kind','''  "screen.proceeding.hold-order": { en: "Hold an order as an obligation" },
''')
add('screen.proceeding.orders','''  "screen.proceeding.obligor": { en: "Who has to do it" },
  "screen.proceeding.obligor-help": {
    en: "The office or public body that the order or report names. What somebody outside government has to do can't be held here.",
  },
  "screen.proceeding.obligor-needed": { en: "Choose who has to do it first." },
  "screen.proceeding.order-act": { en: "What has to be done" },
  "screen.proceeding.order-act-needed": { en: "Write what has to be done." },
  "screen.proceeding.order-by": { en: "By which day" },
  "screen.proceeding.order-by-needed": { en: "Give the day that the order or report states." },
  "screen.proceeding.order-clause": { en: "The paragraph that says so" },
  "screen.proceeding.order-clause-help": { en: "Such as paragraph 4 of the order." },
  "screen.proceeding.order-clause-needed": { en: "Name the paragraph that says so." },
  "screen.proceeding.order-from": { en: "Where it comes from" },
  "screen.proceeding.order-from-decision": { en: "A decision or an order made in this proceeding" },
  "screen.proceeding.order-from-needed": { en: "Say where it comes from first." },
  "screen.proceeding.order-from-report": {
    en: "A recommendation in a report made in this proceeding, such as a grand jury's",
  },
  "screen.proceeding.order-needed": { en: "Choose the decision or order first." },
  "screen.proceeding.order-source": { en: "The passage that states it, with its day" },
''')
sub('../../edge/words/src/words/remedies.ts',[('''  decline_filing:''','''  declare_obligation: {
    amount_held:
      "Say what has to be done without the amount. The figure itself is entered from its document, on Money trail.",
    enforcer_missing: "Choose an office or a public body.",
    obligor_refused: "Choose an office or a public body.",
  },
  decline_filing:''')])
sub('../../../docs/engineering/slices/port/ui-drawings.md',[
 ('is worked out there from any of the four things that may set one, chosen by the member.','is worked out there from any of seven things that may set one, chosen by the member: a rule counted from a day, or a day that a law or an order names itself; the body\'s own day, a report\'s and a contract\'s, none of which the law sets (`008vds`, `fgdedr`); an event it comes before; and the team\'s own day. Of a day that a document states, the page says that whose it is was the member\'s to say and wasn\'t checked.'),
 ('There is no way yet to hold what an order requires as an obligation; those that are held are listed (`w3rmsn`).','An order\'s duty names its day and the passage, and may come from a report\'s recommendation too (`w3rmsn`): the order\'s day is held as one that the law sets, the report\'s as the report\'s. What somebody outside government has to do can\'t be held there, since the form doesn\'t ask whom they act for and who enforces it (`kvrsbe`).'),
])
