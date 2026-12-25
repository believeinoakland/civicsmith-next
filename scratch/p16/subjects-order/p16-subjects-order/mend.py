import re,os
R='packages/ui/subjects/src/'
def sub(p,pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,s.count(a),a)
        s=s.replace(a,b)
    open(p,'w').write(s)
# ---- shared words of a passage
sub(R+'standard.ts',[
("""                taken(
                  look(OPS.readText, { document, from: { place: extent as never }, limit: 1 }),
                  ({ items }): Words => ({
                    items,
                  }),
                ),
""","""                askWordsOf({ document, extent }),
"""),
("""/** The words that stand where a passage begins, as they were read, or that they could not be. Whether the passage ends
 *  with them can be told only where the part of the document that was read is the passage itself. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
function wordsAt({ readings }: StandardView, key: string, { extent }: CitedPassage): ViewPart {
  if (extent.kind === "document") return null;
  const words = atTimes(readings.words);
  const one = words?.is === "read" ? words.value.more[key] : words;
  if (one === undefined || one.is === "waiting") return note("screen.shell.loading");
  if (one.is !== "read") return undetermined(said("screen.standard.words-unread"));
  const [unit] = one.value.items;
  if (unit === undefined) return note("screen.standard.words-none");
  const isWhole = unit.place.kind === extent.kind && unit.place.ref === extent.ref;
  return together(layout("passage", written(unit.text)), isWhole ? null : note("screen.standard.words-begin"));
}
""","""function wordsAt({ readings }: StandardView, key: string, passage: CitedPassage): ViewPart {
  const words = atTimes(readings.words);
  return wordsSaid(passage, words?.is === "read" ? words.value.more[key] : words);
}
"""),
("  type Words,\n",""),
])
sub(R+'standard-page.ts',[
('import type { UnitShown } from "@civicsmith/intake-text";\n',''),
('export type Words = { readonly items: readonly UnitShown[] };\n',''),
])
sub(R+'parts.ts',[
('import type { HeldDocument } from "@civicsmith/intake-review";\n','import type { HeldDocument } from "@civicsmith/intake-review";\nimport type { UnitShown } from "@civicsmith/intake-text";\n'),
("""// ---- what a claim rests on ----
""","""/** What was read where a passage begins. */
export type Words = { readonly items: readonly UnitShown[] };
export const askWordsOf = ({ document, extent }: CitedPassage): Ask<Words> =>
  taken(look(OPS.readText, { document, from: { place: extent as never }, limit: 1 }), ({ items }): Words => ({ items }));
/** The words that stand where a passage begins, as they were read, or that they could not be; none of one that is a whole
 *  document. Whether the passage ends with them can be told only where the part of the document that was read is the
 *  passage itself. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export function wordsSaid({ extent }: CitedPassage, words: Reading<Words> | undefined): ViewPart {
  if (extent.kind === "document") return null;
  if (words === undefined || words.is === "waiting") return note("screen.shell.loading");
  if (words.is !== "read") return undetermined(said("screen.subject.words-unread"));
  const [unit] = words.value.items;
  if (unit === undefined) return note("screen.subject.words-none");
  const isWhole = unit.place.kind === extent.kind && unit.place.ref === extent.ref;
  return together(layout("passage", written(unit.text)), isWhole ? null : note("screen.subject.words-begin"));
}

// ---- what a claim rests on ----
"""),
])
# ---- places named
sub(R+'from-places.ts',[
("""/** The mark that says how current a thing is, one for each place that gives it, by the place's name where there are
 *  several. */""","""/** The mark that says how current a thing is, one for each place that gives it, by the place's name where there are
 *  several (`isNamed`): here, or in what stands beside it. */"""),
("""export const howCurrent = ({ readings, liking }: FromPlaces, bases: readonly PlaceBasis[]): View =>
""","""export const howCurrent = (
  { readings, liking }: FromPlaces,
  bases: readonly PlaceBasis[],
  isNamed = bases.length > 1,
): View =>
"""),
("      bases.length === 1 ? null : together(placeNamed","      isNamed ? together(placeNamed"),
("profile), gapless),\n      tag(","profile), gapless) : null,\n      tag("),
])
# ---- proceeding
sub(R+'proceeding-page.ts',[
('import type { StatusesRead } from "./response-statuses.ts";','import { NONE_QUOTED, type Quoting, type StatusesRead } from "./response-statuses.ts";'),
('export type Memory = {\n','/** What an office reported of a duty stands among it, as `Quoting` has it. */\nexport type Memory = Quoting & {\n'),
('''  /** What an office reported of a duty, by the status's key, and the passage that reports it. */
  readonly status: string | null;
  readonly reported: Looking<Source>;
''',''),
('  status: null,\n  reported: NOWHERE,\n','  ...NONE_QUOTED,\n'),
])
sub(R+'proceeding-forms.ts',[
('import { chooseStatus, statusKept } from "./response-statuses.ts";','import { NONE_QUOTED, quotedOf, quoting } from "./response-statuses.ts";'),
('  const status = statusKept(memory.status, statuses);\n',''),
('''  // The day and the paragraph are the document's, so they are given anew where it is another; what has to be done, and by
  // whom, are what the member says.
''','''  // The day, the paragraph and what an office answered are the document's, so they are given anew where it is another;
  // what has to be done, and by whom, are what the member says.
'''),
('      from: value as DutyFrom,\n','      ...NONE_QUOTED,\n      from: value as DutyFrom,\n'),
('''    chooseStatus(view, statuses, status, (chosen) => remember({ status: chosen, reported: NOWHERE })),
    status === null
      ? null
      : chooseSource({
          key: "reported",
          label: "screen.proceeding.reported-source",
          stands: memory.reported,
          change: (reported) => remember({ reported }),
          found: atTimes(readings.reported),
        }),
''','''    strong(said("screen.subject.reported")),
    note("screen.proceeding.reported-later"),
    quoting(view, { statuses, found: atTimes(readings.reported), memory, change: remember }),
'''),
('''          const report = memory.reported.chosen;
          if (status !== null && report === null) return { missing: "screen.proceeding.reported-source-needed" };
''','''          const reported = quotedOf(memory, statuses);
          if ("missing" in reported) return reported;
'''),
('reported: status === null || report === null ? [] : [{ status, cites: report.passage }],','reported,'),
])
s=open(R+'proceeding.ts').read()
# ---- ops
sub(R+'ops.ts',[
('"arisingIn" | "declareObligation" | "namesOfObligations" | "occurrencesOf" | "readObligation"','"arisingIn" | "declareObligation" | "namesOfObligations" | "occurrencesOf" | "readObligation" | "reviseObligation"'),
('  responseStatuses: opRef("response_statuses"),\n','  responseStatuses: opRef("response_statuses"),\n  reviseObligation: opRef("revise_obligation"),\n'),
])
# ---- response statuses
sub(R+'response-statuses.ts',[
('import type { ResponseStatus, StatusGiven } from "@civicsmith/kernel-instance";\n','''import type { ResponseStatus, StatusGiven } from "@civicsmith/kernel-instance";
import type { SearchAnswer } from "@civicsmith/slice-find";
import type { ReportedStatus } from "@civicsmith/substrate-obligations";
'''),
('  look,\n  paragraph,\n  type Reading,\n  said,\n','  look,\n  type Missing,\n  paragraph,\n  press,\n  type Reading,\n  row,\n  said,\n'),
('  type View,\n}','  type View,\n  withIcon,\n}'),
('import { calledApart,','import { chooseSource, type Looking, NOWHERE, type Source, sourceShown } from "./choosing.ts";\nimport { calledApart,'),
('import { OPS } from "./ops.ts";\n\n','import { OPS } from "./ops.ts";\n'),
('export const statusKept =','const statusKept ='),
('export const chooseStatus =','const chooseStatus ='),
('''  together(
    strong(said("screen.proceeding.reported")),
    state(reading ?? { is: "waiting" }, ({ places, statuses }) => {
      const offered = statuses.filter(isOffered);
      const differed = statuses.filter((one): one is Differed => one.differs);
      if (statuses.length === 0) return places.length === 0 ? noPlaces() : note("screen.proceeding.statuses-none");
      return together(
        offered.length === 0
          ? null
          : chooseEntry({
              key: "status",
              help: "screen.proceeding.reported-help",
              entries: offered.map(({ status, label, givenBy }) => ({
                value: status,
                shown: {
                  words: strong(called(label)),
                  beneath: givenBy.map((given) =>
                    together(lawSaid(given), given.bases.length === 1 ? gapless : dot, howCurrent(view, given.bases)),
                  ),
                },
              })),
              chosen,
              change,
            }),
        differed.length === 0
          ? null
          : layout(
              "box",
              paragraph(said("screen.proceeding.statuses-differ")),
              ...differed.map((one) => differedOn(view, one)),
            ),
      );
    }),
  );
''','''  state(reading ?? { is: "waiting" }, ({ places, statuses }) => {
    const offered = statuses.filter(isOffered);
    const differed = statuses.filter((one): one is Differed => one.differs);
    if (statuses.length === 0) return places.length === 0 ? noPlaces() : note("screen.subject.statuses-none");
    return together(
      offered.length === 0
        ? null
        : chooseEntry({
            key: "status",
            help: "screen.subject.reported-help",
            entries: offered.map(({ status, label, givenBy }) => {
              const isNamed = givenBy.flatMap(({ bases }) => bases).length > 1;
              return {
                value: status,
                shown: {
                  words: strong(called(label)),
                  beneath: givenBy.map((given) =>
                    together(lawSaid(given), isNamed ? dot : gapless, howCurrent(view, given.bases, isNamed)),
                  ),
                },
              };
            }),
            chosen,
            change,
          }),
      differed.length === 0
        ? null
        : layout(
            "box",
            paragraph(said("screen.subject.statuses-differ")),
            ...differed.map((one) => differedOn(view, one)),
          ),
    );
  });

// ---- quoting them ----

/** An answer of an office as a member quotes it: the status, and the passage in which the office says so. */
type Quoted = { readonly status: string; readonly source: Source };
/** What a screen remembers of the answers being quoted: those quoted so far, and the one still being given. */
export type Quoting = {
  readonly quoted: readonly Quoted[];
  readonly status: string | null;
  readonly reported: Looking<Source>;
};
export const NONE_QUOTED: Quoting = { quoted: [], status: null, reported: NOWHERE };

type Statuses = Reading<StatusesRead> | undefined;
const quotedKept = ({ quoted }: Quoting, reading: Statuses): readonly Quoted[] =>
  quoted.filter(({ status }) => statusKept(status, reading) !== null);

/** The answers quoted, as an obligation takes them, or what is missing of the one still being given. */
// canon:hyr2sg — Duties from orders, decrees, grand jury reports and audits are obligations, and a body's reported status is quoted, never graded
export function quotedOf(memory: Quoting, reading: Statuses): readonly ReportedStatus[] | Missing {
  const status = statusKept(memory.status, reading);
  const { chosen: source } = memory.reported;
  if (status !== null && source === null) return { missing: "screen.subject.reported-source-needed" };
  return [...quotedKept(memory, reading), ...(status === null || source === null ? [] : [{ status, source }])].map(
    (one) => ({ status: one.status, cites: one.source.passage }),
  );
}

/** Quoting what an office reported: a status and the passage that says so, as many times as it answered, since one answer
 *  may speak of a report's finding and of its recommendation. */
// canon:w3rmsn — The member holds an order's paragraphs or a grand jury's recommendations as obligations with their reply dates
export function quoting(
  view: FromPlaces,
  given: {
    readonly statuses: Statuses;
    readonly found: Reading<SearchAnswer> | undefined;
    readonly memory: Quoting;
    readonly change: (more: Partial<Quoting>) => void;
  },
): View {
  const { statuses, found, memory, change } = given;
  const status = statusKept(memory.status, statuses);
  const { chosen: source } = memory.reported;
  const quoted = quotedKept(memory, statuses);
  return together(
    quoted.length === 0
      ? null
      : layout(
          "sheet",
          ...quoted.map((one, nth) =>
            row({
              key: `quoted ${nth}`,
              mark: withIcon("document"),
              words: strong(statusSaid(one.status, statuses)),
              says: sourceShown(one.source),
              end: press({
                key: `quoted-out-${nth}`,
                label: "screen.subject.reported-out",
                means: "screen.subject.reported-out-means",
                tone: "quiet",
                does: () => change({ quoted: quoted.filter((other) => other !== one) }),
              }),
            }),
          ),
        ),
    chooseStatus(view, statuses, status, (chosen) => change({ status: chosen, reported: NOWHERE })),
    status === null
      ? null
      : chooseSource({
          key: "reported",
          label: "screen.subject.reported-source",
          stands: memory.reported,
          change: (reported) => change({ reported }),
          found,
        }),
    status === null || source === null
      ? null
      : layout(
          "acts",
          press({
            key: "quote-another",
            label: "screen.subject.reported-another",
            means: "screen.subject.reported-another-means",
            tone: "quiet",
            does: () => change({ ...NONE_QUOTED, quoted: [...quoted, { status, source }] }),
          }),
        ),
  );
}
'''),
])
sub(R+'choosing.ts',[('const sourceShown =','export const sourceShown =')])
# ---- due date
sub(R+'due-date.ts',[
('  type Ask,\n  type Choice,','  type Ask,\n  act,\n  type Choice,'),
('import { askStatuses, type StatusesRead, statusSaid } from "./response-statuses.ts";','''import {
  askStatuses,
  NONE_QUOTED,
  type Quoting,
  quotedOf,
  quoting,
  type StatusesRead,
  statusSaid,
} from "./response-statuses.ts";'''),
('type Memory = {\n  readonly sets: Sets | "";','type Memory = Quoting & {\n  /** Whether the form for quoting what an office reported of the duty stands open. */\n  readonly isQuoting: boolean;\n  readonly sets: Sets | "";'),
('its day; whether the latter was in force on that day; and the words of what an office reported of it. */','its day; whether the latter was in force on that day; how the places word what an office reported of it, and the\n *  office\'s own words. */'),
('  | { readonly statuses: StatusesRead };','  | { readonly statuses: StatusesRead }\n  | { readonly words: Words };'),
('  readonly source?: SearchAnswer;\n};\ntype DueView','  readonly source?: SearchAnswer;\n  /** What is read for quoting an office\'s answer. */\n  readonly statuses?: StatusesRead;\n  readonly reported?: SearchAnswer;\n};\ntype DueView'),
('"day-law-held", "statuses"];','"day-law-held", "statuses"];\n/** The words of an answer that was quoted, by its place among them. */\nconst answerKey = (nth: number): string => `answer ${nth}`;'),
('(statuses): DutyAsked => ({ statuses })) }),\n','''(statuses): DutyAsked => ({ statuses })) }),
      ...Object.fromEntries(
        reported.flatMap(({ cites }, nth) =>
          cites.extent.kind === "document"
            ? []
            : [[answerKey(nth), taken(askWordsOf(cites), (words): DutyAsked => ({ words }))]],
        ),
      ),
'''),
('''/** What an office reported of a duty, each as its places word it and with the passage that says so. */
''','''/** What an office reported of a duty, each as the places word it, with the office's own words and where they stand; and
 *  quoting an answer, which often comes after the duty is held. */
// canon:w3rmsn — The member holds an order's paragraphs or a grand jury's recommendations as obligations with their reply dates
'''),
('''function reportedOf(view: DueView, { given, names }: Named<Obligation>): ViewPart {
  const { reported } = given.fields;
  if (reported.length === 0) return null;
''','''function reportedOf(view: DueView, { given, names }: Named<Obligation>): ViewPart {
  const { memory, remember } = view;
  const { reported, source } = given.fields;
  const mayQuote = given.withdrawn === null && (source.kind === "court" || source.kind === "recommendation");
  if (reported.length === 0 && !mayQuote) return null;
'''),
('''    asked?.is !== "read" ? asked : "statuses" in asked.value ? { ...asked, value: asked.value.statuses } : undefined;
  return section(
    "screen.due-date.reported",
    layout(
      "sheet",
      ...reported.map(({ status, cites }, nth) =>
        row({
          key: `reported ${nth}`,
          mark: withIcon("document"),
          words: strong(statusSaid(status, statuses)),
          beneath: passageNamed(names, cites),
        }),
      ),
    ),
    { means: "screen.due-date.reported-means" },
  );
}
''','''    asked?.is !== "read" ? asked : "statuses" in asked.value ? { ...asked, value: asked.value.statuses } : undefined;
  const wordsOf = (nth: number): Reading<Words> | undefined => {
    const words = besideOf(view, answerKey(nth));
    return words?.is !== "read" ? words : "words" in words.value ? { ...words, value: words.value.words } : undefined;
  };
  return section(
    "screen.subject.reported",
    together(
      reported.length === 0
        ? note("screen.due-date.reported-none")
        : layout(
            "sheet",
            ...reported.map(({ status, cites }, nth) =>
              row({
                key: `reported ${nth}`,
                mark: withIcon("document"),
                words: strong(statusSaid(status, statuses)),
                beneath: passageNamed(names, cites),
                says: wordsSaid(cites, wordsOf(nth)),
              }),
            ),
          ),
      !mayQuote
        ? null
        : layout(
            "acts",
            press({
              key: "open-quoting",
              label: memory.isQuoting ? "screen.timeline.close-form" : "screen.due-date.quote",
              means: memory.isQuoting ? "screen.timeline.closes-form" : "screen.timeline.opens-form",
              does: () => remember({ ...NONE_QUOTED, isQuoting: !memory.isQuoting }),
            }),
          ),
      mayQuote && memory.isQuoting ? aQuote(view, given) : null,
    ),
    { means: "screen.due-date.reported-means" },
  );
}
/** Quoting an answer of an office to a duty that is held already, beside those quoted before. */
function aQuote(view: DueView, { id: obligation, fields }: Obligation): View {
  const { memory, remember, readings, now } = view;
  const statuses = atTimes(readings.statuses);
  return form(
    quoting(view, { statuses, found: atTimes(readings.reported), memory, change: remember }),
    layout(
      "acts",
      act(OPS.reviseObligation, {
        key: "quote",
        label: "screen.due-date.do-quote",
        tone: "primary",
        args: ({ reason }) => {
          const more = quotedOf(memory, statuses);
          if ("missing" in more) return more;
          if (more.length === 0) return { missing: "screen.due-date.quote-needed" };
          return { obligation, changes: { reported: [...fields.reported, ...more] }, reason };
        },
        // The act takes the whole list, so one that another member quoted since the page was read is kept.
        first: async (args, _, send) => {
          const more = quotedOf(memory, statuses);
          if ("missing" in more) return more;
          const held = await send(OPS.readObligation, { obligation, at: utcDay(now()) });
          return { ...args, changes: { reported: [...held.fields.reported, ...more] } };
        },
        then: () => remember({ ...NONE_QUOTED, isQuoting: false }),
      }),
    ),
  );
}
'''),
('  memory: { sets: "",','  memory: { ...NONE_QUOTED, isQuoting: false, sets: "",'),
('{ sets, asked, source }, _me','{ sets, asked, source, isQuoting, reported }, _me'),
('''    ...(sets === "rule" && { rules: askRules(), places: askPlaces() }),
''','''    ...(sets === "rule" && { rules: askRules() }),
    ...((sets === "rule" || isQuoting) && { places: askPlaces() }),
    ...(isQuoting && { statuses: askStatuses() }),
    ...(isQuoting &&
      reported.words !== "" &&
      reported.chosen === null && { reported: lookForSource(reported.words) }),
'''),
('  utcDay,\n} from "./parts.ts";','  utcDay,\n  type Words,\n  wordsSaid,\n} from "./parts.ts";'),
('  AT,\n  atTimes,','  AT,\n  askWordsOf,\n  atTimes,'),
])
# ---- words
p='packages/edge/words/src/words/screens.ts'
s=open(p).read()
def drop(key):
    global s
    m=re.search(r'  "%s": \{(?: en: .*? \}|\n.*?\n  \}),\n'%re.escape(key),s)
    assert m,key
    s=s[:m.start()]+s[m.end():]
    return m.group(0)
