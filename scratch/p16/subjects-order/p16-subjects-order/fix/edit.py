R='/home/user/p16-subjects-order/packages/ui/subjects/src/'
W='/home/user/p16-subjects-order/packages/edge/words/src/words/'
def sub(f,*prs):
    s=open(f).read()
    for a,b in prs:
        assert s.count(a)==1,(f,s.count(a),a[:90])
        s=s.replace(a,b)
    open(f,'w').write(s)

sub(R+'proceeding-page.ts',
('export type WhomKey = "forum" | "party" | "obligor";','''/** `maker` made the report that recommends a duty; `actingFor` and `enforcer` are asked where whoever owes one may be
 *  outside government. */
export type WhomKey = "forum" | "party" | "obligor" | "maker" | "actingFor" | "enforcer";'''),
('  whom: { forum: NOWHERE, party: NOWHERE, obligor: NOWHERE },','''  whom: {
    forum: NOWHERE,
    party: NOWHERE,
    obligor: NOWHERE,
    maker: NOWHERE,
    actingFor: NOWHERE,
    enforcer: NOWHERE,
  },'''))

sub(R+'proceeding.ts',
('const WHOM: readonly WhomKey[] = ["forum", "party", "obligor"];','const WHOM = Object.keys(BEGUN.whom) as readonly WhomKey[];'),
('function ordersOn(view: ProceedingView, id: string, { given: { facet } }: Read): View {','function ordersOn(view: ProceedingView, id: string): View {'),
('anOrder(view, id, facet.forum)','anOrder(view, id)'),
('ordersOn(view, id, whole)','ordersOn(view, id)'),
('turned, turnedFollows, turnedDecisions, form }, _me','turned, turnedFollows, turnedDecisions, form, from }, _me'),
('kindsOf(key))]]','kindsOf(key, from))]]'))

