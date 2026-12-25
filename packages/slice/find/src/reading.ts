// What the index holds of a document or an item, read from the packages that hold it: the same whether it is written to
// the index or answered to a call the index has not caught up with.
import {
  type DocumentFacts,
  documentFacts,
  INFORMATION,
  INFORMATION_ID,
  type InformationState,
} from "@civicsmith/intake-capture";
import { areSetAside } from "@civicsmith/intake-review";
import { type Id, type Instant, type ObjectTypeName, parseId, type Sha256Hex } from "@civicsmith/kernel-grammar";
import { authoritiesHeld } from "@civicsmith/kernel-provenance";
import { type BundleView, type ProjectorPlace, projectedBundle, type StateName } from "@civicsmith/kernel-record";
import type { Row, Scope } from "@civicsmith/kernel-store";
import { OBSERVATION_ID } from "@civicsmith/slice-content";
import type { TeamValue } from "../contract.ts";
import { hostOf } from "./platform.ts";
import type { FindState } from "./state.ts";
import { indexed, wordsOf } from "./tokens.ts";
import { DOCUMENTS_AT_ONCE, idOf, inGroups, isSet, json, jsonOrNull, orderedBy, textOrNull } from "./values.ts";

export const DOCUMENT_TYPE: ObjectTypeName = INFORMATION.name;
export const isObservationId = (id: string): boolean => parseId(OBSERVATION_ID, id).ok;
export const isDocumentId = (id: string): id is Id<"INFO"> => parseId(INFORMATION_ID, id).ok;

// ---- where the record is read ----

/** A place of the record's by the name the index keeps it under: a team-wide scope, or a project's id. */
export type PlaceName = string;
export const CORPUS: PlaceName = "corpus";
export const placeOf = (name: PlaceName): ProjectorPlace =>
  name.includes("-") ? { project: idOf(name) } : { scope: name as Exclude<Scope, "project"> };

/** The team-wide scopes find reads, documents' own first. */
export const sharedPlaces = (state: FindState): readonly PlaceName[] => [
  ...new Set<PlaceName>([CORPUS, ...state.given.scopes.filter((scope) => scope !== "project")]),
];
export const projectPlaces = (state: FindState): readonly PlaceName[] =>
  state.given.scopes.includes("project") ? state.given.everyProject() : [];

// ---- a document ----

/** What is held of a document, `null` in `limited` for one that is open, and in `authority` where who issued it is not
 *  determined. */
export type DocumentHeld = {
  readonly document: Id<string>;
  readonly limited: readonly Id<string>[] | null;
  readonly name: string | null;
  readonly address: string | null;
  readonly site: string | null;
  readonly authority: string | null;
  readonly state: InformationState;
  readonly setAside: boolean;
  readonly entered: Instant;
  readonly changed: Instant;
};

const siteOf = (address: string | null): string | null => {
  const host = address === null ? null : hostOf(address);
  return host === "" ? null : host;
};
/** A text as it is ordered by: the first of its words, whatever their case. */
export const orderOf = (text: string | null): string | null =>
  text === null ? null : orderedBy(wordsOf(text).join(" "));

const captureOf = (view: BundleView): Sha256Hex | null =>
  view.files.find(({ path }) => path === view.capture)?.sha256 ?? null;

/** What is held now of each document, `null` for one that is held no more. */
// canon:421g38 — A source's address and authority are searchable
export function documentsHeld(state: FindState, ids: readonly Id<string>[]): readonly (DocumentHeld | null)[] {
  const { projector, capturing, reviewing, provenance } = state.given;
  return [...inGroups(ids, DOCUMENTS_AT_ONCE)].flatMap((group) => {
    const views = group.map((id) => {
      const read = projectedBundle(projector, { scope: "corpus" }, id);
      return read.ok ? read.value : null;
    });
    const facts = documentFacts(capturing, group);
    const aside = areSetAside(reviewing, group);
    const captured = views.flatMap((view) => {
      const capture = view === null ? null : captureOf(view);
      return view === null || capture === null ? [] : [{ document: view.id, capture }];
    });
    const said = authoritiesHeld(provenance, captured);
    const authorities = new Map(captured.map(({ document }, n) => [document, said[n] ?? null]));
    return group.map((id, n) => {
      const [view, told] = [views[n] ?? null, facts[n] ?? null];
      return view === null || told === null ? null : heldOf(view, told, aside[n] === true, authorities.get(id) ?? null);
    });
  });
}

