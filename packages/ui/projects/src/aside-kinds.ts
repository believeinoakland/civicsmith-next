// The kinds of suggestion that a project's list of what was set aside is made of: one table, a row a kind, each with the
// read of the package that receives it, how one is named, and where it stands among those set aside with the act that
// takes it up. A kind that a package comes to receive is a row more.

import { codeWord, itemKindWords, type WordKey } from "@civicsmith/edge-words";
import {
  type Ask,
  called,
  day,
  each,
  explained,
  identifier,
  layout,
  look,
  moment,
  origin,
  type Phrase,
  type Reading,
  type SetAsideShown,
  said,
  screenAddress,
  strong,
  taken,
  type View,
  type ViewPart,
  written,
} from "@civicsmith/ui-shell";
import { type Answer, OPS } from "./ops.ts";
import {
  AT,
  CALCULATION,
  documentAmong,
  line,
  POWER,
  pageAt,
  STANDARD,
  STANDARD_OF,
  sentences,
  space,
  subjectAmong,
  type Turned,
} from "./parts.ts";
import { type Beside, from, type Named, namesOf } from "./project-seen.ts";

/** The most of one kind that is asked for at a time. */
const PAGE = 50;

/** What every kind is asked by: the project, which is asked by on the first page of its questions alone, or what is its own
 *  would stand on every one; the questions of this page, by their words; and where the kind was turned to. */
export type AskedBy = {
  readonly project: string;
  readonly isFirst: boolean;
  readonly questions: ReadonlyMap<string, string>;
  readonly turned: Turned;
};
/** Who set one aside, when and why. */
type SetAside = { readonly by: string; readonly at: string; readonly reason: string | null };
/** One set aside, however its package answers it. */
type Kept<P> = {
  readonly id: string;
  readonly machine: boolean;
  readonly by: string | null;
  readonly aside?: SetAside | null;
  readonly taken?: Omit<SetAside, "reason"> | null;
  readonly proposal: P;
};
/** Those of a page, and what follows; whether part of what the kind is read by couldn't be read, or hasn't come. */
type Page<P> = {
  readonly items: readonly Kept<P>[];
  readonly next: string | null;
  readonly isUnread?: boolean;
  readonly isWaiting?: boolean;
};
/** What the ids that a kind names are called. */
type Known = { readonly document: (id: string) => View; readonly thing: (id: string) => View };
/** One in words: what was suggested, what else is told of it, and the address that takes it up, `null` for none. */
type Told = { readonly words: ViewPart; readonly says?: ViewPart; readonly to?: string | null };

/** What the list draws of one kind. */
export type KindShown = Omit<Page<never>, "items"> & {
  readonly rows: readonly (SetAsideShown & { readonly to: string | null })[];
};
/** A kind: what its heading says; what is said of all of it, and whether how many it has can be told; whether it is asked
 *  on this page; and what it asks and makes of the answer. */
export type Kind = {
  readonly id: string;
  readonly heading: WordKey;
  readonly note?: Phrase;
  readonly isAsked: (by: AskedBy) => boolean;
  readonly ask: (by: AskedBy) => Ask<unknown>;
  readonly shown: (answer: unknown, by: AskedBy) => KindShown;
};

type Row<A, P> = {
  readonly heading: WordKey;
  readonly note?: Phrase;
  readonly isAsked?: (by: AskedBy) => boolean;
  readonly ask: (by: AskedBy) => Ask<A>;
  readonly page: (answer: A) => Page<P>;
  readonly names?: (proposal: P) => readonly string[];
  readonly told: (proposal: P, known: Known, by: AskedBy) => Told;
};

const small = (...parts: readonly ViewPart[]): View => layout("small", ...parts);
const who = ({ by, at }: Omit<SetAside, "reason">) => ({ by: called(by), at });
/** That something was suggested by a machine. */
const machine = (): View => origin({ by: "machine" });

