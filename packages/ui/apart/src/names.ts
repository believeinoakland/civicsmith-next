// What the record calls the people, offices and organizations that an answer names by their ids alone, and how each is
// named in a view.

import { codeWord, type WordKey } from "@civicsmith/edge-words";
import type { HeldDocument } from "@civicsmith/intake-review";
import type { Entity, EntityKind } from "@civicsmith/substrate-entities";
import {
  type Ask,
  called,
  each,
  look,
  type Reading,
  said,
  taken,
  thing,
  together,
  type View,
  type ViewPart,
} from "@civicsmith/ui-shell";
import type { Untold, WhoNames } from "../contract.ts";
import { OPS } from "./ops.ts";

/** How finely nothing at all is said: a space between two views. */
export const gapless = called(" ");
export const dot = called(" · ");
/** Several views on one line, with a dot between them; what isn't there leaves none. */
export const inLine = (...given: readonly ViewPart[]): View =>
  together(...given.filter((one) => one !== null).flatMap((one, nth) => (nth === 0 ? [one] : [dot, one])));

const ORGANIZATIONS: readonly EntityKind[] = ["institution", "body", "movement"];
export const sortOf = (kind: EntityKind): "person" | "organization" | "office" | "other" =>
  kind === "person" || kind === "office" ? kind : ORGANIZATIONS.includes(kind) ? "organization" : "other";

export const kindWord = (kind: EntityKind): View => said(codeWord("entities", kind));
export const entityThing = (
  { id, label, kind }: Pick<Entity, "id" | "label" | "kind">,
  card: readonly ViewPart[] = [],
): View => thing({ kind: "entity", id, name: called(label), card: [kindWord(kind), ...card] });

export const UNTOLD = {
  waiting: "screen.subject.name-waiting",
  unread: "screen.subject.name-unread",
} as const satisfies Readonly<Record<Untold, WordKey>>;
export function entityNamed(names: Pick<WhoNames, "entity">, id: string): View {
  const known = names.entity(id);
  if (typeof known === "string") return said(UNTOLD[known]);
  return known === null ? said("screen.subject.no-name") : entityThing({ id: id as Entity["id"], ...known });
}
export function labelSaid(names: Pick<WhoNames, "entity">, id: string): View {
  const known = names.entity(id);
  if (typeof known === "string") return said(UNTOLD[known]);
  return known === null ? said("screen.subject.no-name") : called(known.label);
}

/** The most ids one read of names takes (`labelsOf` of `substrate/entities`). */
const LABELS_MOST = 500;
type Ids = { readonly entities: readonly string[]; readonly documents: readonly string[] };
type Label = { readonly id: string; readonly label: string | null; readonly kind: EntityKind | null };
type Came<U> =
  | { readonly of: "labels"; readonly labels: readonly Label[] }
  | { readonly of: "document"; readonly held: HeldDocument }
  | { readonly of: "beside"; readonly beside: U };

/** Asks for something, for the names of what it names, and for one thing more beside them where one is given: each is
 *  read, refused or waiting by itself. */
export function named<T, U = never>(
  ask: Ask<T>,
  ids: (given: T) => Ids,
  also: Ask<U> | null = null,
): Ask<{ readonly given: T; readonly names: WhoNames; readonly beside: Reading<U> }> {
  const wanted = (given: T): Ids => {
    const { entities, documents } = ids(given);
    return { entities: [...new Set(entities)].slice(0, LABELS_MOST), documents: [...new Set(documents)] };
  };
  return taken(
    each(ask, (given): readonly Ask<Came<U>>[] => {
      const { entities, documents } = wanted(given);
      return [
        ...(entities.length === 0
          ? []
          : [taken(look(OPS.labelsOf, { ids: entities }), (labels): Came<U> => ({ of: "labels", labels }))]),
        ...documents.map((document) =>
          taken(look(OPS.heldDocument, { document }), (held): Came<U> => ({ of: "document", held })),
        ),
        ...(also === null ? [] : [taken(also, (beside): Came<U> => ({ of: "beside", beside }))]),
      ];
    }),
    ({ given, each: came }) => {
      const { entities, documents } = wanted(given);
      const before = entities.length === 0 ? 0 : 1;
      const labels = before === 0 ? undefined : came[0];
      const last = also === null ? undefined : came[before + documents.length];
      return {
        given,
        beside:
          last === undefined
            ? { is: "waiting" }
            : last.is !== "read"
              ? last
              : last.value.of === "beside"
                ? { is: "read", value: last.value.beside }
                : { is: "waiting" },
        names: {
          entity: (id) => {
            if (labels?.is !== "read" || labels.value.of !== "labels") return untold(labels);
            const found = labels.value.labels.find((one) => one.id === id);
            if (found === undefined) return "unread";
            return found.label === null || found.kind === null ? null : { label: found.label, kind: found.kind };
          },
          document: (id) => {
            const nth = documents.indexOf(id);
            const one = nth < 0 ? undefined : came[before + nth];
            if (one?.is === "read" && one.value.of === "document") return one.value.held;
            return one?.is === "refused" && one.refusal.code === "document_unknown" ? "unseen" : untold(one);
          },
        },
      };
    },
  );
}
/** Whether something asked is still on its way, or could not be read. */
const untold = (reading: Reading<unknown> | undefined): Untold => (reading?.is === "waiting" ? "waiting" : "unread");

/** The day it is now where the member is, as the ops that read a day take it. */
export function today(now: () => number): {
  readonly value: string;
  readonly precision: "day";
  readonly zone: string;
} {
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" });
  return { value: parts.format(now()), precision: "day", zone };
}
