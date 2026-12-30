// The hunches members hold on the question: what each supposes and whose it is; keeping one, rewording it and taking it
// back; what speaks for and against each, side by side; and those the machine suggested, which are nobody's yet.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  askedHere,
  called,
  empty,
  explained,
  field,
  fold,
  form,
  type Given,
  hunch,
  layout,
  list,
  type Missing,
  moment,
  origin,
  type Phrase,
  paragraph,
  press,
  row,
  said,
  section,
  setAside,
  state,
  subsection,
  table,
  together,
  type View,
  written,
} from "@civicsmith/ui-shell";
import {
  asideRest,
  changedAs,
  courtOver,
  isWorked,
  keptAside,
  mayDo,
  naming,
  nextOf,
  ownWordsField,
  suggestionsUntold,
  told,
  typedIn,
  whyField,
} from "./acting.ts";
import { type Matter, matterNamed } from "./matters.ts";
import { type Answer, OPS } from "./ops.ts";
import { asked, byWhom, documentName, line, member, space, turning, valueIn, valueOf } from "./parts.ts";
import { headKnown, knownIn, type Naming, type Question, type QuestionView } from "./seen.ts";
import { type Known, saidOf, targetOf, toldOf } from "./targets.ts";

type Hunch = Answer<"hypotheses">["items"][number];
type Offered = Answer<"openHypothesisProposals">[number];
type Kind = Hunch["kind"];
type Joined = { readonly from: Matter; readonly to: Matter };
type Beside = Answer<"weighSideBySide">;
type Row = Beside["items"][number];
type Bears = Row["bearings"][number]["bears"];

const missing = (what: Phrase): Missing => ({ missing: what });
const JOINS: readonly Exclude<Kind, "other">[] = ["cause", "identity", "relation", "flow"];
const BEARS: readonly Bears[] = ["for", "against", "neither"];

/** Which two things a hunch joins, and how; nothing where it joins none. */
function joinsShown(kind: Kind, joins: Joined | null, known: Known, question: string): View | null {
  if (joins === null) return null;
  return line(
    said(codeWord("understanding", kind)),
    together(matterNamed(joins.from, known, question), called(" → "), matterNamed(joins.to, known, question)),
  );
}

// ---- keeping one ----

type Thing = { readonly matter: Matter; readonly name: View };
/** What a hunch may join, of what the question cites and is about. */
function joinable(view: QuestionView, question: Naming<Question>): readonly Thing[] {
  const known = headKnown(view, question);
  const { given } = question;
  const all: readonly Thing[] = [
    ...given.basis.legs.flatMap((leg): readonly Thing[] => {
      const target = targetOf(leg);
      const { name } = saidOf(leg, known, given.question);
      return target.kind === "content"
        ? [{ matter: { piece: { document: target.document, address: target.address } }, name }]
        : target.kind === "inquiry"
          ? [{ matter: { record: target.inquiry }, name }]
          : [];
    }),
    ...given.about.map((one) => {
      if ("document" in one) {
        const held = toldOf(known, one.document, "document")?.held;
        const name = held === undefined ? said("screen.document.a-document") : documentName(held);
        return { matter: { record: String(one.document) }, name };
      }
      return {
        matter: { record: String(one.entity) },
        name: matterNamed({ record: one.entity }, known, given.question),
      };
    }),
  ];
  return [...new Map(all.map((one) => [valueOf(one.matter), one])).values()];
}