const heldOf = (
  view: BundleView,
  told: DocumentFacts,
  setAside: boolean,
  authority: ReturnType<typeof authoritiesHeld>[number],
): DocumentHeld => ({
  document: view.id,
  limited: view.restrictedTo,
  name: told.name,
  address: told.address,
  site: siteOf(told.address),
  authority: authority?.status === "determined" ? authority.issuer : null,
  state: told.state,
  setAside,
  entered: told.entered,
  changed: view.promotedAt,
});

export const documentFrom = (row: Row): DocumentHeld => ({
  document: idOf(row.document),
  limited: jsonOrNull(row.limited),
  name: textOrNull(row.name),
  address: textOrNull(row.address),
  site: textOrNull(row.site),
  authority: textOrNull(row.authority),
  state: String(row.state) as InformationState,
  setAside: isSet(row.set_aside),
  entered: String(row.entered) as Instant,
  changed: String(row.changed) as Instant,
});

/** The texts a document is found by the words of. */
export const documentTexts = ({ name, address, authority }: DocumentHeld): readonly (string | null)[] => [
  name,
  address,
  authority,
];

// ---- an item of the team's ----

export type ItemHeld = {
  readonly item: Id<string>;
  readonly place: PlaceName;
  readonly project: Id<string> | null;
  readonly limited: readonly Id<string>[] | null;
  readonly type: ObjectTypeName;
  readonly state: StateName;
  readonly title: string | null;
  readonly changed: Instant;
  readonly awaits: boolean;
  /** The documents its edges name, and the entities it is about. */
  readonly documents: readonly Id<string>[];
  readonly about: readonly Id<string>[];
  readonly held: Readonly<Record<string, TeamValue>>;
  readonly parts: readonly { readonly part: string; readonly text: string; readonly machineWritten: boolean }[];
};

/** What a search may know of an item as the record holds it, or `null` for one held no more, of a type nobody declared,
 *  or that its owner keeps from every search. */
// canon:r8sy7g — The team's notes and what the documents say are searched by two arms, labeled apart
export function itemHeld(state: FindState, place: PlaceName, id: Id<string>): ItemHeld | null {
  const read = projectedBundle(state.given.projector, placeOf(place), id);
  if (!read.ok) return null;
  const view = read.value;
  const text = state.texts.get(view.type);
  const said = text?.read(view) ?? null;
  if (text === undefined || said === null) return null;
  return {
    item: view.id,
    place,
    project: view.project,
    limited: view.restrictedTo,
    type: view.type,
    state: view.state,
    title: said.title,
    changed: view.promotedAt,
    awaits: text.awaitsReview.includes(view.state),
    documents: [
      ...new Set(
        view.edges.flatMap(({ target, status }) => (status !== "severed" && isDocumentId(target) ? [target] : [])),
      ),
    ],
    about: said.about,
    held: said.values,
    parts: said.parts,
  };
}

/** An item as the index holds it, or, where its text was more than a row takes, as the record does. */
export const itemFrom = (state: FindState, row: Row): ItemHeld =>
  (isSet(row.whole) ? null : itemHeld(state, String(row.place), idOf(row.item))) ?? keptFrom(row);

const keptFrom = (row: Row): ItemHeld => ({
  item: idOf(row.item),
  place: String(row.place),
  project: textOrNull(row.project),
  limited: jsonOrNull(row.limited),
  type: String(row.type) as ObjectTypeName,
  state: String(row.state) as StateName,
  title: textOrNull(row.title),
  changed: String(row.changed) as Instant,
  awaits: isSet(row.awaits),
  documents: json(row.documents),
  about: json(row.about),
  held: json(row.held),
  parts: json(row.parts),
});

/** The texts an item is found by the words of, its title first. */
export const itemTexts = ({ title, parts }: ItemHeld): readonly string[] => [
  ...(title === null ? [] : [title]),
  ...parts.map(({ text }) => text),
];

/** Several texts as the index keeps them in one column. A phrase over the end of one is found there too, and is told
 *  from a match by whoever reads the texts themselves. */
export const indexedTogether = (texts: readonly string[]): string => texts.map(indexed).join(" ");