const knownIn = (named: readonly Reading<Named>[], { questions }: AskedBy): Known => {
  const read = named.flatMap((one) => (one.is === "read" ? [one.value] : []));
  const labels = read.flatMap((one) => ("document" in one ? [] : one));
  const document = (id: string): View =>
    documentAmong(
      read.flatMap((one) => ("document" in one ? [{ is: "read", value: one } as const] : [])),
      id,
    );
  return {
    document,
    thing: (id) => {
      const words = questions.get(id);
      if (words !== undefined) return written(words);
      if (id.startsWith("INFO-")) return document(id);
      return labels.some((one) => one.id === id && one.label !== null)
        ? subjectAmong(labels, id)
        : said(id.startsWith("INQ-") ? "screen.assistant.a-question" : "screen.assistant.a-thing");
    },
  };
};

/** A row of the table as the list uses it, the types of its answer closed in. */
function kind<A, P>(id: string, { heading, note, isAsked = () => true, ask, page, names, told }: Row<A, P>): Kind {
  type Read = Beside<A, Named>;
  return {
    id,
    heading,
    ...(note !== undefined && { note }),
    isAsked,
    ask: (by) =>
      names === undefined
        ? taken(ask(by), (given): Read => ({ given, each: [] }))
        : each(ask(by), (answer) => namesOf(page(answer).items.flatMap(({ proposal }) => names(proposal)))),
    shown: (answer, by) => {
      const { given, each: named } = answer as Read;
      const known = knownIn(named, by);
      const { items, ...rest } = page(given);
      return {
        ...rest,
        rows: items.map((one) => {
          const { words, says = null, to = null } = told(one.proposal, known, by);
          return {
            key: one.id,
            to,
            words,
            ...(one.machine && { mark: machine() }),
            by: one.aside == null ? null : { who: who(one.aside).by, at: one.aside.at },
            reason: one.aside?.reason ?? null,
            says: [
              one.machine || one.by === null
                ? null
                : small(said("screen.question.suggested-by"), space, called(one.by)),
              says === null ? null : small(says),
            ],
            ...(one.taken != null && { taken: who(one.taken) }),
          };
        }),
      };
    },
  };
}

// ---- what several rows share ----

/** The ids that a kind is asked about. */
const about = ({ project, isFirst, questions }: AskedBy): readonly string[] => [
  ...(isFirst ? [project] : []),
  ...questions.keys(),
];
const hasQuestions = ({ questions }: AskedBy): boolean => questions.size > 0;
const isFirst = (by: AskedBy): boolean => by.isFirst;

type Paged<P> = { readonly items: readonly Kept<P>[]; readonly next: string | null };
/** What a package's read of proposals is asked: those set aside, about the project and its questions. */
const asideAbout = (by: AskedBy) => ({
  request: null,
  aside: true,
  about: about(by),
  after: pageAt(by.turned),
  limit: PAGE,
});
/** Where a read answers them with no position, more may follow as many as it was asked for, after the last. */
const pageOf = <P>(answer: readonly Kept<P>[] | Paged<P>): Page<P> =>
  "items" in answer
    ? { items: answer.items, next: answer.next }
    : { items: answer, next: answer.length < PAGE ? null : (answer.at(-1)?.id ?? null) };
/** A kind whose package answers its proposals in the one shape of them all (`ProposalsAsked` of `kernel/work`). */
const proposed = <P>(
  id: string,
  row: Omit<Row<readonly Kept<P>[] | Paged<P>, P>, "page" | "ask"> & {
    readonly ask: (asked: ReturnType<typeof asideAbout>) => Ask<readonly Kept<P>[] | Paged<P>>;
  },
): Kind => kind(id, { ...row, ask: (by) => row.ask(asideAbout(by)), page: pageOf<P> });

const questionAt = (by: AskedBy, question: string): string => from("question", by.project, question);
const documentAt = (by: AskedBy, document: string): string => from("document", by.project, document);

/** What the item of a find says of how it bears: the same words here as in the reader's queue. They are asked for as it is
 *  drawn, since in a browser they come after the page. */
function bearingSaid({ signal: { bears, falseAlarms } }: Answer<"finds">["items"][number]): View | null {
  const words = itemKindWords({
    name: "find_offered",
    says: ["supports", "cuts_against", "unclear"],
  } as unknown as Parameters<typeof itemKindWords>[0]);
  const key = words?.says(bears) ?? null;
  return key === null
    ? null
    : said({ key, values: { false_alarms: falseAlarms.met, false_alarms_of: falseAlarms.of } });
}
/** A day, month or year as a source has it, an instant, or a span as it is written. */
const dateSaid = (value: string): View =>
  /^\d{4}(-\d{2}){0,2}$/.test(value)
    ? day(value)
    : /^\d{4}-\d{2}-\d{2}T[\d:.]+(Z|[+-]\d{2}:\d{2})$/.test(value)
      ? moment(value)
      : called(value);

