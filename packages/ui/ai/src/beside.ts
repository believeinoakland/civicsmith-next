// What the assistant's panel stands beside: the thing its screen is about, by the kind of its id; what a piece of work
// begun there is over; what a member may ask for there; and how the things of the record it speaks of are named.

import type { HeldDocument } from "@civicsmith/intake-review";
import {
  type Address,
  type Ask,
  called,
  identifier,
  look,
  type Phrase,
  type Reading,
  said,
  taken,
  thing,
  type View,
  written,
} from "@civicsmith/ui-shell";
import type { Over } from "./keeper.ts";
import { OPS } from "./ops.ts";
import { type Known, projectNamed } from "./parts.ts";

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

/** A document or a question that was read for its name. */
export type Named = { readonly document: HeldDocument } | { readonly question: string; readonly words: string };
/** What is known of the things named in the panel, by their ids. */
export type Names = Readonly<Record<string, Named>>;
/** Asks for the names of these things, of those that have one to ask for. */
export const askNames = (ids: readonly string[]): readonly Ask<Named>[] =>
  [...new Set(ids)].flatMap((id): readonly Ask<Named>[] => {
    const kind = kindOf(id);
    if (kind === "document")
      return [taken(look(OPS.heldDocument, { document: id }), (document): Named => ({ document }))];
    return kind === "question"
      ? [taken(look(OPS.readQuestion, { question: id }), ({ words }): Named => ({ question: id, words }))]
      : [];
  });
export const namesOf = (read: readonly Reading<Named>[]): Names =>
  Object.fromEntries(
    read.flatMap((one) =>
      one.is === "read"
        ? [["document" in one.value ? String(one.value.document.document) : one.value.question, one.value]]
        : [],
    ),
  );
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
  if (kind === null) return words ?? said("screen.assistant.a-thing");
  if (kind === "project" && words === undefined) return projectNamed(id, known.projects);
  const name = words ?? nameOf(kind, id, names);
  const held = names[id];
  const address = held !== undefined && "document" in held ? held.document.address : null;
  return thing({ kind, id, name, card: [name, ...(address === null ? [] : [identifier(address)])] });
}
function nameOf(kind: string, id: string, names: Names): View {
  const held = names[id];
  const document = documentCalled(id, names);
  if (document !== null) return called(document);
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