/** Holding something ahead of its evidence, as a member's own. It asks for none, and says that it is no fact. */
// canon:46z4a8 — A hypothesis is held inside an inquiry, labeled as a hypothesis and as the member's, with no grade
// canon:hdf862 — Hunches and hypotheses have a place, but are never facts and never influence findings
function keeping(view: QuestionView, question: Naming<Question>): View | null {
  const { memory, remember, address } = view;
  const { given } = question;
  if (!isWorked(given) || !mayDo(view, OPS.holdHypothesis)) return null;
  const of = (part: string): string => `hunch-${part}-${memory.done}`;
  const persons = naming(view, of("words"));
  const things = joinable(view, question);
  const end = (part: "from" | "to"): View =>
    field({
      name: of(part),
      label: part === "from" ? "screen.question.hunch-from" : "screen.question.hunch-to",
      takes: { one: things.map(({ matter, name }) => ({ value: valueOf(matter), words: name })) },
      choices: "menu",
    });
  const thingIn = (from: Given, part: "from" | "to"): Matter | null =>
    things.find(({ matter }) => valueOf(matter) === from.chosen(of(part)))?.matter ?? null;
  return fold(
    "keep-hunch",
    "screen.question.hunch-keep",
    form(
      courtOver(view, OPS.holdHypothesis),
      field({
        name: of("words"),
        label: "screen.notes.hunch-words",
        help: "screen.question.hunch-words-help",
        takes: "lines",
        ownWords: true,
        paused: persons.paused,
      }),
      persons.box,
      things.length < 2
        ? null
        : fold(
            of("joins"),
            "screen.question.hunch-joins",
            layout(
              "stack",
              field({
                name: of("kind"),
                label: "screen.question.hunch-kind",
                takes: { one: JOINS.map((kind) => ({ value: kind, words: said(codeWord("understanding", kind)) })) },
                choices: "plain",
              }),
              end("from"),
              end("to"),
            ),
          ),
      layout(
        "acts",
        act(OPS.holdHypothesis, {
          label: "screen.question.hunch-keep",
          args: (from) => {
            const words = typedIn(from, of("words"));
            const kind = JOINS.find((one) => one === from.chosen(of("kind"))) ?? null;
            const ends = [thingIn(from, "from"), thingIn(from, "to")] as const;
            const [first, second] = ends;
            if (words === null) return missing("screen.notes.words-needed");
            // A hunch that joins two things says how, and one that says how joins two.
            const isJoined = kind !== null || first !== null || second !== null;
            if (isJoined && (kind === null || first === null || second === null))
              return missing("screen.question.hunch-joins-needed");
            return {
              question: given.question,
              project: address.within,
              fromFinding: null,
              kind: kind ?? ("other" as const),
              statement: { words, drafted: null },
              joins: first === null || second === null ? null : { from: first, to: second },
              about: [],
              acknowledged: persons.meant(from),
            };
          },
          ...told(view, OPS.holdHypothesis),
          refused: persons.refused,
          then: () => remember({ done: memory.done + 1, persons: null }),
        }),
      ),
    ),
  );
}

// ---- one that is held ----

/** Rewording one's own hunch, or taking it back. What it said before stays readable, with why it was changed. */
// canon:va61b6 — A hypothesis is never edited in place; revising and withdrawing are appended
function changing(view: QuestionView, one: Hunch): View | null {
  const { hypothesis, by, state: stands, statement, kind, joins, about } = one;
  const { memory, remember } = view;
  if (stands !== "held" || by !== view.me?.member || !mayDo(view, OPS.reviseHypothesis)) return null;
  const words = `rehunch-${hypothesis}-${memory.done}`;
  const persons = naming(view, words);
  return fold(
    `change-${hypothesis}`,
    "screen.question.hunch-change",
    form(
      courtOver(view, OPS.reviseHypothesis),
      field({
        name: words,
        label: "screen.question.hunch-now",
        help: "screen.question.hunch-now-help",
        takes: "lines",
        ownWords: true,
        starts: statement.words ?? "",
        paused: persons.paused,
      }),
      persons.box,
      layout(
        "acts",
        act(OPS.reviseHypothesis, {
          key: hypothesis,
          label: "screen.question.hunch-revise",
          reason: "asked",
          args: (from) => {
            const now = typedIn(from, words);
            if (now === null) return missing("screen.notes.words-needed");
            const { drafted } = statement;
            return {
              hypothesis,
              kind,
              joins,
              about,
              statement: {
                words: now,
                drafted: drafted === null ? null : { ...drafted, edited: drafted.edited || now !== statement.words },
              },
              acknowledged: persons.meant(from),
              reason: { words: from.reason, drafted: null },
              was: statement.words === null ? null : statement.act,
            };
          },
          ...told(view, OPS.reviseHypothesis),
          refused: persons.refused,
          then: () => remember({ done: memory.done + 1, persons: null }),
        }),
        act(OPS.withdrawHypothesis, {
          key: hypothesis,
          label: "screen.question.hunch-withdraw",
          reason: "asked",
          args: ({ reason }) => ({ hypothesis, reason: { words: reason, drafted: null } }),
          forGood: () => ["screen.question.hunch-withdraw-says"],
        }),
      ),
    ),
  );
}