type Proposal<Name extends keyof typeof OPS> =
  Answer<Name> extends { readonly items: readonly { readonly proposal: infer P }[] }
    ? P
    : Answer<Name> extends readonly { readonly proposal: infer P }[]
      ? P
      : never;
const QUOTED = 200;
const quoted = (words: string | undefined): View | null =>
  words === undefined ? null : written(words.length > QUOTED ? `${words.slice(0, QUOTED)}…` : words);
/** What was proposed that a document says, by its first words. */
function readSaid(proposes: Proposal<"openReadingProposals">["proposes"]): View | null {
  switch (proposes.of) {
    case "names":
      return quoted(proposes.names[0]?.quote);
    case "data": {
      const [first] = proposes.data;
      return quoted((first?.measures ?? first?.period ?? first?.standing)?.quote);
    }
    case "parts":
      return quoted(proposes.parts[0]?.quote);
    case "cleaned":
      // It is no quotation of the document.
      return sentences(said("screen.document.proposes-cleaned"), quoted(proposes.text));
    case "table":
      return said({ key: "screen.document.table-size", values: { rows: proposes.rows, columns: proposes.columns } });
  }
}
type InTime = Proposal<"openTimeProposals">;
function inTime(proposal: InTime, { document, thing }: Known): Told {
  if ("datedFact" in proposal) {
    const { kind: is, value, passage } = proposal.datedFact;
    return { words: line(said(codeWord("time", is)), dateSaid(value.value), document(passage.document)) };
  }
  if ("event" in proposal) {
    const { kind: is, passage } = proposal.event;
    return { words: line(said(codeWord("time", is)), document(passage.document)) };
  }
  if ("participant" in proposal) {
    const { entity, role, passage } = proposal.participant;
    return { words: line(thing(entity), said(codeWord("time.role", role)), document(passage.document)) };
  }
  if ("relation" in proposal) {
    const { kind: is, passage } = proposal.relation;
    return { words: line(said(codeWord("time", is)), document(passage.document)) };
  }
  return { words: said("screen.project-aside.deadline") };
}
type Options = Answer<"optionProposals">;
type Optioned = NonNullable<Options["proposals"][number]["states"]>;
type Planned = Beside<Answer<"plans">, Beside<Options, Options>>;
/** Those of every plan of the project's, by each of its runs, whose own list has no pages. One whose words were expunged
 *  can't be taken up any more, and is none of them. */
function ofPlans({ given: { next }, each: plans }: Planned): Page<Optioned> {
  const runs = plans.flatMap((plan): readonly Reading<Options>[] =>
    plan.is === "read" ? [{ is: "read", value: plan.value.given }, ...plan.value.each] : [plan],
  );
  return {
    next,
    isUnread: runs.some(({ is }) => is === "refused" || is === "unreached"),
    isWaiting: runs.some(({ is }) => is === "waiting"),
    items: runs
      .flatMap((run) => (run.is === "read" ? run.value.proposals : []))
      .flatMap(({ proposal: id, states: proposal, ...kept }) =>
        kept.aside === undefined || proposal === null ? [] : [{ ...kept, id, proposal }],
      ),
  };
}

type Rules = Answer<"proposals">;
type RuleProposed = { readonly rule: Rules["items"][number]["proposal"]; readonly isOfProject: boolean };
/** What was proposed of rules, each with whether it was proposed for the project itself (`each`, where that was asked) and
 *  not over one of its questions, which is for no project. Of a rule itself alone its proposal says for which. */
function ofRules({ given: { items, next }, each: [own] }: Beside<Rules, Rules>): Page<RuleProposed> {
  const ids = new Set(own?.is === "read" ? own.value.items.map(({ id }) => id) : []);
  return {
    next,
    isUnread: own?.is === "refused" || own?.is === "unreached",
    isWaiting: own?.is === "waiting",
    items: items.map(({ setAside: aside, proposal: rule, ...one }) => ({
      ...{ ...one, aside },
      proposal: { rule, isOfProject: ids.has(one.id) },
    })),
  };
}
/** The list of rules on which one proposed is taken up: a project's, or that of what was proposed for none. */
const rulesOf = (project: string | null): string =>
  project === null ? STANDARD : screenAddress(STANDARD_OF, { subject: project });