f=R+'proceeding-forms.ts'
sub(f,
('import type { EntityId } from "@civicsmith/substrate-entities";','import type { EntityKind } from "@civicsmith/substrate-entities";'),
('''/** What may be looked for in each place. */
export const kindsOf = (key: WhomKey): typeof FORUMS | null => (key === "party" ? null : FORUMS);
const whomIn = ({ memory, remember, readings }: ProceedingView, key: WhomKey, label: Phrase, help: Phrase): View =>
''','''/** What may be looked for in each place, by what a duty comes of. */
// canon:zwe76n — A person may be the obligor only where a law binds them by name or role
export const kindsOf = (key: WhomKey, from: Memory["from"]): readonly EntityKind[] | null =>
  key === "party" ? null : key === "obligor" && from === "court" ? [...FORUMS, "person"] : FORUMS;
/** `clears` are the choices that no longer hold once this one is another. */
const whomIn = (
  { memory, remember, readings }: ProceedingView,
  key: WhomKey,
  label: Phrase,
  help: Phrase,
  clears: readonly WhomKey[] = [],
): View =>
'''),
('change: (stands) => remember({ whom: { ...memory.whom, [key]: stands } }),','''change: (stands) =>
      remember({
        whom: { ...memory.whom, ...Object.fromEntries(clears.map((one) => [one, NOWHERE])), [key]: stands },
      }),'''),
('    kinds: kindsOf(key),','    kinds: kindsOf(key, memory.from),'),
('  type Judged,\n','  type Judged,\n  type Memory,\n'),
('const DUTY_FROM = {','''/** The decision chosen, where it is still among those offered: a field keeps its choice when the list's page is turned. */
const decisionChosen = ({ readings }: ProceedingView, { chosen }: Pick<Given, "chosen">, name: string) => {
  const [judged, one] = [atTimes(readings.judged), chosen(name)];
  return judged?.is === "read" && judged.value.given.items.some(({ norm }) => norm === one) ? one : null;
};

const DUTY_FROM = {'''),
)
s=open(f).read()
i=s.index('export function anOrder('); j=s.index('const LINKS = {')
s=s[:i]+'''// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export function anOrder(view: ProceedingView, proceeding: string): View {
  const { memory, remember, readings } = view;
  const { made, from, whom } = memory;
  const isCourt = from === "court";
  // The day and the paragraph are the document's, so they are given anew where it is another; what has to be done, and by
  // whom, are what the member says.
  const [clauseIn, byIn] = [`clause-${from}-${made}`, `by-${from}-${made}`];
  const choose = (value: string): void =>
    remember({
      from: value as DutyFrom,
      source: NOWHERE,
      whom: { ...whom, maker: NOWHERE, ...(whom.obligor.chosen?.kind === "person" && { obligor: NOWHERE }) },
    });
  const obligorKind = whom.obligor.chosen?.kind;
  const mayBeOutside = obligorKind === "institution" || obligorKind === "body";
  const fields = (): readonly ViewPart[] => [
    isCourt
      ? amongDecisions(view, (judged) => menu(`order-${made}`, "screen.proceeding.which-order", judgments(judged)))
      : whomIn(view, "maker", "screen.proceeding.maker", "screen.proceeding.maker-help"),
    whomIn(
      view,
      "obligor",
      "screen.proceeding.obligor",
      isCourt ? "screen.proceeding.obligor-help" : "screen.proceeding.obligor-help-report",
      ["actingFor", "enforcer"],
    ),
    // canon:kvrsbe — An obligor that is not a government body names the public body it acts for and the office that enforces the duty
    ...(mayBeOutside
      ? [
          whomIn(view, "actingFor", "screen.proceeding.acting-for", "screen.proceeding.acting-for-help"),
          whomIn(view, "enforcer", "screen.proceeding.enforcer", "screen.proceeding.enforcer-help"),
        ]
      : []),
    field({ name: `act-${made}`, label: "screen.proceeding.order-act", takes: "lines", ownWords: true }),
    field({
      name: clauseIn,
      label: "screen.proceeding.order-clause",
      help: "screen.proceeding.order-clause-help",
      takes: "line",
    }),
    field({ name: byIn, label: "screen.proceeding.order-by", takes: "day" }),
    sourceIn(view, "screen.proceeding.order-source"),
    note("screen.proceeding.order-reported"),
  ];
  return form(
    field({
      name: `from-${made}`,
      label: "screen.proceeding.order-from",
      takes: { one: Object.entries(DUTY_FROM).map(([value, words]) => ({ value, words: said(words) })) },
      choices: "plain",
      atOnce: { stands: from, choose },
    }),
    ...(from === "" ? [] : fields()),
    layout(
      "acts",
      act(OPS.declareObligation, {
        key: "order",
        label: "screen.proceeding.hold-order",
        tone: "primary",
        args: (given) => {
          const [what, clause, by] = [`act-${made}`, clauseIn, byIn].map((name) => given.typed(name).trim());
          const order = decisionChosen(view, given, `order-${made}`);
          const [obligor, source] = [whom.obligor.chosen, memory.source.chosen];
          if (from === "") return { missing: "screen.proceeding.order-from-needed" };
          if (isCourt && !order) return { missing: "screen.proceeding.order-needed" };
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
              actingFor: whom.actingFor.chosen?.id ?? null,
              performance: { act: what, moneyFacts: [], reaches: [] },
              source: isCourt
                ? { kind: "court", norm: order, path: null }
                : { kind: "recommendation", cites, by: whom.maker.chosen?.id ?? null },
              commitsTo: null,
              trigger: { kind: "date", date: { value: by, precision: "day", zone: place.zone } },
              // canon:fgdedr — Only a rule may be called a deadline the law sets
              due: isCourt
                ? { basis: "rule", statedBy: "law", norm: null, date: null, cites }
                : { basis: "commitment", statedBy: "report", date: null, cites },
              exceptions: [],
              enforcer: whom.enforcer.chosen?.id ?? null,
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

'''+s[j:]
open(f,'w').write(s)
sub(f,
('              `portion-${made}`,','              portionOf(law.chosen.id, made),'),
('/** Finding a law or rule the record holds by its citation, and','''/** The field of a law's part, by the law: a part chosen of one is never taken for another's. */
const portionOf = (law: string, made: number): string => `portion-${law}-${made}`;
/** Finding a law or rule the record holds by its citation, and'''),
('''        args: ({ chosen, reason }) => {
          const [norm, kind, path] = ["decision", "link", "portion"].map((name) => chosen(`${name}-${made}`));
          const { chosen: law } = memory.law;
''','''        args: (given) => {
          const { chosen: law } = memory.law;
          const norm = decisionChosen(view, given, `decision-${made}`);
          const kind = given.chosen(`link-${made}`);
          const path = law === null ? null : given.chosen(portionOf(law.id, made));
'''),
('''            cites: source.passage,
            reason,
          };
        },
        then: () => remember(recorded(memory)),
      }),
    ),
  );
}
''','''            cites: source.passage,
            reason: given.reason,
          };
        },
        then: () => remember(recorded(memory)),
      }),
    ),
  );
}
'''))

