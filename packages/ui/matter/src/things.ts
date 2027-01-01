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
  taken,
  thing,
  together,
  undetermined,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { type Answer, OPS, type Taken } from "./ops.ts";
import { asText, joined, line, sentences, small, space, untold, whenOf } from "./parts.ts";

/** A piece of a document, by which a statement is shown. */
export type Piece = { readonly document: string; readonly address: string };
/** The same by its ids as plain text. */
export const plain = ({ document, address }: { readonly document: unknown; readonly address: unknown }): Piece => ({
  document: String(document),
  address: String(address),
});
/** What a record names, by kind; each asked for once, however often it is named. */
export type Named = {
  readonly labels?: readonly string[];
  /** Things that are told by their published numbers too. */
  readonly numbered?: readonly string[];
  readonly events?: readonly string[];
  readonly norms?: readonly string[];
  readonly pieces?: readonly Piece[];
  readonly questions?: readonly string[];
  /** Documents named without a piece of them. */
  readonly documents?: readonly string[];
  /** Rules whose own words are read, each by the part that is meant, `null` for all of it. */
  readonly words?: readonly RulePart[];
  /** Lines between two bodies, or an office and its body. */
  readonly lines?: readonly string[];
  /** Duties that the record holds. */
  readonly duties?: readonly string[];
  /** Rules, each for an office, of which is told what had reversed or amended something that they go by, and was withdrawn as
   *  recorded by mistake. */
  readonly undone?: readonly RuleFor[];
  /** Acts with a rule, of which what the evidence shows is read. */
  readonly answers?: readonly Taken<"readNormAnswers">[];
};
export type RuleFor = { readonly norm: string; readonly office: string };
export type RulePart = { readonly norm: string; readonly portion: string | null };
/** A rule, and of each passage that is read out, one after another, its words and its document. */
type OfWords =
  | { readonly of: "text"; readonly is: Answer<"readText"> }
  | { readonly of: "document"; readonly is: Answer<"heldDocument"> };
type Words = { readonly given: Answer<"readNorm">; readonly each: readonly Reading<OfWords>[] };
/** A rule, and of each event that it goes by what members put right of that. */
type PutRight = {
  readonly given: Answer<"readNorm">;
  readonly each: readonly Reading<Answer<"eventPutRight">>[];
};
/** The events by which a rule is in force for an office: its enactment, its start and its end, and the office's adoption. */
const eventsBehind = ({ norm: { basis, period }, whom }: Answer<"readNorm">, office: string): readonly string[] =>
  once(
    [
      period.start,
      period.end,
      ...(basis !== null && "enactment" in basis ? [basis.enactment] : []),
      ...whom.adoptions
        .filter(({ body, withdrawn }) => withdrawn === null && String(body) === office)
        .flatMap(({ act, from }) => [act, from]),
    ].flatMap((one) => ("event" in one ? [String(one.event)] : [])),
  );
/** An event, with what tells it from another: the names of what it concerned and of the other parties, the numbers of the
 *  first of those, and the larger event it was within. */
type OfAbout =
  | { readonly of: "labels"; readonly is: Answer<"labelsOf"> }
  | { readonly of: "entity"; readonly is: Answer<"readEntity"> }
  | { readonly of: "larger"; readonly is: Answer<"readEvent"> };
type About = { readonly given: Answer<"readEvent">; readonly each: readonly Reading<OfAbout>[] };
type Told =
  | { readonly of: "labels"; readonly is: Answer<"labelsOf"> }
  | { readonly of: "numbered"; readonly is: Answer<"readEntity"> }
  | { readonly of: "names"; readonly is: Answer<"namesOfNorms"> }
  | { readonly of: "event"; readonly is: Answer<"readEvent"> }
  | { readonly of: "about"; readonly is: About }
  | { readonly of: "norm"; readonly is: Answer<"readNorm"> }
  | { readonly of: "piece"; readonly is: Answer<"readContent"> }
  | { readonly of: "document"; readonly is: Answer<"heldDocument"> }
  | { readonly of: "question"; readonly is: Answer<"readQuestion"> }
  | { readonly of: "words"; readonly is: Words }
  | {
      readonly of: "line";
      readonly is: { readonly given: Answer<"readLine">; readonly each: readonly Reading<Answer<"labelsOf">>[] };
    }
  | {
      readonly of: "duty";
      readonly is: {
        readonly given: Answer<"namesOfObligations">;
        readonly each: readonly Reading<Answer<"labelsOf">>[];
      };
    }
  | { readonly of: "answers"; readonly is: Answer<"readNormAnswers">["norm"] }
  | { readonly of: "undone"; readonly is: PutRight };
