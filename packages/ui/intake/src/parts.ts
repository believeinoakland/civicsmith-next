// What several of these screens share: their addresses, the names and grades of documents, pages of a list, and the acts
// by which held documents are released, set aside or taken up again.

import { codeWord } from "@civicsmith/edge-words";
import type { GradeNote } from "@civicsmith/intake-capture";
import type { HeldDocument } from "@civicsmith/intake-review";
import type { SourcePartStanding } from "@civicsmith/intake-source-parts";
import type { ProjectStanding } from "@civicsmith/kernel-authority";
import {
  type Ask,
  act,
  called,
  each,
  field,
  figure,
  grade,
  identifier,
  layout,
  link,
  look,
  type PathStep,
  type Phrase,
  paragraph,
  press,
  type Reading,
  row,
  said,
  screenAddress,
  state,
  taken,
  thing,
  together,
  type View,
  type ViewPart,
  withIcon,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";

/** The address parts of each screen. */
export const AT = {
  add: ["app", "add", ":subject", ":within"],
  held: ["app", "held", ":subject"],
  archive: ["app", "archive", ":subject"],
  file: ["app", "file", ":subject", ":within"],
  inbox: ["app", "inbox", ":subject"],
  source: ["app", "source", ":subject"],
  leads: ["app", "leads", ":subject", ":within"],
  watched: ["app", "watched", ":subject"],
} as const satisfies Readonly<Record<string, readonly string[]>>;
/** The addresses of `ui/find`'s screens that these lead to (its contract states them). */
export const FIND = {
  findIn: ["app", "find-in", ":subject", ":within"],
  registers: ["app", "registers", ":subject"],
} as const satisfies Readonly<Record<string, readonly string[]>>;
/** The address of Your team (`ui/settings`, whose contract states it), where a member opens their part of a copy. */
export const TEAM = ["app", "team", ":subject"] as const;
/** The way to the public registers, for the project the member came from. */
export const toRegisters = (project: string | null): View =>
  row({
    mark: withIcon("document"),
    words: said("screen.add.registers"),
    end: link(screenAddress(FIND.registers, { subject: project }), said("screen.add.to-registers")),
  });

/** The step of a path that leads back to the held captures. That to Add, whose place these screens stand in, comes by
 *  itself. */
export const TO_HELD: PathStep = { words: said("screen.held.title"), to: screenAddress(AT.held) };

/** Whether an id that an address carries is a project's (`PROJ` of `kernel/authority`). */
export const isProject = (id: string): boolean => id.startsWith("PROJ-");
/** Whether an id that an address carries is a question's (`INQ` of `slice/inquiry`), and so no project's. */
export const isQuestion = (id: string): boolean => id.startsWith("INQ-");

// ---- pages of a list ----

/** The positions a member has turned to in a list, the last being the page before them; none for its first page. */
export type Turned = readonly string[];
export const pageAt = (turned: Turned): string | null => turned.at(-1) ?? null;
/** The ways to the next page and back, where there is one. `name` tells the list from another on the same screen. */
export function turning(name: string, turned: Turned, next: string | null, turn: (to: Turned) => void): View | null {
  if (next === null && turned.length === 0) return null;
  return layout(
    "acts",
    turned.length === 0
      ? null
      : press({
          key: name,
          label: "screen.intake.page-back",
          means: "screen.intake.page-means",
          icon: "back",
          tone: "quiet",
          does: () => turn(turned.slice(0, -1)),
        }),
    next === null
      ? null
      : press({
          key: name,
          label: "screen.intake.page-next",
          means: "screen.intake.page-means",
          icon: "next",
          tone: "quiet",
          does: () => turn([...turned, next]),
        }),
  );
}

// ---- a source ----

/** What stands where a member states who gave something, or records what a source agreed to: once a copy of the team's
 *  record was put back, of either kind and whatever was opened since, that what a source took back before may be missing. */
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
export const earlierMissing = (parts: Reading<SourcePartStanding>): View =>
  state(parts, () => layout("note", said("screen.intake.earlier-missing")), {
    none: ({ copies }) => copies.length === 0,
    empty: together(),
  });

/** What stands where something of a source is removed for good: once a complete copy was put back, that a part of it which
 *  nobody has opened may hold it still, and won't bring it back. It goes by the copies alone, never by whose part is open. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export const partMayHold = (parts: Reading<SourcePartStanding>): View =>
  state(parts, () => layout("note", said("screen.intake.part-may-hold")), {
    none: ({ copies }) => copies.every(({ kind }) => kind !== "complete"),
    empty: together(),
  });

/** The way to where a member opens their own part of a copy, while one is here that they haven't opened whole: it goes by
 *  their own part and says nothing of another's. */
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
export function toOwnPart(parts: Reading<SourcePartStanding> | undefined): View | null {
  const own = parts?.is === "read" ? parts.value.copies.find(({ kept, opened }) => kept && opened === null) : undefined;
  return own === undefined ? null : link(screenAddress(TEAM, { subject: own.copy }), said("screen.source.open-part"));
}

// ---- a document ----

const KIBIBYTE = 1_024;
/** A size as people read one. */
export function sizeOf(bytes: number): View {
  if (bytes < KIBIBYTE) return said({ key: "screen.intake.size-small", values: { size: bytes } });
  const [size, key] =
    bytes < KIBIBYTE ** 2
      ? ([bytes / KIBIBYTE, "screen.intake.size-kb"] as const)
      : bytes < KIBIBYTE ** 3
        ? ([bytes / KIBIBYTE ** 2, "screen.intake.size-mb"] as const)
        : ([bytes / KIBIBYTE ** 3, "screen.intake.size-gb"] as const);
  return said({ key, values: { size: size < 10 ? Math.round(size * 10) / 10 : Math.round(size) } });
}

type Naming = Pick<HeldDocument, "document" | "name" | "address" | "uncaptured">;
/** What a document is called: the name it came with, else the address it is of, else that it has neither. */
export const nameOf = ({ name, address, uncaptured }: Omit<Naming, "document">): View =>
  name !== null && name.trim() !== ""
    ? called(name)
    : address !== null
      ? identifier(address)
      : uncaptured !== null
        ? called(uncaptured)
        : said("screen.intake.no-name");
/** The same as plain text, for a heading, where a document's name stands in the face of what people wrote; empty where it
 *  has none. */
export const namedAs = ({ name, address, uncaptured }: Omit<Naming, "document">): string =>
  name?.trim() || address || uncaptured || "";
/** A document by its name, which leads to its own screen. */
export const documentNamed = (held: HeldDocument): View =>
  thing({
    kind: "document",
    id: held.document,
    name: nameOf(held),
    card: [
      nameOf(held),
      ...(held.address === null ? [] : [identifier(held.address)]),
      ...(held.bytes === null ? [] : [sizeOf(held.bytes)]),
    ],
  });
/** A document of which only the id is known here. */
export const documentAt = (document: string, words: Phrase = "screen.intake.open-it"): View =>
  thing({ kind: "document", id: document, name: said(words), card: [said("screen.intake.document-card")] });

/** A capture's grade, and why it is that one. */
// canon:a3z71f — Clicking a reached ladder step shows how it was reached; clicking a grade opens its scale's full ladder
export const gradeOf = (note: GradeNote, short = false): View =>
  grade({ scale: "capture", letter: note.letter, because: whyGrade(note).map((one) => paragraph(one)), short });
/** Why a capture has its grade, a sentence for each thing it rests on. */
export const whyGrade = (note: GradeNote): readonly View[] => [
  together(said("screen.intake.grade-is"), called(" "), said(codeWord("capture", note.rests)), called(".")),
  ...(note.by === null ? [] : [said({ key: "screen.intake.grade-by", values: { member: note.by } })]),
  ...(note.unprotected ? [said("screen.intake.grade-unprotected")] : []),
  ...(note.lowered ? [said("screen.intake.grade-lowered")] : []),
  said(note.coAttested ? "screen.intake.attested" : "screen.intake.not-attested"),
  ...(note.owed.length === 0
    ? []
    : [
        together(
          said("screen.intake.grade-owed"),
          called(" "),
          ...note.owed.map((one, index) => [index === 0 ? null : called(", "), said(codeWord("capture", one))]),
          called("."),
        ),
      ]),
  said(codeWord("capture", note.gap)),
];

// ---- a project ----

/** Where the member stands in each project that something names: it gives the name of one they see, and refuses any other
 *  as though there were none. */
export type Standings = readonly (Reading<ProjectStanding> | undefined)[];
export type WithProjects<T> = T & { readonly standings: Standings };
export const standingOf = (project: string) => look(OPS.projectStanding, { project });
/** Asks the same, and with it where the member stands in every project that the answer names by its id. */
export const withProjects = <T>(ask: Ask<T>, named: (answer: T) => readonly (string | null)[]): Ask<WithProjects<T>> =>
  taken(
    each(ask, (answer) => [...new Set(named(answer))].filter((one) => one !== null).map(standingOf)),
    ({ given, each: standings }) => ({ ...given, standings }),
  );
/** A project by its name, which leads to its page. One whose name the member isn't given is told by `words` alone, so that
 *  nothing says whether there is one they may not see. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function projectNamed(id: string, standings: Standings, words: Phrase = "screen.held.a-project"): View {
  const held = standings.find((one) => one?.is === "read" && String(one.value.project) === id);
  if (held?.is !== "read") return said(words);
  const name = called(held.value.name);
  return thing({ kind: "project", id, name, card: [name, said("screen.add.project-card")] });
}

// ---- acts on several documents ----

/** Documents a member picked, and how a refusal names one. */
type Picked = { readonly picked: readonly string[]; readonly names: (document: string) => ViewPart };

/** Setting aside what is picked. */
// canon:46dfe4 — A capture for one member's question set aside by another is never silent
const setAside = ({ picked, names }: Picked): View =>
  act(OPS.setAsideDocuments, {
    args: ({ reason }) => ({ documents: picked, reason }),
    label: "screen.intake.set-aside",
    names,
  });

/** Releasing what is picked: for several, with the member's words that they are alike and what they sampled. */
// canon:jxh2ye — Documents alike in trustworthiness may be released as a batch, each with its own release
// canon:1kvxym — Release asserts only that a document appears to be what it claims to be
const release = ({ picked, names }: Picked): View =>
  act(OPS.releaseDocuments, {
    args: ({ reason, typed }) => {
      const alike = typed("alike").trim();
      if (picked.length > 1 && alike === "") return { missing: "screen.intake.alike-needed" };
      return {
        documents: picked.map((document) => ({ document, seen: null })),
        reason,
        alike: picked.length > 1 ? alike : null,
      };
    },
    reason: "asked",
    phone: "larger",
    label: picked.length > 1 ? "screen.intake.vouch-several" : "screen.intake.vouch-one",
    tone: "primary",
    names,
  });

/** What stands with documents a member picked: for several, the field in which they say that those are alike; and the two
 *  acts. */
export const onPicked = (given: Picked): readonly (View | null)[] => [
  given.picked.length > 1
    ? field({
        name: "alike",
        label: "screen.intake.alike",
        help: "screen.intake.alike-help",
        takes: "lines",
        ownWords: true,
      })
    : null,
  setAside(given),
  release(given),
];

/** A count with its words, as a row says it. */
export const counted = (key: Phrase, count: number): View => together(figure(count), called(" "), said(key));

/** The ways on from a screen, an address to a line. */
export const waysOn = (...ways: readonly (readonly [address: string, words: Phrase])[]): View =>
  layout("links", ...ways.map(([address, words]) => link(address, said(words))));

/** What a member typed in a field, `null` where that is nothing. */
export const orNull = (typed: string): string | null => typed.trim() || null;
/** What a member typed in a field that takes one thing a line. */
export const linesOf = (typed: string): readonly string[] =>
  typed
    .split("\n")
    .map((one) => one.trim())
    .filter((one) => one !== "");