f=R+'due-date.ts'
sub(f,
('import type { NormRead } from "@civicsmith/substrate-norm-binding";\n','import type { NormRead } from "@civicsmith/substrate-norm-binding";\nimport type { InForceAnswer } from "@civicsmith/substrate-norms";\n'),
('''/** What was asked because of the duty: the times it falls due from now on, and the rule or decision it rests on. */
type DutyAsked = { readonly ahead: Occurrences } | { readonly norm: NormRead };''','''/** What was asked because of the duty: the times it falls due from now on; the rule or decision it rests on, or that states
 *  its day; and whether the latter was in force on that day. */
type DutyAsked = { readonly ahead: Occurrences } | { readonly norm: NormRead } | { readonly inForce: InForceAnswer };'''),
('const [AHEAD, NORM] = ["ahead", "norm"];','''const [AHEAD, NORM, DAY_LAW, DAY_LAW_HELD] = ["ahead", "norm", "day-law", "day-law-held"];
/** The law or order that states a duty's day, where it isn't the one the duty rests on. */
const lawOfDay = ({ due }: Obligation["fields"]): string | null => ("norm" in due ? due.norm : null);
/** The day that a duty states itself, where it is one day: a day that an event or a recurrence gives is each time's own. */
function dayStated({ due, trigger }: Obligation["fields"]): string | null {
  const date = ("date" in due ? due.date : null) ?? (trigger.kind === "date" ? trigger.date : null);
  return date === null ? null : (/^\\d{4}-\\d{2}-\\d{2}/.exec(date.value)?.[0] ?? null);
}'''),
('''({ fields: { trigger, source } }) => ({
    [AHEAD]: taken(
      look(OPS.occurrencesOf, { obligation, asOf: thisMinute(now), ...windowOf(trigger, now) }),
      (ahead): DutyAsked => ({ ahead }),
    ),
    ...("norm" in source && {
      [NORM]: taken(look(OPS.readNorm, { norm: source.norm }), (norm): DutyAsked => ({ norm })),
    }),
  }));''','''({ fields }) => {
    const { trigger, source } = fields;
    const [law, date] = [lawOfDay(fields), dayStated(fields)];
    return {
      [AHEAD]: taken(
        look(OPS.occurrencesOf, { obligation, asOf: thisMinute(now), ...windowOf(trigger, now) }),
        (ahead): DutyAsked => ({ ahead }),
      ),
      ...("norm" in source && {
        [NORM]: taken(look(OPS.readNorm, { norm: source.norm }), (norm): DutyAsked => ({ norm })),
      }),
      ...(law !== null && {
        [DAY_LAW]: taken(look(OPS.readNorm, { norm: law }), (norm): DutyAsked => ({ norm })),
        ...(date !== null && {
          [DAY_LAW_HELD]: taken(
            look(OPS.inForceAt, { norm: law, instrument: null, path: null, date }),
            (inForce): DutyAsked => ({ inForce }),
          ),
        }),
      }),
    };
  });'''),
('''/** What a duty rests on, by name: the''','''/** What was asked beside a duty, by its name. */
function besideOf(view: DueView, name: string | undefined): Reading<DutyAsked> | undefined {
  const beside = atTimes(view.readings.beside);
  return beside?.is === "read" ? beside.value.more[name as string] : beside;
}
/** What stands in place of something asked beside a duty that was not read. */
const untoldOf = (reading: Reading<unknown> | undefined): View =>
  said(UNTOLD[reading === undefined || reading.is === "waiting" ? "waiting" : "unread"]);

/** What a duty rests on, by name: the'''),
('''  const beside = atTimes(view.readings.beside);
  switch (source.kind) {''','''  switch (source.kind) {'''),
('''      const norm = beside?.is === "read" ? beside.value.more[NORM as string] : beside;
''','''      const norm = besideOf(view, NORM);
'''),
('''          : said(UNTOLD[norm === undefined || norm.is === "waiting" ? "waiting" : "unread"]),
''','''          : untoldOf(norm),
'''),
('''  const { answer } = sourceInForce.answer;
  return answer === "undetermined"
    ? undetermined(said("screen.due-date.force-untold"))
    : said(codeWord("norms.in-force-answer.answer", answer));
};
''','''  return answerSaid(sourceInForce.answer);
};
const answerSaid = ({ answer }: Pick<InForceAnswer, "answer">): View =>
  answer === "undetermined"
    ? undetermined(said("screen.due-date.force-untold"))
    : said(codeWord("norms.in-force-answer.answer", answer));

/** The law or order that states the day of a duty resting on something else, and whether it was in force on that day. */
// canon:9080e6 — The member sees the due date's basis
function lawOfDaySaid(view: DueView, fields: Obligation["fields"]): readonly (readonly [Phrase, View])[] {
  const law = lawOfDay(fields);
  if (law === null) return [];
  const [norm, held] = [besideOf(view, DAY_LAW), besideOf(view, DAY_LAW_HELD)];
  return [
    [
      "screen.due-date.day-law",
      norm?.is === "read" && "norm" in norm.value
        ? strong(link(standardAt(law), called(norm.value.norm.norm.citation)))
        : untoldOf(norm),
    ],
    [
      "screen.due-date.day-law-held",
      held?.is === "read" && "inForce" in held.value
        ? answerSaid(held.value.inForce)
        : dayStated(fields) === null
          ? said("screen.due-date.day-law-ask")
          : untoldOf(held),
    ],
  ];
}
'''),
('''          ["screen.due-date.looked-in",''','''          ...lawOfDaySaid(view, given.fields),
          ["screen.due-date.looked-in",'''),
('  passageNamed,\n  thisMinute','  passageNamed,\n  standardAt,\n  thisMinute'),
('    const on = typed("day");','    const on = typed(`day-${sets}`);'),
('''  const stated = [
    field({ name: "due-day", label: "screen.due-date.stated-day", takes: "day" }),''','''  // A day by whose it is, so that one given as a law's never stands as a contract's.
  const stated = (by: Stated): readonly ViewPart[] => [
    field({ name: `due-day-${by}`, label: "screen.due-date.stated-day", takes: "day" }),'''),
('      change: (source) => remember({ source }),','      change: (source) => remember({ source, asked: null, cited: null, missing: null }),'),
('              name: "due-day",','              name: "due-day-rule",'),
('field({ name: "due-day", label: "screen.due-date.own-day"','field({ name: "due-day-window", label: "screen.due-date.own-day"'),
('''    law: stated,
    body: stated,
    report: stated,
    contract: stated,''','''    law: stated("law"),
    body: stated("body"),
    report: stated("report"),
    contract: stated("contract"),'''),
('            choose: (value) => remember({ sets: value as Sets, asked: null, missing: null }),','''            choose: (value) =>
              remember({ sets: value as Sets, asked: null, cited: null, missing: null, source: NOWHERE }),'''),
)