type Of<Name extends Told["of"]> = Extract<Told, { readonly of: Name }>["is"];
/** An answer with what it names. */
export type With<T> = { readonly given: T; readonly each: readonly Reading<Told>[] };

const once = (all: readonly string[] | undefined): readonly string[] => [...new Set(all ?? [])];
const keyOf = ({ document, address }: Piece): string => `${document} ${address}`;
/** The most passages of a rule's own words that are read out here; its own page has the rest. */
const PASSAGES = 3;
type Cited = Extract<Answer<"readNorm">["norm"]["held"], { readonly state: "text" }>["text"][number];
/** The passages that hold a rule's words, or those of the part that is meant. */
function passagesOf(
  { norm: { held }, portions }: Answer<"readNorm">,
  portion: string | null,
): { readonly read: readonly Cited[]; readonly isMore: boolean } {
  const part = portion === null ? [] : portions.filter(({ path }) => String(path) === portion);
  const all: readonly Cited[] =
    portion !== null ? part.map(({ passage }) => passage) : held.state === "text" ? held.text : [];
  return { read: all.slice(0, PASSAGES), isMore: all.length > PASSAGES };
}
/** The most things and the most parties that an event is told by here; its own page has the rest. */
const TOLD_BY = 3;
type Eventful = Pick<Answer<"readEvent">, "kind" | "concerns" | "participants">;
const partiesOf = ({ participants }: Eventful): readonly string[] =>
  once(participants.flatMap(({ entity, role }) => (role === "party" || role === "recipient" ? [String(entity)] : [])));
/** Whatever an event is told by, by its ids: what it concerned, and the other parties. */
export const toldBy = (event: Eventful): readonly string[] =>
  once([...event.concerns.map(String), ...partiesOf(event)]);
const about = (event: string): Ask<Told> =>
  taken(
    each(look(OPS.readEvent, { event }), (read): readonly Ask<OfAbout>[] => {
      const ids = toldBy(read);
      return [
        ...(ids.length === 0 ? [] : [taken(look(OPS.labelsOf, { ids }), (is) => ({ of: "labels", is }) as const)]),
        ...(read.within === null
          ? []
          : [taken(look(OPS.readEvent, { event: String(read.within) }), (is) => ({ of: "larger", is }) as const)]),
        // Its office is among them: one more is asked for, so that three others are told with their numbers.
        ...ids
          .filter((id) => id.startsWith("ENT-"))
          .slice(0, TOLD_BY + 1)
          .map((entity) => taken(look(OPS.readEntity, { entity }), (is) => ({ of: "entity", is }) as const)),
      ];
    }),
    (is) => ({ of: "about", is }) as const,
  );
export const partKey = ({ norm, portion }: RulePart): string => `${norm} ${portion ?? ""}`;

