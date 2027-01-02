// What the assistant's panel stands beside: the thing its screen is about, by the kind of its id; what a piece of work
// begun there is over; what a member may ask for there; and how the things of the record it speaks of are named.

import { codeWord } from "@civicsmith/edge-words";
import type { HeldDocument } from "@civicsmith/intake-review";
import type { Id } from "@civicsmith/kernel-grammar";
import type { Event } from "@civicsmith/substrate-time";
import {
  type Address,
  type Ask,
  called,
  identifier,
  link,
  look,
  type Phrase,
  type Reading,
  said,
  taken,
  thing,
  together,
  type View,
  written,
} from "@civicsmith/ui-shell";
import type { Over } from "./keeper.ts";
import { type Answer, OPS } from "./ops.ts";
import { type Known, line, projectNamed } from "./parts.ts";

// ---- things by their ids ----

/** The kinds of thing that a screen opens, by how their ids begin. */
const KINDS: Readonly<Record<string, string>> = {
  INFO: "document",
  INQ: "question",
  PROJ: "project",
  ENT: "entity",
  STD: "norm",
  DUT: "obligation",
  MNY: "money",
  MSR: "money_set",
};
/** What kind of thing an id is of, or `null` where no screen opens its kind. */
export const kindOf = (id: string): string | null => KINDS[id.split("-")[0] ?? ""] ?? null;

/** Words by what kind of thing something is, where its own name isn't known here. */
const UNNAMED: Readonly<Record<string, Phrase>> = {
  document: "screen.document.a-document",
  question: "screen.assistant.a-question",
  project: "screen.ties.a-project",
  norm: "screen.assistant.a-rule",
  obligation: "screen.assistant.a-duty",
};

/** Words for what a sentence may rest on though no screen opens its kind. */
const UNOPENED: Readonly<Record<string, Phrase>> = {
  EVT: "screen.assistant.an-event",
  DETR: "screen.assistant.a-determination",
};

/** What was read for the name of a document, a question, a rule or an event, and of how an edition of a published case stands. */
export type Named =
  | { readonly document: HeldDocument }
  | { readonly question: string; readonly words: string }
  | { readonly rule: string; readonly citation: string }
  | { readonly event: string; readonly kind: Event["kind"] }
  | { readonly published: string; readonly standing: Answer<"readCaseWords">["standing"] };
/** What is known of the things named in the panel, by their ids. */
export type Names = Readonly<Record<string, Named>>;
/** Asks for the names of these things, of those that have one to ask for. */
export const askNames = (ids: readonly string[]): readonly Ask<Named>[] =>
  [...new Set(ids)].flatMap((id): readonly Ask<Named>[] => {
    const kind = kindOf(id);
    if (kind === "document")
      return [taken(look(OPS.heldDocument, { document: id }), (document): Named => ({ document }))];
    if (kind === "question")
      return [taken(look(OPS.readQuestion, { question: id }), ({ words }): Named => ({ question: id, words }))];
    if (kind === "norm")
      return [taken(look(OPS.readNorm, { norm: id }), ({ norm }): Named => ({ rule: id, citation: norm.citation }))];
    const [, at, edition] = PUBLISHED.exec(id) ?? [];
    if (at !== undefined && edition !== undefined)
      return [
        taken(
          look(OPS.readCaseWords, { case: at as Id<"CASE">, edition: Number(edition), from: null }),
          ({ standing }): Named => ({ published: id, standing }),
        ),
      ];
    return id.startsWith("EVT-")
      ? [taken(look(OPS.readEvent, { event: id }), (event): Named => ({ event: id, kind: event.kind }))]
      : [];
  });
const idOf = (one: Named): string =>
  "document" in one
    ? String(one.document.document)
    : "question" in one
      ? one.question
      : "rule" in one
        ? one.rule
        : "event" in one
          ? one.event
          : one.published;
export const namesOf = (read: readonly Reading<Named>[]): Names =>
  Object.fromEntries(read.flatMap((one) => (one.is === "read" ? [[idOf(one.value), one.value]] : [])));
/** What a document is called: the name it came with, else its address, else how one not captured is described; `null`
 *  where its name isn't known. */
export function documentCalled(id: string, names: Names): string | null {
  const held = names[id];
  if (held === undefined || !("document" in held)) return null;
  const { name, address, uncaptured } = held.document;
  return name?.trim() || address || uncaptured || null;
}

/** A thing of the record by its name, which leads to where it is held; or as one of its kind, where its name isn't known
 *  or may not be. `words` stand in the place of its name. */