# the like, elsewhere in the package
sub(R+'timeline-forms.ts',
('  const behind = atTimes(readings.behind);\n  return form(\n    chooseEvent(view, "screen.timeline.which-event"),','''  const behind = atTimes(readings.behind);
  // By the event: a record chosen of one is never taken for another's.
  const recordOf = `attestation-${event}-${made}`;
  return form(
    chooseEvent(view, "screen.timeline.which-event"),'''),
('            `attestation-${made}`,','            recordOf,'),
('chosen(`attestation-${made}`)','chosen(recordOf)'),
('''          if (memory.event === "" || to === null || to === "") return''','''          if (memory.event === "" || to === null || to === "" || to === memory.event)
            return'''))
sub(R+'standard-forms.ts',
('                  at("event"),','                  eventOf,'),
('[chosen(at("event")), chosen(at("mode"))','[chosen(eventOf), chosen(at("mode"))'))
sub(R+'money-forms.ts',
('''    const event = chosen("event");''','''    const event = isTied ? chosen(eventIn) : null;'''),
('''itsEvent(view, at("event"), hasMoved(stage))''','''itsEvent(view, at(eventIn), hasMoved(stage))'''),
('phase === "actual" && stage !== "" ? itsEvent','isTied ? itsEvent'),
('  const taken = (given: Given): Parameters','''  // An event is asked for only of money that was committed or moved, among those of whom it is of.
  const isTied = phase === "actual" && stage !== "";
  const eventIn = `event-${eventsOf(memory) ?? ""}`;
  const taken = (given: Given): Parameters'''))