/** One hunch: that it is one, whose, what it supposes and what it joins. It has no grade and no likelihood. */
// canon:45sfcp — A hunch is visible as a hunch on every surface from the moment it is made
// canon:rz2ym0 — The system's hunches are kept apart from members', and one taken up is the member's own
function hunchRow(view: QuestionView, question: Question, known: Known, one: Hunch): View {
  const { hypothesis, by, kind, statement, joins, about, state: stands, at, changedAt, fromSystem, keptTo } = one;
  const own = valueIn(view.readings.notes)?.items.find(({ became }) => became.some(({ made }) => made === hypothesis));
  const isHeld = stands === "held";
  return row({
    key: hypothesis,
    mark: hunch(called(by)),
    words: statement.words === null ? said("screen.question.hunch-removed") : written(statement.words),
    beneath: line(
      isHeld ? null : said("screen.question.hunch-taken-back"),
      byWhom(by, at),
      changedAt === at ? null : together(said("screen.notes.changed"), space, moment(changedAt)),
      joinsShown(kind, joins, known, question.question),
      fromSystem === null ? null : said("screen.question.hunch-from-system"),
      statement.drafted === null ? null : said("screen.question.drafted"),
      keptTo === null ? null : said("screen.question.hunch-kept"),
    ),
    says: layout(
      "stack",
      about.length === 0
        ? null
        : layout(
            "small",
            said("screen.question.about"),
            space,
            line(...about.map((matter) => matterNamed(matter, known, question.question))),
          ),
      own === undefined
        ? null
        : layout("small", said("screen.question.hunch-was-note"), space, written(`“${own.text}”`)),
      isHeld
        ? layout(
            "acts",
            press({
              key: `weigh-${hypothesis}`,
              label: "screen.question.weigh-one",
              means: "screen.question.weigh-means",
              tone: "quiet",
              does: () => view.remember({ beside: [hypothesis], besideTurned: [] }),
            }),
          )
        : null,
      isWorked(question) ? changing(view, one) : null,
    ),
  });
}

// ---- what speaks for and against ----

/** What one member and another said of how a thing bears on a hunch, each by whom and why. */
const saidToBear = (all: Row["bearings"], hypothesis: string): View => {
  const here = all.filter((one) => one.hypothesis === hypothesis);
  return here.length === 0
    ? said("screen.question.not-said-yet")
    : layout(
        "stack",
        ...here.map(({ bears, by, at, why, beforeRevision }) =>
          layout(
            "small",
            said(codeWord("understanding", bears)),
            called(" · "),
            byWhom(by, at),
            why === null
              ? null
              : together(
                  called(": "),
                  why.words === null ? said("screen.question.reason-removed") : written(`“${why.words}”`),
                ),
            beforeRevision ? together(called(" · "), said("screen.question.before-reworded")) : null,
          ),
        ),
      );
};