def before(key,text):
    global s
    i=s.index('  "%s":'%key); s=s[:i]+text+s[i:]
def w(key,en):
    one='  "%s": { en: "%s" },\n'%(key,en)
    return one if len(one)<=121 else '  "%s": {\n    en: "%s",\n  },\n'%(key,en)
for k in ['reported','reported-help','reported-source','reported-source-needed']: drop('screen.proceeding.'+k)
drop('screen.due-date.reported'); drop('screen.due-date.reported-means')
block=''
moved=''.join(drop('screen.proceeding.'+k).replace('screen.proceeding.','screen.subject.') for k in ['statuses-differ','statuses-none'])
ws=''.join(drop('screen.standard.'+k).replace('screen.standard.','screen.subject.') for k in ['words-begin','words-none','words-unread'])
before('screen.due-date.rests-on',w('screen.due-date.reported-means',"A member found the office's answer and said which one it is. The answers are named as your places word them; beneath each are the office's own words, and where they stand. Whether it is so is not judged here.")
 +w('screen.due-date.reported-none','No answer of the office is quoted yet.'))
i=s.index('  "screen.due-date.records') if '  "screen.due-date.records' in s else None
before('screen.due-date.reported-means',w('screen.due-date.quote','Quote what the office answered')+w('screen.due-date.do-quote','Quote it here')+w('screen.due-date.quote-needed','Choose what its answer says first.'))
before('screen.proceeding.role',w('screen.proceeding.reported-later',"An answer that comes later is quoted then on the page of this duty, How this date was worked out."))
before('screen.subject.status-unread',
 w('screen.subject.reported','What the office reported about it')
 +w('screen.subject.reported-another','Quote another answer')
 +w('screen.subject.reported-another-means','Keeps this one, and asks for the next: an office may answer a finding and a recommendation, each by itself.')
 +w('screen.subject.reported-help',"Only where the office has answered. Choose what its answer says; otherwise choose nothing. The answers are named as your places word them, and the passage has the office's own words. Nothing here judges it.")
 +w('screen.subject.reported-out','Take it out')
 +w('screen.subject.reported-out-means','Leaves this answer out of what is recorded.')
 +w('screen.subject.reported-source','The passage in which the office says so')
 +w('screen.subject.reported-source-needed','Choose the passage in which the office says so.'))
before('screen.subject.timeline-of',moved)
i=s.index('  "screen.subject.word-of":'); j=s.index('\n',i)+1
s=s[:j]+ws+s[j:]
open(p,'w').write(s)