// canon:d6accz — Names of people, offices and documents carry a dotted underline and open a card
export function named(id: string, names: Names, known: Known, words?: View): View {
  const kind = kindOf(id);
  if (kind === null) return words ?? unopened(id, names);
  if (kind === "project" && words === undefined) return projectNamed(id, known.projects);
  const name = words ?? nameOf(kind, id, names);
  const held = names[id];
  const address = held !== undefined && "document" in held ? held.document.address : null;
  return thing({ kind, id, name, card: [name, ...(address === null ? [] : [identifier(address)])] });
}
/** A published case by its id, and its edition where one is named. */
const PUBLISHED = /^(CASE-[\w-]+)(?:\/editions\/([1-9]\d*))?$/;
/** A published case by the edition that was read, or by itself where none is named, which leads to its public page: an
 *  address fixed for good by `slice/public-read`'s `publicPath`. `null` for an id of anything else. */
// canon:t5sg25 — A citation names an edition, and is never silently redirected
export function publishedNamed(id: string): View | null {
  const [at, , edition] = PUBLISHED.exec(id) ?? [];
  if (at === undefined) return null;
  const words: Phrase =
    edition === undefined
      ? codeWord("basis", "published_case")
      : { key: "screen.assistant.published-edition", values: { edition: Number(edition) } };
  return link(`/public/cases/${at}`, said(words));
}
/** What became of that edition, as it stands now and not as it stood when it was read: that it was withdrawn, that a document was
 *  taken from it, and the newer one; nothing where it stands, or where that isn't known. */
// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
// canon:t5sg25 — A citation names an edition, and is never silently redirected
export function publishedStands(id: string, names: Names): readonly View[] {
  const held = names[id];
  if (held === undefined || !("published" in held)) return [];
  const { withdrawn, stamps, newest } = held.standing;
  const [, at] = PUBLISHED.exec(id) ?? [];
  return [
    ...(withdrawn ? [said(codeWord("public-docket", "withdrawn"))] : []),
    ...(stamps.some(({ is }) => is === "document_deleted")
      ? [said(codeWord("public-docket", "document_deleted"))]
      : []),
    ...(newest === null
      ? []
      : [
          together(
            said("screen.published.superseded"),
            called(" "),
            link(
              `/public/cases/${at}/editions/${newest}`,
              said({ key: "screen.published.edition", values: { edition: newest } }),
            ),
          ),
        ]),
  ];
}
function unopened(id: string, names: Names): View {
  const published = publishedNamed(id);
  if (published !== null) return line(published, ...publishedStands(id, names));
  const held = names[id];
  if (held !== undefined && "event" in held) return said(codeWord("time", held.kind));
  return said(UNOPENED[id.split("-")[0] ?? ""] ?? "screen.assistant.a-thing");
}
function nameOf(kind: string, id: string, names: Names): View {
  const held = names[id];
  const document = documentCalled(id, names);
  if (document !== null) return called(document);
  if (held !== undefined && "rule" in held) return called(held.citation);
  return held !== undefined && "words" in held
    ? written(held.words)
    : said(UNNAMED[kind] ?? "screen.assistant.a-thing");
}

// ---- where the panel stands ----

/** What a piece of work is over, as it is sent. */
export type OverAsked = { readonly kind: Over["kind"]; readonly item: string | null };
/** Where the panel stands: what a piece of work begun there is over; the thing the screen is about, `null` where it is
 *  about none the assistant may be asked of; and that thing's kind. */
export type Beside = {
  readonly over: OverAsked;
  readonly about: string | null;
  readonly kind: "question" | "project" | "document" | "norm" | "obligation" | null;
};

const RECORD: OverAsked = { kind: "record", item: null };
/** Work over a question, a project, or, for anything else, the team's record. */
const overOf = (id: string | null): OverAsked => {
  const kind = id === null ? null : kindOf(id);
  return kind === "question" || kind === "project" ? { kind, item: id } : RECORD;
};
/** A document, a rule or a duty read from within a question or a project is asked about for that. */
// canon:5em39g — The assistant is docked beside the screen it serves, and some of the work always stays visible
export function standsBeside({ subject, within }: Pick<Address, "subject" | "within">): Beside {
  const kind = subject === null ? null : kindOf(subject);
  switch (kind) {
    case "question":
    case "project":
      return { over: overOf(subject), about: subject, kind };
    case "document":
    case "norm":
    case "obligation":
      return { over: overOf(within), about: subject, kind };
    default:
      return { over: RECORD, about: null, kind: null };
  }
}

export const isOver = (over: OverAsked | Over, other: OverAsked | Over): boolean =>
  over.kind === other.kind && itemOf(over) === itemOf(other);
/** The question or project that work is over, or `null`. */
export const itemOf = (over: OverAsked | Over): string | null => ("item" in over ? over.item : null);
