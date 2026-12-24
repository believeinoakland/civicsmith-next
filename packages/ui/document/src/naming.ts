// Whom and what a document names: each subject its words were matched to, with how; the names matched to nobody; and what
// a member says of either.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  called,
  empty,
  field,
  figure,
  fold,
  form,
  grade,
  layout,
  list,
  press,
  type RowParts,
  row,
  said,
  section,
  state,
  tag,
  thing,
  together,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { contradicts, quoteOf } from "./citing.ts";
import { WHOLE_DOCUMENT } from "./mending.ts";
import { OPS } from "./ops.ts";
import { documentAt, isProject, line, placeOf, space } from "./parts.ts";
import { chosenFor, finder } from "./picking.ts";
import { type DocumentView, NAMES, type Reads } from "./seen.ts";

type Reading = Reads["names"]["given"][number];
export type Match = Extract<Reading, { readonly entity: unknown }>;
type Unmatched = Exclude<Reading, Match>;
export const isMatch = (one: Reading): one is Match => "entity" in one;

/** A subject with every mention of it, the strongest match first. */
type Subject = { readonly entity: Match["entity"]; readonly mentions: readonly Match[] };
/** The letter a match earned; one with none stands after every other. */
const letterOf = ({ grade: { letter } }: Match): string => letter ?? "E";
export function subjectsOf(names: readonly Reading[]): readonly Subject[] {
  const found = new Map<Match["entity"], Match[]>();
  for (const one of names.filter(isMatch)) found.set(one.entity, [...(found.get(one.entity) ?? []), one]);
  return [...found]
    .map(([entity, mentions]) => ({
      entity,
      mentions: mentions.toSorted((one, other) => (letterOf(one) < letterOf(other) ? -1 : 1)),
    }))
    .toSorted((one, other) => (letterOf(one.mentions[0] as Match) < letterOf(other.mentions[0] as Match) ? -1 : 1));
}
/** The ids whose names are asked for. */
export const namedIds = (names: readonly Reading[]): readonly string[] => subjectsOf(names).map(({ entity }) => entity);

/** What a subject is called: the label the registry has, asked beside the names. */
type Labels = Extract<Reads["names"]["each"][number], { is: "read" }>["value"];
export function labelsIn({ readings: { names } }: DocumentView): Labels {
  const read = names.is === "read" ? names.value.each[0] : undefined;
  return read?.is === "read" ? read.value : [];
}
export const subjectNamed = (id: string, labels: Labels): View => {
  const label = labels.find((one) => one.id === id);
  const name = label?.label == null ? said("screen.document.a-subject") : called(label.label);
  return thing({
    kind: "entity",
    id,
    name,
    card: [name, ...(label?.kind == null ? [] : [said(codeWord("entities", label.kind))])],
  });
};

const placeIn = ({ reference: { passage } }: Reading): View => placeOf(passage.extent);

/** A subject: how it was matched, how often and where, and any report that a match is wrong. */
// canon:q3x3jw — A grade says how easily someone else could check the thing, never whether it is true
function subjectRow({ entity, mentions }: Subject, labels: Labels): RowParts {
  const [best] = mentions as readonly [Match];
  const kind = labels.find((one) => one.id === entity)?.kind;
  const wrong = mentions.filter(({ disputed }) => disputed !== null);
  return {
    key: `subject-${entity}`,
    mark: withIcon(kind === "person" ? "subject" : "group"),
    words: subjectNamed(entity, labels),
    beneath: [
      best.grade.letter === null ? null : grade({ scale: "subject", letter: best.grade.letter, short: true }),
      said(codeWord("entities", best.method)),
      together(said("screen.document.mentions"), space, figure(mentions.length)),
      line(called(quoteOf(best.reference.text)), placeIn(best)),
      wrong.length === 0 ? null : tag("screen.document.disputed", { as: "attention" }),
    ],
    ...(wrong.length > 0 && {
      says: list(
        wrong.map(({ disputed }) =>
          together(
            said({ key: "screen.document.member-wrote", values: { member: disputed?.by ?? "" } }),
            space,
            written(disputed?.reason ?? ""),
          ),
        ),
      ),
    }),
  };
}

/** Saying that a match is wrong. The match stays as it is, with the report beside it. */
function wrongMatch(view: DocumentView, document: string, matches: readonly Match[], labels: Labels): View | null {
  if (!view.offers(OPS.reportWrongResolution) || matches.length === 0) return null;
  const nameOf = (id: string): string => labels.find((one) => one.id === id)?.label ?? "";
  return fold(
    "wrong-match",
    "screen.document.wrong-match",
    form(
      layout("note", said("screen.document.wrong-match-says")),
      field({
        name: "wrong-which",
        label: "screen.document.wrong-match-which",
        takes: {
          one: matches.map(({ reference, entity }, at) => ({
            value: String(at),
            words: line(called(quoteOf(reference.text)), placeOf(reference.passage.extent), called(nameOf(entity))),
          })),
        },
        choices: "menu",
      }),
      act(OPS.reportWrongResolution, {
        label: "screen.document.wrong-match-act",
        args: ({ chosen, reason }) => {
          const match = matches[Number(chosen("wrong-which") ?? "-1")];
          return match === undefined
            ? { missing: "screen.document.wrong-match-needed" }
            : { document, reference: match.reference, entity: match.entity, reason };
        },
      }),
    ),
  );
}