/** Saying how one thing bears on one hunch, or taking one's own word back. */
// canon:7016j9 — Six forms present a contradiction, one per purpose
function bearingOf(view: QuestionView, { weighed, bearings }: Row, hypothesis: string): View | null {
  if (!mayDo(view, OPS.sayBearing)) return null;
  const { memory, remember } = view;
  const key = valueOf(weighed, hypothesis);
  const of = (part: string): string => `bears-${part}-${key}-${memory.done}`;
  const mine = bearings.find((one) => one.hypothesis === hypothesis && one.by === view.me?.member);
  const thing = "leg" in weighed ? { leg: String(weighed.leg) } : weighed;
  const then = () => remember({ done: memory.done + 1 });
  return form(
    field({
      name: of("how"),
      label: "screen.question.bears-how",
      takes: { one: BEARS.map((bears) => ({ value: bears, words: said(codeWord("understanding", bears)) })) },
      choices: "plain",
    }),
    whyField(of("why")),
    layout(
      "acts",
      act(OPS.sayBearing, {
        key,
        args: (given) => {
          const bears = BEARS.find((one) => one === given.chosen(of("how")));
          const why = typedIn(given, of("why"));
          return bears === undefined
            ? missing("screen.question.bears-needed")
            : { hypothesis, weighed: thing, bears, why: why === null ? null : { words: why, drafted: null } };
        },
        ...told(view, OPS.sayBearing),
        then,
      }),
      mine === undefined
        ? null
        : act(OPS.sayBearing, {
            key: `${key}-back`,
            label: "screen.question.bears-back",
            tone: "quiet",
            args: () => ({ hypothesis, weighed: thing, bears: null, why: null }),
            then,
          }),
    ),
  );
}

/** Some hunches side by side: a row for each thing cited, judged or not, and a column for each hunch. No row is counted
 *  up, none is ranked, and nothing says which is likeliest. */
// canon:1vfvys — A leg that cuts against travels every path a supporting leg does, and is never part of a ground
// canon:v4jmhb — No single confidence score, no ranking by density of connections, and a proposed connection is never presented as a connection
function sideBySide(view: QuestionView, question: Naming<Question>): View | null {
  const { memory, readings, remember } = view;
  if (memory.beside === null) return null;
  const { given } = question;
  const legs = given.basis.legs;
  const head = headKnown(view, question);
  return subsection(
    "screen.question.weighed",
    layout("small", said("screen.question.weighed-says")),
    courtOver(view, OPS.sayBearing),
    state(asked(readings.weighed), (read) => {
      const known = knownIn("weighed", read);
      const { hypotheses, items, next } = read.given;
      const named = ({ weighed }: Row): View => {
        if (!("leg" in weighed)) return matterNamed(weighed, known, given.question);
        const leg = legs.find((one) => one.leg === weighed.leg);
        return leg === undefined ? said("screen.question.something-withheld") : saidOf(leg, head, given.question).name;
      };
      const numbered = (n: number) => ({ key: "screen.question.hunch-n", values: { n: n + 1 } }) as const;
      return [
        list(
          hypotheses.map(({ statement, by }) =>
            together(
              hunch(called(by)),
              space,
              statement.words === null ? said("screen.question.hunch-removed") : written(statement.words),
            ),
          ),
          { numbered: true },
        ),
        table<Row>({
          name: "weighed",
          rows: items,
          key: ({ weighed }) => valueOf(weighed),
          columns: [
            {
              heading: "screen.question.weighed-thing",
              cell: (one) => line(named(one), one.role === null ? null : said(codeWord("basis", one.role))),
            },
            ...hypotheses.map(({ hypothesis }, n) => ({
              heading: numbered(n),
              cell: ({ bearings }: Row) => saidToBear(bearings, hypothesis),
            })),
          ],
          panel: (one) =>
            layout(
              "stack",
              ...hypotheses.map(({ hypothesis, state: stands }, n) =>
                stands === "held"
                  ? layout("box", paragraph(said(numbered(n))), bearingOf(view, one, hypothesis))
                  : null,
              ),
            ),
          empty: empty("screen.question.weighed-none"),
        }),
        turning("weighed", memory.besideTurned, next, (besideTurned) => remember({ besideTurned })),
      ];
    }),
    layout(
      "acts",
      press({
        key: "weighed-close",
        label: "screen.question.weighed-close",
        means: "screen.question.weighed-close-means",
        tone: "quiet",
        does: () => remember({ beside: null, besideTurned: [] }),
      }),
    ),
  );
}

