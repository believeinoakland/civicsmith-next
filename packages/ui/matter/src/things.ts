// What a record names by its id: asked for together with the record, and told by its name once it is read. A name that
// can't be read is said to be so, and never left out.

import { codeWord } from "@civicsmith/edge-words";
import {
  type Ask,
  called,
  each,
  layout,
  look,
  origin,
  type Phrase,
  type Reading,
  said,
  strong,
  taken,
  thing,
  together,
  undetermined,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { dateShown } from "./dates.ts";
import { type Answer, OPS } from "./ops.ts";
import { asText, line, sentences, small, space, untold, whenOf, wordsOf } from "./parts.ts";

/** A piece of a document, by which a statement is shown. */
export type Piece = { readonly document: string; readonly address: string };
/** What a record names, by kind; each asked for once, however often it is named. */
export type Named = {
  readonly labels?: readonly string[];
  readonly events?: readonly string[];
  readonly norms?: readonly string[];
  readonly pieces?: readonly Piece[];
  readonly questions?: readonly string[];
  /** Actions, each with its correspondence where `letters` has it too. */
  readonly actions?: readonly string[];
  readonly letters?: readonly string[];
  /** Other determinations, each by its act. */
  readonly determinations?: readonly string[];
  readonly facts?: readonly string[];
  /** Projects whose published cases are asked for, each with the outcomes that wait for its next edition. */
  readonly casesOf?: readonly string[];
  /** Offices for which the kinds of action are asked. */
  readonly kindsFor?: readonly string[];
};
type Both<T, U> = { readonly given: T; readonly each: readonly Reading<U>[] };
export type Told =
  | { readonly of: "labels"; readonly is: Answer<"labelsOf"> }
  | { readonly of: "names"; readonly is: Answer<"namesOfNorms"> }
  | { readonly of: "event"; readonly is: Answer<"readEvent"> }
  | { readonly of: "norm"; readonly is: Answer<"readNorm"> }
  | { readonly of: "piece"; readonly is: Answer<"readContent"> }
  | { readonly of: "document"; readonly is: Answer<"heldDocument"> }
  | { readonly of: "question"; readonly is: Answer<"readQuestion"> }
  | { readonly of: "action"; readonly is: Answer<"readAction"> }
  | { readonly of: "letters"; readonly is: Answer<"correspondence"> }
  | { readonly of: "determination"; readonly is: Both<Answer<"readDetermination">, Answer<"readEvent">> }
  | { readonly of: "facts"; readonly is: Answer<"factLabelsOf"> }
  | { readonly of: "cases"; readonly is: Both<Answer<"listCases">, Answer<"outcomesCarried">> }
  | { readonly of: "kinds"; readonly is: Answer<"actionKinds"> };
type Of<Name extends Told["of"]> = Extract<Told, { readonly of: Name }>["is"];
/** An answer with what it names. */
export type With<T> = { readonly given: T; readonly each: readonly Reading<Told>[] };

const once = (all: readonly string[] | undefined): readonly string[] => [...new Set(all ?? [])];
const keyOf = ({ document, address }: Piece): string => `${document} ${address}`;
/** What is asked for these, each by its key: the order is the same at every call, by which an answer is found again. */
function asksOf(named: Named): readonly (readonly [key: string, ask: Ask<Told>])[] {
  const pieces = [...new Map((named.pieces ?? []).map((piece) => [keyOf(piece), piece])).values()];
  const [labels, norms, facts] = [once(named.labels), once(named.norms), once(named.facts)];
  return [
    ...(labels.length === 0
      ? []
      : [["labels", taken(look(OPS.labelsOf, { ids: labels }), (is) => ({ of: "labels", is }) as const)] as const]),
    ...(norms.length === 0
      ? []
      : [["names", taken(look(OPS.namesOfNorms, { ids: norms }), (is) => ({ of: "names", is }) as const)] as const]),
    ...once(named.events).map(
      (event) =>
        [`event ${event}`, taken(look(OPS.readEvent, { event }), (is) => ({ of: "event", is }) as const)] as const,
    ),
    ...norms.map(
      (norm) => [`norm ${norm}`, taken(look(OPS.readNorm, { norm }), (is) => ({ of: "norm", is }) as const)] as const,
    ),
    ...pieces.map(
      ({ document, address }) =>
        [
          `piece ${document} ${address}`,
          taken(look(OPS.readContent, { document, address }), (is) => ({ of: "piece", is }) as const),
        ] as const,
    ),
    ...once(pieces.map(({ document }) => document)).map(
      (document) =>
        [
          `document ${document}`,
          taken(look(OPS.heldDocument, { document }), (is) => ({ of: "document", is }) as const),
        ] as const,
    ),
    ...once(named.questions).map(
      (question) =>
        [
          `question ${question}`,
          taken(look(OPS.readQuestion, { question }), (is) => ({ of: "question", is }) as const),
        ] as const,
    ),
    ...once(named.actions).map(
      (action) =>
        [`action ${action}`, taken(look(OPS.readAction, { action }), (is) => ({ of: "action", is }) as const)] as const,
    ),
    ...once(named.letters).map(
      (action) =>
        [
          `letters ${action}`,
          taken(
            look(OPS.correspondence, { action, after: null, limit: LETTERS }),
            (is) => ({ of: "letters", is }) as const,
          ),
        ] as const,
    ),
    ...once(named.determinations).map(
      (determination) =>
        [
          `determination ${determination}`,
          taken(
            each(look(OPS.readDetermination, { determination }), ({ determination: { act } }) =>
              act.event === null ? [] : [look(OPS.readEvent, { event: String(act.event) })],
            ),
            (is) => ({ of: "determination", is }) as const,
          ),
        ] as const,
    ),
    ...(facts.length === 0
      ? []
      : [["facts", taken(look(OPS.factLabelsOf, { ids: facts }), (is) => ({ of: "facts", is }) as const)] as const]),
    ...once(named.casesOf).map(
      (project) =>
        [
          `cases ${project}`,
          taken(
            each(look(OPS.listCases, { project: project as never, after: null, limit: CASES }), ({ cases }) =>
              cases.map(({ case: id }) => look(OPS.outcomesCarried, { case: String(id) })),
            ),
            (is) => ({ of: "cases", is }) as const,
          ),
        ] as const,
    ),
    ...once(named.kindsFor).map(
      (office) =>
        [`kinds ${office}`, taken(look(OPS.actionKinds, { office }), (is) => ({ of: "kinds", is }) as const)] as const,
    ),
  ];
}
/** How many entries of one action's correspondence, and how many of a project's cases, one page reads. */
const LETTERS = 200;
const CASES = 20;
/** Asks something, and for all that its answer names. */
export const withThings = <T>(ask: Ask<T>, named: (answer: T) => Named): Ask<With<T>> =>
  each(ask, (answer) => asksOf(named(answer)).map(([, one]) => one));

/** The asks alone, for an answer that is asked with more than what it names. */
export const asksNamed = (named: Named): readonly Ask<Told>[] => asksOf(named).map(([, ask]) => ask);

/** The key of each thing asked for, in the order it is asked. */
export const keysNamed = (named: Named): readonly string[] => asksOf(named).map(([key]) => key);

/** Finds what was read of a thing by its kind and its id. */
export type Things = {
  readonly read: <Name extends Told["of"]>(of: Name, id?: string) => Reading<Of<Name>>;
};
export const thingsOf = <T>({ given, each: all }: With<T>, named: (answer: T) => Named): Things => {
  const keys = keysNamed(named(given));
  return {
    read: (of, id) => {
      const told = all[keys.indexOf(id === undefined ? of : `${of} ${id}`)] ?? { is: "waiting" };
      return told.is === "read" ? { is: "read", value: told.value.is as never } : told;
    },
  };
};

/** Something named, by what its owner's own page is about, or as something of its kind while its name can't be told. */
const nameless = (kind: string, id: string, words: Phrase, reading: Reading<unknown>): View =>
  together(thing({ kind, id, name: said(words), card: [said(words)] }), space, untold(reading));

/** An office, a body or a person, by the name the registry holds. */
export function entityNamed(things: Things, id: string): View {
  const labels = things.read("labels");
  if (labels.is !== "read") return nameless("entity", id, "screen.matter.somebody", labels);
  const label = labels.value.find((one) => String(one.id) === id)?.label ?? null;
  const name = label === null ? said("screen.matter.somebody") : called(label);
  return thing({ kind: "entity", id, name, card: [name, said("screen.matter.entity-card")] });
}
/** When an event was; that it was put off and its new day isn't known; or that no source says. */
// canon:8ghvb1 — Undetermined is a first-class answer
export const whenIt = ({ when, putOff }: Pick<Answer<"readEvent">, "when" | "putOff">): View =>
  putOff
    ? undetermined(said("screen.person.event-put-off"))
    : when === null
      ? undetermined(said("screen.person.event-undated"))
      : whenOf(when);
/** An event by its kind. */
export function eventNamed(things: Things, id: string): View {
  const event = things.read("event", id);
  if (event.is !== "read") return nameless("event", id, "screen.explore.an-event", event);
  const name = said(codeWord("time", event.value.kind));
  return thing({ kind: "event", id, name, card: [name, whenIt(event.value)] });
}
/** A rule by its citation, as its issuer writes it, and that a later version has taken its place where one has. */
// canon:4xfetv — A standard is held at its edition, with its designation as its issuer writes it, and an edition is never defaulted
export function normNamed(things: Things, id: string): View {
  const names = things.read("names");
  if (names.is !== "read") return nameless("norm", id, "screen.question.a-rule", names);
  const name = names.value.find((one) => String(one.id) === id)?.name ?? null;
  const shown = name === null ? said("screen.question.a-rule") : called(asText(name.citation));
  return thing({ kind: "norm", id, name: shown, card: [shown, said("screen.matter.rule-card")] });
}
/** A question in its own words. */
export function questionNamed(things: Things, id: string): View {
  const question = things.read("question", id);
  if (question.is !== "read") return nameless("question", id, "screen.matter.a-question", question);
  const words = written(question.value.words);
  return thing({ kind: "question", id, name: words, card: [words, said("screen.document.question-card")] });
}
/** An action by its name, which leads to its page. */
export function actionNamed(things: Things, id: string): View {
  const read = things.read("action", id);
  if (read.is !== "read") return nameless("action", id, "screen.matter.an-action", read);
  const name = wordsOf({ gone: "expunged", ...read.value.action.name });
  return thing({ kind: "action", id, name, card: [name, said("screen.matter.action-card")] });
}
/** An entry of an action's correspondence: what it is, when, and of which action; where it isn't among those read, what
 *  it is taken for. */
export function entryNamed(things: Things, actions: readonly string[], id: string, taken: Phrase): View {
  for (const action of actions) {
    const read = things.read("letters", action);
    const entry = read.is === "read" ? read.value.items.find((one) => String(one.entry) === id) : undefined;
    if (entry !== undefined)
      return line(
        together(said(codeWord("action-keeping", entry.is)), space, typeof entry.at === "string" ? dateShown(entry.at) : whenOf(entry.at)),
        entry.decided === null ? null : said(codeWord("action-keeping", entry.decided.outcome)),
        actionNamed(things, action),
      );
  }
  return said(taken);
}
/** Another determination, by its act: what happened, and when. */
export function determinationNamed(things: Things, id: string): View {
  const read = things.read("determination", id);
  if (read.is !== "read") return nameless("determination", id, "screen.matter.a-determination", read);
  const event = read.value.each[0];
  const name =
    event?.is !== "read"
      ? said("screen.matter.a-determination")
      : line(said(codeWord("time", event.value.kind)), whenIt(event.value));
  return thing({ kind: "determination", id, name, card: [name, said("screen.matter.card")] });
}
type FactLabel = NonNullable<Answer<"factLabelsOf">[number]["label"]>;
/** A fact about money in a line: its figure as its source prints it, of what kind, and for when. */
export const factSaid = ({ figure, currency, kind, phase, standing, period, withdrawn }: FactLabel): View =>
  line(
    strong(called(`${figure} ${currency}`)),
    said(codeWord("money", kind)),
    said(codeWord("money", phase)),
    period.fiscal !== null
      ? called(period.fiscal.label)
      : period.period === null
        ? undetermined(said("screen.matter.period-untold"))
        : whenOf(period.period),
    said(codeWord("calc.standing", standing)),
    withdrawn ? said("screen.matter.fact-withdrawn") : null,
  );
/** The same by its id, which leads to its page. */
export function factNamed(things: Things, id: string): View {
  const facts = things.read("facts");
  if (facts.is !== "read") return nameless("money", id, "screen.matter.a-fact", facts);
  const label = facts.value.find((one) => one.id === id)?.label ?? null;
  const name = label === null ? said("screen.matter.a-fact") : factSaid(label);
  return thing({ kind: "money", id, name, card: [name] });
}
/** What a document is called: the name it came with, else its address, else how a source not captured is described. */
export function documentNamed(things: Things, id: string): View {
  const held = things.read("document", id);
  if (held.is !== "read") return nameless("document", id, "screen.document.a-document", held);
  const { name, address, uncaptured } = held.value;
  const plain = name?.trim() || address || uncaptured || "";
  const shown = plain === "" ? said("screen.intake.no-name") : called(plain);
  return thing({ kind: "document", id, name: shown, card: [shown, said("screen.intake.document-card")] });
}

// ---- the words of a passage ----

type Content = Answer<"readContent">;
/** A place as it is said: a page by its number, counted from one, any other as its reader names it. */
const placeOf = ({ place }: Pick<Content, "place">): View => {
  const { kind, ref } = place;
  if (kind === "document") return said("screen.document.whole");
  return "page" in place && typeof place.page === "number"
    ? said({ key: "screen.document.page", values: { page: place.page + 1 } })
    : called(asText(ref));
};
const wordsIn = ({ text }: Pick<Content, "text">): View =>
  text.words !== null
    ? layout("passage", written(text.words))
    : "membersOnly" in text && text.membersOnly === true
      ? small(said("screen.question.words-members-only"))
      : undetermined(said(codeWord("content", text.why)));

/** What has to be known of a passage's words before anybody takes them for the document's own: that a machine read them,
 *  that the file hides them, that they stand beside its text, that somebody typed them, that more stands there than was
 *  read, or that they are of more than the place; that the file was held back once; that the text was read otherwise
 *  since; and the limit on their use. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:pzyr5w — Text from the envelope is never presented as the document's own text
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
function besideWords(of: Content): readonly View[] {
  const stretches = "stretches" in of.text ? of.text.stretches : [];
  return [
    ...(stretches.some(({ says }) => says === "envelope") ? [said("screen.document.beside-the-text")] : []),
    ...(of.hidden || stretches.some(({ hidden }) => hidden) ? [said("screen.document.hidden")] : []),
    ...(of.machineRead ? [origin({ by: "machine", facts: said("screen.document.machine-read") })] : []),
    ...(of.typed ? [said("screen.question.typed")] : []),
    ...(of.wordsWider ? [said("screen.document.words-wider")] : []),
    ...(of.readInPart ? [said(codeWord("content", "read_in_part"))] : []),
    ...(of.text.words !== null && !of.text.whole ? [said("screen.document.piece-in-part")] : []),
    ...(of.releases.length > 0 ? [said("screen.find.was-released")] : []),
    ...(of.stale && !of.current ? [said("screen.matter.piece-stale")] : []),
    ...(of.useLimit === null
      ? []
      : [
          together(
            said("screen.document.use-limit"),
            space,
            called(of.useLimit.law),
            called(": "),
            written(of.useLimit.words),
          ),
        ]),
  ];
}
/** A passage as the record holds it: its own words, with the document and the place they are from. */
export function pieceShown(things: Things, piece: Piece): View {
  const read = things.read("piece", keyOf(piece));
  const from = documentNamed(things, piece.document);
  return read.is !== "read"
    ? together(from, called(" · "), untold(read))
    : layout("stack", wordsIn(read.value), small(line(from, placeOf(read.value), ...besideWords(read.value))));
}
/** The same in one line, for a list to choose from. */
export function pieceInLine(read: Reading<Content>): View {
  if (read.is !== "read") return untold(read);
  const { text } = read.value;
  return line(
    text.words === null ? undetermined(said(codeWord("content", text.why))) : written(shortened(text.words)),
    placeOf(read.value),
    ...besideWords(read.value),
  );
}
const SHORT = 160;
const shortened = (words: string): string => {
  const plain = words.replace(/\s+/g, " ").trim();
  return plain.length > SHORT ? `${plain.slice(0, SHORT)}…` : plain;
};

/** What shows a statement: a passage, or a question the team answered. */
export type Shows = { readonly piece: Piece } | { readonly question: string };
export const shownBy = (things: Things, all: readonly Shows[]): readonly View[] =>
  all.map((one) => ("piece" in one ? pieceShown(things, one.piece) : sentences(questionNamed(things, one.question))));