/** Saying who a name is that was matched to nobody: the member's word, at the lowest grade. */
function whoItIs(view: DocumentView, document: string, unmatched: readonly Unmatched[]): View | null {
  if (!view.offers(OPS.testify) || unmatched.length === 0) return null;
  const who = chosenFor(view.memory, "who");
  return fold(
    "who-it-is",
    "screen.document.unmatched",
    layout(
      "stack",
      layout("note", said("screen.document.unmatched-says")),
      field({
        name: "unmatched-which",
        label: "screen.document.unmatched-which",
        takes: {
          one: unmatched.map((one, at) => ({
            value: String(at),
            words: line(called(quoteOf(one.reference.text)), placeIn(one)),
          })),
        },
        choices: "menu",
      }),
      finder(view, {
        name: "who",
        label: "screen.document.unmatched-who",
        found: view.readings.subjects,
        offers: ({ items }) => items.map(({ id, label }) => ({ id, name: label })),
      }),
      form(
        field({
          name: "unmatched-how",
          label: "screen.document.unmatched-how",
          help: "screen.document.unmatched-how-help",
          takes: "lines",
          ownWords: true,
        }),
        act(OPS.testify, {
          label: "screen.document.unmatched-act",
          reason: "own",
          args: ({ chosen, typed }) => {
            const one = unmatched[Number(chosen("unmatched-which") ?? "-1")];
            const basis = typed("unmatched-how").trim();
            if (one === undefined || who === null) return { missing: "screen.document.unmatched-needed" };
            return basis === ""
              ? { missing: "screen.document.unmatched-how-needed" }
              : { document, reference: one.reference, entity: who.id, basis };
          },
        }),
      ),
    ),
  );
}

/** The documents that name something this one names, as far as they were read. */
function namedElsewhere(view: DocumentView, unmatched: readonly Unmatched[]): View | null {
  const { memory, remember, readings, address } = view;
  const { open } = memory;
  if (unmatched.length === 0) return null;
  return fold(
    "named-elsewhere",
    "screen.document.named-elsewhere",
    layout(
      "stack",
      field({
        name: "named-which",
        label: "screen.document.unmatched-which",
        takes: {
          one: unmatched.map((one, at) => ({ value: String(at), words: called(quoteOf(one.reference.text)) })),
        },
        choices: "menu",
        atOnce: {
          stands: open?.is === "name" ? String(unmatched.findIndex((one) => one.reference.text === open.label)) : "",
          choose: (value) => {
            const one = unmatched[Number(value)]?.reference;
            remember({ open: one === undefined ? null : { is: "name", key: one.key, label: one.text } });
          },
        },
      }),
      open?.is !== "name"
        ? null
        : state(readings.naming, ({ items }) => {
            const others = [...new Set(items.map(({ document }) => document))].filter((one) => one !== address.subject);
            return others.length === 0
              ? empty("screen.document.named-elsewhere-none")
              : list(others.map((one) => documentAt(one)));
          }),
      layout("small", said("screen.document.named-elsewhere-says")),
    ),
  );
}

/** Having the names in it looked for. What for is where the member came from, or nothing. */
function look(view: DocumentView, document: string): View {
  const { within } = view.address;
  const [project, question] = within === null ? [null, null] : isProject(within) ? [within, null] : [null, within];
  return layout(
    "acts",
    act(OPS.interpretPart, {
      label: "screen.document.find-names",
      args: () => ({ document, part: WHOLE_DOCUMENT, for: { question, project } }),
    }),
  );
}

// canon:a91wgz — Document
export function itNames(view: DocumentView, document: string): View {
  const { memory, readings, remember } = view;
  return section(
    "screen.document.names",
    together(
      look(view, document),
      state(readings.names, ({ given }) => {
        const [labels, subjects] = [labelsIn(view), subjectsOf(given)];
        const unmatched = given.filter((one): one is Unmatched => !isMatch(one));
        const shown = subjects.slice(0, memory.names);
        return together(
          subjects.length === 0
            ? empty("screen.document.names-none")
            : layout("sheet", ...shown.map((one) => row(subjectRow(one, labels)))),
          shown.length === subjects.length
            ? null
            : press({
                label: "screen.document.more-names",
                means: "screen.document.more-names-means",
                tone: "quiet",
                does: () => remember({ names: memory.names + NAMES }),
              }),
          wrongMatch(view, document, given.filter(isMatch), labels),
          whoItIs(view, document, unmatched),
          namedElsewhere(view, unmatched),
        );
      }),
      contradicts(view),
      layout("note", said("screen.document.names-grades")),
    ),
    { means: "screen.document.names-means" },
  );
}