// ---- the table ----

/** Every kind, in the order of the list. `to` stands only where a page has the act that takes up one set aside: it shows
 *  it so there, but for a watch declined, whose document can be watched on its page as any other. */
// canon:12mkqr — Suggestions set aside in a project
export const KINDS: readonly Kind[] = [
  proposed("readings", {
    heading: "screen.project-aside.readings",
    ask: (asked) => look(OPS.openSuggestedVersions, { question: null, ...asked }),
    told: ({ name, claim, question }, _known, by) => ({
      words: strong(written(name)),
      says: claim === null ? null : written(claim),
      to: questionAt(by, question),
    }),
  }),
  proposed("hunches", {
    heading: "screen.project-aside.hunches",
    ask: (asked) => look(OPS.openHypothesisProposals, { question: null, ...asked }),
    told: ({ statement, question }, _known, by) => ({ words: written(statement), to: questionAt(by, question) }),
  }),
  proposed("steps", {
    heading: "screen.project-aside.steps",
    ask: (asked) => look(OPS.openStepProposals, { question: null, ...asked }),
    told: (one, _known, by) => {
      const on = one.propose === "refer" ? [one.question] : one.place.on === "questions" ? one.place.questions : [];
      const question = on.find((id) => by.questions.has(id)) ?? on[0];
      return {
        words: one.propose === "refer" ? said(codeWord("steps.step-proposal.propose", "refer")) : written(one.work),
        says: explained(one.why),
        to: question === undefined ? null : questionAt(by, question),
      };
    },
  }),
  kind("finds", {
    heading: "screen.project-aside.finds",
    // Whether one was cited since is read on its question's page.
    note: "screen.project-aside.finds-uncounted",
    isAsked: hasQuestions,
    ask: ({ questions, turned }) =>
      look(OPS.finds, { questions: [...questions.keys()], aside: true, after: pageAt(turned), limit: PAGE }),
    page: ({ items, next }) => ({
      next,
      items: items.map((find) => ({
        ...{ id: find.find, machine: true, by: null },
        ...{ aside: find.setAside, proposal: find },
      })),
    }),
    names: ({ found }) => [found],
    told: (find, { thing }, by) => ({
      words: thing(find.found),
      says: bearingSaid(find),
      to: questionAt(by, find.question),
    }),
  }),
  kind("held", {
    heading: "screen.project-aside.held",
    isAsked: hasQuestions,
    ask: ({ questions }) => look(OPS.dismissedSuggestions, { questions: [...questions.keys()] }),
    page: (all) => ({
      next: null,
      items: all.map(({ dismissed, taken: since, ...held }) => ({
        ...{ id: held.suggestion, machine: true, by: null, proposal: held, taken: since ?? null },
        // Nobody is asked why as they turn one down.
        aside: dismissed === null ? null : { ...dismissed, reason: null },
      })),
    }),
    names: ({ document }) => [document],
    told: ({ document, question, reason }, known, by) => ({
      words: known.document(document),
      says: sentences(said("screen.question.suggested-why"), explained(reason)),
      to: questionAt(by, question),
    }),
  }),
  proposed("conflicts", {
    heading: "screen.project-aside.conflicts",
    ask: (asked) => look(OPS.openRecommendations, asked),
    told: ({ candidate, respects }, _known, by) => ({
      words: layout(
        "stack",
        ...respects.map(({ respect, reason }) =>
          sentences(strong(said(codeWord("contradiction", respect))), explained(reason)),
        ),
      ),
      to: from("contradiction", by.project, candidate),
    }),
  }),
  kind("themes", {
    heading: "screen.project-aside.themes",
    ask: (by) => look(OPS.openThemeProposals, asideAbout(by)),
    page: ({ items, next }) => ({
      next,
      items: items.map(({ proposal, themeName, ...one }) => ({ ...one, proposal: { ...proposal, themeName } })),
    }),
    names: ({ target }) => [target.document],
    told: ({ theme, themeName, target, note }, { document }) => ({
      words: line(document(target.document), called(themeName)),
      says: explained(note),
      to: screenAddress(AT.themes, { subject: theme }),
    }),
  }),
  proposed("documents", {
    heading: "screen.project-aside.documents",
    ask: (asked) => look(OPS.openReadingProposals, { document: null, ...asked }),
    names: ({ document }) => [document],
    told: ({ document, proposes }, known, by) => ({
      words: known.document(document),
      says: readSaid(proposes),
      to: documentAt(by, document),
    }),
  }),
  proposed("analysis", {
    heading: "screen.project-aside.analysis",
    ask: (asked) => look(OPS.openAnalysisProposals, asked),
    told: (one) => ({
      to: CALCULATION,
      ...("recipe" in one
        ? { words: written(one.recipe.question) }
        : "lint" in one
          ? { words: said("screen.calculation.proposed-lint"), says: explained(one.lint.words) }
          : {
              words: said(
                "types" in one ? "screen.calculation.proposed-types" : "screen.calculation.proposed-structure",
              ),
            }),
    }),
  }),
  proposed("figures", {
    heading: "screen.project-aside.figures",
    ask: (asked) => look(OPS.openMoneyProposals, asked),
    names: (one) => ("fact" in one ? [one.fact.passage.document] : []),
    // A proposed figure is of no trail, and no page takes one up.
    told: (one, { document }, by) =>
      "fact" in one
        ? { words: line(written(one.fact.figure), document(one.fact.passage.document)) }
        : {
            words: said("screen.project-aside.inclusion"),
            says: explained(one.inclusion.reason),
            to: from("money", by.project, one.inclusion.set),
          },
  }),
  proposed("dates", {
    heading: "screen.project-aside.dates",
    ask: (asked) => look(OPS.openTimeProposals, asked),
    names: (one) =>
      "datedFact" in one
        ? [one.datedFact.passage.document]
        : "event" in one
          ? [one.event.passage.document]
          : "participant" in one
            ? [one.participant.entity, one.participant.passage.document]
            : "relation" in one
              ? [one.relation.passage.document]
              : [],
    told: inTime,
  }),
  proposed("duties", {
    heading: "screen.project-aside.duties",
    ask: (asked) => look(OPS.openObligationsProposals, asked),
    names: ({ from: passage }) => [passage.document],
    told: ({ clause, from: passage, why }, { document }) => ({
      words: line(written(clause), document(passage.document)),
      says: explained(why),
    }),
  }),
  proposed("people", {
    heading: "screen.project-aside.people",
    ask: (asked) => look(OPS.openOrganisationsProposals, asked),
    names: (one) =>
      "person" in one
        ? [one.person.passage.document]
        : "line" in one
          ? [one.line.from, one.line.to, one.line.passage.document]
          : [one.match.a],
    told: (one, { document, thing }) => {
      if ("person" in one) return { words: line(called(one.person.label), document(one.person.passage.document)) };
      if ("match" in one) return { words: sentences(said("screen.project-aside.match"), thing(one.match.a)) };
      const { from: whom, kind: is, to, role, passage } = one.line;
      const joins = [thing(whom), said(codeWord("organisations", is)), thing(to)];
      return { words: line(...joins, role === null ? null : called(role), document(passage.document)) };
    },
  }),
  kind("rules", {
    heading: "screen.project-aside.rules",
    ask: (by): Ask<Beside<Rules, Rules>> => {
      const { about: ids, after, limit } = asideAbout(by);
      const asked = { state: "set_aside", after, limit };
      // By the same place and no more: each of the project's own on this page is among its own then.
      return each(look(OPS.proposals, { project: null, about: ids, ...asked }), () =>
        by.isFirst ? [look(OPS.proposals, { project: by.project, ...asked })] : [],
      );
    },
    page: ofRules,
    told: ({ rule: one, isOfProject }, _known, by) => {
      if ("norm" in one)
        return { words: called(one.norm.citation), says: explained(one.norm.why), to: rulesOf(one.norm.project) };
      const { why } =
        "force" in one
          ? one.force
          : "relation" in one
            ? one.relation
            : "adoption" in one
              ? one.adoption
              : one.imposition;
      return {
        words: said("screen.project-aside.of-a-rule"),
        says: explained(why),
        to: rulesOf(isOfProject ? by.project : null),
      };
    },
  }),
  proposed("offices", {
    heading: "screen.project-aside.offices",
    ask: (asked) => look(OPS.openOfficeActsProposals, asked),
    names: ({ cites }) => [cites.document],
    // What is proposed of a time that a duty fell due is shown on no page.
    told: ({ act, words, cites, why }, { document }) => ({
      words: line(written(words), document(cites.document)),
      says: explained(why),
      to: "power" in act ? screenAddress(POWER, { subject: act.power }) : null,
    }),
  }),
  proposed("bias", {
    heading: "screen.project-aside.bias",
    ask: (asked) => look(OPS.openStatementProposals, asked),
    told: ({ title, source }, _known, by) => ({
      words: line(written(title), called(source.name)),
      to: from("bias", by.project),
    }),
  }),
  proposed("follows", {
    heading: "screen.project-aside.follows",
    ask: (asked) => look(OPS.openFollowProposals, asked),
    told: ({ why }) => ({ words: explained(why) }),
  }),
  proposed("standing", {
    heading: "screen.project-aside.standing",
    ask: (asked) => look(OPS.openStandingProposals, asked),
    names: (one) => (one.of === "watch" ? [one.document] : []),
    told: (one, { document }) => ({
      words: one.of === "watch" ? document(one.document) : written(one.fields.title),
      says: explained(one.why),
    }),
  }),
  proposed("registers", {
    heading: "screen.project-aside.registers",
    ask: (asked) => look(OPS.openRegisterProposals, asked),
    told: ({ why }) => ({ words: explained(why) }),
  }),
  proposed("guides", {
    heading: "screen.project-aside.guides",
    ask: (asked) => look(OPS.openGuideProposals, asked),
    told: ({ body }) => ({
      words: line(
        said(
          body.purpose === "procedure" ? "screen.project-aside.guide-procedure" : "screen.project-aside.guide-reading",
        ),
        body.purpose === "reading" && body.document.by === "named"
          ? called(body.document.name)
          : identifier(body.purpose === "procedure" ? body.action : (body.document as { readonly key: string }).key),
      ),
    }),
  }),
  proposed("scripts", {
    heading: "screen.project-aside.scripts",
    ask: (asked) => look(OPS.openScriptProposals, asked),
    told: ({ body }) => ({ words: written(body.name) }),
  }),
  proposed("theories", {
    heading: "screen.project-aside.theories",
    ask: (asked) => look(OPS.openTheories, asked),
    told: ({ says, why }) => ({ words: written(says), says: explained(why) }),
  }),
  proposed("responses", {
    heading: "screen.project-aside.responses",
    ask: (asked) => look(OPS.openSuggestedResponses, asked),
    names: ({ document }) => [document],
    told: ({ document, why }, known) => ({ words: known.document(document), says: explained(why) }),
  }),
  kind("options", {
    heading: "screen.project-aside.options",
    isAsked: isFirst,
    ask: ({ project, turned }): Ask<Planned> =>
      each(look(OPS.plans, { project, about: null, state: null, after: pageAt(turned), limit: PAGE }), ({ items }) =>
        items.map(({ plan }) =>
          each(look(OPS.optionProposals, { plan, run: null }), ({ runs }) =>
            // The first of them is the one just asked for.
            runs.slice(1).map(({ run }) => look(OPS.optionProposals, { plan, run })),
          ),
        ),
      ),
    page: ofPlans,
    told: ({ plan, states }) => ({
      words: written(states.summary),
      to: `/app/action-plan/${encodeURIComponent(plan)}`,
    }),
  }),
  kind("watches", {
    heading: "screen.project-aside.watches",
    isAsked: isFirst,
    ask: ({ project, turned }) =>
      look(OPS.proposedWatches, { project, aside: true, after: pageAt(turned), limit: PAGE }),
    page: ({ items, next }) => ({
      next,
      items: items.map(({ declined, taken: since, ...watch }) => ({
        ...{ id: watch.document, machine: true, by: null, proposal: watch },
        ...{ aside: declined ?? null, taken: since ?? null },
      })),
    }),
    names: ({ document }) => [document],
    told: ({ document, address }, known, by) => ({
      words: line(known.document(document), identifier(address)),
      to: documentAt(by, document),
    }),
  }),
];
