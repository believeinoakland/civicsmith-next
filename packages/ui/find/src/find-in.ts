// Looking through one document, what a member holds together, or a project's documents: where, what to look for, what was
// found, and having it looked for again as documents arrive.

import { codeWord } from "@civicsmith/edge-words";
import {
  type Address,
  type Ask,
  act,
  type Choice,
  called,
  day as dayShown,
  each,
  field,
  fold,
  form,
  heading,
  layout,
  look,
  type Missing,
  type PathStep,
  type Phrase,
  press,
  row,
  type Screen,
  said,
  screenAddress,
  state,
  strong,
  together,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { matched } from "./find-in-found.ts";
import {
  BEGINS,
  type FindInView,
  KINDS,
  type Kind,
  lookedIn,
  type Memory,
  type Reads,
  tableAt,
} from "./find-in-seen.ts";
import { type Answer, OPS } from "./ops.ts";
import {
  AT,
  asked,
  asText,
  isDocument,
  isProject,
  isQuestion,
  namedAs,
  orNull,
  pageAt,
  questionField,
  sentences,
  space,
} from "./parts.ts";

const PAGE = 25;
const MANY = 200;
/** The most documents one standing question may name. */
const NAMED_MOST = 200;
const TERM_MOST = 200;

function asks(address: Address, memory: Memory) {
  const { subject, within } = address;
  const where = lookedIn(address);
  const { asked: sought, open, turned } = memory;
  return {
    mine: look(OPS.mySelections, {}),
    questions: look(OPS.questions, { states: ["open"], about: null, project: null, after: null, limit: MANY }),
    zone: look(OPS.teamZone, {}),
    ...(subject !== null && isDocument(subject) && { document: look(OPS.heldDocument, { document: subject }) }),
    ...(subject !== null && isProject(subject) && { project: look(OPS.projectStanding, { project: subject }) }),
    ...(within !== null && isProject(within) && { around: look(OPS.projectStanding, { project: within }) }),
    ...(where !== null &&
      sought !== null && {
        found: each(
          look(OPS.findInThis, { ask: { within: where, ...sought }, after: pageAt(turned), limit: PAGE }),
          ({ matches }) => {
            const ids = matches.flatMap(({ read }) => (read.as === "people" ? [read.entity] : []));
            return ids.length === 0 ? [] : [look(OPS.labelsOf, { ids: [...new Set(ids)] })];
          },
        ),
      }),
    ...(open?.doing === "table" && { cells: look(OPS.cellsIn, { ...tableAt(open.key), fromRow: null }) }),
  };
}
/** What the screen looks in, set by where it was opened, and what else the member may turn to. */
function where({ address, readings, go }: FindInView): View {
  const { subject, within } = address;
  const { document, project, around, mine } = readings;
  const held = mine.is === "read" ? mine.value : [];
  const here: readonly Choice[] =
    subject === null
      ? []
      : isDocument(subject)
        ? [
            {
              value: subject,
              words:
                document?.is === "read"
                  ? sentences(said("screen.find-in.this-document"), called(namedAs(document.value) || subject))
                  : said("screen.find-in.a-document"),
            },
          ]
        : isProject(subject)
          ? [{ value: subject, words: projectOf(project) }]
          : [];
  const all: readonly Choice[] = [
    ...here,
    ...(within !== null && isProject(within) && within !== subject
      ? [{ value: within, words: projectOf(around) }]
      : []),
    ...held.map(({ selection, picked }) => ({
      value: selection,
      words: said({ key: "screen.find.where-held", values: { count: picked } }),
    })),
  ];
  return all.length === 0
    ? layout("note", said("screen.find-in.nowhere"))
    : field({
        name: "where",
        label: "screen.find.look-in",
        help: "screen.find-in.where-help",
        takes: { one: all },
        choices: "menu",
        atOnce: {
          stands: subject ?? "",
          choose: (chosen) => go(screenAddress(AT.findIn, { subject: chosen, within })),
        },
      });
}
const projectOf = (project: FindInView["readings"]["project"] | undefined): View =>
  project?.is === "read"
    ? said({ key: "screen.find-in.all-in-project", values: { project: project.value.name } })
    : said("screen.find-in.all-in-a-project");

const KIND: Readonly<Record<(typeof KINDS)[number], Phrase>> = {
  people: "screen.find-in.people",
  money: "screen.find-in.money",
  dates: "screen.find-in.dates",
  requirements: "screen.find-in.requirements",
  events: "screen.find-in.events",
};

/** What to look for. Nothing is ticked beforehand, and nothing is looked for until the member asks. */
// canon:zdr2jj — Find in this
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
function what({ address, memory, readings, remember }: FindInView): View {
  return form(
    field({
      name: "kinds",
      label: "screen.find-in.what",
      takes: { any: KINDS.map((kind) => ({ value: kind, words: said(KIND[kind]) })) },
      choices: "plain",
    }),
    field({
      name: "term",
      label: "screen.find-in.term",
      help: "screen.find-in.term-help",
      takes: "line",
      most: TERM_MOST,
    }),
    state(readings.questions, (open) => questionField("for", "screen.find-in.for", open, "screen.find-in.for-help")),
    lookedIn(address) === null
      ? null
      : layout(
          "acts",
          press({
            label: "screen.find-in.find",
            means: "screen.find-in.find-means",
            icon: "search",
            tone: "primary",
            does: ({ ticked, typed }) => {
              const term = orNull(typed("term"));
              const kinds: readonly Kind[] = [
                ...KINDS.filter((kind) => ticked("kinds").includes(kind)),
                ...(term === null ? [] : (["term"] as const)),
              ];
              if (kinds.length === 0) remember({ missing: "screen.find-in.what-needed" });
              else remember({ asked: { kinds, term }, missing: null, turned: [], open: null });
            },
          }),
        ),
    memory.missing === null ? null : layout("note", said(memory.missing)),
  );
}

/** Having the same looked for again as documents arrive, until a day the member sets. What a set holds now is named one
 *  by one, since the set itself is let go within minutes. */
// canon:1y40v2 — Without the assistant: "Find and count", the team's own templates, and standing questions that still run
function keeping({ address, memory, remember }: FindInView): View | null {
  const { asked: sought, kept } = memory;
  const where = lookedIn(address);
  if (where === null || sought === null) return null;
  const { subject } = address;
  return together(
    kept === null
      ? null
      : layout(
          "sheet",
          row({
            mark: withIcon("accepted"),
            words: [
              strong(said("screen.find-in.kept")),
              space,
              said("screen.find-in.kept-until"),
              space,
              dayShown(kept.until),
              called("."),
            ],
            beneath: said(
              kept.state.state === "running" && kept.state.next === null
                ? "screen.find-in.kept-never"
                : "screen.find-in.kept-says",
            ),
          }),
        ),
    fold(
      "keep",
      "screen.find-in.keep",
      form(
        layout("small", said("screen.find-in.keep-says")),
        field({
          name: "keep-every",
          label: "screen.find-in.keep-every",
          takes: {
            one: (["daily", "weekly", "monthly"] as const).map((every) => ({
              value: every,
              words: said(codeWord("standing", every)),
            })),
          },
          choices: "plain",
        }),
        field({
          name: "keep-until",
          label: "screen.find-in.keep-until",
          help: "screen.find-in.keep-until-help",
          takes: "day",
        }),
        layout(
          "acts",
          act(OPS.askStanding, {
            label: "screen.find-in.keep",
            args: ({ chosen, typed }) => {
              const missing = (is: Phrase): Missing => ({ missing: is });
              const every = (["daily", "weekly", "monthly"] as const).find((one) => one === chosen("keep-every"));
              const until = typed("keep-until");
              const question = chosen("for");
              if (every === undefined) return missing("screen.find-in.keep-every-needed");
              if (until === "") return missing("screen.find-in.keep-until-needed");
              return {
                words: null,
                ask: { findInThis: { within: where, ...sought } },
                over:
                  question !== null
                    ? { kind: "question" as const, item: question }
                    : subject !== null && isProject(subject)
                      ? { kind: "project" as const, item: subject }
                      : { kind: "record" as const },
                every,
                until,
                read: false,
              };
            },
            first: async (args, _given, send) => {
              const lacking = (is: Phrase): Missing => ({ missing: is });
              if (where.in !== "selection") return args;
              const documents = new Set<string>();
              let after: string | null = null;
              do {
                const page: { readonly written: Answer<"readSelection"> } = await send(OPS.readSelection, {
                  selection: where.selection,
                  after,
                  limit: MANY,
                });
                for (const { held } of page.written.things) {
                  const id = asText("document" in held ? held.document : held.id);
                  if (isDocument(id)) documents.add(id);
                }
                after = page.written.next === null ? null : asText(page.written.next);
              } while (after !== null && documents.size <= NAMED_MOST);
              if (documents.size === 0) return lacking("screen.find-in.keep-no-documents");
              if (documents.size > NAMED_MOST) return lacking("screen.find-in.keep-too-many");
              return {
                ...args,
                ask: { findInThis: { within: { in: "documents" as const, documents: [...documents] }, ...sought } },
              };
            },
            then: ({ written: answer }) => remember({ kept: answer }),
          }),
        ),
      ),
    ),
  );
}

/** The steps back to where it was opened from. */
function back({ address: { subject, within } }: FindInView): readonly PathStep[] {
  const from = within ?? (subject !== null && isProject(subject) ? subject : null);
  return [
    ...(from === null
      ? []
      : isProject(from)
        ? [
            {
              words: said("screen.document.back-to-project"),
              to: screenAddress(["app", "project", ":subject"], { subject: from }),
            },
          ]
        : isQuestion(from)
          ? [
              {
                words: said("screen.document.back-to-question"),
                to: screenAddress(["app", "question", ":subject"], { subject: from }),
              },
            ]
          : []),
    ...(subject === null || !isDocument(subject)
      ? []
      : [
          {
            words: said("screen.find-in.back-to-document"),
            to: screenAddress(["app", "document", ":subject", ":within"], { subject, within }),
          },
        ]),
  ];
}

// canon:zdr2jj — Find in this
export const findIn: Screen<Reads, Memory> = {
  id: "find-in",
  at: AT.findIn,
  frame: "working",
  title: "screen.find-in.title",
  place: "projects",
  path: back,
  memory: BEGINS,
  asks: (address, memory) => asks(address, memory) as { readonly [K in keyof Reads]: Ask<Reads[K]> },
  draw: (view) => {
    const { address, memory, readings } = view;
    return together(
      heading("screen.find-in.purpose", "screen.find-in.title", said("screen.find-in.says")),
      where(view),
      what(view),
      memory.asked === null || lookedIn(address) === null
        ? null
        : together(
            keeping(view),
            state(asked(readings.found), (found) => matched(view, found)),
          ),
      layout("note", said("screen.find-in.finds-what")),
    );
  },
};
