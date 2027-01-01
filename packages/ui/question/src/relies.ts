// What stands around the question: the themes its passages are in; the projects, questions and published cases that rely on
// it; and what each published case froze of it, beside what it is worth today.

import {
  act,
  called,
  empty,
  event,
  field,
  fold,
  form,
  layout,
  link,
  press,
  row,
  said,
  section,
  state,
  strength,
  strong,
  subsection,
  thing,
  together,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { courtOver, isWorked, mayDo, told, typedIn } from "./acting.ts";
import { type Answer, OPS } from "./ops.ts";
import { asked, byWhom, documentName, line, projectNamed, space, untold, valueIn, valueOf, wentFrom } from "./parts.ts";
import {
  conclusionSides,
  DOCUMENTS,
  documentsCited,
  headKnown,
  knownIn,
  type Naming,
  type Question,
  type QuestionView,
  restingHere,
  sidesOfConclusion,
  themesAt,
} from "./seen.ts";
import { gradesOf, structureStated } from "./strength.ts";
import { publishedAsk, saidOf, sinceEdition, stateOf, targetOf, toldOf } from "./targets.ts";
import { marksBeside } from "./tension.ts";

type Published = Answer<"readPublishedFinding">["published"][number];
type Theme = Answer<"readTheme">;

const caseAt = ({ in: { case: id, edition }, title }: Published): View =>
  link(`/public/cases/${encodeURIComponent(id)}/editions/${edition}`, called(title));

// ---- themes ----

/** One theme, and which of the question's documents and passages members placed in it. */
function themeRow({ theme, members }: Theme, view: QuestionView, question: Naming<Question>): View {
  const known = headKnown(view, question);
  const documents = documentsCited(question.given);
  const here = members.filter(({ target }) => documents.includes(target.document));
  const named = (document: string): View => {
    const held = toldOf(known, document, "document")?.held;
    return held === undefined ? said("screen.document.a-document") : documentName(held);
  };
  return row({
    key: `theme-${theme.id}`,
    mark: withIcon("connection", called("")),
    words: thing({
      kind: "theme",
      id: theme.id,
      name: called(theme.name),
      card: [called(theme.name), written(theme.test)],
    }),
    beneath: line(...new Map(here.map(({ target }) => [target.document as string, named(target.document)])).values()),
    says: layout(
      "stack",
      ...here.flatMap(({ note, byHandle, at }) =>
        note === null ? [] : [layout("small", byWhom(byHandle, at), called(": "), written(`“${note}”`))],
      ),
    ),
  });
}

/** Placing a passage that the question cites in a theme. */
function placing(view: QuestionView, question: Naming<Question>): View | null {
  const { memory, readings, remember } = view;
  if (!mayDo(view, OPS.placeInTheme)) return null;
  const known = headKnown(view, question);
  const { given } = question;
  const passages = given.basis.legs.flatMap((leg) => {
    const target = targetOf(leg);
    if (target.kind !== "content" || !target.document.startsWith("INFO-")) return [];
    const read = toldOf(known, valueOf(target.document, target.address), "content")?.content;
    return read === undefined
      ? []
      : [{ leg: leg.leg as string, name: saidOf(leg, known, given.question).name, read, document: target.document }];
  });
  if (passages.length === 0) return null;
  const of = (part: string): string => `theme-${part}-${memory.done}`;
  return fold(
    "place",
    "screen.question.theme-place",
    state(asked(readings.themes), ({ items, next }) =>
      items.length === 0
        ? layout("small", said("screen.question.themes-no-theme"))
        : form(
            courtOver(view, OPS.placeInTheme),
            field({
              name: of("passage"),
              label: "screen.question.which-passage",
              takes: { one: passages.map(({ leg, name }) => ({ value: leg, words: name })) },
              choices: "menu",
            }),
            field({
              name: of("theme"),
              label: "screen.document.which-theme",
              ...(next !== null && { help: "screen.question.themes-newest" as const }),
              takes: {
                one: items.map(({ id, name, test }) => ({ value: id, words: line(called(name), called(test)) })),
              },
              choices: "menu",
            }),
            field({
              name: of("note"),
              label: "screen.document.theme-note",
              help: "screen.document.optional",
              takes: "line",
              ownWords: true,
            }),
            layout(
              "acts",
              act(OPS.placeInTheme, {
                label: "screen.document.theme-place",
                reason: "none",
                args: (from) => {
                  const passage = passages.find(({ leg }) => leg === from.chosen(of("passage")));
                  const theme = from.chosen(of("theme"));
                  if (passage === undefined) return { missing: "screen.question.which-passage-needed" };
                  if (theme === null) return { missing: "screen.question.which-theme-needed" };
                  return {
                    theme,
                    target: { document: passage.document, extent: passage.read.place },
                    note: typedIn(from, of("note")),
                  };
                },
                ...told(view, OPS.placeInTheme),
                then: () => remember({ done: memory.done + 1 }),
              }),
            ),
          ),
    ),
  );
}

/** The themes that what it cites is in, read once a member asks. A theme gathers, and is never evidence. */
// canon:gy0ky6 — A hypothesis, a lead, a theme and an opinion are never legs, each refused by name
function themes(view: QuestionView, question: Naming<Question>): View | null {
  const { memory, readings, remember } = view;
  const documents = documentsCited(question.given);
  if (documents.length === 0) return null;
  if (!memory.themes)
    return layout(
      "acts",
      press({
        key: "themes",
        label: "screen.question.themes-see",
        means: "screen.question.themes-see-means",
        does: () => remember({ themes: true }),
      }),
    );
  return subsection(
    "screen.question.themes",
    state(asked(readings.themed), ({ each: byDocument }) => {
      const read = byDocument.flatMap((one) => (one.is === "read" ? one.value.each : [one]));
      const all = new Map(
        read.flatMap((one) => (one.is === "read" && "theme" in one.value ? [[one.value.theme.id, one.value]] : [])) as [
          string,
          Theme,
        ][],
      );
      const isUnread = read.some(({ is }) => is === "refused" || is === "unreached");
      // More documents may be cited than are looked up, and of one more connections held, or more in a theme, than come.
      const isCut =
        documents.length > DOCUMENTS ||
        byDocument.some(
          (one, at) =>
            one.is === "read" &&
            (one.value.given.next !== null ||
              one.value.given.truncated ||
              themesAt(one.value.given, documents[at] ?? "").length > DOCUMENTS),
        ) ||
        [...all.values()].some(({ truncated }) => truncated);
      // Of what went, only what was placed of the documents it cites is missing here.
      const went = [
        ...byDocument.flatMap((one) => (one.is === "read" ? one.value.given.removed : [])),
        ...[...all.values()].flatMap(({ removed }) => removed),
      ].filter(({ document }) => documents.includes(document));
      return [
        wentFrom(view, question.given.question, went),
        all.size > 0
          ? layout("sheet", ...[...all.values()].map((one) => themeRow(one, view, question)))
          : isUnread || isCut || read.some(({ is }) => is === "waiting")
            ? null
            : empty("screen.question.themes-none"),
        isUnread ? layout("small", strong(said("screen.document.themes-unread"))) : null,
        isCut
          ? layout("small", strong(said({ key: "screen.question.themes-cut", values: { count: DOCUMENTS } })))
          : null,
      ];
    }),
    placing(view, question),
    layout("small", said("screen.document.themes-says")),
  );
}

// ---- what relies on it ----

/** Every project, question and published case that a member sees rely on it. Nothing is said of what they may not see. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
function relying(view: QuestionView, question: Naming<Question>): View {
  const { readings } = view;
  const { drawings, resting, conclusionMarks } = readings;
  const id = question.given.question;
  const isPublished = question.given.publishedIn.length > 0;
  // Which editions have it is asked only where any does.
  const editions = isPublished ? headKnown(view, question)(publishedAsk(id).key) : null;
  const told = editions === null ? null : valueIn(editions);
  const page = told?.of === "published" ? told.page : null;
  const marks = valueIn(conclusionMarks);
  const sides = marks === null ? [] : conclusionSides(id, marks.given);
  const projects = (valueIn(drawings)?.given.items ?? []).map(({ project, drawing }, at) => {
    const told = valueIn(valueIn(drawings)?.each[at]);
    const own = drawing?.concluded ?? null;
    return row({
      key: `draws-${project}`,
      mark: withIcon("project", called("")),
      words: projectNamed(project, told?.of === "project" ? told.project.name : null),
      beneath:
        drawing === null
          ? said("screen.question.draws-on-this")
          : line(
              drawing.stands === null
                ? said("screen.question.draws-on-this")
                : together(said("screen.question.stands-on"), space, called(`“${drawing.stands.version}”`)),
              own === null ? null : together(said("screen.question.concluded-by"), space, byWhom(own.by, own.at)),
            ),
      says:
        own === null
          ? null
          : layout(
              "stack",
              own.claim === null ? said("screen.question.claim-removed") : written(`“${own.claim}”`),
              marksBeside(
                { view, question: id },
                sides,
                marks?.each[0],
                sidesOfConclusion(id, project, drawing?.stands?.version ?? null),
                `draws-${project}`,
              ),
            ),
    });
  });
  const answer = valueIn(resting);
  const known = answer === null ? null : knownIn("resting", answer);
  const questions =
    answer === null || known === null
      ? []
      : [...restingHere(answer.given)].map(([other, live]) => {
          const read = toldOf(known, other, "question")?.question;
          const name = read === undefined ? said("screen.question.a-question") : written(read.claim ?? read.words);
          return row({
            key: `rests-${other}`,
            mark: withIcon("question", called("")),
            words: thing({ kind: "question", id: other, name, card: [name, said("screen.question.card")] }),
            beneath: line(
              read === undefined ? null : stateOf(read.state),
              said(live ? "screen.question.cites-this" : "screen.question.cited-this-once"),
            ),
          });
        });
  const cases = (page?.published ?? []).map((one) =>
    row({
      key: `case-${one.in.case}-${one.in.edition}`,
      mark: withIcon("case", called("")),
      words: caseAt(one),
      beneath: line(said({ key: "screen.question.edition-n", values: { edition: one.in.edition } })),
    }),
  );
  const rows = [...projects, ...questions, ...cases];
  const asked = [drawings, resting, ...(editions === null ? [] : [editions])];
  const isUnread = asked.find(({ is }) => is === "refused" || is === "unreached");
  const isWhole = asked.every(({ is }) => is === "read");
  const unmarked = marks?.each.find(({ is }) => is === "refused" || is === "unreached");
  return subsection(
    "screen.question.relies",
    layout("small", said("screen.question.relies-means")),
    rows.length > 0 ? layout("sheet", ...rows) : isWhole ? empty("screen.question.relies-none") : null,
    isUnread === undefined ? null : layout("small", said("screen.question.relies-unread"), space, untold(isUnread)),
    unmarked === undefined
      ? null
      : layout("small", said("screen.question.claim-marks-unread"), space, untold(unmarked)),
    valueIn(drawings)?.given.next != null || answer?.given.next != null || page?.next != null
      ? layout("small", said("screen.question.more-than-shown"))
      : null,
  );
}

/** The themes and what relies on the question, folded together as they are looked at seldom. */
export const around = (view: QuestionView, question: Naming<Question>): View =>
  fold(
    "around",
    "screen.question.around",
    layout("stack", isWorked(question.given) ? themes(view, question) : null, relying(view, question)),
  );

// ---- what each case froze ----

/** What each published case froze of the question, each under its own case and beside what it is worth today. None is
 *  joined with another, and nothing here says which is right. */
// canon:5ph26k — A case has no strength of its own
export function frozen(view: QuestionView, question: Naming<Question>): View | null {
  const { given } = question;
  if (given.publishedIn.length === 0) return null;
  const reading = headKnown(view, question)(publishedAsk(given.question).key);
  const now = valueIn(view.readings.strength);
  const today =
    now === null
      ? null
      : structureStated(now, given.basis)
        ? strength({
            grades: gradesOf(now.axes, now),
            phrase: said("screen.question.today"),
            weakest: said("screen.question.two-grades"),
          })
        : layout("small", said("screen.question.structure-first"));
  return section(
    "screen.question.frozen",
    state(reading, (told) => {
      if (told.of !== "published") return null;
      return [
        layout("note", said("screen.question.frozen-says")),
        layout(
          "versions",
          ...told.page.published.map((one) => {
            const { opening, standing, claim, in: edition } = one;
            const { newest, withdrawn } = standing;
            return event({
              key: valueOf(edition.case, edition.edition),
              what: caseAt(one),
              says: [
                layout(
                  "small",
                  line(
                    said({ key: "screen.question.edition-n", values: { edition: edition.edition } }),
                    withdrawn ? strong(said("screen.question.edition-withdrawn")) : null,
                    newest === null || newest <= edition.edition
                      ? null
                      : said({ key: "screen.question.edition-newer", values: { edition: newest } }),
                  ),
                ),
                layout("small", written(`“${claim}”`)),
                ...sinceEdition(one).map((since) => layout("small", since)),
                layout(
                  "stack",
                  strength({
                    grades: gradesOf(opening.strength, null),
                    phrase: said("screen.question.as-frozen"),
                    weakest: said("screen.question.two-grades"),
                  }),
                  today,
                ),
                Object.values(opening.strength).some((axis) => axis.state === "graded" && axis.sourceWithheld)
                  ? layout("small", said("screen.question.source-unnamed"))
                  : null,
              ],
            });
          }),
        ),
        told.page.next === null ? null : layout("small", said("screen.question.frozen-more")),
      ];
    }),
    { means: "screen.question.frozen-means" },
  );
}