/** The most hunches that a table has beside each other before a member says which. */
const AT_ONCE = 4;
/** Choosing which hunches are set beside each other. */
function weighing(view: QuestionView, held: readonly Hunch[]): View | null {
  if (held.length < 2) return null;
  const name = "beside-which";
  const isMany = held.length > AT_ONCE;
  const button = press({
    key: "weigh",
    label: "screen.question.weigh",
    means: "screen.question.weigh-means",
    does: ({ ticked }) => {
      const which = isMany
        ? held.map((one) => String(one.hypothesis)).filter((one) => ticked(name).includes(one))
        : null;
      const beside = (which ?? held.map((one) => String(one.hypothesis))).slice(0, AT_ONCE);
      view.remember({ beside: beside.length === 0 ? null : beside, besideTurned: [] });
    },
  });
  return isMany
    ? fold(
        "weigh-which",
        "screen.question.weigh",
        layout(
          "stack",
          field({
            name,
            label: { key: "screen.question.weigh-which", values: { count: AT_ONCE } },
            takes: {
              any: held.map(({ hypothesis, statement }) => ({
                value: hypothesis,
                words: statement.words === null ? said("screen.question.hunch-removed") : written(statement.words),
              })),
            },
          }),
          layout("acts", button),
        ),
      )
    : layout("acts", button);
}

// ---- those suggested ----

/** The form by which a hunch that was suggested is taken up, and, where it is open, set aside. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
function takingUp(view: QuestionView, { id, proposal, keptTo, aside }: Offered): View {
  const { statement, kind, joins, about } = proposal;
  const { memory, remember, address } = view;
  const of = (part: string): string => `offered-${part}-${id}-${memory.done}`;
  const persons = naming(view, of("words"));
  const then = () => remember({ done: memory.done + 1, persons: null });
  const taken = (given: Given) => {
    const words = typedIn(given, of("words"));
    return words === null
      ? missing("screen.notes.words-needed")
      : {
          proposal: id,
          taken:
            words === statement
              ? ({ uptake: "as_proposed" } as const)
              : ({ uptake: changedAs(given, of("own")), content: { kind, statement: words, joins, about } } as const),
          acknowledged: persons.meant(given),
        };
  };
  return fold(
    `offered-${id}`,
    "screen.question.hunch-take-up",
    form(
      field({
        name: of("words"),
        label: "screen.notes.hunch-words",
        help: "screen.question.hunch-take-up-help",
        takes: "lines",
        ownWords: true,
        starts: statement,
        paused: persons.paused,
      }),
      persons.box,
      ownWordsField(of("own")),
      aside === undefined ? whyField(of("aside")) : null,
      layout(
        "acts",
        act(OPS.takeUpHypothesis, {
          key: id,
          args: (given) => {
            const what = taken(given);
            return "missing" in what ? what : { ...what, project: keptTo ?? address.within };
          },
          ...told(view, OPS.takeUpHypothesis),
          refused: persons.refused,
          then,
        }),
        keptTo === null
          ? null
          : act(OPS.takeUpHypothesisForTeam, {
              key: id,
              args: (given) => {
                const what = taken(given);
                const { reason } = given;
                return "missing" in what ? what : { ...what, reason: { words: reason, drafted: null } };
              },
              refused: persons.refused,
              then,
            }),
        aside === undefined
          ? act(OPS.setHypothesisAside, {
              key: id,
              args: (given) => ({ proposal: id, reason: typedIn(given, of("aside")) }),
              then,
            })
          : null,
      ),
    ),
  );
}
/** What one that was suggested joins, how it was worked out, and from what. */
const fromWhat = ({ proposal }: Offered, known: Known, question: string): readonly View[] => [
  layout("small", said("screen.question.hunch-how"), space, explained(proposal.how)),
  ...proposal.from.map(({ matter, contributes }) =>
    layout("small", called("· "), matterNamed(matter, known, question), called(": "), explained(contributes)),
  ),
];
/** One that was suggested, and is nobody's until a member takes it up: how it was worked out, and from what. */
// canon:nzhmby — Machine work is labeled as the machine's until a member takes it up
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
function offeredRow(view: QuestionView, question: Question, known: Known, one: Offered): View {
  const { id, proposal, machine, by, at, falseAlarms, keptTo } = one;
  const { statement, kind, joins } = proposal;
  return row({
    key: `offered-${id}`,
    mark: machine ? origin({ by: "machine", facts: said("screen.question.hunch-by-machine") }) : null,
    words: written(statement),
    beneath: line(
      machine ? null : together(said("screen.question.suggested-by"), space, member(by)),
      moment(at),
      joinsShown(kind, joins, known, question.question),
      falseAlarms === null
        ? null
        : said({ key: "screen.question.false-alarms", values: { share: percent(falseAlarms) } }),
      keptTo === null ? null : said("screen.question.hunch-kept"),
    ),
    says: layout(
      "stack",
      ...fromWhat(one, known, question.question),
      !isWorked(question) || !mayDo(view, OPS.takeUpHypothesis) ? null : takingUp(view, one),
    ),
  });
}
/** Those that were suggested and set aside, apart, each to be taken up as an open one is. */
function asideHunches(view: QuestionView, question: Question): View | null {
  const read = view.readings.proposedAside;
  const all = valueIn(read);
  const known = all === null ? null : knownIn("proposedAside", all);
  return setAside(
    "hunches",
    (all?.given ?? []).map((one) => {
      const { suggestedBy, ...kept } = keptAside(one, "screen.question.hunch-by-machine");
      const { statement, kind, joins } = one.proposal;
      return {
        ...kept,
        words: written(statement),
        says: [
          ...(suggestedBy === null ? [] : [suggestedBy]),
          ...(known === null
            ? []
            : [
                layout("small", line(joinsShown(kind, joins, known, question.question))),
                ...fromWhat(one, known, question.question),
              ]),
        ],
        ...(isWorked(question) && mayDo(view, OPS.takeUpHypothesis) && { act: takingUp(view, one) }),
      };
    }),
    { rest: asideRest(view, read, "proposedAside", nextOf(all?.given ?? [])) },
  );
}