s=open(R+'person-same.ts').read(); assert s.count('`${key}-grade`')==2
s=s.replace('`${key}-grade`','gradeIn').replace('  const basisFrom = ({ chosen, ticked }: Given, words','''  // By the basis, since each earns grades of its own.
  const gradeIn = `${key}-grade-${memory.claimBasis}`;

  const basisFrom = ({ chosen, ticked }: Given, words''',1)
open(R+'person-same.ts','w').write(s)
sub(R+'person-stating.ts',
('''  { line: "oversees", end: ORGANIZATIONS },
''','''  { line: "oversees", end: ORGANIZATIONS },
  // canon:kvrsbe — An obligor that is not a government body names the public body it acts for and the office that enforces the duty
  { line: "acts_for", end: ORGANIZATIONS },
'''))
sub(W+'remedies.ts',
('    enforcer_missing: "Choose an office or a public body.",\n    obligor_refused: "Choose an office or a public body.",','''    obligor_refused:
      "Check who has to do it. For somebody outside government, choose the public body they act for, once their own page says that they act for it.",'''))
sub(W+'screens.ts',
('''    en: "The office or public body that the order or report names. What somebody outside government has to do can't be held here.",
  },''','''    en: "The office, organization or person that the order names. A person only where the order binds them by name or by what they do.",
  },
  "screen.proceeding.obligor-help-report": {
    en: "The office or organization that the report names. A report binds no person.",
  },'''),
('''    en: "A recommendation in a report made in this proceeding, such as a grand jury's",''','''    en: "A recommendation in a report that belongs to this proceeding, such as a grand jury's or an auditor's",'''),
('''  "screen.proceeding.orders": {''','''  "screen.proceeding.order-reported": {
    en: "What an office says it has done about it can't be quoted here yet.",
  },
  "screen.proceeding.orders": {'''),
('''  "screen.proceeding.add-party":''','''  "screen.proceeding.acting-for": { en: "The public body they act for" },
  "screen.proceeding.acting-for-help": {
    en: "Only for somebody outside government, such as a contractor. Leave it empty for a public body.",
  },
  "screen.proceeding.add-party":'''),
('''  "screen.proceeding.facts": {''','''  "screen.proceeding.enforcer": { en: "The office that can enforce it" },
  "screen.proceeding.enforcer-help": {
    en: "Needed for somebody outside government. Leave it empty for a public body, unless the document names one.",
  },
  "screen.proceeding.facts": {'''),
('''  "screen.proceeding.new": {''','''  "screen.proceeding.maker": { en: "Who made the report" },
  "screen.proceeding.maker-help": {
    en: "Such as a grand jury or an auditor. If you leave it empty, the duty names the report alone.",
  },
  "screen.proceeding.new": {'''),
('''  "screen.due-date.do-work-out": {''','''  "screen.due-date.day-law": { en: "The law or order that states the day" },
  "screen.due-date.day-law-ask": { en: "Ask on its own page, for the day this falls due" },
  "screen.due-date.day-law-held": { en: "Whether that held on the day" },
  "screen.due-date.do-work-out": {'''),
)