/** What is asked for these, each by its key: the order is the same at every call, by which an answer is found again. */
function asksOf(named: Named): readonly (readonly [key: string, ask: Ask<Told>])[] {
  const pieces = [...new Map((named.pieces ?? []).map((piece) => [keyOf(piece), piece])).values()];
  const [labels, norms] = [once(named.labels), once(named.norms)];
  return [
    ...(labels.length === 0
      ? []
      : [["labels", taken(look(OPS.labelsOf, { ids: labels }), (is) => ({ of: "labels", is }) as const)] as const]),
    ...once(named.numbered).map(
      (entity) =>
        [
          `numbered ${entity}`,
          taken(look(OPS.readEntity, { entity }), (is) => ({ of: "numbered", is }) as const),
        ] as const,
    ),
    ...(norms.length === 0
      ? []
      : [["names", taken(look(OPS.namesOfNorms, { ids: norms }), (is) => ({ of: "names", is }) as const)] as const]),
    ...once(named.events).map(
      (event) =>
        [`event ${event}`, taken(look(OPS.readEvent, { event }), (is) => ({ of: "event", is }) as const)] as const,
    ),
    ...once(named.events).map((event) => [`about ${event}`, about(event)] as const),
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
    ...once([...pieces.map(({ document }) => document), ...(named.documents ?? [])]).map(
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
    ...[...new Map((named.words ?? []).map((one) => [partKey(one), one])).values()].map(
      (one) =>
        [
          `words ${partKey(one)}`,
          taken(
            each(look(OPS.readNorm, { norm: one.norm }), (read) =>
              passagesOf(read, one.portion).read.flatMap(({ document, extent }): readonly Ask<OfWords>[] => [
                taken(
                  look(OPS.readText, { document: String(document), from: { place: extent as never }, limit: 1 }),
                  (is) => ({ of: "text", is }) as const,
                ),
                taken(
                  look(OPS.heldDocument, { document: String(document) }),
                  (is) => ({ of: "document", is }) as const,
                ),
              ]),
            ),
            (is) => ({ of: "words", is }) as const,
          ),
        ] as const,
    ),
    ...once(named.lines).map(
      (id) =>
        [
          `line ${id}`,
          taken(
            each(look(OPS.readLine, { line: id }), ({ from, to }) => [
              look(OPS.labelsOf, {
                ids: [...("entity" in from ? [String(from.entity)] : []), String(to.entity)],
              }),
            ]),
            (is) => ({ of: "line", is }) as const,
          ),
        ] as const,
    ),
    ...once(named.duties).map(
      (id) =>
        [
          `duty ${id}`,
          taken(
            each(look(OPS.namesOfObligations, { ids: [id] }), (names) =>
              names.flatMap(({ name }) => (name === null ? [] : [look(OPS.labelsOf, { ids: [String(name.obligor)] })])),
            ),
            (is) => ({ of: "duty", is }) as const,
          ),
        ] as const,
    ),
    ...(named.answers ?? []).map(
      (one) =>
        [
          `answers ${partKey(one)}`,
          taken(look(OPS.readNormAnswers, one), ({ norm: is }) => ({ of: "answers", is }) as const),
        ] as const,
    ),
    ...[...new Map((named.undone ?? []).map((one) => [one.norm, one])).values()].map(
      ({ norm, office }) =>
        [
          `undone ${norm}`,
          taken(
            each(look(OPS.readNorm, { norm }), (read) =>
              eventsBehind(read, office).map((event) => look(OPS.eventPutRight, { event })),
            ),
            (is) => ({ of: "undone", is }) as const,
          ),
        ] as const,
    ),
  ];
}
/** Asks something, and for all that its answer names. */
export const withThings = <T>(ask: Ask<T>, named: (answer: T) => Named): Ask<With<T>> =>
  each(ask, (answer) => asksOf(named(answer)).map(([, one]) => one));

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
/** The published numbers of an entity as it was read. */
export const numbersOf = (entity: Answer<"readEntity"> | undefined): readonly string[] =>
  entity?.identifiers.map(({ value }) => value) ?? [];
/** Which act an event is, in words: its kind, what it concerned, each with its numbers, the other parties, and the larger
 *  event; its day stands beside it. `office`, whose act it is, is told apart. A name not read yet is passed over, and that
 *  it concerned nothing known is said. */
// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
export function whichEvent(
  event: Eventful,
  labels: Answer<"labelsOf"> | null,
  office: string | null = null,
  numbers: (id: string) => readonly string[] = () => [],
  larger: Answer<"readEvent"> | null = null,
): View {
  const named = (ids: readonly string[]): readonly View[] => {
    const all = ids.flatMap((id) => {
      // An act among them, as the award that a payment is of, has no name.
      if (id.startsWith("EVT-")) return [said("screen.explore.an-event")];
      const label = labels?.find((one) => String(one.id) === id)?.label ?? null;
      if (label === null || id === office) return [];
      const rest = numbers(id).filter((one) => !label.includes(one));
      return [called(rest.length === 0 ? label : `${label} (${rest.join(", ")})`)];
    });
    const more = all.length - TOLD_BY;
    return more > 0
      ? [...all.slice(0, TOLD_BY), said({ key: "screen.matter.and-more", values: { count: more } })]
      : all;
  };
  const beside = (words: Phrase, all: readonly View[]): View | null =>
    all.length === 0 ? null : together(said(words), space, joined(all));
  const [concerned, parties] = [named(once(event.concerns.map(String))), named(partiesOf(event))];
  const isUntold = labels !== null && concerned.length === 0 && event.kind !== "meeting";
  return line(
    said(codeWord("time", event.kind)),
    isUntold ? said("screen.matter.concerned-untold") : beside("screen.matter.concerning", concerned),
    beside("screen.matter.with-party", parties),
    larger === null
      ? null
      : beside("screen.matter.within-event", [together(said(codeWord("time", larger.kind)), space, whenIt(larger))]),
  );
}
/** An event by all that tells it from another but its day; `office`, whose act it is, where that stands beside it. */
export function eventNamed(things: Things, id: string, office: string | null = null): View {
  const event = things.read("event", id);
  if (event.is !== "read") return nameless("event", id, "screen.explore.an-event", event);
  const name = eventTold(event.value, things.read("about", id), office);
  return thing({ kind: "event", id, name, card: [name, whenIt(event.value)] });
}
/** The same in words that lead nowhere, as a choice needs them; its day stands beside it. */
export function eventTold(event: Answer<"readEvent">, about: Reading<About>, office: string | null): View {
  if (about.is !== "read") {
    const kind = said(codeWord("time", event.kind));
    return about.is === "waiting" ? kind : line(kind, untold(about));
  }
  const { each: all } = about.value;
  const read = all.flatMap((one) => (one.is === "read" ? [one.value] : []));
  const labels = read.flatMap((one) => (one.of === "labels" ? one.is : []));
  const entities = read.flatMap((one) => (one.of === "entity" ? [one.is] : []));
  const larger = read.find((one) => one.of === "larger")?.is ?? null;
  const unread = all.find(({ is }) => is === "refused" || is === "unreached");
  const isRead = toldBy(event).length === 0 || labels.length > 0;
  const words = whichEvent(
    event,
    isRead ? labels : null,
    office,
    (id) => numbersOf(entities.find((one) => String(one.id) === id)),
    larger,
  );
  return unread === undefined ? words : line(words, untold(unread));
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
/** A duty by what is owed, in the words it was held in, and who owes it. */
export function dutyNamed(things: Things, id: string): View {
  const duty = things.read("duty", id);
  if (duty.is !== "read") return nameless("obligation", id, "screen.explore.a-duty", duty);
  const { given, each: labels } = duty.value;
  const name = given[0]?.name ?? null;
  const who = labels[0]?.is === "read" ? (labels[0].value[0]?.label ?? null) : null;
  const shown =
    name === null ? said("screen.explore.a-duty") : line(called(name.act), who === null ? null : called(who));
  return thing({ kind: "obligation", id, name: shown, card: [shown, said("screen.question.duty-card")] });
}
/** A question in its own words. */
export function questionNamed(things: Things, id: string): View {
  const question = things.read("question", id);
  if (question.is !== "read") return nameless("question", id, "screen.matter.a-question", question);
  const words = written(question.value.words);
  return thing({ kind: "question", id, name: words, card: [words, said("screen.document.question-card")] });
}
/** What a document is called: the name it came with, else its address, else how a source not captured is described. */
export function documentNamed(things: Things, id: string): View {
  const held = things.read("document", id);
  if (held.is !== "read") return nameless("document", id, "screen.document.a-document", held);
  return documentCalled(id, held.value);
}
function documentCalled(id: string, { name, address, uncaptured }: Answer<"heldDocument">): View {
  const plain = name?.trim() || address || uncaptured || "";
  const shown = plain === "" ? said("screen.intake.no-name") : called(plain);
  return thing({ kind: "document", id, name: shown, card: [shown, said("screen.intake.document-card")] });
}

// ---- the words of a passage ----

type Content = Answer<"readContent">;
/** A place as the ops answer one: its kind, how a person reads it, its page where it has one, counted from zero, and of
 *  cells their sheet and which they are. */
type Placed = {
  readonly kind: string;
  readonly ref: string;
  readonly page?: number;
  readonly sheet?: string;
  readonly cell?: string;
  readonly range?: string;
};
/** What the reader of a file of one table, as a CSV file is, calls its sheet, which the file itself has no name for. */
const NO_SHEET = "csv";
/** A place as it is said: a page by its number, cells of a file of one table by theirs, any other as its reader names
 *  it. */
// canon:ca9j12 — An extent names its kind and carries a form a person can read
export const placeOf = ({ kind, ref, page, sheet, cell, range }: Placed): View => {
  if (kind === "document") return said("screen.document.whole");
  if (sheet === NO_SHEET && range !== undefined)
    return said({ key: "screen.document.cells", values: { cells: range } });
  if (sheet === NO_SHEET && cell !== undefined) return said({ key: "screen.document.cell", values: { cell } });
  return page === undefined ? called(ref) : said({ key: "screen.document.page", values: { page: page + 1 } });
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
    : layout("stack", wordsIn(read.value), small(line(from, placeOf(read.value.place), ...besideWords(read.value))));
}
/** The name of a document, or the words of a passage, as they are read now, or while they aren't as they were `shown`. */
export const documentNow = (things: Things, document: string, shown: View): View =>
  things.read("document", document).is === "read" ? documentNamed(things, document) : shown;
export const pieceNow = <T extends Piece & { readonly shown: View }>(things: Things, piece: T): T =>
  things.read("piece", keyOf(piece)).is === "read" ? { ...piece, shown: pieceShown(things, piece) } : piece;
/** The same in one line, for a list to choose from. */
export function pieceInLine(read: Reading<Content>): View {
  if (read.is !== "read") return untold(read);
  const { text } = read.value;
  return line(
    text.words === null ? undetermined(said(codeWord("content", text.why))) : written(shortened(text.words)),
    placeOf(read.value.place),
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

const WAITING = { is: "waiting" } as const;
/** A rule's own words, or those of the part that is meant, as its text was read; with whether more stands there. */
export function itsWords(things: Things, rule: RulePart): View {
  const read = things.read("words", partKey(rule));
  if (read.is !== "read") return untold(read);
  const { given, each: texts } = read.value;
  const { read: all, isMore } = passagesOf(given, rule.portion);
  if (all.length === 0) return undetermined(said("screen.matter.words-not-held"));
  return layout(
    "stack",
    ...all.map(({ document, extent }, at) => {
      const [text, held] = [texts[2 * at] ?? WAITING, texts[2 * at + 1] ?? WAITING];
      const from =
        held.is === "read" && held.value.of === "document"
          ? documentCalled(String(document), held.value.is)
          : nameless("document", String(document), "screen.document.a-document", held);
      if (text.is !== "read" || text.value.of !== "text") return together(from, called(" · "), untold(text));
      const [unit] = text.value.is.items;
      if (unit === undefined) return small(said("screen.subject.words-none"));
      // A part outside a body is known by its element: several may be told by one name.
      const isWhole =
        unit.place.kind === "doc-part" && extent.kind === "doc-part"
          ? unit.place.part === extent.part && unit.place.element === extent.element
          : unit.place.kind === extent.kind && unit.place.ref === extent.ref;
      return together(
        layout("passage", written(unit.text)),
        small(
          line(from, unit.machineRead ? origin({ by: "machine", facts: said("screen.document.machine-read") }) : null),
          isWhole ? null : said("screen.subject.words-begin"),
        ),
      );
    }),
    isMore ? small(said("screen.matter.words-more")) : null,
  );
}