/** A share given as a decimal, in hundredths. */
const percent = (share: string): string => String(Math.round(Number(share) * 1000) / 10);

// ---- all of them ----

export function hunches(view: QuestionView, question: Naming<Question>): View {
  const { memory, readings, remember } = view;
  const { given } = question;
  const offered = valueIn(readings.proposed);
  const isAside = (valueIn(readings.proposedAside)?.given ?? []).some(({ taken }) => taken === undefined);
  return section(
    "screen.question.hunches",
    together(
      state(readings.hunches, (read) => {
        const known = knownIn("hunches", read);
        const { items } = read.given;
        return [
          items.length === 0
            ? empty("screen.question.hunches-none")
            : layout("sheet", ...items.map((one) => hunchRow(view, given, known, one))),
          read.given.next === null ? null : layout("small", said("screen.question.hunches-more")),
          weighing(
            view,
            items.filter(({ state: stands }) => stands === "held"),
          ),
        ];
      }),
      sideBySide(view, question),
      keeping(view, question),
      layout(
        "acts",
        press({
          key: "taken-back",
          label: memory.takenBack ? "screen.question.hunches-held" : "screen.question.hunches-taken-back",
          means: "screen.question.hunches-taken-back-means",
          tone: "quiet",
          does: () => remember({ takenBack: !memory.takenBack }),
        }),
        isWorked(given)
          ? act(OPS.askForHypotheses, { tone: "quiet", args: () => ({ question: given.question }) })
          : null,
      ),
      askedHere(view, ["hypotheses"]),
      isWorked(given) && (isAside || (offered !== null && offered.given.length > 0))
        ? courtOver(view, OPS.takeUpHypothesis)
        : null,
      offered === null || offered.given.length === 0
        ? null
        : subsection(
            "screen.question.hunches-offered",
            layout("small", said("screen.question.hunches-offered-says")),
            layout("sheet", ...offered.given.map((one) => offeredRow(view, given, knownIn("proposed", offered), one))),
          ),
      suggestionsUntold(readings.proposed, offered?.given, { view, list: "proposed", key: "proposed-pages" }),
      asideHunches(view, given),
    ),
    { means: "screen.question.hunches-means" },
  );
}
